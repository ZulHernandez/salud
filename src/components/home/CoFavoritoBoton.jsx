import { useCallback } from "react";
import { useFavoritos } from "../context/FavoritosContext";
import { useLanguage } from "../context/LanguageContext";

// Corazón inline (no <img src>) a propósito: así puede tomar el color de
// acento dinámico ($rojo / --color-dinamico) por CSS en vez de quedar
// pegado a un color horneado en un .svg aparte -ver tokens.scss, $rojo ya
// es la variable del "color de personalización" activo, no un rojo fijo.
const CoFavoritoBoton = ({ drinkKey, className = "" }) => {
	const { esFavorito, alternarFavorito } = useFavoritos();
	const { t } = useLanguage();
	const activo = esFavorito(drinkKey);

	const alClickear = useCallback(
		(evento) => {
			// Evita que el click también dispare el onClick de la card que lo
			// contiene (abrir el detalle del trago).
			evento.stopPropagation();
			alternarFavorito(drinkKey);
		},
		[alternarFavorito, drinkKey],
	);

	return (
		<button
			type="button"
			className={`favorito-boton${activo ? " favorito-boton--activo" : ""}${className ? ` ${className}` : ""}`}
			onClick={alClickear}
			aria-pressed={activo}
			aria-label={t(activo ? "favoritos__quitar" : "favoritos__agregar")}
		>
			<svg viewBox="0 0 20 18" width="18" height="18" aria-hidden="true">
				<path
					d="M10 17S1.5 11.9 1.5 6.2C1.5 3.6 3.6 1.5 6.2 1.5c1.6 0 3 .8 3.8 2 .8-1.2 2.2-2 3.8-2 2.6 0 4.7 2.1 4.7 4.7C18.5 11.9 10 17 10 17Z"
					fill={activo ? "currentColor" : "none"}
					stroke="currentColor"
					strokeWidth="1.6"
					strokeLinejoin="round"
				/>
			</svg>
		</button>
	);
};

export default CoFavoritoBoton;
