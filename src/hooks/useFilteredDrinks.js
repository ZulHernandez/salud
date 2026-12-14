import { use, useMemo } from "react";
import { useLanguage } from "../components/context/LanguageContext";
import { useView } from "../components/context/ViewContext";
import { useGlassFilter } from "../components/context/GlassFilterContext";
import { useFavoritos } from "../components/context/FavoritosContext";
import { getCatalogoPromise } from "../utils/drinksSource";
import {
	clusterizarColores,
	compararPorHue,
	obtenerColorTrago,
} from "../utils/color";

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
// Igual de escala que el índice alfabético (~27 letras como mucho), para
// que el navegador lateral de colores (CoColorIndex) siempre tenga
// espacio de sobra para repartirlos con space-around en vez de
// encogerlos hasta que se toquen.
const MAX_GRUPOS_COLOR = 10;

export function useFilteredDrinks() {
	const { t, language } = useLanguage();
	const { view } = useView();
	const { allFilters, searchQuery, soloFavoritos } = useGlassFilter();
	const { esFavorito } = useFavoritos();
	const drinks = use(getCatalogoPromise());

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
			const matchesChips = allFilters.every((f) =>
				f.type === "glass"
					? drink.glass.name === f.text
					: drink.ingredients.some((ing) => ing.alcohol.name === f.text),
			);

			// "Solo favoritos" no es un atributo del trago -es membresía en
			// el Set de FavoritosProvider- así que se evalúa aparte de los
			// chips de cristalería/licores.
			const matchesFavoritos = !soloFavoritos || esFavorito(key);

			return matchesChips && matchesFavoritos && translatedName.includes(searchLower);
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
			const coloresPorTrago = filtered.map(
				([, data]) => obtenerColorTrago(data),
			);
			const coloresUnicos = [...new Set(coloresPorTrago)];
			const mapaClusters = clusterizarColores(
				coloresUnicos,
				MAX_GRUPOS_COLOR,
			);

			const groups = filtered.reduce((acc, [key, data]) => {
				const color = obtenerColorTrago(data);
				const representante = mapaClusters.get(color);
				let group = acc.find((g) => g.letter === representante);
				if (!group) {
					group = { letter: representante, drinks: [] };
					acc.push(group);
				}
				group.drinks.push({ key, ...data });
				return acc;
			}, []);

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
	}, [drinks, language, view, searchQuery, allFilters, soloFavoritos, esFavorito, t]);
}

export default useFilteredDrinks;
