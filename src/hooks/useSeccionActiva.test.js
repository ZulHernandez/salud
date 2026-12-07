import { describe, expect, it } from "vitest";
import { elegirSeccionMasArriba } from "./useSeccionActiva";

function entrada(id, top) {
	return { target: { id }, boundingClientRect: { top } };
}

describe("elegirSeccionMasArriba", () => {
	it("elige la entrada con menor boundingClientRect.top", () => {
		const resultado = elegirSeccionMasArriba([
			entrada("historia", 120),
			entrada("preparacion", 40),
			entrada("servir", 300),
		]);
		expect(resultado).toBe("preparacion");
	});

	it("devuelve null si no hay entradas visibles", () => {
		expect(elegirSeccionMasArriba([])).toBeNull();
	});

	it("funciona con una sola entrada", () => {
		expect(elegirSeccionMasArriba([entrada("ingredientes", -10)])).toBe("ingredientes");
	});
});
