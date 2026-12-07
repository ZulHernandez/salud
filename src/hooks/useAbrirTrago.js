import { useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "../components/context/LanguageContext";

// Abre la vista de detalle de un trago (modal con URL propia, ver
// RoTragoModal/RoTragoPagina y el enrutado por "backgroundLocation" en
// App.jsx) desde cualquier card/fila del catálogo (CoCard/CoList/CoGrid).
// Guarda la location actual en el state de la navegación para que, al
// cerrar la modal, se pueda volver exactamente a donde estaba (incluyendo
// filtros/búsqueda en la URL).
export function useAbrirTrago() {
	const navigate = useNavigate();
	const location = useLocation();
	const { language } = useLanguage();

	return useCallback(
		(drink) => {
			if (!drink?.slug) return;
			navigate(`/home/${language}/trago/${drink.slug}`, {
				state: { backgroundLocation: location },
			});
		},
		[navigate, location, language],
	);
}

export default useAbrirTrago;
