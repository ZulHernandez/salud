// Reconstruye, a partir de las "recetas" livianas que llegan por fetch, el
// mismo objeto enriquecido (con los objetos reales de glassware/licours,
// que sí se quedan empaquetados en el JS de la app porque son un set fijo
// de vasos/licores que no crece con el catálogo) que el resto de la app ya
// esperaba antes. Así CoCard/CoGrid/CoList/CoViewer/useFilteredDrinks no
// necesitan enterarse de que el dato ahora llega por red.
import { slugify } from "./slug";

export function hydrateDrinks(recetas, { glassware, licours }) {
	const hidratado = {};

	for (const [clave, receta] of Object.entries(recetas)) {
		const vaso = glassware[receta.glass];

		hidratado[clave] = {
			name: clave,
			glass: {
				name: receta.glass,
				glass: vaso,
			},
			ingredients: receta.ingredients.map((ingrediente) => {
				const salida = {
					alcohol: licours[ingrediente.alcohol],
					quantity: ingrediente.quantity,
				};
				if (ingrediente.chill) salida.chill = true;
				return salida;
			}),
			ganish: receta.ganish.map((nombre) => vaso.ganish[nombre]),
			unity: receta.unity,
			infoAli: receta.infoAli,
			mix_color: receta.mix_color,
			// Secciones de la vista de detalle (ver CoTragoDetalle). Pueden
			// venir vacías/ausentes en recetas viejas o nuevas sin completar
			// todavía: se normalizan a arreglo vacío para que el componente
			// no tenga que acordarse de chequear null en cada sección.
			preparacion: receta.preparacion ?? [],
			servir: receta.servir ?? [],
			adorno: receta.adorno ?? [],
			historia: receta.historia ?? [],
			nutricion: receta.nutricion ?? [],
			referencias: receta.referencias ?? [],
		};
	}

	// Slugs estables para las URLs de detalle (/home/:lang/trago/:slug):
	// se basan en la clave interna (no en el nombre traducido), para que no
	// cambien según idioma ni si el catálogo crece. Se calculan en una
	// segunda pasada y se desambiguan si dos claves llegaran a producir el
	// mismo slug (no pasa hoy con las 18 recetas actuales, pero el catálogo
	// va a crecer a 1000+).
	const slugsUsados = new Map();
	for (const clave of Object.keys(hidratado)) {
		const base = slugify(clave) || "trago";
		let slug = base;
		let sufijo = 2;
		while (slugsUsados.has(slug)) {
			slug = `${base}-${sufijo++}`;
		}
		slugsUsados.set(slug, clave);
		hidratado[clave].slug = slug;
	}

	return hidratado;
}

export default hydrateDrinks;
