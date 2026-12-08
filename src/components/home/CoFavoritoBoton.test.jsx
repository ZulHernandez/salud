import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";

import { FavoritosContextProvider } from "../context/FavoritosProvider";
import { LanguageContextProvider } from "../context/LanguageProvider";
import CoFavoritoBoton from "./CoFavoritoBoton";

const CLAVE_LOCALSTORAGE = "salud:favoritos";

// LanguageContextProvider y FavoritosContextProvider leen la ruta actual
// (useLocationDeFondo -> useLocation) y localStorage respectivamente, así
// que todo test de un componente que use cualquiera de los dos -directa o
// indirectamente, como CoFavoritoBoton vía useLanguage- necesita un
// MemoryRouter real debajo y arrancar con localStorage limpio.
function renderBoton(drinkKey = "negroni") {
	return render(
		<MemoryRouter initialEntries={["/home/es/lista"]}>
			<LanguageContextProvider>
				<FavoritosContextProvider>
					<CoFavoritoBoton drinkKey={drinkKey} />
				</FavoritosContextProvider>
			</LanguageContextProvider>
		</MemoryRouter>,
	);
}

beforeEach(() => {
	localStorage.clear();
});

describe("CoFavoritoBoton", () => {
	it("arranca sin marcar ningún favorito", () => {
		renderBoton("negroni");
		const boton = screen.getByRole("button");
		expect(boton.getAttribute("aria-pressed")).toBe("false");
		// El efecto de persistencia de FavoritosProvider corre también en el
		// montaje inicial, así que ya deja escrito un arreglo vacío -lo que
		// importa acá es que esté vacío, no que la clave no exista-.
		expect(JSON.parse(localStorage.getItem(CLAVE_LOCALSTORAGE))).toEqual([]);
	});

	it("al clickear, marca el botón y persiste la clave en localStorage", async () => {
		const usuario = userEvent.setup();
		renderBoton("negroni");
		const boton = screen.getByRole("button");

		await act(async () => {
			await usuario.click(boton);
		});

		expect(boton.getAttribute("aria-pressed")).toBe("true");
		const guardado = JSON.parse(localStorage.getItem(CLAVE_LOCALSTORAGE));
		expect(guardado).toEqual(["negroni"]);
	});

	it("clickear de nuevo lo saca de favoritos", async () => {
		const usuario = userEvent.setup();
		renderBoton("daiquiri");
		const boton = screen.getByRole("button");

		await act(async () => {
			await usuario.click(boton);
			await usuario.click(boton);
		});

		expect(boton.getAttribute("aria-pressed")).toBe("false");
		const guardado = JSON.parse(localStorage.getItem(CLAVE_LOCALSTORAGE));
		expect(guardado).toEqual([]);
	});

	it("el click no se propaga al contenedor padre (para no abrir el detalle del trago)", async () => {
		const usuario = userEvent.setup();
		const alClickearPadre = () => {
			throw new Error("el click no debería haber llegado al padre");
		};

		render(
			<MemoryRouter initialEntries={["/home/es/lista"]}>
				<LanguageContextProvider>
					<FavoritosContextProvider>
						<div onClick={alClickearPadre}>
							<CoFavoritoBoton drinkKey="negroni" />
						</div>
					</FavoritosContextProvider>
				</LanguageContextProvider>
			</MemoryRouter>,
		);

		await act(async () => {
			await usuario.click(screen.getByRole("button"));
		});

		expect(screen.getByRole("button").getAttribute("aria-pressed")).toBe("true");
	});
});
