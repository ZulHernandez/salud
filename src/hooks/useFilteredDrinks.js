import { use, useMemo } from "react";
import { useLanguage } from "../components/context/LanguageContext";
import { useView } from "../components/context/ViewContext";
import { useGlassFilter } from "../components/context/GlassFilterContext";
import { useFavoritos } from "../components/context/FavoritosContext";
import { getCatalogoPromise } from "../utils/drinksSource";
import { compararPorHue } from "../utils/color";
import { useColorClusters } from "./useColorClusters";

// Filtra, ordena (según el idioma activo) y agrupa el catálogo completo de
// tragos -por inicial, o por color si la vista activa es "color" (ver más
// abajo)-. Es la base compartida para la lista, el índice (alfabético o de
// color) y la virtualización: antes este cálculo estaba duplicado en
// RoHome y en CoIndex, ahora se calcula una sola vez.
//
// El catálogo ya no viene de un import estático: `use()` suspende el
// render hasta que el fetch de drinksSource resuelve (ver CatalogProvider,
// que ahora vive dentro de un <Suspense>), y de ahí en adelante queda en
// memoria para el resto de la sesión.
export function useFilteredDrinks() {
	const { t, language } = useLanguage();
	const { view } = useView();
	const { allFilters, searchQuery, soloFavoritos, activeColors, ingredientRange } = useGlassFilter();
	const { esFavorito } = useFavoritos();
	const drinks = use(getCatalogoPromise());
	const { clusterPorTrago, baldes } = useColorClusters();

	return useMemo(() => {
		const collator = new Intl.Collator(language, {
			numeric: true,
			sensitivity: "base",
		});

		// Filtramos primero
		const filtered = Object.entries(drinks).filter(([key, drink]) => {
			const translatedName = t(key).toLowerCase();
			const searchLower = searchQuery.toLowerCase();

			// Filtro de chips: comparamos contra los campos crudos del trago
			// (glass.name / ingredients[].alcohol.name son las claves de
			// glassware.js/licours.js, las mismas que arman los chips en
			// GlassFilterProvider), en vez de buscar un substring sobre todo
			// el objeto serializado.
			// Los chips de color NO son un filtro de vaso/licor -ya se evalúan
			// aparte en matchesColor, más abajo- así que acá se ignoran: antes
			// cualquier color activo caía en la rama de licores (ningún
			// ingrediente se llama como un hex) y esto quedaba en false para
			// absolutamente todos los tragos -el catálogo entero desaparecía
			// en cuanto se elegía un color-.
			const matchesChips = allFilters.every((f) => {
				if (f.type === "color") return true;
				return f.type === "glass"
					? drink.glass.name === f.text
					: drink.ingredients.some((ing) => ing.alcohol.name === f.text);
			});

			// "Solo favoritos" no es un atributo del trago -es membresía en
			// el Set de FavoritosProvider- así que se evalúa aparte de los
			// chips de cristalería/licores.
			const matchesFavoritos = !soloFavoritos || esFavorito(key);

			// Filtro por color (ver useColorClusters): el trago pertenece a
			// alguno de los baldes elegidos. Sin colores activos, no filtra
			// nada (igual que los demás filtros vacíos).
			const matchesColor =
				activeColors.length === 0 || activeColors.includes(clusterPorTrago.get(key));

			// Filtro por cantidad de ingredientes (slider min-max, ver
			// GlassFilterProvider/CoFilterMenu). null/null = sin filtro.
			const cantidad = drink.ingredients.length;
			const matchesIngredientes =
				(ingredientRange.min == null || cantidad >= ingredientRange.min) &&
				(ingredientRange.max == null || cantidad <= ingredientRange.max);

			return (
				matchesChips &&
				matchesFavoritos &&
				matchesColor &&
				matchesIngredientes &&
				translatedName.includes(searchLower)
			);
		});

		// Vista "color" (ver ViewProvider/CoColorIndex): un grupo por CLÚSTER
		// de matiz, no por color exacto -entre todos los tragos puede haber
		// más de 50 tonos ligeramente distintos, y un grupo por cada uno deja
		// al navegador lateral sin aire entre círculos (ver
		// CoColorIndex.scss). clusterizarColores fusiona los tonos
		// más parecidos entre sí hasta llegar a MAX_GRUPOS_COLOR grupos -sin
		// importar cuántos tonos distintos haya realmente-, y "letter" en
		// cada grupo guarda el hex REAL del primer trago de ese clúster -no
		// un color sintético-, para que el swatch siga pintando un color que
		// de verdad sale de algún trago. Los grupos se ordenan por matiz -el
		// espectro-, no alfabéticamente; dentro de cada grupo, los tragos se
		// siguen ordenando por nombre traducido para que el orden no "baile"
		// entre renders.
		if (view === "color") {
			// Mismos baldes que calcula useColorClusters (compartido con el
			// filtro por color): un grupo por representante, aunque ya no
			// queden tragos de ese balde entre los filtrados (el balde
			// simplemente sale vacío y no se muestra).
			const groups = baldes
				.map(({ hex }) => ({
					letter: hex,
					drinks: filtered
						.filter(([key]) => clusterPorTrago.get(key) === hex)
						.map(([key, data]) => ({ key, ...data })),
				}))
				.filter((group) => group.drinks.length > 0);

			groups.forEach((group) => {
				group.drinks.sort((a, b) => collator.compare(t(a.key), t(b.key)));
			});

			return groups.sort((a, b) => compararPorHue(a.letter, b.letter));
		}

		// Ordenamos por la traducción
		const sorted = filtered.sort((a, b) => {
			return collator.compare(t(a[0]), t(b[0]));
		});

		// Agrupamos en un Array
		return sorted.reduce((acc, [key, data]) => {
			const translatedName = t(key);
			const firstLetter = translatedName.charAt(0).toUpperCase();

			let group = acc.find((g) => g.letter === firstLetter);
			if (!group) {
				group = { letter: firstLetter, drinks: [] };
				acc.push(group);
			}
			group.drinks.push({ key, ...data });
			return acc;
		}, []);

		// IMPORTANTE: language y view deben estar en las deps para que se
		// dispare el re-render (view decide el criterio de agrupado).
	}, [drinks, language, view, searchQuery, allFilters, soloFavoritos, esFavorito, t, activeColors, ingredientRange, clusterPorTrago, baldes]);
}

export default useFilteredDrinks;
