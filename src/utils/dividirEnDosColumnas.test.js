import { describe, expect, it } from "vitest";
import { dividirEnDosColumnas } from "./dividirEnDosColumnas";

describe("dividirEnDosColumnas", () => {
	it("reparte parejo cuando la cantidad es par", () => {
		expect(dividirEnDosColumnas([1, 2, 3, 4])).toEqual([
			[1, 2],
			[3, 4],
		]);
	});

	it("deja el elemento extra en la primera columna cuando es impar", () => {
		expect(dividirEnDosColumnas([1, 2, 3])).toEqual([[1, 2], [3]]);
	});

	it("maneja un solo elemento (todo en la primera columna)", () => {
		expect(dividirEnDosColumnas(["único"])).toEqual([["único"], []]);
	});

	it("maneja un arreglo vacío sin tronar", () => {
		expect(dividirEnDosColumnas([])).toEqual([[], []]);
	});

	it("no muta el arreglo original", () => {
		const original = [1, 2, 3, 4, 5];
		dividirEnDosColumnas(original);
		expect(original).toEqual([1, 2, 3, 4, 5]);
	});
});
