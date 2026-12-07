import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

// Resetea el scroll de la ventana en cada navegación de página real. Pero
// abrir o cerrar la modal de detalle de un trago (ver App.jsx: patrón de
// "background location") NO cuenta como una navegación de página -es un
// overlay sobre el mismo catálogo-, así que no debe mover el scroll: si
// alguien scrolleó hasta la "M" y abre un trago, al cerrar la modal tiene
// que seguir viendo la "M", no volver arriba del todo.
export default function ScrollToTop() {
	const location = useLocation();
	const anterior = useRef(null);

	useEffect(() => {
		const esModalDeTrago = Boolean(location.state?.backgroundLocation);
		const veniaDeModalDeTrago = Boolean(anterior.current?.esModalDeTrago);

		if (!esModalDeTrago && !veniaDeModalDeTrago) {
			window.scrollTo(0, 0);
		}

		anterior.current = { esModalDeTrago };
	}, [location.pathname, location.state]);

	return null;
}
