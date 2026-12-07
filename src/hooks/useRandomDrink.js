import { useCallback, useEffect, useRef } from "react";
import { getCatalogoPromise } from "../utils/drinksSource";

// Trago al azar para el botón "aleatorio" de la barra de navegación.
// A propósito NO usa `use()` (como sí hace useDrinkBySlug): CoNav se
// renderiza siempre, fuera del <Suspense> del catálogo (ver App.jsx), así
// que suspenderlo ahí tirarías abajo toda la barra de navegación mientras
// el catálogo carga. En cambio, se guarda el catálogo ya resuelto en un
// ref apenas la promesa (compartida con el resto de la app) resuelve; si
// alguien hace click en "aleatorio" antes de eso, simplemente no pasa
// nada esa vez.
export function useRandomDrink() {
	const catalogoRef = useRef(null);

	useEffect(() => {
		let cancelado = false;
		getCatalogoPromise().then((drinks) => {
			if (!cancelado) catalogoRef.current = drinks;
		});
		return () => {
			cancelado = true;
		};
	}, []);

	return useCallback(() => {
		const drinks = catalogoRef.current;
		if (!drinks) return null;
		const entradas = Object.entries(drinks);
		if (entradas.length === 0) return null;
		const [key, drink] = entradas[Math.floor(Math.random() * entradas.length)];
		return { key, ...drink };
	}, []);
}

export default useRandomDrink;
