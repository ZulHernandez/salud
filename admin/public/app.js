/* Herramienta local de inventario para el catálogo de ¡Salud!.
 * Vanilla JS, sin build: se sirve tal cual desde admin/server.mjs.
 */

let catalogo = { licores: [], vasos: [], toppings: [], tragos: {} };
let tabActivo = "tragos";
let seleccionActual = null; // key del item en edición, o null (form vacío / nuevo)

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function escapeHtml(s) {
	return String(s ?? "").replace(/[&<>"']/g, (c) => ({
		"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
	})[c]);
}

function assetUrl(specifier) {
	return `/api/asset?path=${encodeURIComponent(specifier)}`;
}

function mostrarToast(mensaje, tipo = "") {
	const t = $("#toast");
	t.textContent = mensaje;
	t.className = `toast ${tipo}`;
	t.hidden = false;
	clearTimeout(mostrarToast._t);
	mostrarToast._t = setTimeout(() => { t.hidden = true; }, 4000);
}

async function api(path, options) {
	const res = await fetch(`/api/${path}`, {
		headers: { "Content-Type": "application/json" },
		...options,
	});
	const data = await res.json().catch(() => ({}));
	if (!res.ok) {
		const e = new Error((data.errores || ["Error desconocido"]).join(" "));
		e.errores = data.errores || [e.message];
		throw e;
	}
	return data;
}

async function cargarCatalogo() {
	catalogo = await api("catalogo");
	renderContadores();
	renderLista();
}

function renderContadores() {
	$("#count-tragos").textContent = Object.keys(catalogo.tragos).length;
	$("#count-vasos").textContent = catalogo.vasos.length;
	$("#count-licores").textContent = catalogo.licores.length;
	$("#count-toppings").textContent = catalogo.toppings.length;
}

// ---------- Lista ----------

// Collator compartido: mismo criterio de orden (alfabético, sensible a
// acentos/mayúsculas de forma laxa) en la lista lateral y en los combo
// box del formulario de trago (vaso, licor por ingrediente, guarniciones).
const collatorEs = new Intl.Collator("es", { numeric: true, sensitivity: "base" });

function ordenarPorNombre(items, obtenerNombre = (i) => i.name || i.key) {
	return [...items].sort((a, b) => collatorEs.compare(obtenerNombre(a), obtenerNombre(b)));
}

function itemsDeTab() {
	const q = ($("#buscador").value || "").toLowerCase().trim();
	let items;
	if (tabActivo === "tragos") {
		items = Object.entries(catalogo.tragos).map(([key, t]) => ({ key, ...t }));
	} else {
		items = catalogo[tabActivo];
	}
	if (q) items = items.filter((i) => (i.name || i.key).toLowerCase().includes(q));
	return ordenarPorNombre(items);
}

function renderLista() {
	const cont = $("#lista");
	const items = itemsDeTab();
	if (items.length === 0) {
		cont.innerHTML = `<p style="padding:1.5rem;color:var(--gris)">Nada todavía.</p>`;
		return;
	}
	cont.innerHTML = items.map((item) => renderFilaLista(item)).join("");
	$$(".item-lista").forEach((el) => {
		el.addEventListener("click", (ev) => {
			if (ev.target.closest(".item-lista-borrar")) return;
			abrirForm(tabActivo, el.dataset.key);
		});
	});
	$$(".item-lista-borrar").forEach((btn) => {
		btn.addEventListener("click", (ev) => {
			ev.stopPropagation();
			borrarItem(tabActivo, btn.closest(".item-lista").dataset.key);
		});
	});
}

function renderFilaLista(item) {
	const seleccionado = item.key === seleccionActual ? "seleccionado" : "";
	let swatch = "";
	let sub = "";
	if (tabActivo === "licores") {
		swatch = `<span class="item-lista-swatch" style="background:${item.color}"></span>`;
		sub = item.color;
	} else if (tabActivo === "vasos") {
		swatch = `<img class="item-lista-swatch" src="${assetUrl(item.empty)}" alt="" />`;
	} else if (tabActivo === "toppings") {
		swatch = `<img class="item-lista-swatch" src="${assetUrl(item.icon)}" alt="" />`;
	} else if (tabActivo === "tragos") {
		swatch = `<span class="item-lista-swatch" style="background:${item.mix_color || "#ccc"}"></span>`;
		sub = item.glass || "";
	}
	return `
		<div class="item-lista ${seleccionado}" data-key="${escapeHtml(item.key)}">
			${swatch}
			<div class="item-lista-info">
				<div class="item-lista-nombre">${escapeHtml(item.name || item.key)}</div>
				${sub ? `<div class="item-lista-sub">${escapeHtml(sub)}</div>` : ""}
			</div>
			<button class="item-lista-borrar" title="Borrar">✕</button>
		</div>`;
}

$("#buscador").addEventListener("input", renderLista);

// ---------- Tabs ----------

$("#tabs").addEventListener("click", (ev) => {
	const btn = ev.target.closest("button[data-tab]");
	if (!btn) return;
	tabActivo = btn.dataset.tab;
	$$("#tabs button").forEach((b) => b.classList.toggle("activo", b === btn));
	seleccionActual = null;
	$("#buscador").value = "";
	renderLista();
	mostrarFormVacio();
});

$("#btn-nuevo").addEventListener("click", () => abrirForm(tabActivo, null));

function mostrarFormVacio() {
	$("#form-vacio").hidden = false;
	$$("#panel-form form").forEach((f) => (f.hidden = true));
}

function abrirForm(tipo, key) {
	seleccionActual = key;
	renderLista();
	$("#form-vacio").hidden = true;
	$$("#panel-form form").forEach((f) => (f.hidden = true));
	if (tipo === "licores") renderFormLicor(key);
	else if (tipo === "vasos") renderFormVaso(key);
	else if (tipo === "toppings") renderFormTopping(key);
	else if (tipo === "tragos") renderFormTrago(key);
}

async function borrarItem(tipo, key) {
	if (!confirm(`¿Borrar "${key}" de forma permanente?`)) return;
	try {
		await api(`${tipo}/${encodeURIComponent(key)}`, { method: "DELETE" });
		mostrarToast("Borrado.", "exito");
		if (seleccionActual === key) {
			seleccionActual = null;
			mostrarFormVacio();
		}
		await cargarCatalogo();
	} catch (e) {
		mostrarToast(e.message, "error");
	}
}

function mostrarErrores(form, errores) {
	let box = form.querySelector(".errores");
	if (!box) {
		box = document.createElement("div");
		box.className = "errores";
		form.prepend(box);
	}
	box.innerHTML = `<strong>Revisa esto:</strong><ul>${errores.map((e) => `<li>${escapeHtml(e)}</li>`).join("")}</ul>`;
}
function limpiarErrores(form) {
	form.querySelector(".errores")?.remove();
}

function leerSvgComoTexto(input) {
	return new Promise((resolve) => {
		const f = input.files?.[0];
		if (!f) return resolve(null);
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result);
		reader.readAsText(f);
	});
}

// ---------- Licores ----------

function renderFormLicor(key) {
	const form = $("#form-licor");
	form.hidden = false;
	const data = key ? catalogo.licores.find((l) => l.key === key) : { name: "", color: "#aaaaaa" };
	form.innerHTML = `
		<h2>${key ? "Editar licor" : "Nuevo licor"}</h2>
		<div class="campo">
			<label>Nombre</label>
			<input type="text" name="name" value="${escapeHtml(data.name)}" placeholder="ej. gin" required />
			<div class="campo-ayuda">Esta es también la clave interna: cambiarla equivale a renombrarlo.</div>
		</div>
		<div class="campo">
			<label>Color</label>
			<div class="campo-color-input">
				<input type="color" name="color" value="${data.color}" />
				<input type="text" name="colorTexto" value="${data.color}" />
			</div>
		</div>
		<div class="form-acciones">
			<button type="submit" class="boton boton--primario">Guardar</button>
			${key ? `<button type="button" class="boton boton--peligro" data-borrar>Borrar</button>` : ""}
		</div>
	`;
	const colorPicker = form.querySelector('[name="color"]');
	const colorTexto = form.querySelector('[name="colorTexto"]');
	colorPicker.addEventListener("input", () => (colorTexto.value = colorPicker.value));
	colorTexto.addEventListener("input", () => {
		if (/^#[0-9a-fA-F]{6}$/.test(colorTexto.value)) colorPicker.value = colorTexto.value;
	});
	form.querySelector("[data-borrar]")?.addEventListener("click", () => borrarItem("licores", key));

	form.onsubmit = async (ev) => {
		ev.preventDefault();
		limpiarErrores(form);
		const fd = new FormData(form);
		const payload = {
			key: fd.get("name").trim(),
			name: fd.get("name").trim(),
			color: fd.get("colorTexto").trim(),
			keyOriginal: key || undefined,
		};
		try {
			await api("licores", { method: "POST", body: JSON.stringify(payload) });
			mostrarToast("Licor guardado.", "exito");
			seleccionActual = payload.key;
			await cargarCatalogo();
			abrirForm("licores", payload.key);
		} catch (e) {
			mostrarErrores(form, e.errores || [e.message]);
		}
	};
}

// ---------- Vasos ----------

function renderFormVaso(key) {
	const form = $("#form-vaso");
	form.hidden = false;
	const data = key
		? catalogo.vasos.find((v) => v.key === key)
		: { key: "", fillBlack: null, fillWhite: null, empty: null, liquid: { path: "", width: "", height: "", marginTop: "" } };

	form.innerHTML = `
		<h2>${key ? "Editar vaso" : "Nuevo vaso"}</h2>
		<div class="campo">
			<label>Nombre</label>
			<input type="text" name="key" value="${escapeHtml(data.key)}" placeholder="ej. rocks" required />
		</div>
		<div class="campo">
			<label>Íconos SVG ${key ? "(deja en blanco para no cambiar uno)" : "(los 3 son obligatorios)"}</label>
			<div class="grupo-iconos">
				${["fillBlack", "fillWhite", "empty"].map((campo) => `
					<div>
						<div class="svg-preview" data-preview="${campo}">
							${data[campo] ? `<img src="${assetUrl(data[campo])}" alt="" />` : ""}
						</div>
						<input type="file" accept=".svg,image/svg+xml" name="${campo}File" data-icon="${campo}" />
						<div class="campo-ayuda">${{ fillBlack: "relleno negro", fillWhite: "relleno blanco", empty: "vacío" }[campo]}</div>
					</div>
				`).join("")}
			</div>
		</div>
		<div class="seccion-titulo">Forma del líquido (overlay SVG)</div>
		<div class="campo">
			<label>Path (atributo "d" del SVG)</label>
			<textarea name="path" required>${escapeHtml(data.liquid.path)}</textarea>
		</div>
		<div class="campo-fila">
			<div class="campo"><label>Ancho</label><input type="text" name="width" value="${escapeHtml(data.liquid.width)}" placeholder="92px" required /></div>
			<div class="campo"><label>Alto</label><input type="text" name="height" value="${escapeHtml(data.liquid.height)}" placeholder="113px" required /></div>
			<div class="campo"><label>Margen superior</label><input type="text" name="marginTop" value="${escapeHtml(data.liquid.marginTop)}" placeholder="20px" required /></div>
		</div>
		<div class="form-acciones">
			<button type="submit" class="boton boton--primario">Guardar</button>
			${key ? `<button type="button" class="boton boton--peligro" data-borrar>Borrar</button>` : ""}
		</div>
	`;

	["fillBlack", "fillWhite", "empty"].forEach((campo) => {
		form.querySelector(`[data-icon="${campo}"]`).addEventListener("change", async (ev) => {
			const texto = await leerSvgComoTexto(ev.target);
			const prev = form.querySelector(`[data-preview="${campo}"]`);
			prev.innerHTML = texto || "";
		});
	});
	form.querySelector("[data-borrar]")?.addEventListener("click", () => borrarItem("vasos", key));

	form.onsubmit = async (ev) => {
		ev.preventDefault();
		limpiarErrores(form);
		const fd = new FormData(form);
		const [fillBlackSvg, fillWhiteSvg, emptySvg] = await Promise.all([
			leerSvgComoTexto(form.querySelector('[data-icon="fillBlack"]')),
			leerSvgComoTexto(form.querySelector('[data-icon="fillWhite"]')),
			leerSvgComoTexto(form.querySelector('[data-icon="empty"]')),
		]);
		const payload = {
			key: fd.get("key").trim(),
			keyOriginal: key || undefined,
			fillBlackSvg, fillWhiteSvg, emptySvg,
			liquid: {
				path: fd.get("path").trim(),
				width: fd.get("width").trim(),
				height: fd.get("height").trim(),
				marginTop: fd.get("marginTop").trim(),
			},
		};
		try {
			await api("vasos", { method: "POST", body: JSON.stringify(payload) });
			mostrarToast("Vaso guardado.", "exito");
			seleccionActual = payload.key;
			await cargarCatalogo();
			abrirForm("vasos", payload.key);
		} catch (e) {
			mostrarErrores(form, e.errores || [e.message]);
		}
	};
}

// ---------- Toppings ----------

function renderFormTopping(key) {
	const form = $("#form-topping");
	form.hidden = false;
	const data = key ? catalogo.toppings.find((t) => t.key === key) : { name: "", icon: null };

	form.innerHTML = `
		<h2>${key ? "Editar topping" : "Nuevo topping"}</h2>
		<div class="campo">
			<label>Nombre</label>
			<input type="text" name="name" value="${escapeHtml(data.name)}" placeholder="ej. lima" required />
		</div>
		<div class="campo">
			<label>Ícono SVG ${key ? "(deja en blanco para no cambiarlo)" : ""}</label>
			<div class="svg-preview" data-preview="icon">${data.icon ? `<img src="${assetUrl(data.icon)}" alt="" />` : ""}</div>
			<input type="file" accept=".svg,image/svg+xml" data-icon="icon" />
		</div>
		<div class="form-acciones">
			<button type="submit" class="boton boton--primario">Guardar</button>
			${key ? `<button type="button" class="boton boton--peligro" data-borrar>Borrar</button>` : ""}
		</div>
	`;
	form.querySelector('[data-icon="icon"]').addEventListener("change", async (ev) => {
		const texto = await leerSvgComoTexto(ev.target);
		form.querySelector('[data-preview="icon"]').innerHTML = texto || "";
	});
	form.querySelector("[data-borrar]")?.addEventListener("click", () => borrarItem("toppings", key));

	form.onsubmit = async (ev) => {
		ev.preventDefault();
		limpiarErrores(form);
		const fd = new FormData(form);
		const iconSvg = await leerSvgComoTexto(form.querySelector('[data-icon="icon"]'));
		const payload = { name: fd.get("name").trim(), iconSvg, keyOriginal: key || undefined };
		try {
			await api("toppings", { method: "POST", body: JSON.stringify(payload) });
			mostrarToast("Topping guardado.", "exito");
			await cargarCatalogo();
			mostrarFormVacio();
			seleccionActual = null;
		} catch (e) {
			mostrarErrores(form, e.errores || [e.message]);
		}
	};
}

// ---------- Listas dinámicas genéricas (arreglos de texto) ----------

function crearListaDinamica(container, valoresIniciales, placeholder) {
	function agregarFila(valor = "") {
		const fila = document.createElement("div");
		fila.className = "lista-dinamica-item";
		fila.innerHTML = `<textarea placeholder="${escapeHtml(placeholder)}" rows="2">${escapeHtml(valor)}</textarea><button type="button" class="boton boton--chico">✕</button>`;
		fila.querySelector("button").addEventListener("click", () => fila.remove());
		container.appendChild(fila);
	}
	(valoresIniciales && valoresIniciales.length ? valoresIniciales : []).forEach(agregarFila);
	return {
		agregarFila,
		getValues: () => Array.from(container.querySelectorAll("textarea")).map((t) => t.value.trim()).filter(Boolean),
	};
}

function crearListaReferencias(container, valoresIniciales) {
	function agregarFila(ref = { texto: "", url: "" }) {
		const fila = document.createElement("div");
		fila.className = "fila-referencia";
		fila.innerHTML = `
			<input type="text" placeholder="Texto de la referencia" value="${escapeHtml(ref.texto)}" style="flex:2" />
			<input type="text" placeholder="URL (opcional)" value="${escapeHtml(ref.url || "")}" style="flex:1.5" />
			<button type="button" class="boton boton--chico">✕</button>`;
		fila.querySelector("button").addEventListener("click", () => fila.remove());
		container.appendChild(fila);
	}
	(valoresIniciales && valoresIniciales.length ? valoresIniciales : []).forEach(agregarFila);
	return {
		agregarFila,
		getValues: () =>
			Array.from(container.querySelectorAll(".fila-referencia"))
				.map((fila) => {
					const [texto, url] = fila.querySelectorAll("input");
					return { texto: texto.value.trim(), url: url.value.trim() || null };
				})
				.filter((r) => r.texto),
	};
}

function crearListaIngredientes(container, valoresIniciales) {
	function agregarFila(ing = { alcohol: "", quantity: "", chill: false }) {
		const fila = document.createElement("div");
		fila.className = "fila-ingrediente";
		fila.innerHTML = `
			<div class="orden-botones">
				<button type="button" class="boton boton--chico" data-accion="subir" title="Subir">▲</button>
				<button type="button" class="boton boton--chico" data-accion="bajar" title="Bajar">▼</button>
			</div>
			<select>
				<option value="">— licor —</option>
				${ordenarPorNombre(catalogo.licores).map((l) => `<option value="${escapeHtml(l.key)}" ${l.key === ing.alcohol ? "selected" : ""}>${escapeHtml(l.name)}</option>`).join("")}
			</select>
			<input type="number" min="0" step="0.5" placeholder="cantidad" value="${ing.quantity ?? ""}" />
			<label class="chill"><input type="checkbox" ${ing.chill ? "checked" : ""}/> frío</label>
			<button type="button" class="boton boton--chico" data-accion="borrar">✕</button>`;
		fila.querySelector('[data-accion="subir"]').addEventListener("click", () => {
			const anterior = fila.previousElementSibling;
			if (anterior) container.insertBefore(fila, anterior);
		});
		fila.querySelector('[data-accion="bajar"]').addEventListener("click", () => {
			const siguiente = fila.nextElementSibling;
			if (siguiente) container.insertBefore(siguiente, fila);
		});
		fila.querySelector('[data-accion="borrar"]').addEventListener("click", () => fila.remove());
		container.appendChild(fila);
	}
	(valoresIniciales && valoresIniciales.length ? valoresIniciales : []).forEach(agregarFila);
	return {
		agregarFila,
		getValues: () =>
			Array.from(container.querySelectorAll(".fila-ingrediente"))
				.map((fila) => {
					const select = fila.querySelector("select");
					const num = fila.querySelector("input[type=number]");
					const chill = fila.querySelector("input[type=checkbox]");
					return { alcohol: select.value, quantity: parseFloat(num.value), chill: chill.checked };
				})
				.filter((i) => i.alcohol && !Number.isNaN(i.quantity)),
	};
}

// ---------- Tragos ----------

function renderFormTrago(key) {
	const form = $("#form-trago");
	form.hidden = false;
	const t = key ? catalogo.tragos[key] : null;
	const data = t
		? { ...t, key }
		: {
				key: "", glass: "", ingredients: [], ganish: [], unity: "ml",
				infoAli: { calories: "", alcVol: "" },
				preparacion: [], servir: [], adorno: [], historia: [], nutricion: [], referencias: [],
				mix_color: "#aaaaaa",
			};

	form.innerHTML = `
		<h2>${key ? "Editar trago" : "Nuevo trago"}</h2>
		<div class="campo">
			<label>Nombre</label>
			<input type="text" name="key" value="${escapeHtml(data.key)}" required />
		</div>
		<div class="campo">
			<label>Vaso</label>
			<select name="vasoKey" required>
				<option value="">— selecciona —</option>
				${ordenarPorNombre(catalogo.vasos, (v) => v.key).map((v) => `<option value="${escapeHtml(v.key)}" ${v.key === data.glass ? "selected" : ""}>${escapeHtml(v.key)}</option>`).join("")}
			</select>
		</div>

		<div class="seccion-titulo">Ingredientes</div>
		<div class="campo" id="cont-ingredientes"></div>
		<button type="button" class="boton boton--chico" id="btn-add-ingrediente">+ ingrediente</button>

		<div class="seccion-titulo">Guarniciones</div>
		<div class="campo toppings-checkboxes" id="cont-toppings">
			${ordenarPorNombre(catalogo.toppings).map((top) => `
				<label>
					<input type="checkbox" value="${escapeHtml(top.key)}" ${data.ganish?.includes(top.key) ? "checked" : ""} />
					<img src="${assetUrl(top.icon)}" alt="" /> ${escapeHtml(top.name)}
				</label>
			`).join("")}
		</div>

		<div class="seccion-titulo">Medidas</div>
		<div class="campo-fila">
			<div class="campo"><label>Unidad</label><input type="text" name="unity" value="${escapeHtml(data.unity)}" placeholder="ml" /></div>
			<div class="campo"><label>Calorías (opcional)</label><input type="number" name="calories" value="${data.infoAli?.calories ?? ""}" /></div>
			<div class="campo"><label>% alc. vol. (opcional)</label><input type="number" step="0.01" name="alcVol" value="${data.infoAli?.alcVol ?? ""}" /></div>
		</div>
		<div class="campo">
			<label>Color de mezcla</label>
			<div class="campo-color-input">
				<input type="color" name="mixColor" value="${data.mix_color}" />
				<input type="text" name="mixColorTexto" value="${data.mix_color}" />
			</div>
		</div>

		<div class="seccion-titulo">Preparación (pasos)</div>
		<div class="campo" id="cont-preparacion"></div>
		<button type="button" class="boton boton--chico" data-add-lista="preparacion">+ paso</button>

		<div class="seccion-titulo">Cómo servirlo</div>
		<div class="campo" id="cont-servir"></div>
		<button type="button" class="boton boton--chico" data-add-lista="servir">+ línea</button>

		<div class="seccion-titulo">Adorno</div>
		<div class="campo" id="cont-adorno"></div>
		<button type="button" class="boton boton--chico" data-add-lista="adorno">+ línea</button>

		<div class="seccion-titulo">Historia</div>
		<div class="campo" id="cont-historia"></div>
		<button type="button" class="boton boton--chico" data-add-lista="historia">+ párrafo</button>

		<div class="seccion-titulo">Nutrición (texto)</div>
		<div class="campo" id="cont-nutricion"></div>
		<button type="button" class="boton boton--chico" data-add-lista="nutricion">+ párrafo</button>

		<div class="seccion-titulo">Referencias</div>
		<div class="campo" id="cont-referencias"></div>
		<button type="button" class="boton boton--chico" id="btn-add-referencia">+ referencia</button>

		<div class="form-acciones">
			<button type="submit" class="boton boton--primario">Guardar</button>
			${key ? `<button type="button" class="boton boton--peligro" data-borrar>Borrar</button>` : ""}
		</div>
	`;

	const ingredientes = crearListaIngredientes($("#cont-ingredientes"), data.ingredients);
	$("#btn-add-ingrediente").addEventListener("click", () => ingredientes.agregarFila());

	const listasTexto = {};
	["preparacion", "servir", "adorno", "historia", "nutricion"].forEach((campo) => {
		listasTexto[campo] = crearListaDinamica($(`#cont-${campo}`), data[campo], "texto...");
	});
	form.querySelectorAll("[data-add-lista]").forEach((btn) => {
		btn.addEventListener("click", () => listasTexto[btn.dataset.addLista].agregarFila());
	});

	const referencias = crearListaReferencias($("#cont-referencias"), data.referencias);
	$("#btn-add-referencia").addEventListener("click", () => referencias.agregarFila());

	const colorPicker = form.querySelector('[name="mixColor"]');
	const colorTexto = form.querySelector('[name="mixColorTexto"]');
	colorPicker.addEventListener("input", () => (colorTexto.value = colorPicker.value));
	colorTexto.addEventListener("input", () => {
		if (/^#[0-9a-fA-F]{6}$/.test(colorTexto.value)) colorPicker.value = colorTexto.value;
	});

	form.querySelector("[data-borrar]")?.addEventListener("click", () => borrarItem("tragos", key));

	form.onsubmit = async (ev) => {
		ev.preventDefault();
		limpiarErrores(form);
		const fd = new FormData(form);
		const ganishKeys = Array.from(form.querySelectorAll('#cont-toppings input[type=checkbox]:checked')).map((c) => c.value);
		const calories = fd.get("calories");
		const alcVol = fd.get("alcVol");
		const payload = {
			key: fd.get("key").trim(),
			keyOriginal: key || undefined,
			vasoKey: fd.get("vasoKey"),
			ingredients: ingredientes.getValues(),
			ganishKeys,
			unity: fd.get("unity").trim() || "ml",
			infoAli: {
				calories: calories ? Number(calories) : null,
				alcVol: alcVol ? Number(alcVol) : null,
			},
			preparacion: listasTexto.preparacion.getValues(),
			servir: listasTexto.servir.getValues(),
			adorno: listasTexto.adorno.getValues(),
			historia: listasTexto.historia.getValues(),
			nutricion: listasTexto.nutricion.getValues(),
			referencias: referencias.getValues(),
			mixColor: fd.get("mixColorTexto").trim(),
		};
		try {
			await api("tragos", { method: "POST", body: JSON.stringify(payload) });
			mostrarToast("Trago guardado.", "exito");
			seleccionActual = payload.key;
			await cargarCatalogo();
			abrirForm("tragos", payload.key);
		} catch (e) {
			mostrarErrores(form, e.errores || [e.message]);
		}
	};
}

// ---------- Arranque ----------

cargarCatalogo().catch((e) => mostrarToast(`No pude cargar el catálogo: ${e.message}`, "error"));
$("#estado").textContent = "editando directamente src/utils/*.js";
