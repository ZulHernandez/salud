import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ROOT, RUTA_DRINKS, slugify } from "./lib/util.mjs";
import { leerLicores, validarLicor, guardarLicor, eliminarLicor } from "./lib/licores.mjs";
import {
	leerGlassware,
	listarVasos,
	listarToppings,
	validarVaso,
	guardarVaso,
	eliminarVaso,
	guardarTopping,
	eliminarTopping,
} from "./lib/glassware.mjs";
import {
	leerTragos,
	validarTrago,
	guardarTrago,
	eliminarTrago,
	cascadarRenombreLicor,
	cascadarRenombreVaso,
} from "./lib/drinks.mjs";
import { correrBuild } from "./lib/build.mjs";
import { tragosQueUsanLicor, tragosQueUsanVaso, tragosQueUsanTopping } from "./lib/uso.mjs";
import { toSnakeKey } from "./lib/util.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIR_PUBLIC = path.join(__dirname, "public");
const PUERTO = process.env.PORT || 5050;

function enviarJson(res, status, data) {
	const body = JSON.stringify(data);
	res.writeHead(status, {
		"Content-Type": "application/json; charset=utf-8",
		"Content-Length": Buffer.byteLength(body),
	});
	res.end(body);
}

function leerBodyJson(req) {
	return new Promise((resolve, reject) => {
		let data = "";
		req.on("data", (chunk) => {
			data += chunk;
			if (data.length > 30 * 1024 * 1024) {
				reject(new Error("Body demasiado grande"));
				req.destroy();
			}
		});
		req.on("end", () => {
			if (!data) return resolve({});
			try {
				resolve(JSON.parse(data));
			} catch (e) {
				reject(e);
			}
		});
		req.on("error", reject);
	});
}

const TIPOS_MIME = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".svg": "image/svg+xml",
	".json": "application/json; charset=utf-8",
};

function servirArchivoEstatico(res, rutaAbsoluta) {
	if (!fs.existsSync(rutaAbsoluta) || !fs.statSync(rutaAbsoluta).isFile()) {
		res.writeHead(404);
		res.end("No encontrado");
		return;
	}
	const ext = path.extname(rutaAbsoluta);
	res.writeHead(200, { "Content-Type": TIPOS_MIME[ext] || "application/octet-stream" });
	fs.createReadStream(rutaAbsoluta).pipe(res);
}

async function construirCatalogo() {
	const [licores, glassware] = await Promise.all([leerLicores(), leerGlassware()]);
	return {
		licores: Object.entries(licores).map(([key, v]) => ({ key, name: v.name, color: v.color })),
		vasos: listarVasos(glassware),
		toppings: listarToppings(glassware),
		tragos: leerTragos(),
	};
}

async function manejarApi(req, res, url) {
	const partes = url.pathname.replace(/^\/api\//, "").split("/").filter(Boolean);
	const recurso = partes[0];
	const keyParam = partes[1] ? decodeURIComponent(partes[1]) : null;

	try {
		if (req.method === "GET" && recurso === "catalogo") {
			return enviarJson(res, 200, await construirCatalogo());
		}

		if (req.method === "GET" && recurso === "asset") {
			const specifier = url.searchParams.get("path");
			if (!specifier) return enviarJson(res, 400, { error: "Falta ?path=" });
			const absoluto = path.resolve(ROOT, "src/utils", specifier);
			if (!absoluto.startsWith(path.join(ROOT, "src/assets"))) {
				return enviarJson(res, 400, { error: "Ruta inválida" });
			}
			return servirArchivoEstatico(res, absoluto);
		}

		// ---- LICORES ----
		if (recurso === "licores" && req.method === "POST") {
			const body = await leerBodyJson(req);
			const key = (body.key || "").trim();
			const name = (body.name || "").trim();
			const color = (body.color || "").trim();
			const errores = validarLicor({ key, name, color });
			if (errores.length) return enviarJson(res, 400, { errores });

			const licoresActuales = await leerLicores();
			const keyOriginal = body.keyOriginal || null;
			if (keyOriginal && keyOriginal !== key && licoresActuales[key]) {
				return enviarJson(res, 409, { errores: [`Ya existe un licor llamado "${key}".`] });
			} else if (!keyOriginal && licoresActuales[key]) {
				return enviarJson(res, 409, { errores: [`Ya existe un licor llamado "${key}".`] });
			}

			// Renombrar actualiza solo -sin pedir confirmación-: se propaga a
			// todos los tragos que ya lo usaban antes de reescribir
			// licours.js con la clave nueva. La única alerta que existe es
			// al BORRAR (ver DELETE más abajo).
			if (keyOriginal && keyOriginal !== key) {
				cascadarRenombreLicor(keyOriginal, key);
			}
			await guardarLicor({ key, name, color }, { keyOriginal });
			const build = await correrBuild();
			return enviarJson(res, 200, { ok: true, build, catalogo: await construirCatalogo() });
		}

		if (recurso === "licores" && req.method === "DELETE") {
			const tragos = leerTragos();
			const enUso = tragosQueUsanLicor(tragos, keyParam);
			if (enUso.length) {
				return enviarJson(res, 409, {
					errores: [`No se puede borrar: lo usan ${enUso.join(", ")}.`],
				});
			}
			await eliminarLicor(keyParam);
			const build = await correrBuild();
			return enviarJson(res, 200, { ok: true, build, catalogo: await construirCatalogo() });
		}

		// ---- VASOS ----
		if (recurso === "vasos" && req.method === "POST") {
			const body = await leerBodyJson(req);
			const key = (body.key || "").trim();
			const keyOriginal = body.keyOriginal || null;
			const errores = validarVaso(
				{
					key,
					fillBlackSvg: body.fillBlackSvg,
					fillWhiteSvg: body.fillWhiteSvg,
					emptySvg: body.emptySvg,
					liquid: body.liquid,
				},
				{ esNuevo: !keyOriginal },
			);
			if (errores.length) return enviarJson(res, 400, { errores });

			const glassware = await leerGlassware();
			if (keyOriginal && keyOriginal !== key && glassware[key]) {
				return enviarJson(res, 409, { errores: [`Ya existe un vaso llamado "${key}".`] });
			} else if (!keyOriginal && glassware[key]) {
				return enviarJson(res, 409, { errores: [`Ya existe un vaso llamado "${key}".`] });
			}

			// Renombrar actualiza solo -sin pedir confirmación-: se propaga a
			// todos los tragos que ya lo usaban (incluido el arreglo legado
			// `let vaso = [...]`) antes de reescribir glassware.js con la
			// clave nueva. La única alerta que existe es al BORRAR (ver
			// DELETE más abajo).
			if (keyOriginal && keyOriginal !== key) {
				cascadarRenombreVaso(keyOriginal, key);
			}
			await guardarVaso({
				key,
				keyOriginal,
				fillBlackSvg: body.fillBlackSvg || null,
				fillWhiteSvg: body.fillWhiteSvg || null,
				emptySvg: body.emptySvg || null,
				liquid: body.liquid,
			});
			const build = await correrBuild();
			return enviarJson(res, 200, { ok: true, build, catalogo: await construirCatalogo() });
		}

		if (recurso === "vasos" && req.method === "DELETE") {
			const tragos = leerTragos();
			const enUso = tragosQueUsanVaso(tragos, keyParam);
			if (enUso.length) {
				return enviarJson(res, 409, {
					errores: [`No se puede borrar: lo usan ${enUso.join(", ")}.`],
				});
			}
			await eliminarVaso(keyParam);
			const build = await correrBuild();
			return enviarJson(res, 200, { ok: true, build, catalogo: await construirCatalogo() });
		}

		// ---- TOPPINGS ----
		if (recurso === "toppings" && req.method === "POST") {
			const body = await leerBodyJson(req);
			const name = (body.name || "").trim();
			const keyOriginal = body.keyOriginal || null;
			if (!name) return enviarJson(res, 400, { errores: ["El nombre no puede estar vacío."] });
			if (!keyOriginal && !body.iconSvg) {
				return enviarJson(res, 400, { errores: ["Falta el ícono SVG."] });
			}

			const glassware = await leerGlassware();
			const toppingsActuales = listarToppings(glassware);
			if (!keyOriginal && toppingsActuales.some((t) => t.name.toLowerCase() === name.toLowerCase())) {
				return enviarJson(res, 409, { errores: [`Ya existe un topping llamado "${name}".`] });
			}
			let key = keyOriginal;
			if (!key) {
				const usados = new Set(toppingsActuales.map((t) => t.key));
				const base = toSnakeKey(name);
				let candidato = base;
				let n = 2;
				while (usados.has(candidato)) {
					candidato = `${base}_${n}`;
					n++;
				}
				key = candidato;
			}

			await guardarTopping({ key, keyOriginal, name, iconSvg: body.iconSvg || null });
			const build = await correrBuild();
			return enviarJson(res, 200, { ok: true, build, catalogo: await construirCatalogo() });
		}

		if (recurso === "toppings" && req.method === "DELETE") {
			const tragos = leerTragos();
			const enUso = tragosQueUsanTopping(tragos, keyParam);
			if (enUso.length) {
				return enviarJson(res, 409, {
					errores: [`No se puede borrar: lo usan ${enUso.join(", ")}.`],
				});
			}
			await eliminarTopping(keyParam);
			const build = await correrBuild();
			return enviarJson(res, 200, { ok: true, build, catalogo: await construirCatalogo() });
		}

		// ---- TRAGOS ----
		if (recurso === "tragos" && req.method === "POST") {
			const body = await leerBodyJson(req);
			const glassware = await leerGlassware();
			const licours = await leerLicores();
			const datos = {
				key: (body.key || "").trim(),
				vasoKey: body.vasoKey,
				ingredients: body.ingredients || [],
				ganishKeys: body.ganishKeys || [],
				unity: (body.unity || "ml").trim(),
				infoAli: body.infoAli || {},
				preparacion: body.preparacion || [],
				servir: body.servir || [],
				adorno: body.adorno || [],
				historia: body.historia || [],
				nutricion: body.nutricion || [],
				referencias: body.referencias || [],
				mixColor: body.mixColor,
			};
			const errores = validarTrago(datos, { glassware, licours });
			if (errores.length) return enviarJson(res, 400, { errores });

			const keyOriginal = body.keyOriginal || null;
			const tragosActuales = leerTragos();
			if (!keyOriginal && tragosActuales[datos.key]) {
				return enviarJson(res, 409, { errores: [`Ya existe un trago llamado "${datos.key}".`] });
			}

			guardarTrago(datos, { keyOriginal });
			const build = await correrBuild();
			if (!build.ok) {
				return enviarJson(res, 500, {
					errores: ["El trago se escribió pero la validación final falló:", build.stderr],
				});
			}
			return enviarJson(res, 200, { ok: true, build, catalogo: await construirCatalogo() });
		}

		if (recurso === "tragos" && req.method === "DELETE") {
			eliminarTrago(keyParam);
			const build = await correrBuild();
			return enviarJson(res, 200, { ok: true, build, catalogo: await construirCatalogo() });
		}

		enviarJson(res, 404, { error: "Ruta no encontrada" });
	} catch (err) {
		console.error(err);
		enviarJson(res, 500, { errores: [err.message] });
	}
}

const server = http.createServer(async (req, res) => {
	const url = new URL(req.url, `http://${req.headers.host}`);

	if (url.pathname.startsWith("/api/")) {
		return manejarApi(req, res, url);
	}

	let rel = url.pathname === "/" ? "/index.html" : url.pathname;
	rel = rel.replace(/^\/+/, "");
	servirArchivoEstatico(res, path.join(DIR_PUBLIC, rel));
});

server.listen(PUERTO, () => {
	console.log(`\n¡Salud! Inventario corriendo en http://localhost:${PUERTO}\n`);
	console.log(`Editando directamente: ${path.relative(ROOT, RUTA_DRINKS)} y archivos de src/utils/*\n`);
});
