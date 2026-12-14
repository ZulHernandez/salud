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
			<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
				<path
					d="M2 9.5C2.00002 8.3872 2.33759 7.30059 2.96813 6.38367C3.59867 5.46675 4.49252 4.76266 5.53161 4.3644C6.5707 3.96614 7.70616 3.89245 8.78801 4.15305C9.86987 4.41365 10.8472 4.99628 11.591 5.824C11.6434 5.88002 11.7067 5.92467 11.7771 5.9552C11.8474 5.98573 11.9233 6.00149 12 6.00149C12.0767 6.00149 12.1526 5.98573 12.2229 5.9552C12.2933 5.92467 12.3566 5.88002 12.409 5.824C13.1504 4.9909 14.128 4.40337 15.2116 4.1396C16.2952 3.87584 17.4335 3.94835 18.4749 4.34749C19.5163 4.74662 20.4114 5.45345 21.0411 6.3739C21.6708 7.29435 22.0053 8.38476 22 9.5C22 11.79 20.5 13.5 19 15L13.508 20.313C13.3217 20.527 13.0919 20.6989 12.834 20.8173C12.5762 20.9357 12.296 20.9979 12.0123 20.9996C11.7285 21.0014 11.4476 20.9428 11.1883 20.8277C10.9289 20.7126 10.697 20.5436 10.508 20.332L5 15C3.5 13.5 2 11.8 2 9.5Z"
					fill={activo ? "currentColor" : "none"}
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</svg>
		</button>
	);
};

export default CoFavoritoBoton;
