// Mantiene en sincronía, con la ruta y el idioma activos, un puñado de
// elementos del <head> que viven FUERA del árbol de React -canonical,
// hreflang, meta description- y que si no, se quedan pegados a lo que haya
// en index.html desde la primera carga (ver CoMetaDinamica, que es quien
// llama a estas funciones).
//
// og.php resuelve exactamente lo mismo del lado del servidor para bots y
// buscadores (ver public/og.php) -esto es la versión para cuando el sitio
// SÍ se ejecuta como SPA en un navegador real-. rutaParaIdioma() es
// intencionalmente un espejo de ruta_para_idioma() ahí: mismo criterio de
// URLs (un slug, 4 idiomas; lista/tarjetas/cuadrícula son el mismo
// contenido con otro layout, así que el canonical siempre apunta a
// "lista").
import { translations } from "./i18n";
import { SITIO } from "./sitio";

const IDIOMAS_VALIDOS = Object.keys(translations);

export function rutaParaIdioma(idioma, esTrago, slug) {
	return esTrago ? `/home/${idioma}/trago/${slug}` : `/home/${idioma}/lista`;
}

export function setCanonical(href) {
	let link = document.querySelector('link[rel="canonical"]');
	if (!link) {
		link = document.createElement("link");
		link.rel = "canonical";
		document.head.appendChild(link);
	}
	link.href = href;
}

// Reconstruye el set completo de <link rel="alternate" hreflang="..."> (los
// 4 idiomas + x-default) para la ruta actual. Los marca con
// data-seo-hreflang para poder limpiar solo los que puso esta función -no
// los que pudiera haber a mano en index.html- antes de volver a escribirlos
// en cada cambio de ruta/idioma.
export function setHreflangAlternates(rutaPorIdioma) {
	document
		.querySelectorAll('link[rel="alternate"][data-seo-hreflang]')
		.forEach((el) => el.remove());

	const entradas = [
		...IDIOMAS_VALIDOS.map((idioma) => [idioma, rutaPorIdioma(idioma)]),
		["x-default", rutaPorIdioma("es")],
	];
	for (const [hreflang, ruta] of entradas) {
		const link = document.createElement("link");
		link.rel = "alternate";
		link.hreflang = hreflang;
		link.href = `${SITIO}${ruta}`;
		link.dataset.seoHreflang = "1";
		document.head.appendChild(link);
	}
}

export function setMetaDescripcion(texto) {
	let meta = document.querySelector('meta[name="description"]');
	if (!meta) {
		meta = document.createElement("meta");
		meta.name = "description";
		document.head.appendChild(meta);
	}
	meta.content = texto;
}

// Espejo de mb_ucfirst_php() en og.php: mayusculiza el primer carácter
// Unicode -charAt/toUpperCase de JS ya operan por carácter, no por byte,
// así que (a diferencia del ucfirst() de PHP) esto nunca necesitó el
// parche: funciona igual en es/en/ru (si hay mayúscula que aplicar) y en
// ja (donde no la hay, y toUpperCase no cambia nada)-.
export function capitalizarPrimeraLetra(texto) {
	if (!texto) return texto;
	return texto.charAt(0).toUpperCase() + texto.slice(1);
}

const CLAVE_MARCA = "navbar-head-logo__h1";
const CLAVE_TAGLINE = "navbar-head-logo__h3";

// Título "de reposo" (fuera del detalle de un trago): mismo criterio que
// el caso genérico de og.php -marca + tagline, no solo la marca sola-, para
// que el <title> de index.html, el de og.php y el del cliente (en reposo
// y al cerrar el detalle de un trago, ver RoTragoPagina) no diverjan.
export function tituloDeReposo(t) {
	return `${t(CLAVE_MARCA)} — ${t(CLAVE_TAGLINE)}`;
}
