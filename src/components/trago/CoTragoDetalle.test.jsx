import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

import { FavoritosContextProvider } from "../context/FavoritosProvider";
import { LanguageContextProvider } from "../context/LanguageProvider";
import CoTragoDetalle from "./CoTragoDetalle";

// CoTragoViewer3D carga three.js + react-three-fiber + drei de forma
// perezosa (ver comentario en CoTragoDetalle.jsx), y jsdom no tiene
// WebGL/canvas real: lo mockeamos para probar únicamente el layout de
// contenido 2D de la ficha, no el visor 3D (que no es responsabilidad de
// este componente).
vi.mock("./CoTragoViewer3D", () => ({
	default: () => <div data-testid="visor-3d-mock" />,
}));

// Trago de fixture con la misma forma que produce useDrinkBySlug/
// hydrateDrinks en producción (incluye `.key`, a diferencia de
// hydrateDrinks.js solo, ver notas de la sesión). Dos ingredientes, un
// adorno y una sola sección de contenido con datos (historia) -el resto
// se deja vacío a propósito para probar que una sección vacía no se
// pinta-.
function crearTragoFixture(overrides = {}) {
	return {
		key: "negroni-test",
		name: "negroni",
		slug: "negroni",
		unity: "ml",
		mix_color: "#c0392b",
		glass: { name: "rocas", glass: { empty: "vaso.svg", liquid: {} } },
		ingredients: [
			{
				alcohol: { name: "campari", color: "#ff0000" },
				quantity: 30,
				chill: false,
			},
			{
				alcohol: { name: "gin", color: "#ffffff" },
				quantity: 30,
				chill: true,
			},
		],
		ganish: [{ name: "naranja", icon: "naranja.svg" }],
		preparacion: [],
		servir: [],
		adorno: [],
		historia: ["Un párrafo de historia de prueba."],
		nutricion: [],
		referencias: [
			{ texto: "IBA", url: "https://iba-world.com" },
			{ texto: "Fuente sin link", url: null },
		],
		...overrides,
	};
}

function renderDetalle(drink) {
	return render(
		<MemoryRouter initialEntries={["/home/es/lista"]}>
			<LanguageContextProvider>
				<FavoritosContextProvider>
					<CoTragoDetalle drink={drink} />
				</FavoritosContextProvider>
			</LanguageContextProvider>
		</MemoryRouter>,
	);
}

describe("CoTragoDetalle", () => {
	it("pinta solo las secciones con contenido", () => {
		renderDetalle(crearTragoFixture());

		// "historia" tiene contenido -> su sección existe.
		expect(document.getElementById("historia")).not.toBeNull();
		// "preparacion"/"servir"/"adorno"/"nutricion" están vacíos -> no se
		// pintan en absoluto (ni siquiera el <section> vacío).
		expect(document.getElementById("preparacion")).toBeNull();
		expect(document.getElementById("servir")).toBeNull();
		expect(document.getElementById("adorno")).toBeNull();
		expect(document.getElementById("nutricion")).toBeNull();
		// "ingredientes" siempre existe, tenga o no contenido la ficha.
		expect(document.getElementById("ingredientes")).not.toBeNull();
	});

	it("combina ingredientes y adornos en una sola ficha", () => {
		renderDetalle(crearTragoFixture());

		// "campari" se muestra igual en es/en, pero "gin" se traduce a
		// "ginebra" en es (ver src/utils/i18n.js) -el idioma activo acá, dado
		// por el MemoryRouter en "/home/es/lista"-, así que afirmamos sobre
		// lo que REALMENTE se traduce, no sobre la llave cruda.
		expect(screen.getByText("campari")).toBeTruthy();
		expect(screen.getByText("ginebra")).toBeTruthy();
		expect(screen.getByText("naranja")).toBeTruthy();
		// "{quantity} {unity}" se renderiza como un solo <strong>, pero son
		// dos expresiones JSX -dos nodos de texto hijos-, así que el texto
		// normalizado del elemento es "30 ml" entero, no "30" suelto.
		expect(screen.getAllByText("30 ml").length).toBe(2);
	});

	it("historia se pinta como párrafos", () => {
		renderDetalle(crearTragoFixture());
		const parrafo = screen.getByText("Un párrafo de historia de prueba.");
		expect(parrafo.tagName).toBe("P");
	});

	it("referencias: con url es un link, sin url es texto plano", () => {
		renderDetalle(crearTragoFixture());

		const link = screen.getByRole("link", { name: "IBA" });
		expect(link.getAttribute("href")).toBe("https://iba-world.com");

		const textoPlano = screen.getByText("Fuente sin link");
		expect(textoPlano.tagName).not.toBe("A");
	});

	it("monta el visor 3D (mockeado) dentro de la ficha", () => {
		renderDetalle(crearTragoFixture());
		expect(screen.getByTestId("visor-3d-mock")).toBeTruthy();
	});
});
