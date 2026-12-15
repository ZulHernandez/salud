import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import { radioInteriorEnAltura } from "../../../utils/vasos3d/perfilesVasos3d";
import { calcularExplosion, DELTA_MAXIMO_ANIMACION, TOLERANCIA_ASENTADO, VELOCIDAD_ANIMACION } from "../../../utils/vasos3d/animacionExplosion";

// Opacidad máxima de cada capa ya explotada: menor que 1 a propósito, para
// que se sienta de vidrio/líquido translúcido (se alcanza a ver el vaso y
// lo que queda detrás) en vez de un color sólido y plano. Se bajó de 0.88 a
// este valor porque, en los ángulos de cámara donde dos capas vecinas sí
// llegan a encimarse en pantalla (ver animacionExplosion.js), a 0.88 la de
// enfrente casi tapaba a la de atrás; a esta opacidad el traslape se lee
// como dos láminas de vidrio de color superpuestas, mezclándose de verdad.
const OPACIDAD_MAXIMA_CAPA = 0.7;

// Cuánto se atenúa una capa que NO es la resaltada por la leyenda (ver
// CoTragoViewer3D): se baja su opacidad a esta fracción de la que le
// tocaría normalmente, nunca a 0 -que se siga adivinando que ahí hay
// líquido ayuda a leer "esta es la fila resaltada" por contraste, en vez
// de que el resto simplemente desaparezca-.
const FACTOR_ATENUACION_LEYENDA = 0.25;

// Fresnel de cada capa de líquido (mismo truco que ya usa el cascarón del
// vaso, ver crearMaterialVidrioFresnel más abajo): el borde se ve un poco
// más claro/menos saturado y más opaco que el centro, como el filo de una
// lámina de vidrio de color agarrando luz -esto es lo que hace que cada
// capa lea como vidrio/líquido de verdad y no como un disco de color
// totalmente plano-. Es un FACTOR (no una resta fija) para que a opacidad
// base 0 (capa todavía invisible, sin explotar) el borde también quede en
// 0 -si fuera una resta fija se vería un filo fantasma incluso mezclado-.
const FACTOR_OPACIDAD_BORDE_LIQUIDO = 1.3;
const POTENCIA_FRESNEL_LIQUIDO = 4.5;

function construirCascaronVasoDelgado(perfil) {
	const puntos = perfil.perfil.map(([r, y]) => new THREE.Vector2(r, y));
	return new THREE.LatheGeometry(puntos, 48);
}

// Vaso de vidrio con grosor real: cascarón exterior + pared interior de la
// copa (donde exista, ver perfilesVasos3d.js) + un anillo en el borde que
// conecta ambos radios, para que el grosor se vea tal cual lo dibujó el
// svg en vez de ser una cáscara de un solo grosor cero.
function construirCascaronGrosorReal(perfil) {
	const exterior = new THREE.LatheGeometry(
		perfil.perfil.map(([r, y]) => new THREE.Vector2(r, y)),
		64,
	);
	const interior = new THREE.LatheGeometry(
		perfil.perfilInterior.map(([r, y]) => new THREE.Vector2(r, y)),
		64,
	);

	const rimY = perfil.perfil[perfil.perfil.length - 1][1];
	const radioExteriorBorde = perfil.perfil[perfil.perfil.length - 1][0];
	const radioInteriorBorde = perfil.perfilInterior[perfil.perfilInterior.length - 1][0];
	const anillo = new THREE.RingGeometry(radioInteriorBorde, radioExteriorBorde, 64);
	anillo.rotateX(-Math.PI / 2);
	anillo.translate(0, rimY, 0);

	return [exterior, interior, anillo];
}

// Asa (mango) de vasos no axisimétricos (mule-mug, tea cup, toddy): a
// diferencia del resto del vaso -una sola revolución sobre el eje Y-, un
// asa sobresale de un solo lado, así que no puede vivir en `perfil`. Se
// modela aparte como un tubo (TubeGeometry) que recorre una curva D -desde
// el punto donde se pega a la pared, hacia afuera hasta el ápice, y de
// vuelta a la pared más arriba- construida con los mismos 5 números que
// ya describen el asa real del svg (ver perfilesVasos3d.js): el radio de
// la pared donde se pega, las dos alturas de anclaje, cuánto sobresale
// (bulto) y el grosor del propio tubo. Vive en el plano X-Y (Z=0), que es
// justo el ángulo 0 de la revolución del cuerpo -el "costado" del vaso-,
// así que queda pegada a la pared sin ningún cálculo extra de rotación.
function construirAsa(asa) {
	const { radioPared, alturaInferior, alturaSuperior, bulto, grosor } = asa;
	const alturaMedia = (alturaInferior + alturaSuperior) / 2;
	const salida = bulto * 0.55;
	const control = (alturaSuperior - alturaInferior) * 0.18;
	const curva = new THREE.CatmullRomCurve3([
		new THREE.Vector3(radioPared, alturaInferior, 0),
		new THREE.Vector3(radioPared + salida, alturaInferior + control, 0),
		new THREE.Vector3(radioPared + bulto, alturaMedia, 0),
		new THREE.Vector3(radioPared + salida, alturaSuperior - control, 0),
		new THREE.Vector3(radioPared, alturaSuperior, 0),
	]);
	return new THREE.TubeGeometry(curva, 32, grosor / 2, 12, false);
}

// Shader del vidrio: no busca ser vidrio realista (transmisión/refracción
// física), busca sentirse de juguete -relleno plano casi blanco que se
// oscurece un poco hacia el borde (efecto fresnel) y deja ver el color del
// líquido de adentro a través de la transparencia. Esto reemplaza tanto el
// "contorno" de un mesh extra como el material de vidrio realista: el
// shader resuelve los dos a la vez.
function crearMaterialVidrioFresnel({ colorBase, colorBorde, opacidadBase, opacidadBorde, potenciaFresnel, side = THREE.DoubleSide }) {
	// `new THREE.Color(hex)` convierte el hex de entrada (sRGB) a espacio
	// lineal para guardarlo -ColorManagement de three viene activado por
	// default desde r152-. Este shader es casero (no usa los chunks de
	// three, como <colorspace_fragment>) y escribe el uniform TAL CUAL a
	// gl_FragColor, así que sin este `convertLinearToSRGB()` el canvas
	// termina mostrando ese valor lineal como si ya fuera sRGB -una
	// conversión de más que nadie deshace-, lo que sale sistemáticamente
	// más oscuro y más saturado que el hex real (ej. #D55633 se veía como
	// #aa1808). `convertLinearToSRGB()` deshace esa conversión para que el
	// passthrough del shader reproduzca el hex de entrada tal cual, igual
	// que el color plano del 2D (CoViewer, sin ningún ajuste de color).
	return new THREE.ShaderMaterial({
		uniforms: {
			colorBase: { value: new THREE.Color(colorBase).convertLinearToSRGB() },
			colorBorde: { value: new THREE.Color(colorBorde).convertLinearToSRGB() },
			opacidadBase: { value: opacidadBase },
			opacidadBorde: { value: opacidadBorde },
			potenciaFresnel: { value: potenciaFresnel },
		},
		vertexShader: `
			varying vec3 vNormalV;
			varying vec3 vViewPosition;
			void main() {
				vNormalV = normalize(normalMatrix * normal);
				vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
				vViewPosition = -mvPosition.xyz;
				gl_Position = projectionMatrix * mvPosition;
			}
		`,
		fragmentShader: `
			uniform vec3 colorBase;
			uniform vec3 colorBorde;
			uniform float opacidadBase;
			uniform float opacidadBorde;
			uniform float potenciaFresnel;
			varying vec3 vNormalV;
			varying vec3 vViewPosition;
			void main() {
				vec3 direccionVista = normalize(vViewPosition);
				float fresnel = pow(1.0 - abs(dot(normalize(vNormalV), direccionVista)), potenciaFresnel);
				vec3 color = mix(colorBase, colorBorde, fresnel);
				float alpha = mix(opacidadBase, opacidadBorde, fresnel);
				gl_FragColor = vec4(color, alpha);
			}
		`,
		transparent: true,
		depthWrite: false,
		side,
	});
}

// Una banda de líquido: la pared lateral (abrazando la pared INTERIOR real
// del vaso cuando existe -si no, la exterior, ver radioInteriorEnAltura-
// con el radio un poco recortado hacia adentro para no atravesar el
// vidrio) más sus dos tapas planas, para que la superficie del líquido se
// vea sólida y no como un tubo hueco. Se usa tanto para la mezcla como
// para cada capa de ingrediente explotada: la forma y el tamaño de cada
// capa tienen que ser los reales (su propia porción del líquido), nunca
// una figura genérica (esfera/óvalo) del mismo tamaño para todas.
function construirBandaLiquido(perfil, yBottom, yTop, segmentos = 14, inset = 0.94) {
	const puntos = [];
	for (let i = 0; i <= segmentos; i++) {
		const y = yBottom + ((yTop - yBottom) * i) / segmentos;
		const r = radioInteriorEnAltura(perfil, y) * inset;
		puntos.push(new THREE.Vector2(r, y));
	}
	const lateral = new THREE.LatheGeometry(puntos, 48);

	const radioSuperior = radioInteriorEnAltura(perfil, yTop) * inset;
	const tapaSuperior = new THREE.CircleGeometry(radioSuperior, 48);
	tapaSuperior.rotateX(-Math.PI / 2);
	tapaSuperior.translate(0, yTop, 0);

	const radioInferior = radioInteriorEnAltura(perfil, yBottom) * inset;
	const tapaInferior = new THREE.CircleGeometry(radioInferior, 48);
	tapaInferior.rotateX(Math.PI / 2);
	tapaInferior.translate(0, yBottom, 0);

	return [lateral, tapaSuperior, tapaInferior];
}

// Líquido de "vidrio de color": reusa el mismo shader fresnel del
// cascarón del vaso (crearMaterialVidrioFresnel) en vez de un
// MeshBasicMaterial plano -se probó blending "multiply" primero para la
// mezcla de colores en el traslape, pero en este pipeline no se ve como
// una mezcla real de colores, se ve plano/feo, así que quedó descartado;
// el blending normal con opacidad < 1 sí mezcla bien (ver traslape entre
// capas vecinas en ángulos de cámara donde sí llegan a encimarse)-. El
// borde (fresnel) sale un poco más claro/menos saturado y más opaco que
// el centro, como el filo de una lámina de vidrio de color agarrando luz.
function materialLiquido(color, opacidadBaseInicial) {
	// Empujón de saturación/luminosidad PROPORCIONAL a qué tan transparente
	// sale esta capa (factor = 1 - opacidadBaseInicial): a opacidad < 1
	// contra un fondo claro, el color se percibe más lavado que en la
	// versión 2D (color plano, sin opacidad) -esto acerca el tono percibido
	// sin renunciar a la transparencia ya pedida-. A opacidad 1 el factor da
	// 0 y el color queda intacto -antes el empujón era fijo sin importar la
	// opacidad, así que el cuerpo "mezclado" (siempre a opacidadBaseInicial
	// 1, ver materialMezcla más abajo) salía más saturado que su propio
	// mix_color, el mismo que pinta el 2D (CoViewer) plano y sin ajustar-.
	const factorEmpujon = 1 - opacidadBaseInicial;
	const colorVivido = new THREE.Color(color);
	colorVivido.offsetHSL(0, 0.12 * factorEmpujon, -0.02 * factorEmpujon);
	const colorBorde = colorVivido.clone().offsetHSL(0, -0.08, 0.12);
	return crearMaterialVidrioFresnel({
		colorBase: colorVivido,
		colorBorde,
		opacidadBase: opacidadBaseInicial,
		opacidadBorde: Math.min(1, opacidadBaseInicial * FACTOR_OPACIDAD_BORDE_LIQUIDO),
		potenciaFresnel: POTENCIA_FRESNEL_LIQUIDO,
		// FrontSide (no DoubleSide, a diferencia del cascarón del vaso): la
		// pared lateral de cada capa es un tubo -ver construirBandaLiquido-
		// y con DoubleSide se dibujan AMBAS caras (la pared cercana a la
		// cámara y la pared lejana, del otro lado del tubo) una encima de
		// la otra con blending normal -eso duplica el color semitransparente
		// sobre sí mismo y lo oscurece/satura de más, alejándolo del hex
		// real del ingrediente (se nota más en capas grandes/curvas como el
		// whiskey, que exponen más pared lateral)-. FrontSide pinta solo la
		// cara que de verdad mira a la cámara, una sola vez.
		side: THREE.FrontSide,
	});
}

// Helper chico: pone las dos opacidades (centro/borde) del shader fresnel
// de líquido a la vez, siempre con el mismo FACTOR entre ellas sin
// importar a qué opacidad base se está animando cuadro a cuadro.
function fijarOpacidadLiquido(material, opacidadBase) {
	material.uniforms.opacidadBase.value = opacidadBase;
	material.uniforms.opacidadBorde.value = Math.min(1, opacidadBase * FACTOR_OPACIDAD_BORDE_LIQUIDO);
}

// Funciones planas (fuera del componente) a propósito: mutan la opacidad
// de los materiales y la posición de los grupos de capa cuadro a cuadro.
// Es el patrón estándar de three.js/R3F para animar sin pasar por
// re-renders de React; vive fuera del cuerpo de useFrame para que el
// compilador no lo trate como "mutar un valor devuelto por un hook".
function aplicarProgresoExplosion(
	grupos,
	materialesBanda,
	materialMezcla,
	progreso,
	offsetsExplosion,
	opacidadLiquido,
	bandaResaltada,
) {
	grupos.forEach((grupo, index) => {
		if (!grupo) return;
		grupo.position.y = progreso * (offsetsExplosion[index] ?? 0);
	});
	materialesBanda.forEach((material, index) => {
		const opacidadCapa = progreso * OPACIDAD_MAXIMA_CAPA * opacidadLiquido;
		// Con la leyenda (ver CoTragoViewer3D): al pasar el mouse/foco sobre
		// un ingrediente, su capa se queda a su opacidad normal y TODAS las
		// demás se atenúan -nunca al revés, resaltando de más la elegida-,
		// para que sea evidente cuál capa le corresponde a esa fila sin
		// tener que cambiarle color ni tamaño.
		const atenuar = bandaResaltada != null && bandaResaltada !== index;
		fijarOpacidadLiquido(material, atenuar ? opacidadCapa * FACTOR_ATENUACION_LEYENDA : opacidadCapa);
	});
	// opacidadLiquido (ver useFrame más abajo): 1 en mezclado/explotado, 0 en
	// "vacío" -se multiplica acá en vez de en el estado de React porque es
	// el mismo patrón de siempre en este archivo (animar mutando objetos
	// three.js ya desreferenciados, cuadro a cuadro, nunca como atributo
	// controlado por React)-.
	fijarOpacidadLiquido(materialMezcla, (1 - progreso) * opacidadLiquido);
}

const VasoLiquido3D = ({ perfil, bandas, mixColor, exploded, liquidoVisible, bandaResaltada }) => {
	const tieneGrosorReal = Boolean(perfil.perfilInterior);

	const cascaronDelgadoGeo = useMemo(
		() => (tieneGrosorReal ? null : construirCascaronVasoDelgado(perfil)),
		[perfil, tieneGrosorReal],
	);
	const cascaronGrosorRealGeo = useMemo(
		() => (tieneGrosorReal ? construirCascaronGrosorReal(perfil) : null),
		[perfil, tieneGrosorReal],
	);

	const asaGeo = useMemo(() => (perfil.asa ? construirAsa(perfil.asa) : null), [perfil]);

	const bandasGeo = useMemo(
		() => bandas.map((banda) => construirBandaLiquido(perfil, banda.yBottom, banda.yTop)),
		[perfil, bandas],
	);

	const mezclaGeo = useMemo(
		() => construirBandaLiquido(perfil, perfil.liquidBottom, perfil.liquidTop),
		[perfil],
	);

	// Materiales como instancias reales de three.js (no elementos JSX): así
	// se puede mutar su opacidad cuadro a cuadro en useFrame sin pasar por
	// refs de React ni arrastrar un render de retraso.
	const materialMezcla = useMemo(() => materialLiquido(mixColor, 1), [mixColor]);
	const materialesBanda = useMemo(
		() => bandas.map((banda) => materialLiquido(banda.color, 0)),
		[bandas],
	);

	const cascaronMaterialDelgado = useMemo(
		() =>
			tieneGrosorReal
				? null
				: new THREE.MeshPhysicalMaterial({
						color: 0xffffff,
						transparent: true,
						opacity: 0.22,
						roughness: 0.05,
						transmission: 0.85,
						thickness: 0.3,
						side: THREE.DoubleSide,
						depthWrite: false,
					}),
		[tieneGrosorReal],
	);
	// FrontSide (no el DoubleSide por defecto) + opacidad base baja (0.22,
	// igual que el shell delgado de abajo): el cascarón con grosor real son
	// DOS superficies independientes (exterior + interior, ver
	// construirCascaronGrosorReal), y con DoubleSide cada una dibuja tanto
	// su pared cercana a la cámara como la lejana -4 capas semitransparentes
	// apiladas en total a lo largo de un rayo que atraviesa el vaso de lado,
	// el mismo problema de sobre-apilado que ya se evitó en el líquido (ver
	// el comentario de materialLiquido más abajo)-. Esas 4 capas, aunque
	// cada una es parcialmente transparente, se combinan hasta quedar casi
	// opacas y tapan el líquido de adentro, dejando ver solo la superficie
	// de la boca abierta desde arriba. FrontSide pinta solo la pared que de
	// verdad mira a la cámara (2 capas en vez de 4), y bajar la opacidad
	// base deja pasar el color del líquido a través del cristal "de frente"
	// sin perder el brillo fresnel en el borde/silueta (opacidadBorde se
	// deja alto a propósito, para que el filo del vaso se siga leyendo
	// como vidrio).
	const cascaronMaterialGrosorReal = useMemo(
		() =>
			tieneGrosorReal
				? crearMaterialVidrioFresnel({
						colorBase: 0xf1f1f1,
						colorBorde: 0xc9c9c9,
						opacidadBase: 0.22,
						opacidadBorde: 0.95,
						potenciaFresnel: 2.2,
						side: THREE.FrontSide,
					})
				: null,
		[tieneGrosorReal],
	);

	// Limpieza: liberar geometrías/materiales al cambiar de vaso/trago o al
	// desmontar, para no dejar buffers de GPU huérfanos.
	useEffect(() => {
		return () => {
			cascaronDelgadoGeo?.dispose();
			cascaronGrosorRealGeo?.forEach((g) => g.dispose());
			asaGeo?.dispose();
			mezclaGeo.forEach((g) => g.dispose());
			bandasGeo.forEach((grupo) => grupo.forEach((g) => g.dispose()));
		};
	}, [cascaronDelgadoGeo, cascaronGrosorRealGeo, asaGeo, mezclaGeo, bandasGeo]);

	useEffect(() => {
		return () => {
			materialMezcla.dispose();
			materialesBanda.forEach((m) => m.dispose());
			cascaronMaterialDelgado?.dispose();
			cascaronMaterialGrosorReal?.dispose();
		};
	}, [materialMezcla, materialesBanda, cascaronMaterialDelgado, cascaronMaterialGrosorReal]);

	const progresoRef = useRef(0);
	// Opacidad del líquido (mezcla + capas), por separado del progreso
	// mezcla<->explosión: el modo "vacío" (ver CoTragoViewer3D) no cambia la
	// separación de las capas ni el encuadre de cámara -reusa el mismo
	// "mezclado"-, solo desvanece el líquido a 0 dejando el vaso solo. Un
	// damp propio (mismo patrón que progresoRef) para que entrar/salir de
	// vacío también se sienta animado y no como un corte seco.
	const opacidadLiquidoRef = useRef(1);
	const gruposBandaRef = useRef([]);

	// bandaResaltada es un prop "de golpe" (no se anima con damp, cambia de
	// un valor a otro en el mismo instante en que el mouse entra/sale de una
	// pill de la leyenda -ver CoTragoViewer3D-), a diferencia de exploded/
	// liquidoVisible, cuyo propio damp en el useFrame de abajo ya se encarga
	// de seguir pidiendo frames mientras no convergen. Si solo cambia
	// bandaResaltada (ya estábamos asentados en "explotado"), el useFrame de
	// abajo no vuelve a invalidar por su cuenta -siguenAnimando da false- así
	// que, sin este efecto, el primer invalidate() que dispara el hover (ver
	// resaltarBanda) puede alcanzar a pintar el cuadro ANTES de que React
	// haya terminado de propagar el nuevo prop a este componente (la
	// condición de carrera clásica de frameloop="demand": invalidate()
	// agenda el próximo requestAnimationFrame, pero no garantiza que el
	// commit de React ya haya corrido para entonces), dejando ese primer
	// frame con el bandaResaltada viejo y sin que nada vuelva a pedir otro
	// -hasta que alguna otra interacción (ej. un click, que sí dispara
	// invalidate() por OrbitControls) fuerce un segundo cuadro y recién ahí
	// se note el resaltado. useEffect corre después del commit, así que para
	// cuando llama a invalidate() el prop ya está actualizado de verdad.
	const invalidate = useThree((estado) => estado.invalidate);
	useEffect(() => {
		invalidate();
	}, [bandaResaltada, invalidate]);

	useFrame(({ size, invalidate }, delta) => {
		// Ver DELTA_MAXIMO_ANIMACION en animacionExplosion.js: con
		// frameloop="demand" el delta del primer cuadro tras estar quieto
		// puede ser enorme (todo el tiempo real idle), y sin este límite el
		// damp saltaría casi entero al objetivo de golpe en vez de animar.
		// Se comparte entre los dos damp de este cuadro (progreso y
		// opacidadLiquido) por la misma razón de siempre: mismo reloj, mismo
		// límite, para que ninguno se adelante al otro.
		const deltaAnimacion = Math.min(delta, DELTA_MAXIMO_ANIMACION);

		const objetivo = exploded ? 1 : 0;
		const siguiente = THREE.MathUtils.damp(progresoRef.current, objetivo, VELOCIDAD_ANIMACION, deltaAnimacion);
		progresoRef.current = siguiente;

		const objetivoOpacidadLiquido = liquidoVisible ? 1 : 0;
		const siguienteOpacidadLiquido = THREE.MathUtils.damp(
			opacidadLiquidoRef.current,
			objetivoOpacidadLiquido,
			VELOCIDAD_ANIMACION,
			deltaAnimacion,
		);
		opacidadLiquidoRef.current = siguienteOpacidadLiquido;

		const { offsets } = calcularExplosion(perfil, bandas, size.height);
		aplicarProgresoExplosion(
			gruposBandaRef.current,
			materialesBanda,
			materialMezcla,
			siguiente,
			offsets,
			siguienteOpacidadLiquido,
			bandaResaltada,
		);

		// Con frameloop="demand" (ver CoTragoViewer3D) este useFrame también
		// tiene que seguir pidiendo renders mientras su propio progreso
		// (independiente del de la cámara, ver el comentario de
		// VELOCIDAD_ANIMACION en animacionExplosion.js) o la opacidad del
		// líquido no hayan convergido.
		const siguenAnimando =
			Math.abs(siguiente - objetivo) > TOLERANCIA_ASENTADO ||
			Math.abs(siguienteOpacidadLiquido - objetivoOpacidadLiquido) > TOLERANCIA_ASENTADO;
		if (siguenAnimando) {
			invalidate();
		}
	});

	return (
		<group>
			{/* Cascarón del vaso: con grosor real + shader fresnel donde ya se
			    extrajo el perfil interior real (ver perfilesVasos3d.js); si no,
			    el cascarón delgado de siempre (vidrio PBR simple). */}
			{tieneGrosorReal ? (
				<group>
					<mesh geometry={cascaronGrosorRealGeo[0]} material={cascaronMaterialGrosorReal} />
					<mesh geometry={cascaronGrosorRealGeo[1]} material={cascaronMaterialGrosorReal} />
					<mesh geometry={cascaronGrosorRealGeo[2]} material={cascaronMaterialGrosorReal} />
				</group>
			) : (
				<mesh geometry={cascaronDelgadoGeo} material={cascaronMaterialDelgado} />
			)}

			{/* Asa: solo en los vasos que la traen (ver perfilesVasos3d.js), con
			    el mismo material/vidrio del cascarón para que se sienta parte
			    del mismo objeto y no una pieza pegada aparte. */}
			{asaGeo && (
				<mesh geometry={asaGeo} material={tieneGrosorReal ? cascaronMaterialGrosorReal : cascaronMaterialDelgado} />
			)}

			{/* Cuerpo mezclado: un solo color (mix_color), visible por defecto y
			    que se desvanece al explotar. */}
			<group>
				<mesh geometry={mezclaGeo[0]} material={materialMezcla} />
				<mesh geometry={mezclaGeo[1]} material={materialMezcla} />
				<mesh geometry={mezclaGeo[2]} material={materialMezcla} />
			</group>

			{/* Capas por ingrediente: invisibles mientras está mezclado, se
			    separan (en orden invertido) y aparecen al explotar, cada una
			    con su forma y tamaño reales. */}
			{bandas.map((banda, index) => (
				<group
					key={banda.key}
					ref={(grupo) => {
						gruposBandaRef.current[index] = grupo;
					}}
				>
					<mesh geometry={bandasGeo[index][0]} material={materialesBanda[index]} />
					<mesh geometry={bandasGeo[index][1]} material={materialesBanda[index]} />
					<mesh geometry={bandasGeo[index][2]} material={materialesBanda[index]} />
				</group>
			))}
		</group>
	);
};

export default VasoLiquido3D;
