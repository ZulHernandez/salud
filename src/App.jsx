import { Route, Routes, Navigate, useLocation } from "react-router-dom";
import { Suspense } from "react";

import { useGlassFilter } from "./components/context/GlassFilterContext";
import { useUI } from "./components/context/UIContext";
import { useView } from "./components/context/ViewContext";

import CoNav from "./components/general/CoNav";
import CoFilterMenu from "./components/general/CoFilterMenu";
import CoFilters from "./components/general/CoFilters";
import CoIndex from "./components/general/CoIndex";
import CoColorIndex from "./components/general/CoColorIndex";
import CoErrorBoundary from "./components/general/CoErrorBoundary";
import { CatalogProvider } from "./components/context/CatalogProvider";
import RoHome from "./routes/RoHome";
import RoCarga from "./routes/RoCarga";
import RoTragoModal from "./routes/RoTragoModal";
import RoTragoPagina from "./routes/RoTragoPagina";

// App.jsx
function App() {
	const { allFilters } = useGlassFilter();
	const { viewport } = useUI();
	const { view } = useView();
	const location = useLocation();

	// Patrón de "modal con URL propia" (background location): al entrar a
	// /home/:lang/trago/:slug con un click desde una card (ver
	// useAbrirTrago), la navegación guarda la location de origen en
	// location.state.backgroundLocation. Las rutas "de fondo" se renderizan
	// usando ESA location (así el catálogo sigue de fondo, intacto), y un
	// segundo <Routes> -con la location real, la del link de la modal- pinta
	// la modal encima. Si alguien visita ese mismo link directo (compartido,
	// sin backgroundLocation en el state), backgroundLocation es undefined:
	// las rutas de fondo usan la location real, que coincide con la de la
	// modal, y en su lugar matchea RoTragoPagina (página completa, sin
	// catálogo detrás).
	const backgroundLocation = location.state?.backgroundLocation;

	return (
		<>
			<Routes location={backgroundLocation || location}>
				<Route
					path="/"
					element={<Navigate to="/home/es/lista?color=granada" replace />}
				/>

				<Route
					path="/home/:lang/:view"
					element={
						<>
							<div className="halftone-overlay"></div>
							<CoNav />
							{/* El catálogo ahora se carga por fetch (ver drinksSource.js), así
							que todo lo que depende de él -incluyendo el sidebar de filtros,
							el índice y los filtros activos- tiene que esperar dentro del
							mismo error boundary. CoFilterMenu tiene su propio Suspense
							(fallback null: no hay nada sensato que mostrar ahí mientras
							carga) para no bloquear el contenido principal si por lo que sea
							resuelve distinto. */}
							<CoErrorBoundary>
								<Suspense fallback={null}>
									<CoFilterMenu />
								</Suspense>
								<Suspense fallback={<RoCarga />}>
									<CatalogProvider>
										{view === "cuadricula" ? null : view === "color" ? (
									<CoColorIndex />
								) : (
									<CoIndex />
								)}
										{allFilters.length > 0 && !viewport.isMobile && (
											<CoFilters filtros={allFilters} />
										)}
										<RoHome />
									</CatalogProvider>
								</Suspense>
							</CoErrorBoundary>
						</>
					}
				/>

				<Route
					path="/home/:lang/trago/:slug"
					element={
						<CoErrorBoundary>
							<Suspense fallback={<RoCarga />}>
								<RoTragoPagina />
							</Suspense>
						</CoErrorBoundary>
					}
				/>

				<Route
					path="*"
					element={<Navigate to="/home/es/lista?color=granada" replace />}
				/>
			</Routes>

			{backgroundLocation && (
				<Routes>
					<Route
						path="/home/:lang/trago/:slug"
						element={
							<CoErrorBoundary>
								<Suspense fallback={null}>
									<RoTragoModal />
								</Suspense>
							</CoErrorBoundary>
						}
					/>
				</Routes>
			)}
		</>
	);
}

export default App;
