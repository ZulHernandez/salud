import { useEffect, useMemo } from "react";

import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

const CLAVE_FAVICON = "navbar-head-logo__h1";

// Primer carácter "de letra" de verdad del nombre de marca traducido -no
// el primero a secas-, porque en es/ru arranca con un signo de puntuación
// ("¡Salud!") y eso no es lo que se quiere mostrar en el ícono. \p{L} es
// Unicode: funciona igual para el acento latino, el kanji de ja y el
// cirílico de ru sin casos especiales por idioma.
function primeraLetraDeMarca(textoMarca) {
	const encontrada = textoMarca.match(/\p{L}/u)?.[0] ?? textoMarca.trim().charAt(0) ?? "s";
	return `${encontrada.toLowerCase()}!`;
}

// Favicon como SVG generado en el momento (nunca un archivo): dos
// caracteres grandes, mismo peso tipográfico (900) y mismo color de
// acento ($rojo / --color-dinamico) que el logo de la navbar, para que
// la pestaña del navegador se sienta parte de la misma marca. Reacciona
// solo a dos cosas -idioma y color de acento-, así que no hace falta
// re-generarlo en cada render de la app.
function construirFaviconSvg(texto, color) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
		`<text x="50%" y="56%" text-anchor="middle" dominant-baseline="middle" ` +
		`font-family="Arial, Helvetica, sans-serif" font-weight="900" ` +
		`font-size="34" letter-spacing="-2" fill="${color}">${texto}</text>` +
		`</svg>`;
	return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// Sin salida visual propia (return null): existe solo para sincronizar,
// con el idioma y el color de acento activos, tres cosas que viven FUERA
// del árbol de React -el <html lang>, el <title> de reposo de la pestaña
// y el favicon- y que si no, se quedan pegadas a lo que haya en
// index.html desde la primera carga, sin importar qué elija la persona
// después.
const CoMetaDinamica = () => {
	const { language, t } = useLanguage();
	const { accentColor } = useTheme();

	useEffect(() => {
		document.documentElement.lang = language;
	}, [language]);

	// "De reposo": el detalle de un trago (ver RoTragoPagina) pisa esto
	// con su propio título mientras está montado y lo restaura a este
	// mismo valor -vía t()- al cerrarse, así que no hace falta que este
	// efecto escuche la ruta actual.
	useEffect(() => {
		document.title = t(CLAVE_FAVICON);
	}, [t]);

	const faviconHref = useMemo(
		() => construirFaviconSvg(primeraLetraDeMarca(t(CLAVE_FAVICON)), accentColor),
		[t, accentColor],
	);

	useEffect(() => {
		let link = document.querySelector('link[rel="icon"]');
		if (!link) {
			link = document.createElement("link");
			link.rel = "icon";
			document.head.appendChild(link);
		}
		link.type = "image/svg+xml";
		link.href = faviconHref;
	}, [faviconHref]);

	return null;
};

export default CoMetaDinamica;
