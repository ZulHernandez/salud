import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { register } from "node:module";
import { optimize } from "svgo";

// Raíz del proyecto (un nivel arriba de admin/).
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

export const RUTA_LICOURS = path.join(ROOT, "src/utils/licours.js");
export const RUTA_GLASSWARE = path.join(ROOT, "src/utils/glassware.js");
export const RUTA_DRINKS = path.join(ROOT, "src/utils/drinks.js");
export const RUTA_DRINKS_JSON = path.join(ROOT, "public/data/drinks.json");
export const RUTA_BUILD_SCRIPT = path.join(ROOT, "scripts/build-drinks-data.mjs");
export const DIR_ICONS_GLASSWARE = path.join(ROOT, "src/assets/icons/glassware");
export const DIR_ICONS_GANISH = path.join(ROOT, "src/assets/icons/ganish");

let loaderRegistrado = false;
export function registrarLoaderDeAssets() {
	if (loaderRegistrado) return;
	register(
		pathToFileURL(path.join(ROOT, "scripts/asset-stub-loader.mjs")).href,
		pathToFileURL(`${ROOT}/`),
	);
	loaderRegistrado = true;
}

// Node cachea los módulos ESM por URL exacta: sin esto, un segundo import()
// del mismo archivo (después de que esta misma herramienta lo reescribió)
// devolvería la versión vieja en memoria en vez de leer el archivo de
// nuevo. El query de cache-busting fuerza una evaluación fresca cada vez.
export async function importFresco(absPath) {
	const url = pathToFileURL(absPath).href;
	return import(`${url}?t=${Date.now()}_${Math.random()}`);
}

export function slugify(valor) {
	return valor
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

// Convierte un nombre libre en un identificador camelCase válido de JS, para
// usarlo como nombre de variable de un import (ej. "double old fashioned"
// -> "doubleOldFashioned"). Si el resultado empieza con un dígito, se le
// antepone "_".
export function toIdentifier(valor) {
	const palabras = valor
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, " ")
		.trim()
		.split(" ")
		.filter(Boolean);
	let id = palabras.map((p, i) => (i === 0 ? p : p[0].toUpperCase() + p.slice(1))).join("");
	if (!id) id = "item";
	if (/^[0-9]/.test(id)) id = `_${id}`;
	return id;
}

// Evita colisiones de nombre de variable cuando dos claves distintas
// generan el mismo identificador camelCase.
export function identificadorUnico(usados, base) {
	let candidato = base;
	let n = 2;
	while (usados.has(candidato)) {
		candidato = `${base}${n}`;
		n++;
	}
	usados.add(candidato);
	return candidato;
}

// Literal de string de JS válido (comillas, escapes, unicode) reutilizando
// JSON.stringify -que para un string plano produce exactamente eso-.
export function jsStr(valor) {
	return JSON.stringify(valor);
}

export const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

// Clave estilo snake_case (identificador) para toppings, derivada del
// nombre al crearlos -y que después NO cambia aunque se edite el nombre,
// para no romper referencias "glassware[vaso].ganish.<key>" ya escritas
// en drinks.js-.
export function toSnakeKey(nombre) {
	return slugify(nombre).replace(/-/g, "_") || "topping";
}

export function snakeKeyUnico(usados, base) {
	let candidato = base;
	let n = 2;
	while (usados.has(candidato)) {
		candidato = `${base}_${n}`;
		n++;
	}
	return candidato;
}

// Optimiza un SVG con svgo (preset por defecto: baja precisión decimal,
// fusiona <path> del mismo color, limpia metadata sobrante, etc.) para
// bajar el peso de íconos exportados con de más -algo común al exportar
// desde herramientas de vectorizado-, sin alterar visualmente el dibujo
// -verificado a mano comparando render antes/después en varios íconos-.
// Se aplica automáticamente a CADA ícono SVG que se guarda desde el admin
// -ver guardarSvg() en glassware.mjs-, así que no hace falta acordarse de
// optimizar manualmente cada vez que se sube uno nuevo. Si algo sale mal
// con svgo (SVG raro que no puede parsear), se guarda el original tal
// cual en vez de tronar la subida.
export function optimizarSvg(contenidoSvg) {
	try {
		const resultado = optimize(contenidoSvg, { multipass: true });
		return resultado.data || contenidoSvg;
	} catch {
		return contenidoSvg;
	}
}
