// Constantes y helpers de la animación mezcla <-> explosión, compartidos
// entre el líquido (VasoLiquido3D, que separa y posiciona las capas) y la
// cámara (CoTragoViewer3D, que tiene que encuadrar para que esa separación
// quepa completa): un solo lugar para los números, así nunca se
// desincronizan.
//
// Importante: esto solo decide DÓNDE queda parada cada capa (su offset
// vertical). La FORMA de cada capa (si se ve más redonda o más plana) la
// sigue dando por completo VasoLiquido3D al construir su geometría real
// pegada a la pared del vaso en su propia altura -acá no se toca ni se
// "arregla" nada de eso, solo se calcula la separación-.

// Qué tan rápido se anima la mezcla <-> explosión (no depende de la escala
// del perfil: es un factor de suavizado para THREE.MathUtils.damp, no una
// distancia). Compartida por el líquido y la cámara para que se muevan
// exactamente sincronizados: dos THREE.MathUtils.damp separados, con el
// mismo objetivo, la misma tasa y el mismo delta de cuadro (el mismo
// reloj del Canvas), dan resultados idénticos cuadro a cuadro -no hace
// falta compartir el valor de progreso en sí, solo esta constante-.
export const VELOCIDAD_ANIMACION = 6;

// Margen de aire alrededor del contenido dentro del encuadre (1 =
// exactamente al borde, más alto = más aire).
export const MARGEN_ENCUADRE = 1.18;

// Umbral para decidir cuándo la animación mezcla <-> explosión ya
// "se asentó" (el damp nunca llega exactamente al objetivo, solo se le
// acerca cada vez más). Mientras |progreso - objetivo| sea mayor a esto,
// el cuadro sigue cambiando algo visible y conviene seguir pidiendo
// renders (frameloop="demand" en el <Canvas>); una vez por debajo, ya no
// hay nada que el ojo note y el visor puede quedarse quieto hasta el
// próximo evento (puntero, cambio de exploded, etc.).
export const TOLERANCIA_ASENTADO = 1e-3;

// Con frameloop="demand" el Canvas puede quedarse quieto (sin renderizar)
// un buen rato -ese es justo el punto-, así que cuando por fin se pide un
// cuadro nuevo (el usuario interactúa), el `delta` que ese cuadro recibe
// no es "un cuadro a 60fps" sino "todo el tiempo real que estuvo quieto".
// THREE.MathUtils.damp es dependiente del tiempo transcurrido, no del
// número de cuadros, así que con ese delta gigante salta casi entero al
// objetivo en un solo cuadro -se ve como un corte seco en vez de una
// animación-. Se limita el delta que entra a cada damp() a, como mucho,
// "un cuadro lento" para que la animación arranque siempre suave, cuadro
// a cuadro, sin importar cuánto tiempo real pasó quieta antes.
export const DELTA_MAXIMO_ANIMACION = 1 / 30;

// Separación mínima, en PÍXELES de pantalla (no en unidades del perfil),
// que debe quedar entre dos capas vecinas ya explotadas -un piso, no un
// tamaño fijo-. El reparto real es tipo "space-between": las capas se
// separan lo justo para que, al tamaño de encuadre que resulte, cada
// hueco mida exactamente esto -ni de más (si el visor es grande, no se
// aleja más de lo necesario) ni de menos (si el visor es chico o hay
// muchas capas, se hace zoom out lo que haga falta para no apretarlas)-.
const GAP_MINIMO_PX = 17; // ~1/3 de 50: con muchos ingredientes (recetas de 8-10) se veía exagerado

// Qué tanto tiene que asomar, como mínimo, la capa que MENOS sube al
// explotar (el último ingrediente de la receta -el más cerca del borde-,
// que sin este empujón se quedaría tal cual estaba: pegada o
// directamente dentro de la copa, porque su propio borde puede llegar
// hasta la altura real del vaso), por encima del borde, como fracción de
// esa altura.
const FRACCION_MARGEN_SOBRE_BORDE = 0.12;

// Offsets verticales (en unidades del perfil, mismo orden que `bandas`: de
// abajo hacia arriba, ver useLiquidBands3D -ya armadas en su orden real,
// de abajo hacia arriba de verdad en la copa-) que hay que sumarle a cada
// capa cuando el trago está totalmente explotado, más la altura de
// encuadre que la cámara necesita para que quepan completas.
//
// El orden YA NO se invierte: como `bandas` ya viene en su orden físico
// correcto, se respeta tal cual al separar -la capa 0 (la que de verdad
// está más abajo en la copa) es la que menos sube, y la última (la que
// de verdad está más arriba, pegada al borde) es la que más se aleja-,
// en vez de voltear el orden otra vez acá.
//
// Aun así, incluso la que menos sube tiene que salir por completo de la
// copa -no quedarse pegada o adentro solo porque le tocó el offset más
// chico-, ver offsetBase más abajo.
//
// `alturaContenedorPx` es el alto real del visor en pantalla (en píxeles
// CSS): como el hueco entre capas depende de él, este cálculo se repite
// cada cuadro (no se memoiza una sola vez), para que el visor responsive
// y los cambios de tamaño de ventana se reflejen de inmediato.
export function calcularExplosion(perfil, bandas, alturaContenedorPx) {
	const n = bandas.length;
	if (n === 0) {
		return { offsets: [], alturaEncuadreExplotado: perfil.altura };
	}

	const primeraBanda = bandas[0];
	const margenSobreBorde = perfil.altura * FRACCION_MARGEN_SOBRE_BORDE;
	const offsetBase = Math.max(0, perfil.altura + margenSobreBorde - primeraBanda.yBottom);

	// Huecos entre capas (n capas → n-1 huecos) repartidos en partes
	// iguales ("space-between") sobre el alto que falta por el offset
	// base; el tamaño de ese hueco se despeja para que, en el zoom que
	// resulte de encuadrar TODO (vaso + offset base + huecos), cada uno
	// mida exactamente GAP_MINIMO_PX en pantalla:
	//
	//   zoom = alturaContenedorPx / ((alturaFija + huecos·gap) · MARGEN_ENCUADRE)
	//   gap · zoom = GAP_MINIMO_PX
	//
	// Despejando gap de esas dos ecuaciones sale la fórmula cerrada de
	// abajo (sin iterar): a más huecos o un visor más chico, el gap crece
	// (zoom out) lo justo para no apretarlos por debajo del piso.
	const huecos = n - 1;
	const alturaFija = perfil.altura + offsetBase;
	let gap = 0;
	if (huecos > 0 && alturaContenedorPx > 0) {
		const k = (GAP_MINIMO_PX * MARGEN_ENCUADRE) / alturaContenedorPx;
		const denominador = 1 - k * huecos;
		// Caso extremo (visor minúsculo o demasiadas capas): ya no hay zoom
		// que alcance a cumplir el piso exacto; se reparte lo que hay sin
		// que el denominador se vuelva negativo/infinito.
		gap = denominador > 0.001 ? (k * alturaFija) / denominador : alturaFija / huecos;
	}

	const offsets = bandas.map((_, index) => offsetBase + index * gap);
	const offsetMaximo = Math.max(0, ...offsets);
	return { offsets, alturaEncuadreExplotado: perfil.altura + offsetMaximo };
}
