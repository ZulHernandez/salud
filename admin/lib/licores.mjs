import fs from "node:fs";
import {
	RUTA_LICOURS,
	registrarLoaderDeAssets,
	importFresco,
	jsStr,
	HEX_COLOR_RE,
} from "./util.mjs";

registrarLoaderDeAssets();

export async function leerLicores() {
	const { default: licours } = await importFresco(RUTA_LICOURS);
	// Objeto plano { key: { name, color } } tal cual, en el mismo orden del
	// archivo.
	return licours;
}

export function validarLicor({ key, name, color }, { excluirKey } = {}) {
	const errores = [];
	if (!key || typeof key !== "string" || !key.trim()) {
		errores.push("La clave del licor no puede estar vacía.");
	}
	if (!name || typeof name !== "string" || !name.trim()) {
		errores.push("El nombre del licor no puede estar vacío.");
	}
	if (!color || !HEX_COLOR_RE.test(color)) {
		errores.push('El color debe ser un hex de 6 dígitos (ej. "#AABBCC").');
	}
	return errores;
}

function generarLicoursJs(licoresObj) {
	const lineas = [];
	lineas.push("const licours = {");
	for (const [key, val] of Object.entries(licoresObj)) {
		lineas.push(`\t${jsStr(key)}: {`);
		lineas.push(`\t\tname: ${jsStr(val.name)},`);
		lineas.push(`\t\tcolor: ${jsStr(val.color)},`);
		lineas.push("\t},");
	}
	lineas.push("};");
	lineas.push("");
	lineas.push("export default licours;");
	lineas.push("");
	lineas.push("export const licoursNames = Object.keys(licours);");
	lineas.push("");
	return lineas.join("\n");
}

// Agrega o reemplaza (si ya existe esa key) un licor y reescribe
// licours.js completo -seguro porque el archivo es 100% uniforme (ver
// lectura de referencia), no requiere edición quirúrgica.
export async function guardarLicor({ key, name, color }, { keyOriginal } = {}) {
	const actuales = await leerLicores();
	const nuevo = { ...actuales };
	if (keyOriginal && keyOriginal !== key) {
		delete nuevo[keyOriginal];
	}
	nuevo[key] = { name, color };
	fs.writeFileSync(RUTA_LICOURS, generarLicoursJs(nuevo), "utf-8");
}

export async function eliminarLicor(key) {
	const actuales = await leerLicores();
	const nuevo = { ...actuales };
	delete nuevo[key];
	fs.writeFileSync(RUTA_LICOURS, generarLicoursJs(nuevo), "utf-8");
}
