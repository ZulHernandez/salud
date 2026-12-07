import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "../styles/general/CoTragoModal.scss";

// Selectores de elementos que pueden recibir foco por teclado, usado tanto
// para elegir dónde aterriza el foco al abrir como para el focus trap.
const SELECTOR_FOCABLES =
	'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
import { useDrinkBySlug } from "../hooks/useDrinkBySlug";
import CoTragoDetalle from "../components/trago/CoTragoDetalle";
import CoTragoNoEncontrado from "../components/trago/CoTragoNoEncontrado";

// Modal con URL propia: se monta encima del catálogo (ver el enrutado por
// "backgroundLocation" en App.jsx) al hacer click en una card. La misma
// ruta, visitada directo (link compartido, sin backgroundLocation), la
// resuelve RoTragoPagina como página completa en su lugar.
const RoTragoModal = () => {
	const { slug, lang } = useParams();
	const navigate = useNavigate();
	const drink = useDrinkBySlug(slug);
	const backdropRef = useRef(null);

	// Volver a donde estábamos (navigate(-1) respeta el backgroundLocation:
	// solo deshace la entrada de historial que abrió la modal).
	const cerrar = () => navigate(-1);

	useEffect(() => {
		const overflowPrevio = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = overflowPrevio;
		};
	}, []);

	// Foco accesible: al abrir, guardamos qué elemento disparó la modal
	// (la card que se clickeó, que sigue montada detrás gracias al
	// backgroundLocation) para devolverle el foco al cerrar, y movemos el
	// foco adentro de la modal para que el lector de pantalla/teclado no
	// se queden "afuera".
	useEffect(() => {
		const disparador = document.activeElement;
		const contenedor = backdropRef.current?.querySelector(".trago-modal-contenedor");
		const primerFocable = contenedor?.querySelector(SELECTOR_FOCABLES);
		(primerFocable ?? contenedor)?.focus();

		return () => {
			if (disparador instanceof HTMLElement && document.contains(disparador)) {
				disparador.focus();
			}
		};
	}, []);

	// Escape cierra la modal; Tab/Shift+Tab quedan atrapados adentro
	// (focus trap) para no poder tabular hacia el catálogo que sigue
	// montado -pero invisible- detrás del backdrop.
	useEffect(() => {
		const alPresionarTecla = (evento) => {
			if (evento.key === "Escape") {
				cerrar();
				return;
			}
			if (evento.key !== "Tab") return;

			const contenedor = backdropRef.current?.querySelector(".trago-modal-contenedor");
			const focables = [...(contenedor?.querySelectorAll(SELECTOR_FOCABLES) ?? [])].filter(
				(el) => el.offsetParent !== null,
			);
			if (focables.length === 0) return;

			const primero = focables[0];
			const ultimo = focables[focables.length - 1];

			if (evento.shiftKey && document.activeElement === primero) {
				evento.preventDefault();
				ultimo.focus();
			} else if (!evento.shiftKey && document.activeElement === ultimo) {
				evento.preventDefault();
				primero.focus();
			}
		};
		document.addEventListener("keydown", alPresionarTecla);
		return () => document.removeEventListener("keydown", alPresionarTecla);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div
			className="trago-modal-backdrop"
			ref={backdropRef}
			onClick={(evento) => {
				if (evento.target === evento.currentTarget) cerrar();
			}}
		>
			<div className="trago-modal-contenedor" tabIndex={-1}>
				{drink ? (
					<CoTragoDetalle
						drink={drink}
						onCerrar={cerrar}
						variante="modal"
						scrollRootRef={backdropRef}
					/>
				) : (
					<CoTragoNoEncontrado lang={lang} />
				)}
			</div>
		</div>
	);
};

export default RoTragoModal;
