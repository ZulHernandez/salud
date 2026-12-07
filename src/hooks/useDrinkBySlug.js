import { use, useMemo } from "react";
import { getCatalogoPromise } from "../utils/drinksSource";

// Busca un trago por su slug (ver utils/slug.js e hydrateDrinks.js, que
// calcula drink.slug para todo el catálogo). Es un recorrido lineal sobre
// el catálogo completo, pero solo se ejecuta al abrir la vista de detalle
// -no por cada card renderizada-, así que no hace falta mantener un mapa
// invertido aparte.
export function useDrinkBySlug(slug) {
	const drinks = use(getCatalogoPromise());

	return useMemo(() => {
		const entrada = Object.entries(drinks).find(([, drink]) => drink.slug === slug);
		return entrada ? { key: entrada[0], ...entrada[1] } : null;
	}, [drinks, slug]);
}

export default useDrinkBySlug;
