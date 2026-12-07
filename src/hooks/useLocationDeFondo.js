import { useLocation } from "react-router-dom";

// Mientras la modal de detalle de un trago está abierta (ver App.jsx y el
// patrón de "background location"), la URL real del navegador es la de la
// modal (/home/:lang/trago/:slug) -sin querystring de color/filtros y sin
// :view en el path-. Pero el catálogo de fondo (vista activa, filtros,
// búsqueda, color de tema) tiene que seguir leyendo la URL de ANTES de
// abrir la modal, no la de la modal, para no "resetear" visualmente esas
// cosas mientras está abierta. Los providers que leen la URL para su
// estado (Theme/GlassFilter/View/Language) usan este hook en vez de
// useLocation() directo.
export function useLocationDeFondo() {
	const location = useLocation();
	return location.state?.backgroundLocation || location;
}

export default useLocationDeFondo;
