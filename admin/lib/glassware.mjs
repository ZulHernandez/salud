import fs from "node:fs";
import path from "node:path";
import {
	RUTA_GLASSWARE,
	DIR_ICONS_GLASSWARE,
	DIR_ICONS_GANISH,
	registrarLoaderDeAssets,
	importFresco,
	jsStr,
	toIdentifier,
	identificadorUnico,
	slugify,
	optimizarSvg,
} from "./util.mjs";

registrarLoaderDeAssets();

export async function leerGlassware() {
	const { default: glassware } = await importFresco(RUTA_GLASSWARE);
	return glassware;
}

// Deriva el set global de toppings (ganish) a partir de la unión de las
// claves que aparecen en los vasos existentes -ver nota en glassware.js:
// cada vaso trae su propia copia del mismo set de 10 toppings, así que
// cualquiera de ellos alcanza como referencia, pero se unen todos por las
// dudas de que alguno quedara desalineado históricamente-.
export function listarToppings(glassware) {
	const vistos = new Map();
	for (const vaso of Object.values(glassware)) {
		for (const [key, val] of Object.entries(vaso.ganish || {})) {
			if (!vistos.has(key)) {
				vistos.set(key, { key, name: val.name, icon: val.icon });
			}
		}
	}
	return Array.from(vistos.values());
}

export function listarVasos(glassware) {
	return Object.entries(glassware).map(([key, val]) => ({
		key,
		fillBlack: val.fillBlack,
		fillWhite: val.fillWhite,
		empty: val.empty,
		liquid: val.liquid,
	}));
}

function slugUnico(nombre, dir, extension = ".svg") {
	let base = slugify(nombre) || "item";
	let candidato = base;
	let n = 2;
	while (fs.existsSync(path.join(dir, `${candidato}${extension}`))) {
		candidato = `${base}-${n}`;
		n++;
	}
	return candidato;
}

// Guarda contenido SVG (texto plano) en disco y devuelve el specifier
// relativo (desde src/utils/glassware.js) a usar en el import generado.
function guardarSvg(contenidoSvg, dirAbsoluto, nombreArchivoSinExt, dirRelativoDesdeUtils) {
	const archivo = path.join(dirAbsoluto, `${nombreArchivoSinExt}.svg`);
	fs.mkdirSync(dirAbsoluto, { recursive: true });
	fs.writeFileSync(archivo, optimizarSvg(contenidoSvg), "utf-8");
	return `../assets/icons/${dirRelativoDesdeUtils}/${nombreArchivoSinExt}.svg`;
}

function generarGlasswareJs(vasosMap, toppingsOrdenados) {
	const usados = new Set();
	const importes = []; // { varName, specifier }
	const specifierAVar = new Map();

	function varDe(specifier, nombrePreferido) {
		if (specifierAVar.has(specifier)) return specifierAVar.get(specifier);
		const base = toIdentifier(nombrePreferido);
		const nombre = identificadorUnico(usados, base);
		specifierAVar.set(specifier, nombre);
		importes.push({ varName: nombre, specifier });
		return nombre;
	}

	// 1) imports de los 3 íconos de cada vaso.
	const vasoImportVars = {};
	for (const [key, vaso] of Object.entries(vasosMap)) {
		vasoImportVars[key] = {
			fillBlack: varDe(vaso.fillBlack, `${key} fill black`),
			fillWhite: varDe(vaso.fillWhite, `${key} fill white`),
			empty: varDe(vaso.empty, `${key} empty`),
		};
	}

	// 2) imports de los íconos de topping (una sola vez cada uno, compartidos
	// entre todos los vasos).
	const toppingImportVars = {};
	for (const topping of toppingsOrdenados) {
		toppingImportVars[topping.key] = varDe(topping.icon, topping.name);
	}

	const lineas = [];
	for (const { varName, specifier } of importes) {
		lineas.push(`import ${varName} from ${jsStr(specifier)};`);
	}
	lineas.push("");
	lineas.push("const glassware = {");
	for (const [key, vaso] of Object.entries(vasosMap)) {
		const vars = vasoImportVars[key];
		lineas.push(`\t${jsStr(key)}: {`);
		lineas.push(`\t\tfillBlack: ${vars.fillBlack},`);
		lineas.push(`\t\tfillWhite: ${vars.fillWhite},`);
		lineas.push(`\t\tempty: ${vars.empty},`);
		lineas.push("\t\tliquid: {");
		lineas.push(`\t\t\tpath: ${jsStr(vaso.liquid.path)},`);
		lineas.push(`\t\t\twidth: ${jsStr(vaso.liquid.width)},`);
		lineas.push(`\t\t\theight: ${jsStr(vaso.liquid.height)},`);
		lineas.push(`\t\t\tmarginTop: ${jsStr(vaso.liquid.marginTop)},`);
		lineas.push("\t\t},");
		lineas.push("\t\tganish: {");
		for (const topping of toppingsOrdenados) {
			lineas.push(`\t\t\t${jsStr(topping.key)}: {`);
			lineas.push(`\t\t\t\tname: ${jsStr(topping.name)},`);
			lineas.push(`\t\t\t\ticon: ${toppingImportVars[topping.key]},`);
			lineas.push("\t\t\t},");
		}
		lineas.push("\t\t},");
		lineas.push("\t},");
	}
	lineas.push("};");
	lineas.push("");
	lineas.push("const glassware_names = Object.keys(glassware);");
	lineas.push("");
	lineas.push("const glassware_imgs = Object.values(glassware).map((item) => item.empty);");
	lineas.push("");
	lineas.push("export default glassware;");
	lineas.push("");
	lineas.push("export { glassware_names, glassware_imgs };");
	lineas.push("");
	return lineas.join("\n");
}

function escribirGlassware(vasosMap, toppingsOrdenados) {
	fs.writeFileSync(RUTA_GLASSWARE, generarGlasswareJs(vasosMap, toppingsOrdenados), "utf-8");
}

export function validarVaso({ key, fillBlackSvg, fillWhiteSvg, emptySvg, liquid }, { esNuevo }) {
	const errores = [];
	if (!key || !key.trim()) errores.push("El nombre del vaso no puede estar vacío.");
	if (esNuevo && (!fillBlackSvg || !fillWhiteSvg || !emptySvg)) {
		errores.push("Para un vaso nuevo hacen falta los 3 íconos SVG (relleno negro, relleno blanco y vacío).");
	}
	if (!liquid || typeof liquid.path !== "string" || !liquid.path.trim()) {
		errores.push('El "path" del SVG del líquido no puede estar vacío.');
	}
	if (!liquid || !/^\d+(\.\d+)?px$/.test(liquid.width || "")) {
		errores.push('El ancho del líquido debe terminar en "px" (ej. "92px").');
	}
	if (!liquid || !/^\d+(\.\d+)?px$/.test(liquid.height || "")) {
		errores.push('El alto del líquido debe terminar en "px" (ej. "113px").');
	}
	if (!liquid || !/^-?\d+(\.\d+)?px$/.test(liquid.marginTop || "")) {
		errores.push('El "marginTop" del líquido debe terminar en "px" (ej. "20px").');
	}
	return errores;
}

// key/keyOriginal: igual que en licores, keyOriginal solo viene en edición
// y si cambió el nombre.
export async function guardarVaso({ key, keyOriginal, fillBlackSvg, fillWhiteSvg, emptySvg, liquid }) {
	const glassware = await leerGlassware();
	const toppingsOrdenados = listarToppings(glassware);
	const vasosMap = { ...glassware };

	const existente = keyOriginal ? vasosMap[keyOriginal] : vasosMap[key];
	if (keyOriginal && keyOriginal !== key) delete vasosMap[keyOriginal];

	const slugBase = slugify(key) || "vaso";
	const dirFillBlack = path.join(DIR_ICONS_GLASSWARE, "fill-black");
	const dirFillWhite = path.join(DIR_ICONS_GLASSWARE, "fill-white");
	const dirEmpty = path.join(DIR_ICONS_GLASSWARE, "empty");

	const fillBlack = fillBlackSvg
		? guardarSvg(
				fillBlackSvg,
				dirFillBlack,
				existente ? path.basename(existente.fillBlack, ".svg") : slugUnico(slugBase, dirFillBlack),
				"glassware/fill-black",
			)
		: existente.fillBlack;
	const fillWhite = fillWhiteSvg
		? guardarSvg(
				fillWhiteSvg,
				dirFillWhite,
				existente ? path.basename(existente.fillWhite, ".svg") : slugUnico(slugBase, dirFillWhite),
				"glassware/fill-white",
			)
		: existente.fillWhite;
	const empty = emptySvg
		? guardarSvg(
				emptySvg,
				dirEmpty,
				existente ? path.basename(existente.empty, ".svg") : slugUnico(slugBase, dirEmpty),
				"glassware/empty",
			)
		: existente.empty;

	vasosMap[key] = { fillBlack, fillWhite, empty, liquid };
	escribirGlassware(vasosMap, toppingsOrdenados);
}

export async function eliminarVaso(key) {
	const glassware = await leerGlassware();
	const toppingsOrdenados = listarToppings(glassware);
	const vasosMap = { ...glassware };
	delete vasosMap[key];
	escribirGlassware(vasosMap, toppingsOrdenados);
}

export async function guardarTopping({ key, keyOriginal, name, iconSvg }) {
	const glassware = await leerGlassware();
	const vasosMap = { ...glassware };
	const toppingsActuales = listarToppings(glassware);

	const existente = toppingsActuales.find((t) => t.key === (keyOriginal || key));
	const slugBase = slugify(name) || "topping";
	const icon = iconSvg
		? guardarSvg(
				iconSvg,
				DIR_ICONS_GANISH,
				existente ? path.basename(existente.icon, ".svg") : slugUnico(slugBase, DIR_ICONS_GANISH),
				"ganish",
			)
		: existente?.icon;

	if (!icon) throw new Error("Falta el ícono SVG del topping.");

	let toppingsNuevos;
	if (keyOriginal && toppingsActuales.some((t) => t.key === keyOriginal)) {
		toppingsNuevos = toppingsActuales.map((t) =>
			t.key === keyOriginal ? { key, name, icon } : t,
		);
	} else if (toppingsActuales.some((t) => t.key === key)) {
		toppingsNuevos = toppingsActuales.map((t) => (t.key === key ? { key, name, icon } : t));
	} else {
		toppingsNuevos = [...toppingsActuales, { key, name, icon }];
	}

	escribirGlassware(vasosMap, toppingsNuevos);
}

export async function eliminarTopping(key) {
	const glassware = await leerGlassware();
	const vasosMap = { ...glassware };
	const toppingsNuevos = listarToppings(glassware).filter((t) => t.key !== key);
	escribirGlassware(vasosMap, toppingsNuevos);
}
