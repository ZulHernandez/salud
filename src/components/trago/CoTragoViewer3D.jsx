import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

import { useLiquidBands3D } from "../../hooks/useLiquidBands3D";
import { useLanguage } from "../context/LanguageContext";
import VasoLiquido3D from "./three/VasoLiquido3D";
import { calcularExplosion, DELTA_MAXIMO_ANIMACION, MARGEN_ENCUADRE, TOLERANCIA_ASENTADO, VELOCIDAD_ANIMACION } from "../../utils/vasos3d/animacionExplosion";
import { obtenerRadioMaximo } from "../../utils/vasos3d/perfilesVasos3d";

// Proporciones FIJAS del ángulo 3/4 de la cámara. En una cámara
// ortográfica la distancia a la que está no cambia el tamaño aparente de
// nada -eso lo hace el zoom (ver ActualizadorCamara)-, así que basta con
// una distancia fija y generosa (sobra para el peor caso, totalmente
// explotado) en vez de tener que recalcularla a cada cuadro; lo único que
// sí tiene que animarse cuadro a cuadro es la altura del punto de mira,
// que es la que de verdad decide qué tan "grande" se ve el trago.
function calcularEncuadreBase(alturaMaximaPosible) {
	const distancia = alturaMaximaPosible * 3;
	const lejano = Math.max(distancia * 2, alturaMaximaPosible * 10);
	return {
		lejano,
		offsetX: distancia * 0.42,
		offsetZ: distancia * 0.91,
		offsetYExtra: alturaMaximaPosible * 0.12,
	};
}

// Cota generosa (no exacta: solo para dimensionar distancia/plano lejano,
// que no afectan el tamaño aparente) del peor caso totalmente explotado,
// muy por encima de cualquier separación real que calcularExplosion vaya
// a pedir en pantalla -así el plano lejano nunca recorta nada aunque el
// visor sea enorme o chiquito-.
function estimarAlturaMaximaPosible(perfil, bandas) {
	return perfil.altura * (2 + bandas.length);
}

// Función plana (fuera del componente) a propósito: muta la cámara, los
// controles y el objeto plano `estado` (ya des-referenciado de su ref)
// cada cuadro -patrón estándar en este archivo para animar sin pasar por
// refs de React dentro de useFrame, ver VasoLiquido3D-.
function actualizarCamara(camera, controles, encuadreBase, estado, delta, miraYActual, zoomObjetivo) {
	// Ver DELTA_MAXIMO_ANIMACION: evita que un cuadro que llega después de
	// un buen rato quieto (frameloop="demand") haga saltar de golpe el
	// reseteo del ángulo en vez de animarlo.
	const deltaAnimacion = Math.min(delta, DELTA_MAXIMO_ANIMACION);

	if (Math.abs(camera.zoom - zoomObjetivo) > 1e-4) {
		camera.zoom = zoomObjetivo;
		camera.updateProjectionMatrix();
	}

	if (estado.resetting) {
		camera.position.x = THREE.MathUtils.damp(camera.position.x, encuadreBase.offsetX, 4, deltaAnimacion);
		camera.position.z = THREE.MathUtils.damp(camera.position.z, encuadreBase.offsetZ, 4, deltaAnimacion);
		controles.target.x = THREE.MathUtils.damp(controles.target.x, 0, 4, deltaAnimacion);
		controles.target.z = THREE.MathUtils.damp(controles.target.z, 0, 4, deltaAnimacion);

		if (
			Math.abs(camera.position.x - encuadreBase.offsetX) < 0.01 &&
			Math.abs(camera.position.z - encuadreBase.offsetZ) < 0.01
		) {
			estado.resetting = false;
		}
	}

	// Panning vertical: siempre activo siguiendo el estado de explosión
	// (arrastre o no). Se mueve cámara Y punto de mira la misma distancia
	// para preservar el ángulo actual del usuario.
	const deltaY = miraYActual - controles.target.y;
	if (Math.abs(deltaY) > 1e-4) {
		controles.target.y += deltaY;
		camera.position.y += deltaY;
	}

	controles.update();
}

// Guarda la función invalidate de este cuadro en el objeto plano
// compartido (ya des-referenciado de su ref, nunca el prop/ref en sí -ver
// el comentario de actualizarCamara más arriba sobre por qué este archivo
// muta siempre objetos planos ya desreferenciados y no el ref/prop
// directamente-), para que el código DE AFUERA del Canvas (los handlers
// de puntero, que no pueden usar el hook useFrame) pueda despertar el
// render loop cuando frameloop="demand" lo haya dejado dormido.
function guardarInvalidate(estado, invalidate) {
	estado.invalidate = invalidate;
}

// Vive DENTRO del <Canvas>: cada cuadro
//  1) anima el progreso mezcla <-> explosión (mismo damp, misma velocidad
//     y el mismo delta de cuadro que usa VasoLiquido3D, así quedan
//     sincronizados sin tener que compartir una ref entre componentes),
//  2) con ese progreso, interpola el alto de encuadre entre "solo el
//     vaso" (mezclado: el trago se ve lo más grande posible, sin dejar
//     aire reservado para una explosión que todavía no pasó) y "vaso +
//     explotado completo" (calcularExplosion, con el piso de separación
//     en píxeles ya resuelto para el alto real del visor),
//  3) ajusta el zoom ortográfico y hace panning vertical (cámara + punto
//     de mira, la misma distancia los dos, para no leerse como un cambio
//     de ángulo) para seguir ese centro que sube al explotar,
//  4) si el puntero salió del visor, además suelta el ángulo que el
//     usuario arrastró (solo X/Z) y lo regresa al 3/4 de siempre, sin
//     pelearse con el panning vertical de arriba (que sigue el estado de
//     explosión, no el mouse) -ver actualizarCamara-.
function ActualizadorCamara({ perfil, bandas, exploded, controlsRef, encuadreBase, estadoPuntero, radioMaximoPerfil }) {
	const progresoRef = useRef(0);

	useFrame(({ camera, size, invalidate }, delta) => {
		const controles = controlsRef.current;
		if (!camera.isOrthographicCamera || !controles) return;

		guardarInvalidate(estadoPuntero.current, invalidate);

		const objetivo = exploded ? 1 : 0;
		progresoRef.current = THREE.MathUtils.damp(
			progresoRef.current,
			objetivo,
			VELOCIDAD_ANIMACION,
			Math.min(delta, DELTA_MAXIMO_ANIMACION),
		);
		const progreso = progresoRef.current;

		const { alturaEncuadreExplotado } = calcularExplosion(perfil, bandas, size.height);
		const alturaEncuadreActual = THREE.MathUtils.lerp(perfil.altura, alturaEncuadreExplotado, progreso);
		const miraYActual = alturaEncuadreActual / 2;

		// El zoom tiene que respetar AMBAS dimensiones, no solo el alto: un
		// vaso corto y ancho (rocks, old fashioned) puede necesitar más ancho
		// de pantalla, en proporción, que lo que el margen calculado solo a
		// partir del alto del contenedor le iba a dar -terminaba recortado
		// por los lados en vez de ajustado-. Se usa el zoom más chico de los
		// dos (el que más "aleja" la cámara) para que SIEMPRE quepan las dos
		// cosas completas, aunque eso signifique no llenar del todo la otra
		// dimensión.
		const zoomDesdeAlto = size.height / (alturaEncuadreActual * MARGEN_ENCUADRE);
		const zoomDesdeAncho = size.width / (radioMaximoPerfil * 2 * MARGEN_ENCUADRE);
		const zoomObjetivo = Math.min(zoomDesdeAlto, zoomDesdeAncho);

		actualizarCamara(camera, controles, encuadreBase, estadoPuntero.current, delta, miraYActual, zoomObjetivo);

		// frameloop="demand": mientras la mezcla <-> explosión siga
		// convergiendo, o la cámara siga volviendo al 3/4 de siempre tras
		// soltar el arrastre, hay algo visible cambiando cuadro a cuadro y
		// hay que seguir pidiendo renders. Una vez asentado (ver
		// TOLERANCIA_ASENTADO), se deja de invalidar y el visor queda
		// quieto -sin gastar GPU- hasta el próximo evento real.
		const siguenAnimando =
			Math.abs(progreso - objetivo) > TOLERANCIA_ASENTADO || estadoPuntero.current.resetting;
		if (siguenAnimando) {
			invalidate();
		}
	});

	return null;
}

const CoTragoViewer3D = ({ drink }) => {
	const { t } = useLanguage();
	const { perfil, bandas } = useLiquidBands3D(drink);

	// Tres estados del visor en vez de un simple on/off: "mezclado" (como
	// llega la copa), "explotado" (capas separadas, ver VasoLiquido3D) y
	// "vacio" (solo el vaso, sin nada de líquido). La cámara solo distingue
	// mezclado de explotado -"vacio" reusa el encuadre de "mezclado" tal
	// cual, ver ActualizadorCamara más abajo, que sigue recibiendo un
	// booleano-; lo único que "vacio" cambia es la opacidad del líquido
	// (liquidoVisible, ver VasoLiquido3D).
	const [modo, setModo] = useState("mezclado");
	const explotado = modo === "explotado";
	const liquidoVisible = modo !== "vacio";

	// Qué capa (índice en `bandas`, ver useLiquidBands3D) está resaltada por
	// la leyenda de ingredientes -null cuando no hay mouse/foco sobre
	// ninguna fila, o sencillamente cuando no se está en modo "explotado"
	// (la leyenda ni se pinta entonces, ver el render más abajo)-.
	const [bandaResaltada, setBandaResaltada] = useState(null);

	// Encuadre inicial: en reposo (sin explotar), el visor arranca
	// encuadrando solo el vaso -el trago se ve lo más grande posible desde
	// el primer cuadro-; ActualizadorCamara toma el relevo a partir de ahí.
	const alturaMaximaPosible = useMemo(
		() => estimarAlturaMaximaPosible(perfil, bandas),
		[perfil, bandas],
	);
	const encuadreBase = useMemo(
		() => calcularEncuadreBase(alturaMaximaPosible),
		[alturaMaximaPosible],
	);
	const posicionInicial = useMemo(
		() => [encuadreBase.offsetX, perfil.altura / 2 + encuadreBase.offsetYExtra, encuadreBase.offsetZ],
		[encuadreBase, perfil.altura],
	);
	const miraInicial = useMemo(() => [0, perfil.altura / 2, 0], [perfil.altura]);
	const radioMaximoPerfil = useMemo(() => obtenerRadioMaximo(perfil), [perfil]);

	// La leyenda se lee de arriba hacia abajo, como se ve la copa ya
	// explotada: `bandas` viene de abajo hacia arriba (ver
	// useLiquidBands3D), así que alcanza con recorrerla al revés -nunca se
	// reordena `bandas` en sí, que tiene que seguir indexada tal cual para
	// gruposBandaRef/materialesBanda dentro de VasoLiquido3D-.
	const bandasLeyenda = useMemo(() => bandas.map((banda, indice) => ({ banda, indice })).reverse(), [bandas]);

	const controlsRef = useRef(null);
	// Flags simples compartidos con el interior del Canvas; no necesitan
	// disparar un re-render de React, por eso viven en un ref.
	const estadoPuntero = useRef({ down: false, saliendoConArrastre: false, resetting: false });

	// Si el trago cambiara sin que este componente se desmonte (hoy no pasa
	// -no hay navegación directa de un detalle a otro, solo detalle <-> lista,
	// ver RoTragoPagina/RoTragoModal-, pero mejor cubrirlo: perfil/bandas
	// cambiarían como props de VasoLiquido3D/ActualizadorCamara, nunca como
	// atributos de un objeto three.js, así que tampoco dispararían la
	// invalidación automática de r3f), hay que despertar el render loop a
	// mano para que el encuadre/líquido del trago nuevo se vea.
	useEffect(() => {
		estadoPuntero.current.invalidate?.();
	}, [drink]);

	useEffect(() => {
		const alSoltar = () => {
			estadoPuntero.current.down = false;
			if (estadoPuntero.current.saliendoConArrastre) {
				estadoPuntero.current.saliendoConArrastre = false;
				estadoPuntero.current.resetting = true;
				estadoPuntero.current.invalidate?.();
			}
		};
		window.addEventListener("pointerup", alSoltar);
		return () => window.removeEventListener("pointerup", alSoltar);
	}, []);

	// Estos handlers viven FUERA del <Canvas> (eventos nativos de React
	// sobre el elemento, no de r3f), así que con frameloop="demand" no
	// disparan una invalidación automática: hay que despertar el render
	// loop a mano cada vez que cambian una bandera que ActualizadorCamara
	// necesita leer en el próximo cuadro.
	const alEntrarPuntero = () => {
		estadoPuntero.current.resetting = false;
		estadoPuntero.current.saliendoConArrastre = false;
	};
	const alSalirPuntero = () => {
		if (estadoPuntero.current.down) {
			estadoPuntero.current.saliendoConArrastre = true;
		} else {
			estadoPuntero.current.resetting = true;
			estadoPuntero.current.invalidate?.();
		}
	};
	const alPresionarPuntero = () => {
		estadoPuntero.current.down = true;
		estadoPuntero.current.resetting = false;
	};

	// Cambiar de modo también apaga cualquier resaltado de leyenda que haya
	// quedado pendiente -si no, al volver a "explotado" después de pasar por
	// "mezclado"/"vacio" con una fila todavía resaltada (ej. por foco de
	// teclado) se vería una capa atenuada de más sin que el mouse siga
	// encima-. Y como el modo en sí no es un atributo three.js (se lee por
	// closure dentro de useFrame, igual que antes hacía `exploded`),
	// frameloop="demand" sigue necesitando el invalidate manual de siempre
	// para que el cambio se vea en el próximo cuadro.
	const cambiarModo = (siguienteModo) => {
		setModo(siguienteModo);
		setBandaResaltada(null);
		estadoPuntero.current.invalidate?.();
	};

	// Mismo razonamiento: resaltar o quitarle el resaltado a una fila de la
	// leyenda tampoco es un atributo three.js, hay que despertar el render
	// loop a mano.
	const resaltarBanda = (indice) => {
		setBandaResaltada(indice);
		estadoPuntero.current.invalidate?.();
	};

	return (
		<div className="detalle-viewer-3d">
			<div className="detalle-viewer-3d-lienzo">
				<Canvas
					orthographic
					frameloop="demand"
					camera={{ position: posicionInicial, near: 0.1, far: encuadreBase.lejano, zoom: 1 }}
					onPointerEnter={alEntrarPuntero}
					onPointerLeave={alSalirPuntero}
					onPointerDown={alPresionarPuntero}
				>
					<ambientLight intensity={0.75} />
					<directionalLight position={[5, 10, 7]} intensity={1.1} />
					<directionalLight position={[-6, 4, -5]} intensity={0.4} />

					<VasoLiquido3D
						perfil={perfil}
						bandas={bandas}
						mixColor={drink.mix_color || drink.ingredients[0]?.alcohol?.color || "#8a5a3c"}
						exploded={explotado}
						liquidoVisible={liquidoVisible}
						bandaResaltada={bandaResaltada}
					/>

					<OrbitControls
						ref={controlsRef}
						target={miraInicial}
						enablePan={false}
						enableZoom={false}
						minPolarAngle={Math.PI * 0.15}
						maxPolarAngle={Math.PI * 0.85}
						onChange={() => estadoPuntero.current.invalidate?.()}
					/>
					<ActualizadorCamara
						perfil={perfil}
						bandas={bandas}
						exploded={explotado}
						controlsRef={controlsRef}
						encuadreBase={encuadreBase}
						estadoPuntero={estadoPuntero}
						radioMaximoPerfil={radioMaximoPerfil}
					/>
				</Canvas>
			</div>

			{/* Leyenda de ingredientes: solo tiene sentido con las capas ya
			    separadas -mezclado/vacío no muestran nada que ligar a un
			    nombre-. Pasar el mouse o el foco por una fila resalta esa
			    capa en el 3D (ver bandaResaltada/VasoLiquido3D) sin tocar su
			    color ni su tamaño. */}
			{explotado && bandasLeyenda.length > 0 && (
				<ul className="detalle-viewer-3d-leyenda">
					{bandasLeyenda.map(({ banda, indice }) => (
						<li
							key={banda.key}
							className={`detalle-viewer-3d-leyenda-item${bandaResaltada === indice ? " activa" : ""}`}
							tabIndex={0}
							onMouseEnter={() => resaltarBanda(indice)}
							onMouseLeave={() => resaltarBanda(null)}
							onFocus={() => resaltarBanda(indice)}
							onBlur={() => resaltarBanda(null)}
						>
							<span className="detalle-viewer-3d-leyenda-color" style={{ backgroundColor: banda.color }} />
							<span className="detalle-viewer-3d-leyenda-cantidad">
								{banda.cantidad} {drink.unity}
							</span>
							<span className="detalle-viewer-3d-leyenda-nombre">{t(banda.nombre)}</span>
						</li>
					))}
				</ul>
			)}

			<div className="detalle-viewer-3d-modos" role="group" aria-label={t("trago-detalle__viewer-modos-aria")}>
				<button
					type="button"
					className={`detalle-viewer-3d-modo${modo === "mezclado" ? " activo" : ""}`}
					onClick={() => cambiarModo("mezclado")}
					aria-pressed={modo === "mezclado"}
				>
					{t("trago-detalle__ver-mezclado")}
				</button>
				<button
					type="button"
					className={`detalle-viewer-3d-modo${explotado ? " activo" : ""}`}
					onClick={() => cambiarModo("explotado")}
					aria-pressed={explotado}
				>
					{t("trago-detalle__ver-capas")}
				</button>
				<button
					type="button"
					className={`detalle-viewer-3d-modo${modo === "vacio" ? " activo" : ""}`}
					onClick={() => cambiarModo("vacio")}
					aria-pressed={modo === "vacio"}
				>
					{t("trago-detalle__ver-vacio")}
				</button>
			</div>
		</div>
	);
};

export default CoTragoViewer3D;
