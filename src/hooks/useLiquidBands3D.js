import { useMemo } from "react";

import { useLiquidLayers } from "../components/home/useLiquidLayers";
import { obtenerPerfilVaso } from "../utils/vasos3d/perfilesVasos3d";

// Convierte el reparto por porcentaje que ya calcula useLiquidLayers (2D)
// en rangos de altura reales (en las unidades del perfil del vaso) para el
// visor 3D. Así, la misma regla de reparto por ingrediente -incluida la
// curva no lineal que ya existe para vasos cónicos como el martini- queda
// compartida entre 2D y 3D en vez de reimplementarse aparte.
//
// El orden de apilado de abajo hacia arriba en el VASO 3D es al revés del
// arreglo drink.ingredients (que la vista 2D sí pinta tal cual, de abajo
// hacia arriba según la receta): acá se arma empezando por el ÚLTIMO
// ingrediente de la receta -el whiskey en el Brooklyn, que en la copa real
// queda abajo- y terminando en el PRIMERO -el agua, que queda arriba-.
// Primero se arma cada capa en SU posición real y correcta (de abajo
// hacia arriba, en este orden), y solo después (ver VasoLiquido3D) se
// separan al explotar: la forma de cada capa sale bien -redonda o plana
// según le toque según dónde cae de verdad en el perfil del vaso- porque
// ya quedó anclada a su altura real desde este primer paso, no al revés.
//
// `bandas[0]` (whiskey) es la que físicamente queda más abajo en la copa
// y por lo tanto la que más se aleja al explotar (ver
// calcularExplosion/animacionExplosion.js, que invierte por índice); la
// última (agua) es la que queda más arriba, pegada al borde, y la que
// menos sube al explotar.
//
// Función plana (fuera del hook) a propósito: acumula `cursor` con un
// `let` normal mientras recorre las capas, igual que ya hace
// calcularCapasPorCurva en useLiquidLayers.js. Vive fuera de useMemo para
// que esa acumulación no cuente como "mutar algo después del render".
function construirBandas(layers, perfil) {
	const span = perfil.liquidTop - perfil.liquidBottom;
	const ordenDeAbajoHaciaArriba = [...layers].reverse();
	let cursor = perfil.liquidBottom;
	return ordenDeAbajoHaciaArriba.map((capa, index) => {
		const alturaBanda = (capa.visualHeight / 100) * span;
		const yBottom = cursor;
		const yTop = cursor + alturaBanda;
		cursor = yTop;
		return {
			key: `${capa.alcohol?.name ?? "ingrediente"}-${index}`,
			color: capa.alcohol.color,
			// Llave de traducción del ingrediente y su cantidad: no hacían
			// falta hasta ahora (nada pintaba texto por banda), pero la
			// leyenda de capas de CoTragoViewer3D sí necesita mostrar "qué es"
			// cada una -mismos datos que ya muestra la ficha de ingredientes,
			// nomás reempacados acá para no tener que ir a buscarlos aparte-.
			nombre: capa.alcohol?.name,
			cantidad: capa.quantity,
			yBottom,
			yTop,
			orden: index,
		};
	});
}

export function useLiquidBands3D(drink) {
	const layers = useLiquidLayers(drink);
	const perfil = useMemo(() => obtenerPerfilVaso(drink.glass.name), [drink.glass.name]);
	const bandas = useMemo(() => construirBandas(layers, perfil), [layers, perfil]);

	return { perfil, bandas };
}

export default useLiquidBands3D;
