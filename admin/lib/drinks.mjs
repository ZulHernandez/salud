import fs from "node:fs";
import { RUTA_DRINKS, RUTA_DRINKS_JSON, jsStr, HEX_COLOR_RE } from "./util.mjs";
import { tragosQueUsanLicor, tragosQueUsanVaso } from "./uso.mjs";

export function leerTragos() {
	if (!fs.existsSync(RUTA_DRINKS_JSON)) return {};
	return JSON.parse(fs.readFileSync(RUTA_DRINKS_JSON, "utf-8"));
}

function encontrarCierre(source, posApertura, abre = "{", cierra = "}") {
	let profundidad = 0;
	let enString = null;
	for (let i = posApertura; i < source.length; i++) {
		const c = source[i];
		if (enString) {
			if (c === "\\") {
				i++;
				continue;
			}
			if (c === enString) enString = null;
			continue;
		}
		if (c === '"' || c === "'" || c === "`") {
			enString = c;
			continue;
		}
		if (c === abre) profundidad++;
		else if (c === cierra) {
			profundidad--;
			if (profundidad === 0) return i;
		}
	}
	throw new Error("No se encontró el cierre del bloque (símbolos desbalanceados).");
}

function localizarEntrada(source, key) {
	const marcador = `\n\t${jsStr(key)}: {`;
	const idx = source.indexOf(marcador);
	if (idx === -1) return null;
	const posApertura = idx + marcador.length - 1;
	const posCierre = encontrarCierre(source, posApertura);
	let fin = posCierre + 1;
	if (source[fin] === ",") fin++;
	if (source[fin] === "\n") fin++;
	return { inicio: idx + 1, fin };
}

function localizarCierreGlobal(source) {
	const marcador = "const drinks = {";
	const idx = source.indexOf(marcador);
	if (idx === -1) throw new Error('No se encontró "const drinks = {" en drinks.js');
	const posApertura = idx + marcador.length - 1;
	const posCierre = encontrarCierre(source, posApertura);
	return posCierre;
}

function generarBloqueTrago({
	key,
	vasoKey,
	ingredients,
	ganishKeys,
	unity,
	infoAli,
	preparacion,
	servir,
	adorno,
	historia,
	nutricion,
	referencias,
	mixColor,
}) {
	const l = [];
	l.push(`\t${jsStr(key)}: {`);
	l.push(`\t\tname: ${jsStr(key)},`);
	l.push("\t\tglass: {");
	l.push(`\t\t\tname: ${jsStr(vasoKey)},`);
	l.push(`\t\t\tglass: glassware[${jsStr(vasoKey)}],`);
	l.push("\t\t},");
	l.push("\t\tingredients: [");
	for (const ing of ingredients) {
		const chill = ing.chill ? ", chill: true" : "";
		l.push(
			`\t\t\t{ alcohol: licours[${jsStr(ing.alcohol)}], quantity: ${ing.quantity}${chill} },`,
		);
	}
	l.push("\t\t],");
	l.push("\t\tganish: [");
	for (const gKey of ganishKeys) {
		l.push(`\t\t\tglassware[${jsStr(vasoKey)}].ganish.${gKey},`);
	}
	l.push("\t\t],");
	l.push(`\t\tunity: ${jsStr(unity)},`);
	l.push("\t\tinfoAli: {");
	l.push(`\t\t\tcalories: ${infoAli.calories == null ? "null" : infoAli.calories},`);
	l.push(`\t\t\talcVol: ${infoAli.alcVol == null ? "null" : infoAli.alcVol},`);
	l.push("\t\t},");

	const listaDeTexto = (campo, valores) => {
		l.push(`\t\t${campo}: [`);
		for (const v of valores) l.push(`\t\t\t${jsStr(v)},`);
		l.push("\t\t],");
	};
	listaDeTexto("preparacion", preparacion);
	listaDeTexto("servir", servir);
	listaDeTexto("adorno", adorno);
	listaDeTexto("historia", historia);
	listaDeTexto("nutricion", nutricion);

	l.push("\t\treferencias: [");
	for (const ref of referencias) {
		l.push(`\t\t\t{ texto: ${jsStr(ref.texto)}, url: ${ref.url ? jsStr(ref.url) : "null"} },`);
	}
	l.push("\t\t],");
	l.push(`\t\tmix_color: ${jsStr(mixColor)},`);
	l.push("\t},\n");
	return l.join("\n");
}

export function validarTrago(datos, { glassware, licours }) {
	const errores = [];
	if (!datos.key || !datos.key.trim()) errores.push("El nombre del trago no puede estar vacío.");
	if (!glassware[datos.vasoKey]) errores.push(`El vaso "${datos.vasoKey}" no existe.`);
	if (!Array.isArray(datos.ingredients) || datos.ingredients.length === 0) {
		errores.push("Agrega al menos un ingrediente.");
	} else {
		datos.ingredients.forEach((ing, i) => {
			if (!licours[ing.alcohol]) errores.push(`Ingrediente ${i + 1}: el licor "${ing.alcohol}" no existe.`);
			if (typeof ing.quantity !== "number" || ing.quantity <= 0) {
				errores.push(`Ingrediente ${i + 1}: la cantidad debe ser un número mayor a 0.`);
			}
		});
	}
	if (!Array.isArray(datos.ganishKeys)) errores.push("Las guarniciones deben ser una lista.");
	else if (glassware[datos.vasoKey]) {
		for (const gKey of datos.ganishKeys) {
			if (!glassware[datos.vasoKey].ganish?.[gKey]) {
				errores.push(`La guarnición "${gKey}" no existe.`);
			}
		}
	}
	if (!datos.unity || !datos.unity.trim()) errores.push("Falta la unidad (ej. ml).");
	if (datos.infoAli?.calories != null && typeof datos.infoAli.calories !== "number") {
		errores.push("Las calorías deben ser un número.");
	}
	if (datos.infoAli?.alcVol != null && typeof datos.infoAli.alcVol !== "number") {
		errores.push("El % de alcohol debe ser un número.");
	}
	if (!datos.mixColor || !HEX_COLOR_RE.test(datos.mixColor)) {
		errores.push('El color debe ser un hex de 6 dígitos (ej. "#AABBCC").');
	}
	return errores;
}

export function guardarTrago(datos, { keyOriginal } = {}) {
	let source = fs.readFileSync(RUTA_DRINKS, "utf-8");
	const bloque = generarBloqueTrago({
		key: datos.key,
		vasoKey: datos.vasoKey,
		ingredients: datos.ingredients,
		ganishKeys: datos.ganishKeys,
		unity: datos.unity,
		infoAli: datos.infoAli,
		preparacion: datos.preparacion,
		servir: datos.servir,
		adorno: datos.adorno,
		historia: datos.historia,
		nutricion: datos.nutricion,
		referencias: datos.referencias,
		mixColor: datos.mixColor,
	});

	if (keyOriginal) {
		const entradaVieja = localizarEntrada(source, keyOriginal);
		if (entradaVieja) {
			source = source.slice(0, entradaVieja.inicio) + bloque + source.slice(entradaVieja.fin);
			fs.writeFileSync(RUTA_DRINKS, source, "utf-8");
			return;
		}
	}

	const entradaExistente = localizarEntrada(source, datos.key);
	if (entradaExistente) {
		source =
			source.slice(0, entradaExistente.inicio) + bloque + source.slice(entradaExistente.fin);
	} else {
		const posCierreGlobal = localizarCierreGlobal(source);
		source = source.slice(0, posCierreGlobal) + bloque + source.slice(posCierreGlobal);
	}
	fs.writeFileSync(RUTA_DRINKS, source, "utf-8");
}

// Reemplaza TODAS las ocurrencias de un string literal (ya escrito tal
// cual con jsStr, comillas incluidas) dentro de un tramo de texto. No es
// una regex -los nombres de licores/vasos pueden traer paréntesis,
// signos, etc.-, así que se usa split/join, seguro para cualquier
// contenido.
function reemplazarLiteral(texto, buscar, reemplazar) {
	return texto.split(buscar).join(reemplazar);
}

// Ubica el arreglo legado `let vaso = [...]` (ver drinks.js: las primeras
// recetas referencian su vaso por posición en este arreglo en vez de
// directo por nombre). Devuelve null si no existe -por ejemplo, en un
// drinks.js que ya no lo tenga-.
function ubicarArrayVasoLegado(source) {
	const marcador = "let vaso = [";
	const idx = source.indexOf(marcador);
	if (idx === -1) return null;
	const posApertura = idx + marcador.length - 1;
	const posCierre = encontrarCierre(source, posApertura, "[", "]");
	return { inicio: posApertura, fin: posCierre + 1 };
}

// Renombra un licor en TODOS los tragos que lo usan, legados (vía el
// ingrediente directo, que nunca pasó por el arreglo `vaso`) o nuevos. Se
// corre ANTES de reescribir licours.js con la nueva clave, para que
// drinks.js nunca quede apuntando a una clave que ya no existe.
export function cascadarRenombreLicor(oldKey, newKey) {
	if (oldKey === newKey) return;
	const tragos = leerTragos();
	const afectados = tragosQueUsanLicor(tragos, oldKey);
	if (afectados.length === 0) return;

	let source = fs.readFileSync(RUTA_DRINKS, "utf-8");
	const buscar = `licours[${jsStr(oldKey)}]`;
	const reemplazar = `licours[${jsStr(newKey)}]`;

	for (const key of afectados) {
		const entrada = localizarEntrada(source, key);
		if (!entrada) continue; // no debería pasar, pero no es motivo para tronar
		const bloqueViejo = source.slice(entrada.inicio, entrada.fin);
		const bloqueNuevo = reemplazarLiteral(bloqueViejo, buscar, reemplazar);
		source = source.slice(0, entrada.inicio) + bloqueNuevo + source.slice(entrada.fin);
	}
	fs.writeFileSync(RUTA_DRINKS, source, "utf-8");
}

// Igual que el anterior, pero para vasos: cubre tanto las recetas legadas
// (editando el string dentro del arreglo `let vaso = [...]`, que cascada
// solo a cualquier receta que lo referencie por posición) como las
// agregadas por la herramienta (que referencian glassware[...] directo).
export function cascadarRenombreVaso(oldKey, newKey) {
	if (oldKey === newKey) return;
	const tragos = leerTragos();
	const afectados = tragosQueUsanVaso(tragos, oldKey);

	let source = fs.readFileSync(RUTA_DRINKS, "utf-8");

	const arrayVaso = ubicarArrayVasoLegado(source);
	if (arrayVaso) {
		const tramoViejo = source.slice(arrayVaso.inicio, arrayVaso.fin);
		const tramoNuevo = reemplazarLiteral(tramoViejo, jsStr(oldKey), jsStr(newKey));
		source = source.slice(0, arrayVaso.inicio) + tramoNuevo + source.slice(arrayVaso.fin);
	}

	const buscarGlass = `glassware[${jsStr(oldKey)}]`;
	const reemplazarGlass = `glassware[${jsStr(newKey)}]`;
	const buscarName = `name: ${jsStr(oldKey)}`;
	const reemplazarName = `name: ${jsStr(newKey)}`;

	for (const key of afectados) {
		const entrada = localizarEntrada(source, key);
		if (!entrada) continue;
		let bloqueNuevo = source.slice(entrada.inicio, entrada.fin);
		bloqueNuevo = reemplazarLiteral(bloqueNuevo, buscarGlass, reemplazarGlass);
		bloqueNuevo = reemplazarLiteral(bloqueNuevo, buscarName, reemplazarName);
		source = source.slice(0, entrada.inicio) + bloqueNuevo + source.slice(entrada.fin);
	}
	fs.writeFileSync(RUTA_DRINKS, source, "utf-8");
}

export function eliminarTrago(key) {
	let source = fs.readFileSync(RUTA_DRINKS, "utf-8");
	const entrada = localizarEntrada(source, key);
	if (!entrada) throw new Error(`No encontré el trago "${key}" en drinks.js`);
	source = source.slice(0, entrada.inicio) + source.slice(entrada.fin);
	fs.writeFileSync(RUTA_DRINKS, source, "utf-8");
}
