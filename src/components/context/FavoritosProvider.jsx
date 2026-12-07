import { useCallback, useEffect, useMemo, useState } from "react";
import { FavoritosContext } from "./FavoritosContext";

const CLAVE_LOCALSTORAGE = "salud:favoritos";

function leerFavoritosGuardados() {
	try {
		const crudo = localStorage.getItem(CLAVE_LOCALSTORAGE);
		const arreglo = crudo ? JSON.parse(crudo) : [];
		return new Set(Array.isArray(arreglo) ? arreglo : []);
	} catch {
		// localStorage puede no estar disponible (modo privado, cuotas) o
		// traer basura corrupta: en cualquiera de los casos arrancamos sin
		// favoritos en vez de tronar toda la app.
		return new Set();
	}
}

// Favoritos guardados en localStorage (por navegador/dispositivo, no se
// sincronizan entre personas). Se identifican por `drink.key` -la clave
// interna estable, no el nombre traducido ni el slug- para que sobrevivan
// cambios de idioma y no se rompan si el catálogo se reordena.
export const FavoritosContextProvider = ({ children }) => {
	const [favoritos, setFavoritos] = useState(leerFavoritosGuardados);

	// Persistimos cada cambio. Dos pestañas abiertas del catálogo escuchan
	// el evento "storage" nativo para no desincronizarse entre sí.
	useEffect(() => {
		try {
			localStorage.setItem(CLAVE_LOCALSTORAGE, JSON.stringify([...favoritos]));
		} catch {
			// Sin espacio o sin acceso a localStorage: el estado en memoria de
			// esta pestaña sigue funcionando, simplemente no persiste.
		}
	}, [favoritos]);

	useEffect(() => {
		const alCambiarStorage = (evento) => {
			if (evento.key && evento.key !== CLAVE_LOCALSTORAGE) return;
			setFavoritos(leerFavoritosGuardados());
		};
		window.addEventListener("storage", alCambiarStorage);
		return () => window.removeEventListener("storage", alCambiarStorage);
	}, []);

	const esFavorito = useCallback((key) => favoritos.has(key), [favoritos]);

	const alternarFavorito = useCallback((key) => {
		setFavoritos((anteriores) => {
			const siguientes = new Set(anteriores);
			if (siguientes.has(key)) siguientes.delete(key);
			else siguientes.add(key);
			return siguientes;
		});
	}, []);

	const value = useMemo(
		() => ({ favoritos, esFavorito, alternarFavorito, cantidadFavoritos: favoritos.size }),
		[favoritos, esFavorito, alternarFavorito],
	);

	return (
		<FavoritosContext.Provider value={value}>{children}</FavoritosContext.Provider>
	);
};
