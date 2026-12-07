import { useEffect, useState } from "react";

// Qué sección de la vista de detalle está visible mientras se hace scroll
// en el contenido (ver CoTragoDetalle), para resaltar su icono en la
// navegación lateral. `root` es el contenedor que hace scroll (la modal
// tiene su propio scroll interno; la página completa, en cambio, usa el
// scroll de la ventana -root: null-).
// `rootRef` es el ref al contenedor con scroll (o undefined/null para usar
// el viewport). Se recibe el ref tal cual -nunca `ref.current` ya leído en
// el llamador- porque leer `.current` solo es seguro dentro de un efecto,
// no durante el render (ver CoTragoDetalle).
// De las entradas de un IntersectionObserver que SÍ están visibles, elige
// la que está más arriba en pantalla (menor boundingClientRect.top). Es la
// única parte de la lógica del observer que no depende del DOM real -solo
// lee números y un id- así que vive aparte para poder testearla sin tener
// que simular un IntersectionObserver completo.
export function elegirSeccionMasArriba(entradasVisibles) {
	if (entradasVisibles.length === 0) return null;
	const primera = entradasVisibles.reduce((a, b) =>
		a.boundingClientRect.top < b.boundingClientRect.top ? a : b,
	);
	return primera.target.id;
}

export function useSeccionActiva(ids, rootRef) {
	const [activa, setActiva] = useState(ids[0]);

	useEffect(() => {
		const elementos = ids.map((id) => document.getElementById(id)).filter(Boolean);
		if (elementos.length === 0) return;

		const observer = new IntersectionObserver(
			(entries) => {
				const visibles = entries.filter((entrada) => entrada.isIntersecting);
				const id = elegirSeccionMasArriba(visibles);
				if (id) setActiva(id);
			},
			{ root: rootRef?.current ?? null, rootMargin: "-10% 0px -70% 0px", threshold: 0 },
		);

		elementos.forEach((el) => observer.observe(el));
		return () => observer.disconnect();
	}, [ids, rootRef]);

	return activa;
}

export default useSeccionActiva;
