import { use, useMemo } from "react";
import { getCatalogoPromise } from "../utils/drinksSource";
import { clusterizarColores, hexToHsl, obtenerColorTrago } from "../utils/color";
import colorTheme from "../utils/colorTheme";

// Cuántos grupos como máximo arma clusterizarColores: mismo tope que ya
// usaba useFilteredDrinks para la vista "color" (ver CoColorIndex), para
// que el filtro y esa vista siempre hablen de los mismos baldes -nunca
// tendría sentido que un trago cayera en un balde al navegar por color y
// en otro distinto al filtrar por color-.
const MAX_GRUPOS_COLOR = 10;

// Distancia (euclidiana, en el círculo de matiz/saturación/luminosidad)
// entre un hex de clúster y cada color con NOMBRE de colorTheme.js -el
// mismo paquete de 11 nombres que ya usa la personalización del sitio
// (ver ThemeProvider/CoNav)-, para ponerle una etiqueta legible a cada
// balde en vez de solo un swatch sin nombre. Es nomás un "¿a cuál de los
// 11 se parece más?", no tiene que ser exacto.
function nombreTemaMasCercano(hex) {
	const objetivo = hexToHsl(hex);
	let mejor = colorTheme[0];
	let mejorDistancia = Infinity;
	for (const candidato of colorTheme) {
		const actual = hexToHsl(candidato.value);
		const dh = Math.min(Math.abs(objetivo.h - actual.h), 360 - Math.abs(objetivo.h - actual.h)) / 180;
		const ds = objetivo.s - actual.s;
		const dl = objetivo.l - actual.l;
		const distancia = dh * dh + ds * ds + dl * dl;
		if (distancia < mejorDistancia) {
			mejorDistancia = distancia;
			mejor = candidato;
		}
	}
	return mejor.name;
}

// Agrupa TODO el catálogo (sin importar filtros activos) en como mucho
// MAX_GRUPOS_COLOR baldes de color -la misma base que usan tanto la vista
// "color" (useFilteredDrinks) como el nuevo filtro por color
// (useAvailableFilters/CoFilterMenu)-, para que ambos coincidan siempre en
// qué balde le toca a cada trago. A propósito se calcula sobre el
// catálogo COMPLETO (no sobre el ya filtrado por otros chips): si se
// recalculara con cada combinación de filtros activos, el color
// representante de un balde podría cambiar de un momento a otro -y un
// filtro de color ya elegido podría dejar de "existir" sin que el usuario
// haya tocado nada-.
export function useColorClusters() {
	const drinks = use(getCatalogoPromise());

	return useMemo(() => {
		const entradas = Object.entries(drinks);
		const coloresPorTrago = new Map(
			entradas.map(([key, drink]) => [key, obtenerColorTrago(drink)]),
		);
		const coloresUnicos = [...new Set(coloresPorTrago.values())];
		const mapaClusters = clusterizarColores(coloresUnicos, MAX_GRUPOS_COLOR);

		// key del trago -> hex representante de su balde.
		const clusterPorTrago = new Map(
			entradas.map(([key]) => [key, mapaClusters.get(coloresPorTrago.get(key))]),
		);

		const representantes = [...new Set(mapaClusters.values())];
		const baldes = representantes
			.map((hex) => ({ hex, nombre: nombreTemaMasCercano(hex) }))
			.sort((a, b) => {
				const ha = hexToHsl(a.hex);
				const hb = hexToHsl(b.hex);
				return ha.h - hb.h;
			});

		return { clusterPorTrago, baldes };
	}, [drinks]);
}

export default useColorClusters;
