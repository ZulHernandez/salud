// Convierte la clave interna de un trago (ej. "naked & famous") en un slug
// apto para URL (ej. "naked-famous"). Se usa la clave interna -no el nombre
// ya traducido- para que el link de una bebida sea estable sin importar el
// idioma activo y no se mueva si el catálogo crece o se reordena.
export function slugify(valor) {
	return valor
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "") // quita acentos
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

export default slugify;
