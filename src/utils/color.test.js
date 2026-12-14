import { describe, expect, it } from "vitest";
import {
	clusterizarColores,
	compararPorHue,
	hexToHsl,
	obtenerColorTrago,
} from "./color";

describe("hexToHsl", () => {
	it("convierte un rojo puro", () => {
		const { h, s, l } = hexToHsl("#ff0000");
		expect(h).toBeCloseTo(0);
		expect(s).toBeCloseTo(1);
		expect(l).toBeCloseTo(0.5);
	});

	it("un gris puro no tiene saturación (el matiz ya no importa)", () => {
		const { s } = hexToHsl("#808080");
		expect(s).toBeCloseTo(0);
	});

	it("acepta hex de 3 dígitos, con o sin #", () => {
		expect(hexToHsl("#f00")).toEqual(hexToHsl("#ff0000"));
		expect(hexToHsl("0f0")).toEqual(hexToHsl("#00ff00"));
	});
});

describe("compararPorHue", () => {
	it("ordena colores saturados por matiz ascendente", () => {
		const colores = ["#00ff00", "#ff0000", "#0000ff"]; // verde(120) rojo(0) azul(240)
		expect([...colores].sort(compararPorHue)).toEqual([
			"#ff0000",
			"#00ff00",
			"#0000ff",
		]);
	});

	it("manda los grises al final, sin importar su matiz nominal", () => {
		const colores = ["#a09a9a", "#00ff00", "#ff0000"];
		const ordenado = [...colores].sort(compararPorHue);
		expect(ordenado[ordenado.length - 1]).toBe("#a09a9a");
	});

	it("entre dos grises, el más saturado queda primero", () => {
		const casiGris = "#a08080"; // un poco más saturado
		const grisPuro = "#808080";
		expect(compararPorHue(casiGris, grisPuro)).toBeLessThan(0);
	});
});

describe("obtenerColorTrago", () => {
	it("prefiere mix_color sobre el color del primer ingrediente", () => {
		const trago = {
			mix_color: "#abcdef",
			ingredients: [{ alcohol: { color: "#000000" } }],
		};
		expect(obtenerColorTrago(trago)).toBe("#abcdef");
	});

	it("cae al color del primer ingrediente si no hay mix_color", () => {
		const trago = { ingredients: [{ alcohol: { color: "#123456" } }] };
		expect(obtenerColorTrago(trago)).toBe("#123456");
	});

	it("cae a un gris por defecto si no hay ni mix_color ni ingredientes", () => {
		expect(obtenerColorTrago({ ingredients: [] })).toBe("#333333");
	});
});

describe("clusterizarColores", () => {
	it("no fusiona nada si ya hay menos colores que el tope", () => {
		const colores = ["#ff0000", "#00ff00", "#0000ff"];
		const mapa = clusterizarColores(colores, 10);
		colores.forEach((hex) => expect(mapa.get(hex)).toBe(hex));
	});

	it("el representante de cada color siempre es uno de los colores de entrada, nunca uno inventado", () => {
		const colores = [
			"#ff0000",
			"#fa0a00",
			"#f51400",
			"#00ff00",
			"#0000ff",
			"#f0f0f0",
		];
		const mapa = clusterizarColores(colores, 2);
		mapa.forEach((representante) => {
			expect(colores).toContain(representante);
		});
	});

	it("fusiona dos grises con matices nominales OPUESTOS entre sí, antes que separar dos colores vívidos ya distintos", () => {
		// grisRojizo y grisAzulado casi no tienen saturación -su matiz ya es
		// ruido-, así que deben caer cerca del centro del disco de color y
		// terminar en el mismo grupo cuando hay que fusionar, en vez de que
		// un rojo y un naranja vívidos (bien separados en matiz) paguen el
		// precio de la fusión en su lugar.
		const grisRojizo = "#a09a9a";
		const grisAzulado = "#9a9aa0";
		const rojoVivido = "#ff0000";
		const naranjaVivido = "#ff8800";

		const mapa = clusterizarColores(
			[grisRojizo, grisAzulado, rojoVivido, naranjaVivido],
			3,
		);

		expect(mapa.get(grisRojizo)).toBe(mapa.get(grisAzulado));
		expect(mapa.get(rojoVivido)).not.toBe(mapa.get(naranjaVivido));
	});

	it("un color aislado (lejos en matiz de todos los demás) se gana su propio grupo en vez de fusionarse", () => {
		// Tres rojos casi idénticos entre sí + un verde bien lejano: al pedir
		// 2 grupos, los tres rojos deben fusionarse entre ellos y el verde
		// debe quedar solo -nunca al revés-.
		const rojoA = "#ff0000";
		const rojoB = "#fa0a00";
		const rojoC = "#f51400";
		const verde = "#00ff00";

		const mapa = clusterizarColores([rojoA, rojoB, rojoC, verde], 2);

		expect(mapa.get(rojoA)).toBe(mapa.get(rojoB));
		expect(mapa.get(rojoB)).toBe(mapa.get(rojoC));
		expect(mapa.get(verde)).not.toBe(mapa.get(rojoA));
	});

	it("nunca produce más grupos de los que hay colores, ni menos de 1", () => {
		const colores = ["#ff0000", "#00ff00", "#0000ff", "#ffff00"];
		const mapa = clusterizarColores(colores, 1);
		const representantes = new Set(mapa.values());
		expect(representantes.size).toBe(1);
	});

	it("con una lista vacía no truena y devuelve un Map vacío", () => {
		expect(clusterizarColores([], 10).size).toBe(0);
	});
});
