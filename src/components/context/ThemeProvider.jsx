import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLocationDeFondo } from "../../hooks/useLocationDeFondo";
import colores from "../../utils/colorTheme";
import { ThemeContext } from "./ThemeContext";

const CLAVE_MODO_OSCURO = "salud:modo-oscuro";

// Preferencia explícita guardada > preferencia del sistema operativo. Solo
// leemos localStorage una vez al montar -no escuchamos cambios de SO en
// caliente- porque en cuanto la persona toca el toggle una vez, pasa a ser
// una decisión suya, no algo que deba seguir moviéndose solo.
function leerModoOscuroInicial() {
	try {
		const guardado = localStorage.getItem(CLAVE_MODO_OSCURO);
		if (guardado === "1") return true;
		if (guardado === "0") return false;
	} catch {
		// localStorage no disponible: seguimos a la preferencia del sistema.
	}
	return (
		typeof window !== "undefined" &&
		window.matchMedia?.("(prefers-color-scheme: dark)").matches
	);
}

export const ThemeContextProvider = ({ children }) => {
	const navigate = useNavigate();
	const [modoOscuro, setModoOscuro] = useState(leerModoOscuroInicial);
	const location = useLocationDeFondo();
	const searchParams = new URLSearchParams(location.search);

	// 1. LEER: Obtenemos el nombre de la URL (ej: ?color=menta)
	// Si no existe, usamos el primero ("granada")
	const colorName = searchParams.get("color") || colores[0].name;

	// 2. BUSCAR: Encontramos el objeto completo que coincida con el nombre
	const activeColorObj = useMemo(() => {
		return colores.find((c) => c.name === colorName) || colores[0];
	}, [colorName]);

	// El valor hexadecimal para el CSS (--color-dinamico)
	const accentColor = activeColorObj.value;
	// Su complementario (--color-complementario): mismo tono/saturación,
	// matiz opuesto -ver colorTheme.js-, para cualquier detalle que quiera
	// usar un segundo color de contraste. colorTheme.js no trae este campo
	// por ahora, así que cae de vuelta al mismo acento (--color-dinamico y
	// --color-complementario quedan iguales) en vez de "undefined".
	const complementColor = activeColorObj.complement || accentColor;

	useEffect(() => {
		document.documentElement.style.setProperty("--color-dinamico", accentColor);
		document.documentElement.style.setProperty(
			"--color-complementario",
			complementColor,
		);
	}, [accentColor, complementColor]);

	// Modo oscuro: un atributo en <html> -no una clase en el componente raíz
	// de React- para que CUALQUIER selector CSS pueda engancharse a
	// [data-tema="oscuro"] sin depender de dónde vive cada cosa en el árbol
	// (igual que accentColor de arriba, que tampoco pasa por props).
	useEffect(() => {
		document.documentElement.setAttribute("data-tema", modoOscuro ? "oscuro" : "claro");
		try {
			localStorage.setItem(CLAVE_MODO_OSCURO, modoOscuro ? "1" : "0");
		} catch {
			// Sin acceso a localStorage: el modo elegido sigue aplicado en esta
			// pestaña, simplemente no se recuerda la próxima vez.
		}
	}, [modoOscuro]);

	const toggleModoOscuro = useCallback(() => {
		setModoOscuro((anterior) => !anterior);
	}, []);

	// 3. ESCRIBIR: igual que GlassFilterProvider con sus propios params (g/s/q),
	// navigate(..., { replace: true }) sobre el mismo pathname: cambia solo
	// el querystring sin meter una entrada nueva al historial ni tocar la
	// vista activa (que se calcula aparte, a partir del pathname).
	const setAccentColor = useCallback(
		(newName) => {
			const newParams = new URLSearchParams(location.search);
			newParams.set("color", newName);
			navigate(
				{ pathname: location.pathname, search: newParams.toString() },
				{ replace: true },
			);
		},
		[location.pathname, location.search, navigate],
	);

	const value = useMemo(
		() => ({
			accentColor, // El #HEX
			colorName, // El nombre ("granada")
			setAccentColor, // La función para cambiarlo
			modoOscuro,
			toggleModoOscuro,
		}),
		[accentColor, colorName, setAccentColor, modoOscuro, toggleModoOscuro],
	);

	return (
		<ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
	);
};
