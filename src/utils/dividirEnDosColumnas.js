// Reparte un arreglo en dos mitades para pintarlas lado a lado. Si la
// cantidad es impar, la columna izquierda se queda con el elemento extra
// (ver CoTragoDetalle, sección de ingredientes: a pedido del usuario).
export function dividirEnDosColumnas(items) {
	const mitad = Math.ceil(items.length / 2);
	return [items.slice(0, mitad), items.slice(mitad)];
}

export default dividirEnDosColumnas;
