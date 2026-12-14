// Utilidades para la vista "color" (ver ViewProvider/useFilteredDrinks): a
// diferencia de la vista por letra, acá se necesita el matiz (hue, 0-360)
// de cada trago para poder ordenarlos como un espectro, y una sola función
// que decida CUÁL es "el color" de un trago -mismo criterio en todos lados,
// para no repetirlo-.

// Espejo exacto del fallback que ya usa CoViewer para pintar el líquido:
// mix_color si está definido, si no el color del primer ingrediente. Así
// el color que agrupa/ordena la vista es siempre el mismo que ya se ve
// pintado en el vaso.
export function obtenerColorTrago(drink) {
	return drink.mix_color || drink.ingredients[0]?.alcohol?.color || "#333333";
}

// Conversión hex -> HSL. Devuelve { h, s, l } con h en [0, 360) y s/l en
// [0, 1]. Tolera hex de 3 o 6 dígitos, con o sin "#".
export function hexToHsl(hex) {
	const limpio = hex.replace("#", "");
	const completo =
		limpio.length === 3
			? limpio
					.split("")
					.map((c) => c + c)
					.join("")
			: limpio;

	const r = parseInt(completo.slice(0, 2), 16) / 255;
	const g = parseInt(completo.slice(2, 4), 16) / 255;
	const b = parseInt(completo.slice(4, 6), 16) / 255;

	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const delta = max - min;

	let h = 0;
	if (delta !== 0) {
		if (max === r) h = ((g - b) / delta) % 6;
		else if (max === g) h = (b - r) / delta + 2;
		else h = (r - g) / delta + 4;
		h *= 60;
		if (h < 0) h += 360;
	}

	const l = (max + min) / 2;
	const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

	return { h, s, l };
}

// Debajo de esta saturación un color ya no tiene un matiz visualmente
// significativo (grises como "higo" #333333) -se usa tanto para ordenar
// (compararPorHue) como para agrupar (clusterizarColores), así
// que vive acá como una sola constante compartida.
const SATURACION_MINIMA = 0.08;

// Orden del "espectro": por matiz ascendente (0 = rojo ... 360 = rojo otra
// vez, pasando por naranja/amarillo/verde/cian/azul/violeta); los colores
// casi sin saturación (grises, como "higo" #333333) no tienen un matiz
// significativo -quedan agrupados al final, con la saturación como
// desempate, en vez de saltar a un punto arbitrario del arcoíris-.
export function compararPorHue(hexA, hexB) {
	const a = hexToHsl(hexA);
	const b = hexToHsl(hexB);
	const aEsGris = a.s < SATURACION_MINIMA;
	const bEsGris = b.s < SATURACION_MINIMA;
	if (aEsGris !== bEsGris) return aEsGris ? 1 : -1;
	if (aEsGris && bEsGris) return b.s - a.s;
	return a.h - b.h;
}

// Ubica un color como un punto: su matiz y saturación como coordenadas en
// el disco de color (ángulo = matiz, radio = saturación -así dos colores
// casi sin saturación caen cerca del centro y por lo tanto cerca entre
// sí, sin importar cuál sea su matiz nominal, que a esa saturación ya es
// puro ruido-) más la claridad (value) como tercera coordenada. Es la
// unidad básica que usa clusterizarColores tanto para fusionar grupos
// como para elegir, de cada grupo ya fusionado, cuál de sus miembros es
// el más representativo.
function puntoColor(hex) {
	const { h, s, l } = hexToHsl(hex);
	const angulo = (h * Math.PI) / 180;
	return { x: s * Math.cos(angulo), y: s * Math.sin(angulo), l };
}

const distanciaPuntos = (a, b) =>
	Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.l - b.l) ** 2);

// Agrupa una lista de colores (hex) en cuando mucho `maxGrupos` grupos,
// fusionando iterativamente el PAR más parecido entre sí hasta llegar al
// tope -así el número de grupos siempre se acerca a `maxGrupos` sin
// importar cómo estén distribuidos los colores reales del catálogo-. A
// diferencia de una primera versión que solo miraba el matiz (y por eso
// un gris rojizo y un gris azulado, con matices lejanos pero casi sin
// saturación, podían terminar fusionados sin sentido en un único balde
// "gris"), acá cada color se compara como puntoColor -para no fusionar
// p.ej. un café bien oscuro con una crema bien clara solo porque
// compartan matiz-. La distancia entre grupos ya fusionados se recalcula
// contra el CENTROIDE (promedio) de sus miembros, no solo contra el
// primero, para que la fusión sea consistente a medida que los grupos
// crecen. Devuelve un Map hex original -> hex representante de su grupo:
// no el primer color que se fusionó ahí (podía quedar un poco corrido
// del resto del grupo), sino el miembro real más cercano al centroide
// final -el que mejor "resume" a todo el grupo-, nunca un color
// inventado/promediado.
export function clusterizarColores(coloresUnicos, maxGrupos) {
	let grupos = coloresUnicos.map((hex) => {
		const p = puntoColor(hex);
		return { miembros: [hex], sumaX: p.x, sumaY: p.y, sumaL: p.l };
	});

	const centroide = (grupo) => ({
		x: grupo.sumaX / grupo.miembros.length,
		y: grupo.sumaY / grupo.miembros.length,
		l: grupo.sumaL / grupo.miembros.length,
	});

	while (grupos.length > maxGrupos) {
		let mejorI = 0;
		let mejorJ = 1;
		let mejorDistancia = Infinity;
		for (let i = 0; i < grupos.length; i++) {
			for (let j = i + 1; j < grupos.length; j++) {
				const d = distanciaPuntos(centroide(grupos[i]), centroide(grupos[j]));
				if (d < mejorDistancia) {
					mejorDistancia = d;
					mejorI = i;
					mejorJ = j;
				}
			}
		}
		grupos[mejorI] = {
			miembros: [...grupos[mejorI].miembros, ...grupos[mejorJ].miembros],
			sumaX: grupos[mejorI].sumaX + grupos[mejorJ].sumaX,
			sumaY: grupos[mejorI].sumaY + grupos[mejorJ].sumaY,
			sumaL: grupos[mejorI].sumaL + grupos[mejorJ].sumaL,
		};
		grupos.splice(mejorJ, 1);
	}

	const mapa = new Map();
	grupos.forEach((grupo) => {
		const centro = centroide(grupo);
		const representante = grupo.miembros.reduce((masCercano, hex) =>
			distanciaPuntos(puntoColor(hex), centro) <
			distanciaPuntos(puntoColor(masCercano), centro)
				? hex
				: masCercano,
		);
		grupo.miembros.forEach((hex) => mapa.set(hex, representante));
	});
	return mapa;
}
