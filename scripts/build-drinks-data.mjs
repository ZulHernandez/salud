import { register } from "node:module";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { validarRecetas } from "./validar-recetas.mjs";
import { slugify } from "../src/utils/slug.js";

// Compila src/utils/drinks.js (donde sigues escribiendo las recetas, con
// referencias directas a glassware/licours para que sea cómodo de mantener)
// a un JSON "liviano" que solo trae claves de texto, sin nada de los objetos
// de glassware/licours (esos se quedan en el bundle de la app: son un set
// fijo que no crece con el catálogo). Este JSON es lo que se sube al repo
// de datos y se sirve por CDN, en vez de venir empaquetado en el JS de la
// app.
//
// Node no entiende imports de .svg/.png (eso lo resuelve Vite en la app),
// así que usamos un loader auxiliar que los reemplaza por texto plano solo
// para poder cargar estos módulos aquí.
register("./asset-stub-loader.mjs", pathToFileURL(`${import.meta.dirname}/`));

const { default: drinks } = await import("../src/utils/drinks.js");
const { PERFILES_VASOS, ALIAS_VASOS, obtenerFraccionLlenado } = await import("../src/utils/vasos3d/perfilesVasos3d.js");
const { default: glassware } = await import("../src/utils/glassware.js");
const { default: licours } = await import("../src/utils/licours.js");
const { translations } = await import("../src/utils/i18n.js");

// Reverso: objeto de licours -> su clave de texto.
const claveDeLicour = new Map();
for (const [clave, valor] of Object.entries(licours)) {
	claveDeLicour.set(valor, clave);
}

// Reverso: objeto de guarnición -> su clave de texto (única incluso entre
// vasos distintos, porque cada vaso trae su propia posición para cada
// guarnición, así que nunca comparten la misma instancia).
const claveDeGanish = new Map();
for (const vaso of Object.values(glassware)) {
	for (const [clave, valor] of Object.entries(vaso.ganish || {})) {
		claveDeGanish.set(valor, clave);
	}
}

const recetas = {};
for (const [claveTrago, trago] of Object.entries(drinks)) {
	recetas[claveTrago] = {
		glass: trago.glass.name,
		ingredients: trago.ingredients.map((ingrediente) => {
			const claveAlcohol = claveDeLicour.get(ingrediente.alcohol);
			if (!claveAlcohol) {
				throw new Error(
					`No encontré la clave de licours para un ingrediente de "${claveTrago}"`,
				);
			}
			const salida = { alcohol: claveAlcohol, quantity: ingrediente.quantity };
			if (ingrediente.chill) salida.chill = true;
			return salida;
		}),
		ganish: trago.ganish.map((guarnicion) => {
			const claveGanish = claveDeGanish.get(guarnicion);
			if (!claveGanish) {
				throw new Error(`No encontré la clave de ganish para "${claveTrago}"`);
			}
			return claveGanish;
		}),
		unity: trago.unity,
		infoAli: trago.infoAli,
		mix_color: trago.mix_color,
		// Secciones de la vista de detalle (ver CoTragoDetalle). Todavía con
		// contenido de relleno (tragoPlaceholder.js) en la mayoría de los
		// tragos: se pasan tal cual, el usuario las va completando en
		// drinks.js trago por trago.
		preparacion: trago.preparacion,
		servir: trago.servir,
		adorno: trago.adorno,
		historia: trago.historia,
		nutricion: trago.nutricion,
		referencias: trago.referencias,
	};
}

validarRecetas(recetas, { glassware });

const destino = path.resolve(process.cwd(), "public/data/drinks.json");
fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.writeFileSync(destino, JSON.stringify(recetas, null, "\t"));

console.log(
	`Listo: ${Object.keys(recetas).length} cocteles exportados a public/data/drinks.json`,
);

// --- Datos auxiliares SOLO para public/og-image.php (la miniatura que ven
// los bots de redes sociales al compartir un link a un trago, ver
// public/og.php): colores de ingredientes y nombre del trago por idioma.
// Van aparte de drinks.json -ese es el que consume la app- para no
// mezclar "datos de la app" con "datos de un script PHP suelto", pero
// nacen del mismo drinks.js/licours.js/i18n.js de siempre, así que nunca
// quedan desincronizados a mano.
const coloresLicours = {};
for (const [clave, valor] of Object.entries(licours)) {
	coloresLicours[clave] = valor.color;
}

const nombresTragosPorIdioma = {};
const nombresLicoursPorIdioma = {};
for (const idioma of Object.keys(translations)) {
	nombresTragosPorIdioma[idioma] = translations[idioma].drinks ?? {};
	nombresLicoursPorIdioma[idioma] = translations[idioma].licours ?? {};
}

// Perfiles 2D de cada vaso (silueta exterior/interior + rango de
// líquido), para que og-image.php pueda dibujar "el trago en su vaso"
// -con sus capas de ingrediente reales- en vez de un rectángulo de color
// plano. Se exportan TODAS las claves reales de PERFILES_VASOS más los
// alias de ALIAS_VASOS ya resueltos al mismo objeto (para que PHP no
// tenga que reimplementar esa tabla de alias), cada una con su
// fraccionLlenado ya calculada (misma fórmula que el visor 3D/2D real).
const perfilesVasos = {};
for (const [clave, perfil] of Object.entries(PERFILES_VASOS)) {
	const { perfil: exterior, perfilInterior, altura, liquidBottom, liquidTop } = perfil;
	perfilesVasos[clave] = {
		perfil: exterior,
		perfilInterior: perfilInterior ?? exterior,
		altura,
		liquidBottom,
		liquidTop,
		fraccionLlenado: obtenerFraccionLlenado(clave),
	};
}
for (const [alias, claveReal] of Object.entries(ALIAS_VASOS)) {
	if (perfilesVasos[claveReal]) perfilesVasos[alias] = perfilesVasos[claveReal];
}

// Caja del líquido de cada vaso (glassware.js, el MISMO dato que usa
// CoViewer.jsx para el clip-path 2D del catálogo real): ancho/alto del
// recorte y su posición dentro del lienzo de 200x200 del ícono -acá
// solo se exportan los números, el path/SVG en sí se pre-renderiza
// aparte a PNG (ver scripts/build-vasos-png, generado una sola vez-
// no cambia por trago, solo por tipo de vaso).
const cajasLiquido = {};
for (const [clave, vaso] of Object.entries(glassware)) {
	if (!vaso || !vaso.liquid) continue;
	const anchoNum = parseFloat(vaso.liquid.width);
	const altoNum = parseFloat(vaso.liquid.height);
	const marginTopNum = parseFloat(vaso.liquid.marginTop || "0");
	const marginLeftNum = parseFloat(vaso.liquid.marginLeft || "0");
	cajasLiquido[clave] = {
		width: anchoNum,
		height: altoNum,
		marginTop: marginTopNum,
		marginLeft: marginLeftNum,
	};
}

const datosOg = { coloresLicours, nombresTragosPorIdioma, nombresLicoursPorIdioma, perfilesVasos, cajasLiquido };
const destinoOg = path.resolve(process.cwd(), "public/data/og-datos.json");
fs.writeFileSync(destinoOg, JSON.stringify(datosOg, null, "\t"));
console.log(`Listo: datos auxiliares de og-image.php exportados a public/data/og-datos.json`);

// --- Sitemap XML: una <url> por cada combinación idioma x (home + cada
// trago), con hreflang (xhtml:link) hacia las otras versiones de idioma de
// esa misma página -el slug es estable entre idiomas (ver src/utils/
// slug.js), así que "home" y "trago" apuntan al mismo path salvo por el
// segmento de idioma-. Las vistas "tarjetas"/"cuadrícula" del catálogo son
// el mismo contenido con otro layout, no páginas aparte, así que no suman
// URLs propias -se linkea siempre a "lista" como canónica-. No se declara
// <lastmod>: no hay fecha de modificación real por URL que valga la pena
// mantener a mano, y Google la ignora si no es de fiar.
const SITIO = "https://salud.zulhernandez.com"; // mismo dominio que public/og.php -PHP no puede importar este archivo, así que vive aparte en los dos lados; no vale la pena compartirlo por una sola constante-.
const idiomas = Object.keys(translations);

function escaparXml(valor) {
	return valor
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

// rutaPorIdioma: { es: "/home/es/...", en: "/home/en/...", ... }. Genera
// la <url> cuyo <loc> es la versión de $idiomaPrincipal, con alternates a
// las 4 (incluida ella misma, como pide la spec de hreflang) + x-default
// apuntando a la versión "es" (idioma por defecto del sitio).
function entradaUrl(rutaPorIdioma, idiomaPrincipal) {
	const alternates = idiomas.map(
		(idioma) =>
			`\t\t<xhtml:link rel="alternate" hreflang="${idioma}" href="${escaparXml(SITIO + rutaPorIdioma[idioma])}" />`,
	);
	alternates.push(
		`\t\t<xhtml:link rel="alternate" hreflang="x-default" href="${escaparXml(SITIO + rutaPorIdioma.es)}" />`,
	);
	return [
		"\t<url>",
		`\t\t<loc>${escaparXml(SITIO + rutaPorIdioma[idiomaPrincipal])}</loc>`,
		...alternates,
		"\t</url>",
	].join("\n");
}

const entradasSitemap = [];

const rutaHomePorIdioma = Object.fromEntries(idiomas.map((idioma) => [idioma, `/home/${idioma}/lista`]));
for (const idioma of idiomas) entradasSitemap.push(entradaUrl(rutaHomePorIdioma, idioma));

for (const claveTrago of Object.keys(recetas)) {
	const slugTrago = slugify(claveTrago);
	const rutaTragoPorIdioma = Object.fromEntries(
		idiomas.map((idioma) => [idioma, `/home/${idioma}/trago/${slugTrago}`]),
	);
	for (const idioma of idiomas) entradasSitemap.push(entradaUrl(rutaTragoPorIdioma, idioma));
}

const sitemapXml =
	'<?xml version="1.0" encoding="UTF-8"?>\n' +
	'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
	entradasSitemap.join("\n") +
	"\n</urlset>\n";

const destinoSitemap = path.resolve(process.cwd(), "public/sitemap.xml");
fs.writeFileSync(destinoSitemap, sitemapXml);
console.log(
	`Listo: sitemap.xml exportado con ${entradasSitemap.length} URLs (${idiomas.length} idiomas x ${1 + Object.keys(recetas).length} páginas)`,
);
