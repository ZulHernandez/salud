import { afterEach } from "vitest";

// Setup global para TODOS los test files (ver vite.config.js,
// test.setupFiles) -incluidos los de lógica pura que corren en el
// entorno "node" por defecto (sin document/window), así que todo acá
// debe ser seguro para ambos entornos.

if (typeof window !== "undefined") {
	// Sin "globals: true" en la config de vitest, @testing-library/react
	// no engancha solo su afterEach(cleanup) -eso depende de detectar
	// globals como test/expect en el objeto global-, así que sin esto
	// cada test de componente deja el árbol del anterior montado y un
	// getByRole("button") que esperaba uno solo encuentra varios.
	const { cleanup } = await import("@testing-library/react");
	afterEach(() => {
		cleanup();
	});

	// jsdom no trae IntersectionObserver, y useSeccionActiva.js (usado por
	// CoTragoDetalle) lo instancia dentro de un useEffect en el montaje
	// -no hace falta que el stub observe nada de verdad para los tests de
	// render/interacción, solo que exista y no tire "IntersectionObserver
	// is not defined".
	if (!window.IntersectionObserver) {
		class IntersectionObserverStub {
			observe() {}
			unobserve() {}
			disconnect() {}
		}
		window.IntersectionObserver = IntersectionObserverStub;
	}
}
