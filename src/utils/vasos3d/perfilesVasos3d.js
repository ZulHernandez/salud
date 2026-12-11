// Perfiles de vasos para el visor 3D del detalle de cada trago.
//
// Cada perfil es UNA sola polilínea (radio, altura) trazada desde el centro
// de la base hacia arriba hasta el borde, que al revolucionarse 360° sobre
// el eje Y (three.js LatheGeometry) genera tanto el cascarón visual del
// vaso (vidrio delgado, sin grosor de pared) como -reutilizado, con el
// radio recortado un poco hacia adentro- el líquido que va dentro.
//
// Esto es intencional: solo existe UN perfil por TIPO de vaso (no por
// trago), igual que ya pasa con glassware.js para el 2D. Registrar un
// trago nuevo con sus ingredientes y cantidades alcanza para que el visor
// 3D funcione solo -nunca hay que "dibujar" nada por trago individual.
//
// `liquidBottom`/`liquidTop` marcan, en esas mismas unidades de altura, el
// rango que ocupa un trago "lleno" (dejando el espacio de cabeza típico de
// cada tipo de vaso); ahí es donde useLiquidBands3D reparte las capas de
// cada ingrediente.

export const PERFILES_VASOS = {
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// shot-glass.svg), mismo método que old fashioned y coupe: el único
	// path real trae el contorno EXTERIOR (base -> pared recta -> borde)
	// y, colgando del borde, el contorno INTERIOR real de la cavidad.
	shot: {
		altura: 180,
		perfil: [
			[0, 0],
			[34, 0],
			[52, 180],
		],
		perfilInterior: [
			[0, 34],
			[8.877, 34.196], [16.12, 34.728], [21.893, 35.512], [26.36, 36.464],
			[29.688, 37.5], [32.04, 38.536], [33.583, 39.488], [34.48, 40.272],
			[34.897, 40.804], [35, 41], [36.639, 57.276], [38.405, 74.808],
			[40.171, 92.34], [41.937, 109.872], [43.703, 127.404], [45.468, 144.936],
			[47.234, 162.468],
			[49, 180],
		],
		liquidBottom: 34,
		liquidTop: 144,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// old-fashioned.svg) con el mismo método que coupe: se parseó el único
	// path real del ícono (con svgpathtools, equivalente a getPointAtLength)
	// y se tomó la mitad derecha. Ese path en realidad trae DOS trazos en
	// uno: el contorno EXTERIOR del vaso (base -> pared recta -> borde) y,
	// colgando del mismo borde hacia adentro, el contorno INTERIOR real de
	// la cavidad (borde -> pared -> piso), que es justo lo que
	// `perfilInterior` necesita -no es una aproximación, es el mismo dibujo-.
	// Acá la pared exterior es un cilindro perfecto (sin esquina
	// redondeada: el svg real tampoco la tiene, es un corte recto), y la
	// interior se abre un poco más angosta, con el piso de la cavidad bien
	// arriba de la base real (vidrio sólido grueso en el fondo).
	"old fashioned": {
		altura: 180,
		perfil: [
			[0, 0],
			[68, 0],
			[68, 180],
		],
		perfilInterior: [
			[0, 49],
			[4.872, 49.27], [9.083, 50.021], [12.774, 51.168], [16.088, 52.623],
			[19.167, 54.301], [22.152, 56.115], [25.186, 57.978], [28.411, 59.804],
			[31.968, 61.507], [36, 63], [38.68, 63.818], [41.55, 64.651],
			[44.498, 65.476], [47.413, 66.268], [50.185, 67.003], [52.702, 67.658],
			[54.853, 68.21], [56.527, 68.633], [57.613, 68.904], [58, 69],
			[58.641, 79.172], [59.55, 93.576], [60.458, 107.98], [61.367, 122.384],
			[62.275, 136.788], [63.183, 151.192], [64.092, 165.596],
			[65, 180],
		],
		liquidBottom: 49,
		liquidTop: 144,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// rocks.svg), mismo método que los demás: el path real trae el
	// contorno EXTERIOR (base -> pared que se abre levemente -> borde) y,
	// colgando del borde, el contorno INTERIOR real de la cavidad -acá
	// con un PISO PLANO (no una punta), consistente con un vaso rocks de
	// fondo grueso y recto, tal cual lo dibuja el icono.
	rocks: {
		altura: 180,
		perfil: [
			[0, 0],
			[72, 0],
			[72.751, 9.007], [73.502, 18.015], [74.253, 27.022], [74.708, 36.047],
			[74.966, 45.082], [75.173, 54.118], [75.332, 63.155], [75.44, 72.193],
			[75.495, 81.232], [75.573, 90.27], [76.018, 99.297], [76.834, 108.298],
			[77.992, 117.262], [79.477, 126.177], [81.299, 135.029], [82.746, 143.916],
			[83.309, 152.937], [83.873, 161.958], [84.436, 170.979],
			[85, 180],
		],
		perfilInterior: [
			[0, 30],
			[71.502, 30],
			[71.848, 40.756], [72.118, 51.515], [72.319, 62.275], [72.448, 73.036],
			[72.499, 83.798], [72.732, 94.556], [73.508, 105.289], [74.775, 115.975],
			[76.504, 126.597], [78.706, 137.13], [79.983, 147.777], [80.655, 158.518],
			[81.328, 169.259],
			[82, 180],
		],
		liquidBottom: 30,
		liquidTop: 144,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// double-old-fashioned.svg), mismo método que old fashioned y coupe:
	// el mismo cilindro recto, solo que más ancho y con la pared exterior
	// abriéndose levemente (base 62 -> borde 82).
	"double old fashioned": {
		altura: 180,
		perfil: [
			[0, 0],
			[62, 0],
			[82, 180],
		],
		perfilInterior: [
			[0, 49.5],
			[10.623, 50.27], [20.014, 52.359], [28.199, 55.439], [35.205, 59.178],
			[41.06, 63.248], [45.789, 67.317], [49.421, 71.057], [51.982, 74.138],
			[53.5, 76.229], [54, 77], [55.072, 81.415], [59.06, 97.846],
			[63.048, 114.277], [67.036, 130.707], [71.024, 147.138], [75.012, 163.569],
			[79, 180],
		],
		liquidBottom: 49.5,
		liquidTop: 144,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// collins.svg), mismo método que old fashioned y coupe: cilindro alto
	// y angosto, base 30 -> borde 40.
	collins: {
		altura: 180,
		perfil: [
			[0, 0],
			[30, 0],
			[40, 180],
		],
		perfilInterior: [
			[0, 34],
			[7.887, 34.644], [14.256, 36.392], [19.269, 38.968], [23.088, 42.096],
			[25.875, 45.5], [27.792, 48.904], [29.001, 52.032], [29.664, 54.608],
			[29.943, 56.356], [30, 57], [30.434, 64.63], [31.372, 81.112],
			[32.31, 97.593], [33.248, 114.074], [34.186, 130.556], [35.124, 147.037],
			[36.062, 163.519],
			[37, 180],
		],
		liquidBottom: 34,
		liquidTop: 144,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// martini.svg). A diferencia de los vasos rectos, este icono es un
	// único contorno exterior (copa cónica + tallo delgado + base ancha)
	// con, adentro, un segundo trazo que dibuja solo la pared INTERIOR
	// de la copa (el cono hueco donde vive el líquido) -el tallo y la
	// base son vidrio sólido, no hay cavidad ahí, igual que en el icono
	// real-. El lip de ~3 unidades en el borde (47 -> 50) es el mismo
	// grosor de vidrio real que ya se ve en los demás vasos migrados.
	martini: {
		altura: 180,
		perfil: [
			[0, 0],
			[35, 0],
			[26.27, 5.367], [18.291, 11.798], [11.386, 19.363], [6.245, 28.205],
			[3.918, 38.145], [3.106, 48.368], [2.582, 58.609], [2.559, 68.864],
			[3.031, 79.108], [3.784, 89.335], [5.523, 99.416], [9.017, 109.052],
			[13.257, 118.389], [17.916, 127.524], [22.855, 136.512], [27.998, 145.384],
			[33.303, 154.161], [38.744, 162.854], [44.307, 171.47],
			[50, 180],
		],
		perfilInterior: [
			[0, 110],
			[1.495, 110.224], [2.96, 110.832], [4.366, 111.728], [5.681, 112.816],
			[6.875, 114], [7.92, 115.184], [8.785, 116.272], [9.44, 117.168],
			[9.855, 117.776], [10, 118], [11.357, 120.848], [12.749, 123.694],
			[14.177, 126.539], [15.64, 129.383], [17.14, 132.228], [18.674, 135.075],
			[20.244, 137.924], [21.85, 140.776], [23.491, 143.632], [25.168, 146.493],
			[26.861, 149.335], [28.541, 152.122], [30.202, 154.844], [31.834, 157.491],
			[33.43, 160.053], [34.981, 162.521], [36.48, 164.884], [37.918, 167.134],
			[39.287, 169.259], [40.58, 171.251], [41.084, 171.995], [41.704, 172.864],
			[42.408, 173.824], [43.163, 174.837], [43.939, 175.867], [44.703, 176.878],
			[45.423, 177.833], [46.067, 178.696], [46.603, 179.43],
			[47, 180],
		],
		liquidBottom: 112,
		liquidTop: 169,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// coupe__coupette__champagne-saucer.svg), con el tool getPointAtLength
	// del navegador: se muestreó el contorno exterior completo (sin el
	// óvalo de la boca, que en el icono es solo una marca decorativa, no
	// una pared real) y, por separado, ese mismo óvalo como la pared
	// interior real de la copa. Se tomó la mitad derecha de cada uno
	// (el dibujo es simétrico), con el centro vertical del icono (x=100
	// en su viewBox de 200x200) como eje de revolución y la altura medida
	// desde la base (200 - y del svg). Nada de esto se inventó: de perfil
	// y quieto, el 3D coincide con el icono 2D.
	//
	// `perfilInterior` solo existe en la zona de la copa (116 a 180); el
	// tallo y la base son vidrio sólido, sin pared interior. El hueco
	// entre `perfil` y `perfilInterior` en esa zona ES el grosor real del
	// vidrio tal cual está dibujado (~3 unidades en el borde), no un
	// número inventado.
	"coupe - coupette - champagne": {
		altura: 180,
		perfil: [
			[0, 0],
			[40.181, 0.174], [37.04, 0.887], [33.914, 1.662], [30.803, 2.498],
			[27.711, 3.397], [24.64, 4.37], [21.598, 5.427], [18.594, 6.588],
			[15.644, 7.881], [12.78, 9.352], [10.065, 11.082], [7.666, 13.222],
			[6.125, 16.013], [6.011, 19.225], [6.011, 22.446], [6.011, 25.667],
			[6.011, 28.888], [6.011, 32.108], [6.011, 35.329], [6.011, 38.55],
			[6.011, 41.771], [6.011, 44.992], [6.011, 48.213], [6.011, 51.434],
			[6.011, 54.655], [6.011, 57.876], [6.019, 61.096], [6.086, 64.317],
			[6.228, 67.534], [6.451, 70.747], [6.766, 73.953], [7.182, 77.146],
			[7.71, 80.324], [8.363, 83.477], [9.152, 86.6], [10.09, 89.681],
			[11.186, 92.709], [12.445, 95.673], [13.865, 98.564], [15.433, 101.377],
			[17.121, 104.12], [18.887, 106.813], [20.783, 109.416], [22.919, 111.825],
			[25.263, 114.033], [27.77, 116.054], [30.391, 117.925], [33.08, 119.698],
			[35.791, 121.437], [38.482, 123.206], [41.107, 125.072], [43.632, 127.071],
			[46.041, 129.209], [48.309, 131.495], [50.411, 133.934], [52.323, 136.526],
			[54.022, 139.261], [55.494, 142.124], [56.735, 145.096], [57.748, 148.153],
			[58.547, 151.272], [59.151, 154.435], [59.582, 157.627], [59.862, 160.835],
			[60.012, 164.053], [59.933, 167.271], [59.631, 170.478], [59.19, 173.668],
			[58.647, 176.843], [58.011, 180],
		],
		perfilInterior: [
			[0, 116],
			[6.257, 116.199], [11.849, 116.74], [16.778, 117.537], [21.045, 118.505],
			[24.654, 119.559], [27.604, 120.613], [29.898, 121.584], [31.537, 122.384],
			[32.524, 122.929], [32.86, 123.135], [32.938, 123.185], [33.016, 123.235],
			[33.095, 123.285], [33.173, 123.335], [33.251, 123.385], [33.329, 123.435],
			[33.407, 123.485], [33.485, 123.534], [33.562, 123.584], [33.64, 123.634],
			[34.219, 124.006], [34.793, 124.376], [35.361, 124.747], [35.924, 125.118],
			[36.482, 125.49], [37.035, 125.864], [37.582, 126.242], [38.124, 126.624],
			[38.662, 127.011], [39.194, 127.403], [41.065, 128.861], [42.81, 130.34],
			[44.432, 131.843], [45.935, 133.372], [47.324, 134.931], [48.601, 136.519],
			[49.771, 138.142], [50.838, 139.799], [51.805, 141.494], [52.677, 143.23],
			[53.463, 145.021], [54.164, 146.869], [54.782, 148.777], [55.32, 150.749],
			[55.78, 152.787], [56.164, 154.895], [56.475, 157.076], [56.715, 159.333],
			[56.886, 161.669], [56.991, 164.088], [57.019, 164.416], [57.003, 165.847],
			[56.926, 167.276], [56.806, 168.701], [56.652, 170.124], [56.47, 171.543],
			[56.264, 172.959], [56.035, 174.371], [55.783, 175.78], [55.526, 177.187],
			[55.265, 178.594],
			[55, 180],
		],
		liquidBottom: 116,
		// Antes en 180 (el borde mismo): el trago quedaba a flor de piel, sin
		// el espacio de cabeza que sí tiene el resto de las copas con tallo
		// (martini/nick & nora/margarita/flute, todas en 169) -tanto en 3D
		// como, ahora, en el 2D del catálogo (ver obtenerFraccionLlenado más
		// abajo), que usa este mismo número-.
		liquidTop: 169,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// absinthe-glass.svg): el icono muestra el vaso clásico con su
	// reservorio bulboso en la base (se angosta a un cuello justo arriba
	// de la base y luego abre en una campana recta hasta el borde). El
	// path real trae, colgando del borde, la pared interior genuina de
	// esa misma campana (el reservorio es vidrio macizo, no hay cavidad
	// ahí -tal cual el objeto real-).
	absinthe: {
		altura: 180,
		perfil: [
			[0, 0],
			[49, 0],
			[36.713, 4.349], [24.866, 9.772], [14.793, 17.827],
			[14, 30.717],
			[23.249, 38.932],
			[25.327, 51.799], [27.618, 64.632], [29.949, 77.459], [32.3, 90.283],
			[34.664, 103.103], [37.037, 115.922], [39.419, 128.74], [41.806, 141.557],
			[44.199, 154.372], [46.597, 167.187],
			[49, 180],
		],
		perfilInterior: [
			[0, 67],
			[5.102, 67.157], [9.616, 67.59], [13.554, 68.24], [16.928, 69.05],
			[19.75, 69.961], [22.032, 70.915], [23.786, 71.854], [25.024, 72.72],
			[25.758, 73.455], [26, 74], [26.56, 77.317], [28.08, 85.576],
			[30.32, 97.53], [33.04, 111.933], [36, 127.539], [38.96, 143.102],
			[41.68, 157.376], [43.92, 169.114], [45.44, 177.071],
			[46, 180],
		],
		liquidBottom: 67,
		liquidTop: 144,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// boston__pint-glass.svg): pared exterior recta (sin curva, cono
	// limpio de base angosta a borde ancho) y, colgando del borde, la
	// cavidad interior real con su piso curvo bien arriba de la base.
	"boston - pint": {
		altura: 180,
		perfil: [
			[0, 0],
			[36, 0],
			[48, 180],
		],
		perfilInterior: [
			[0, 6],
			[9.214, 6.06], [16.592, 6.24], [22.338, 6.54], [26.656, 6.96],
			[29.75, 7.5], [31.824, 8.16], [33.082, 8.94], [33.728, 9.84],
			[33.966, 10.86], [34, 12], [34.308, 17.676], [35.144, 31.008],
			[36.376, 50.052], [37.872, 72.864], [39.5, 97.5], [41.128, 122.016],
			[42.624, 144.468], [43.856, 162.912], [44.692, 175.404],
			[45, 180],
		],
		liquidBottom: 6,
		liquidTop: 144,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// highball__hi-ball.svg): mismo patrón que boston pint -pared exterior
	// recta de un solo tiro, cavidad interior real con piso curvo-.
	"highball - hi ball": {
		altura: 180,
		perfil: [
			[0, 0],
			[41.25, 0],
			[55, 180],
		],
		perfilInterior: [
			[0, 29],
			[11.084, 29.666], [20.035, 31.474], [27.081, 34.138], [32.448, 37.373],
			[36.365, 40.894], [39.059, 44.415], [40.758, 47.65], [41.69, 50.314],
			[42.082, 52.122], [42.162, 52.788],
			[52, 180],
		],
		liquidBottom: 29,
		liquidTop: 144,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// sling.svg): a diferencia de los demás, este trae un pequeño pie/cuello
	// angosto justo arriba de la base (como un copón) antes de abrirse en
	// una pared recta de un solo tiro hasta el borde; la cavidad interior
	// real cuelga del borde igual que en los otros vasos migrados.
	sling: {
		altura: 180,
		perfil: [
			[0, 0],
			[33, 0],
			[28.227, 0.866], [23.521, 2.043], [18.923, 3.588], [14.548, 5.676],
			[10.772, 8.688],
			[9, 13.092],
			[9, 23],
			[21.75, 23],
			[29, 180],
		],
		perfilInterior: [
			[0, 27],
			[4.934, 27.03], [8.992, 27.12], [12.258, 27.27], [14.816, 27.48],
			[16.75, 27.75], [18.144, 28.08], [19.082, 28.47], [19.648, 28.92],
			[19.926, 29.43], [20, 30], [20.168, 34.686], [20.624, 46.368],
			[21.296, 63.282], [22.112, 83.664], [23, 105.75], [23.888, 127.776],
			[24.704, 147.978], [25.376, 164.592], [25.832, 175.854],
			[26, 180],
		],
		liquidBottom: 27,
		liquidTop: 144,
	},
	// Extraído del svg real (src/assets/icons/glassware/empty/julep-cup.svg).
	// A diferencia de los demás, este NO trae un segundo trazo de cavidad
	// interior -es un vaso metálico martillado de un solo trazo-, así que
	// no hay un `perfilInterior` real para extraer. También se simplificó
	// el micro-detalle "martillado" del svg (pequeños escalones de 3-7
	// unidades en la base y el borde, pensados como textura de superficie,
	// no como la forma real del vaso) a la envolvente limpia que sí define
	// su silueta: base angosta, pared recta que abre hasta el borde ancho.
	// `perfilInterior` acá SÍ es una aproximación (no una extracción): es
	// el mismo exterior angostado hacia adentro ~3 unidades -el grosor de
	// vidrio real que sí se midió en los demás vasos-, nada más para que
	// el líquido no quede pegado a flor de piel contra el cascarón (sin
	// esto se ve plano, sin el borde de vidrio que sí muestran los vasos
	// con datos reales).
	julep: {
		altura: 180,
		perfil: [
			[0, 0],
			[52, 0],
			[39, 20],
			[64, 161],
			[68, 180],
		],
		perfilInterior: [
			[0, 24],
			[36, 24],
			[61, 161],
			[65, 180],
		],
		liquidBottom: 24,
		liquidTop: 144,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// copita__sherry-glass.svg): copa de jerez clásica -tallo delgado,
	// base que abre en un pequeño pie, y una copa bulbosa arriba del
	// tallo-. El path real trae, colgando del borde, la pared interior
	// real de esa copa (el tallo y el pie son vidrio macizo).
	"copita - sherry": {
		altura: 180,
		perfil: [
			[0, 0],
			[40, 0],
			[35.127, 0.339], [30.3, 1.093], [25.556, 2.259], [20.954, 3.897],
			[16.593, 6.092], [12.631, 8.942], [9.3, 12.506], [6.854, 16.723],
			[5.437, 21.39],
			[5, 26.25],
			[5, 39.74],
			[5, 53.229],
			[16.792, 56.084], [26.839, 62.835], [33.773, 72.78], [37.716, 84.278],
			[39.507, 96.315], [39.823, 108.487], [39.087, 120.643], [37.563, 132.726],
			[35.415, 144.715], [32.747, 156.599], [29.616, 168.37],
			[26, 180],
		],
		perfilInterior: [
			[0, 56],
			[2.449, 56.056], [4.785, 56.22], [7.012, 56.49], [9.132, 56.86],
			[11.149, 57.328], [13.064, 57.89], [14.88, 58.542], [16.6, 59.279],
			[18.227, 60.099], [19.763, 60.998], [21.216, 61.975], [22.595, 63.033],
			[23.9, 64.168], [25.133, 65.38], [26.295, 66.666], [27.389, 68.025],
			[28.415, 69.454], [29.375, 70.952], [30.27, 72.517], [31.103, 74.146],
			[32.594, 77.621], [33.84, 81.316], [34.853, 85.212], [35.644, 89.286],
			[36.227, 93.518], [36.613, 97.885], [36.816, 102.366], [36.847, 106.941],
			[36.719, 111.586], [36.445, 116.282], [36.086, 120.511], [34.544, 132.616],
			[32.371, 144.624], [29.675, 156.525], [26.51, 168.312],
			[23, 180],
		],
		liquidBottom: 56,
		liquidTop: 169,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// nick-and-nora.svg): copa cónica (como una coupe más angosta) sobre
	// un tallo delgado. El path real trae, colgando del borde, la pared
	// interior real del cono (el tallo y la base son vidrio macizo).
	"nick & nora": {
		altura: 180,
		perfil: [
			[0, 0],
			[37.008, 0],
			[31.159, 1.97], [25.538, 4.522], [20.214, 7.644], [15.321, 11.404],
			[11.071, 15.874], [7.759, 21.072], [5.688, 26.875],
			[5.008, 33],
			[5.008, 62.5],
			[5.008, 92],
			[6.879, 98.026], [10.19, 103.448], [14.304, 108.287], [19.453, 112.005],
			[24.716, 115.571], [29.525, 119.724], [33.568, 124.621], [36.702, 130.147],
			[39.01, 136.069], [40.795, 142.171], [42.18, 148.377], [43.243, 154.647],
			[44.034, 160.956], [44.587, 167.291], [44.918, 173.642],
			[45.008, 180],
		],
		perfilInterior: [
			[0, 108],
			[2.934, 108.186], [5.71, 108.69], [8.295, 109.434], [10.65, 110.336],
			[12.742, 111.319], [14.534, 112.301], [15.99, 113.204], [17.074, 113.947],
			[17.751, 114.452], [17.984, 114.638], [18.511, 114.977], [19.041, 115.32],
			[19.574, 115.667], [20.11, 116.02], [20.649, 116.381], [21.191, 116.75],
			[21.735, 117.128], [22.282, 117.518], [22.832, 117.92], [23.384, 118.336],
			[24.624, 119.321], [25.862, 120.387], [27.09, 121.546], [28.3, 122.808],
			[29.483, 124.183], [30.632, 125.683], [31.738, 127.317], [32.792, 129.096],
			[33.787, 131.03], [34.714, 133.131], [35.811, 136.033], [36.794, 139.039],
			[37.668, 142.124], [38.44, 145.26], [39.116, 148.422], [39.702, 151.582],
			[40.204, 154.715], [40.629, 157.793], [40.983, 160.791], [41.271, 163.683],
			[41.392, 165.07], [41.499, 166.417], [41.593, 167.721], [41.675, 168.979],
			[41.745, 170.187], [41.805, 171.341], [41.854, 172.438], [41.895, 173.475],
			[41.928, 174.448], [41.953, 175.355], [41.957, 175.528], [41.961, 175.699],
			[41.965, 175.867], [41.968, 176.031], [41.971, 176.193], [41.973, 176.352],
			[41.976, 176.508], [41.978, 176.661], [41.98, 176.81], [41.982, 176.957],
			[41.968, 180],
		],
		liquidBottom: 108,
		liquidTop: 169,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// poco-grande__piña-colada-glass.svg): vaso tiki de perfil ondulado
	// -tallo largo y angosto, un vientre ancho a media altura, y un borde
	// que se cierra un poco hacia adentro-. El path real trae, colgando
	// del borde, la pared interior real de esa cavidad.
	"poco grande - piña colada": {
		altura: 180,
		perfil: [
			[0, 0],
			[33, 0],
			[28.22, 0.259], [23.474, 0.88], [18.809, 1.944], [14.356, 3.682],
			[10.591, 6.587], [9, 11],
			[4.5, 30.394],
			[4.5, 52.197],
			[4.5, 74],
			[6.037, 79.764], [9, 85],
			[14.505, 88.981], [20.255, 92.666], [25.716, 96.764], [30.611, 101.518],
			[34.496, 107.116], [36.708, 113.549], [36.908, 120.361], [36.198, 127.152],
			[34.895, 133.855], [33.148, 140.457], [31.135, 146.984], [29.141, 153.516],
			[28.001, 160.228], [28.886, 166.99], [30.682, 173.577],
			[33, 180],
		],
		perfilInterior: [
			[0, 89],
			[3.634, 89.066], [5.859, 89.245], [7.704, 89.509], [9.202, 89.829],
			[10.383, 90.178], [11.28, 90.527], [11.923, 90.847], [12.343, 91.111],
			[12.572, 91.29], [12.642, 91.356], [16.875, 94.02], [24.483, 99.656],
			[30.779, 106.696], [33.938, 115.528], [33.474, 124.979], [31.708, 134.284],
			[29.122, 143.398], [26.324, 152.451], [25.066, 161.787], [26.811, 171.085],
			[30, 180],
		],
		liquidBottom: 89,
		liquidTop: 169,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// flute.svg): copa alta y angosta de champaña -pared exterior en
	// forma de trompeta sobre un tallo implícito en la misma curva- con
	// la cavidad interior real colgando del borde.
	flute: {
		altura: 180,
		perfil: [
			[0, 0],
			[27, 0],
			[15.56, 3.941], [7.539, 13.037], [3.774, 24.636],
			[3, 36.843],
			[3, 49.092],
			[3.148, 60.865], [7.204, 72.395], [12.552, 83.412], [17.191, 94.714],
			[19.803, 106.674], [21.311, 118.826], [22.109, 131.048], [22.393, 143.292],
			[22.275, 155.54], [21.812, 167.779],
			[21, 180],
		],
		perfilInterior: [
			[0, 78],
			[1.617, 78.141], [3.171, 78.564], [4.663, 79.272], [6.093, 80.267],
			[7.458, 81.551], [8.759, 83.126], [9.996, 84.995], [11.168, 87.16],
			[12.273, 89.623], [13.313, 92.386], [14.243, 95.316], [15.081, 98.428],
			[15.831, 101.704], [16.497, 105.125], [17.082, 108.673], [17.591, 112.329],
			[18.027, 116.074], [18.395, 119.891], [18.699, 123.761], [18.942, 127.664],
			[19.128, 131.56], [19.262, 135.437], [19.349, 139.278], [19.392, 143.061],
			[19.398, 146.767], [19.369, 150.378], [19.312, 153.873], [19.23, 157.232],
			[19.128, 160.437], [19.011, 163.468], [18.634, 170.929],
			[18, 180],
		],
		liquidBottom: 78,
		liquidTop: 169,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// globet__wine-glass.svg): copa de vino -bulbo más ancho a media
	// altura que en el borde (la forma tulipán clásica)- sobre un tallo
	// angosto. La cavidad interior real cuelga del borde.
	"globet - wine": {
		altura: 180,
		perfil: [
			[0, 0],
			[33, 0],
			[19.92, 1.912], [8.236, 7.911], [3.003, 19.669],
			[3, 32.922],
			[3, 46.175],
			[3, 59.428],
			[6.568, 71.976], [15.386, 81.726], [24.433, 91.383], [31.493, 102.575],
			[36.126, 114.965], [37.97, 128.062], [36.553, 141.221], [34.378, 154.293],
			[31.606, 167.252],
			[28, 180],
		],
		perfilInterior: [
			[0, 78],
			[0.232, 78.024], [0.976, 78.093], [1.727, 78.203], [2.482, 78.35],
			[3.236, 78.53], [3.984, 78.737], [4.723, 78.969], [5.448, 79.22],
			[6.154, 79.487], [6.837, 79.765], [7.158, 79.902], [7.467, 80.038],
			[7.766, 80.174], [8.052, 80.307], [8.325, 80.437], [8.585, 80.564],
			[8.832, 80.686], [9.063, 80.804], [9.279, 80.916], [9.48, 81.022],
			[9.573, 81.072], [9.662, 81.121], [9.747, 81.167], [9.827, 81.211],
			[9.903, 81.253], [9.974, 81.292], [10.041, 81.33], [10.102, 81.364],
			[10.159, 81.396], [10.21, 81.426], [10.225, 81.434], [10.239, 81.442],
			[10.253, 81.45], [10.266, 81.458], [10.279, 81.466], [10.291, 81.473],
			[10.303, 81.48], [10.314, 81.486], [10.325, 81.493], [10.362, 81.516],
			[10.374, 81.524], [10.386, 81.533], [10.4, 81.543], [10.414, 81.553],
			[10.429, 81.564], [10.445, 81.576], [10.462, 81.588], [10.479, 81.601],
			[10.497, 81.614], [10.517, 81.628], [10.569, 81.667], [10.627, 81.71],
			[10.69, 81.757], [10.758, 81.808], [10.831, 81.863], [10.909, 81.922],
			[10.992, 81.986], [11.08, 82.053], [11.172, 82.125], [11.269, 82.2],
			[11.476, 82.363], [11.7, 82.543], [11.942, 82.738], [12.199, 82.95],
			[12.472, 83.177], [12.761, 83.421], [13.063, 83.68], [13.38, 83.956],
			[13.709, 84.247], [14.052, 84.554], [14.772, 85.216], [15.535, 85.94],
			[16.336, 86.725], [17.17, 87.573], [18.033, 88.481], [18.919, 89.451],
			[19.824, 90.481], [20.743, 91.571], [21.672, 92.721], [22.606, 93.931],
			[24.46, 96.517], [26.274, 99.33], [28.012, 102.371], [29.637, 105.636],
			[31.114, 109.123], [32.406, 112.831], [33.476, 116.758], [34.29, 120.902],
			[34.81, 125.261], [35, 129.832], [34.922, 130.487], [33.858, 138.847],
			[32.588, 147.179], [31.096, 155.474], [29.354, 163.719], [27.316, 171.897],
			[25, 180],
		],
		liquidBottom: 78,
		liquidTop: 169,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// hurricane-glass.svg): perfil ondulado clásico de vaso hurricane
	// -cintura angosta cerca de la base, vientre ancho a media altura,
	// borde acampanado-. La cavidad interior real cuelga del borde.
	hurricane: {
		altura: 180,
		perfil: [
			[0, 0],
			[32, 0],
			[19.434, 3.769], [8.99, 11.561], [11, 23.018], [8.139, 34.856],
			[15.779, 45.537], [25.595, 54.174], [32.689, 65.159], [34.993, 78.008],
			[33.555, 91.059], [30.223, 103.773], [26.656, 116.427], [24.418, 129.373],
			[24.111, 142.506], [25.721, 155.543], [29.288, 168.185],
			[35, 180],
		],
		perfilInterior: [
			[0, 42.185],
			[1.162, 42.236], [2.241, 42.374], [3.227, 42.577], [4.113, 42.824],
			[4.888, 43.093], [5.542, 43.361], [6.068, 43.608], [6.455, 43.811],
			[6.694, 43.949], [6.775, 44], [11.817, 47.24], [22.278, 55.053],
			[29.682, 65.749], [31.982, 78.522], [30.401, 91.494], [26.986, 104.126],
			[23.498, 116.739], [21.379, 129.644], [21.118, 142.72], [22.695, 155.702],
			[26.143, 168.315],
			[32, 180],
		],
		liquidBottom: 42.185,
		liquidTop: 169,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// snifer__brandy-ballon.svg): balón de coñac -vientre muy ancho a
	// media altura que se cierra hacia un borde angosto, sobre una base
	// que abre en un pequeño pie-. La cavidad interior real cuelga del
	// borde.
	"snifer - brandy": {
		altura: 180,
		perfil: [
			[0, 0],
			[57, 0],
			[41.236, 3.079], [25.657, 6.982], [10.899, 13.14],
			[10.786, 28.366],
			[25.395, 31.344], [40.694, 36.026], [54.085, 44.837], [64.604, 56.848],
			[68.873, 72.197], [68.292, 88.232], [65.766, 104.09], [62.03, 119.71],
			[57.435, 135.101], [52.179, 150.279], [46.367, 165.253],
			[40, 180],
		],
		perfilInterior: [
			[0, 32.998],
			[16.352, 33.41], [32.566, 36.019], [47.198, 43.4], [59.384, 54.373],
			[65.571, 69.414], [65.518, 85.839], [63.103, 102.113], [59.347, 118.135],
			[54.666, 133.913], [49.282, 149.465], [43.31, 164.802],
			[37, 180],
		],
		liquidBottom: 33,
		liquidTop: 169,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// sour-glass.svg): copa estilo sour -base angosta, cintura que se
	// achica antes de abrir en un vientre ancho hacia el borde-. La
	// cavidad interior real cuelga del borde.
	sour: {
		altura: 180,
		perfil: [
			[0, 0],
			[35, 0],
			[21.546, 5.777], [9.923, 14.602],
			[5, 27.978],
			[5, 42.642],
			[5, 57.305],
			[12.618, 69.288], [22.511, 80.089], [29.293, 93.053], [33.537, 107.066],
			[35.219, 121.619], [35.279, 136.279], [34.816, 150.935], [33.275, 165.515],
			[31, 180],
		],
		perfilInterior: [
			[0, 78],
			[5.486, 78.208], [10.005, 78.772], [13.65, 79.603], [16.51, 80.613],
			[18.679, 81.712], [20.248, 82.81], [21.309, 83.82], [21.953, 84.651],
			[22.272, 85.215], [22.359, 85.423], [25.411, 91.604], [27.793, 97.531],
			[29.582, 103.297], [30.854, 108.996], [31.688, 114.718], [32.162, 120.556],
			[32.352, 126.604], [32.337, 132.952], [32.194, 139.695], [32.001, 146.923],
			[31.383, 156.024], [29.891, 168.04],
			[28, 180],
		],
		liquidBottom: 78,
		liquidTop: 169,
	},
	// Extraído EXACTO del svg real (src/assets/icons/glassware/empty/
	// margarita-glass.svg): copa ancha y poco profunda (la "sombrero"
	// clásica) sobre un tallo delgado y largo, con un pequeño pie en la
	// base -el perfil exterior más elaborado de todos los migrados, pero
	// mismo método: path real, mitad derecha, de la base al borde-. La
	// cavidad interior real (solo la copa, el tallo y el pie son vidrio
	// macizo) cuelga del borde.
	margarita: {
		altura: 180,
		perfil: [
			[0, 0],
			[44.5, 0],
			[38.284, 2.382], [30.083, 4.414], [21.967, 6.763], [14.093, 9.809],
			[11, 16.701],
			[6.964, 23.329],
			[6.923, 31.779], [7.037, 40.228], [7.248, 48.675], [7.398, 57.124],
			[7.577, 65.573], [7.855, 74.018], [8.347, 82.453],
			[9.535, 90.782],
			[17.187, 94.18], [22.366, 100.829], [26.273, 108.297], [28.817, 116.352],
			[31.001, 124.492], [31.642, 132.916], [31.946, 141.361],
			[33.819, 149.009],
			[42.018, 150.936], [50.315, 152.515], [57.833, 156.191], [62.658, 163.054],
			[65.136, 171.113],
			[66, 180],
		],
		perfilInterior: [
			[0, 92],
			[0.993, 92.026], [1.992, 92.1], [2.996, 92.216], [4.001, 92.369],
			[5.006, 92.553], [6.007, 92.763], [7.004, 92.993], [7.992, 93.237],
			[8.97, 93.491], [9.936, 93.747], [10.553, 93.944], [11.16, 94.18],
			[11.755, 94.451], [12.335, 94.756], [12.9, 95.093], [13.447, 95.459],
			[13.974, 95.853], [14.48, 96.271], [14.962, 96.713], [15.419, 97.175],
			[15.732, 97.638], [16.057, 98.095], [16.392, 98.547], [16.733, 98.997],
			[17.077, 99.444], [17.423, 99.891], [17.766, 100.34], [18.105, 100.791],
			[18.435, 101.247], [18.755, 101.709], [19.291, 102.518], [19.82, 103.344],
			[20.333, 104.18], [20.826, 105.02], [21.29, 105.855], [21.72, 106.681],
			[22.107, 107.488], [22.446, 108.271], [22.73, 109.022], [22.952, 109.735],
			[23.381, 111.266], [23.791, 112.654], [24.181, 113.91], [24.551, 115.046],
			[24.899, 116.074], [25.224, 117.007], [25.525, 117.855], [25.801, 118.631],
			[26.052, 119.346], [26.275, 120.012], [26.474, 120.645], [26.66, 121.294],
			[26.834, 121.977], [26.996, 122.71], [27.147, 123.511], [27.287, 124.397],
			[27.416, 125.384], [27.535, 126.489], [27.643, 127.73], [27.742, 129.123],
			[27.849, 130.876], [27.945, 132.63], [28.031, 134.384], [28.106, 136.139],
			[28.171, 137.894], [28.224, 139.649], [28.265, 141.405], [28.295, 143.161],
			[28.313, 144.917], [28.319, 146.674], [28.336, 147.092], [28.384, 147.499],
			[28.464, 147.895], [28.575, 148.278], [28.714, 148.648], [28.882, 149.005],
			[29.077, 149.347], [29.299, 149.675], [29.545, 149.987], [29.816, 150.283],
			[30.647, 151.008], [31.574, 151.609], [32.579, 152.103], [33.645, 152.504],
			[34.753, 152.826], [35.886, 153.086], [37.025, 153.298], [38.155, 153.477],
			[39.256, 153.638], [40.311, 153.796], [41.034, 153.909], [41.759, 154.023],
			[42.483, 154.137], [43.206, 154.254], [43.927, 154.375], [44.645, 154.5],
			[45.358, 154.63], [46.065, 154.768], [46.766, 154.914], [47.46, 155.068],
			[48.207, 155.255], [48.958, 155.452], [49.708, 155.665], [50.452, 155.899],
			[51.187, 156.159], [51.908, 156.451], [52.609, 156.779], [53.288, 157.149],
			[53.939, 157.566], [54.559, 158.036], [55.601, 159], [56.546, 160.078],
			[57.4, 161.253], [58.166, 162.512], [58.849, 163.84], [59.452, 165.221],
			[59.981, 166.64], [60.439, 168.084], [60.831, 169.536], [61.161, 170.982],
			[61.3, 171.76], [61.425, 172.667], [61.536, 173.666], [61.634, 174.718],
			[61.721, 175.784], [61.796, 176.827], [61.861, 177.809], [61.916, 178.69],
			[61.962, 179.433],
			[62, 180],
		],
		liquidBottom: 92,
		liquidTop: 169,
	},
	// Extraído del svg real (src/assets/icons/glassware/empty/mule-mug.svg):
	// a diferencia de los demás, este path es un trazo DELGADO (el contorno
	// de la pared, no un relleno sólido) de un tarro cilíndrico recto con
	// esquina inferior redondeada -base 40 -> pared recta 50, grosor 3- más
	// un asa en forma de D pegada a la pared derecha (ver `asa` más abajo).
	// El asa no puede vivir en `perfil` -no es una revolución, sobresale
	// de un solo lado- así que se extrajo aparte: `radioPared` es el radio
	// de la pared donde se pega (el mismo 50 del cuerpo), `alturaInferior`/
	// `alturaSuperior` son las dos alturas de anclaje, `bulto` cuánto
	// sobresale el ápice más allá de la pared, y `grosor` el diámetro del
	// propio tubo del asa -los cuatro, medidos del mismo svg-.
	mule: {
		altura: 100,
		perfil: [
			[0, 0],
			[40, 0], [46, 1], [50, 10],
			[50, 100],
		],
		perfilInterior: [
			[0, 3],
			[40, 3], [46, 4], [47, 10],
			[47, 100],
		],
		liquidBottom: 3,
		liquidTop: 80,
		asa: {
			radioPared: 50,
			alturaInferior: 18,
			alturaSuperior: 108,
			bulto: 56,
			grosor: 7,
		},
	},
	// Extraído del svg real (src/assets/icons/glassware/empty/tea-cup.svg):
	// a diferencia de los vasos rectos, este SÍ trae el mismo truco de
	// contorno exterior + cavidad interior colgando del borde (lip de 3
	// unidades), pero con el centro del dibujo corrido -el icono deja
	// espacio a la derecha para el asa, igual que mule-mug-; se recentró
	// la mitad derecha real usando el propio centro de la taza (x=183 en
	// el viewBox), no el centro del canvas. El asa (ver `asa`) es un rizo
	// que nace casi en el borde y vuelve a la pared más abajo.
	"tea cup": {
		altura: 96,
		perfil: [
			[0, 0],
			[31, 0],
			[51.5, 35],
			[63, 96],
		],
		perfilInterior: [
			[0, 3],
			[29.47, 3],
			[48.791, 36.29],
			[59.617, 89.64],
			[60, 96],
		],
		liquidBottom: 3,
		liquidTop: 90,
		asa: {
			radioPared: 63,
			alturaInferior: 21,
			alturaSuperior: 89,
			bulto: 32,
			grosor: 8,
		},
	},
	// Extraído del svg real (src/assets/icons/glassware/empty/toddy-glass.svg):
	// taza de vidrio con cintura -borde ancho, se angosta hacia la mitad y
	// abre un poco otra vez hacia un pie bajo-, mismo truco de exterior +
	// cavidad interior real colgando del borde. El asa (ver `asa`) es un
	// gancho grande que nace cerca de la base y sube casi hasta el borde
	// -el pequeño detalle rectangular del svg junto a la base es solo una
	// placa/tope decorativo del asa, no una pared real, así que no se
	// modeló aparte-. Las alturas están renormalizadas restando 13 (donde
	// el svg real pone su base, por el detalle de pie) para que, como en
	// todos los demás vasos, la base del perfil quede en 0.
	toddy: {
		altura: 128,
		perfil: [
			[0, 0],
			[37, 0], [40, 6],
			[41, 44],
			[50, 75],
			[56.5, 128],
		],
		perfilInterior: [
			[0, 3],
			[34, 3], [36.5, 10],
			[38, 44],
			[47, 75],
			[53.5, 128],
		],
		liquidBottom: 3,
		liquidTop: 115,
		asa: {
			radioPared: 43.5,
			alturaInferior: 1,
			alturaSuperior: 113,
			bulto: 56.5,
			grosor: 8,
		},
	},
	// Extraído del svg real (src/assets/icons/glassware/empty/tiki-mug.svg):
	// el path real es asimétrico -la pared derecha trae varios escalones
	// chicos (el detalle tallado tipo moai, ver comentario de
	// `obtenerPerfilVaso` más abajo) y la izquierda es lisa-. Como una
	// revolución 360° necesita UN solo perfil, se usó la pared lisa
	// (izquierda) tal cual -un tarro recto que abre un poco en la base-,
	// sacrificando el tallado asimétrico: no hay forma de que una
	// revolución represente una cara/relieve que solo existe de un lado.
	// Sin asa -el path no trae ninguna, a diferencia de mule/tea-cup/toddy-.
	tiki: {
		altura: 180,
		perfil: [
			[0, 0],
			[38, 0],
			[43, 5],
			[43, 181],
		],
		perfilInterior: [
			[0, 3],
			[37.5, 3],
			[39.5, 5],
			[39.5, 181],
		],
		liquidBottom: 3,
		liquidTop: 145,
	},
};

// Alias por si en algún momento se usa el nombre completo del archivo de
// assets en vez del nombre corto que ya usa glassware.js/drinks.js.
export const ALIAS_VASOS = {
	"coupe - coupette - champagne - saucer": "coupe - coupette - champagne",
};

// mule, tea cup y toddy ya tienen perfil + asa real (ver más arriba,
// `construirAsa` en VasoLiquido3D.jsx). tiki quedó con perfil real pero
// SIN el tallado asimétrico tipo moai de su svg -una revolución 360° no
// puede representar un relieve que solo existe de un lado del vaso-; el
// resto de los vasos sin registrar acá cae de forma segura al perfil de
// "rocks" -el visor 3D nunca se rompe por un vaso sin perfil, solo se ve
// genérico hasta que se agregue su perfil real.
export function obtenerPerfilVaso(nombreVaso) {
	const alias = ALIAS_VASOS[nombreVaso] || nombreVaso;
	return PERFILES_VASOS[alias] || PERFILES_VASOS.rocks;
}

// Interpola el radio recorriendo una polilínea (perfil) tramo por tramo.
function interpolarRadio(puntos, y) {
	for (let i = 0; i < puntos.length - 1; i++) {
		const [r0, y0] = puntos[i];
		const [r1, y1] = puntos[i + 1];
		if (y >= y0 && y <= y1) {
			if (y1 === y0) return r1;
			const t = (y - y0) / (y1 - y0);
			return r0 + (r1 - r0) * t;
		}
	}
	return puntos[puntos.length - 1][0];
}

// Radio de la pared EXTERIOR del vaso a una altura y dada. Se usa para el
// cascarón visible desde afuera.
export function radioEnAltura(perfilVaso, y) {
	return interpolarRadio(perfilVaso.perfil, y);
}

// Radio de la pared INTERIOR (la cavidad real donde vive el líquido) a una
// altura y dada. Cuando el vaso no tiene `perfilInterior` propio (todavía
// no se le hizo el mismo trabajo de extracción que al coupe), cae de
// forma segura al perfil exterior -igual que antes de que existiera esta
// distinción- así que ningún otro vaso se rompe por esto.
export function radioInteriorEnAltura(perfilVaso, y) {
	return interpolarRadio(perfilVaso.perfilInterior || perfilVaso.perfil, y);
}

// Radio máximo de TODO el perfil exterior (el ancho real que el vaso
// necesita en pantalla): no se asume que el borde sea el punto más ancho
// -la mayoría de los perfiles sí lo son, pero esto no depende de esa
// suposición-. CoTragoViewer3D lo usa para que el encuadre respete el
// ANCHO además del alto (ver calcularExplosion/animacionExplosion.js, que
// solo resuelve el alto): un vaso corto y ancho (rocks, old fashioned) es
// más ancho en proporción a su alto que el margen que antes solo se
// calculaba a partir del alto del contenedor, y terminaba recortado por
// los lados en vez de ajustado.
export function obtenerRadioMaximo(perfilVaso) {
	return Math.max(...perfilVaso.perfil.map(([r]) => r));
}

// Qué fracción (0 a 1) de la "caja" de líquido 2D (glassware.js, el mismo
// `liquid.height` recortado al fondo real de cada vaso -ver nota abajo-)
// debe quedar pintada cuando el trago está lleno: el resto, arriba, se dej
// a vacío -el mismo espacio de cabeza que ya respeta el visor 3D entre
// `liquidTop` y el borde-. Se calcula con los mismos tres números del
// perfil 3D (altura, liquidBottom, liquidTop) en vez de volver a medir
// cada ícono 2D a mano: el fondo de la caja de líquido en glassware.js
// -`altura - liquidBottom` en estas mismas unidades- coincide ya con
// `liquidBottom` (se verificó contra varios vasos reales, ej. rocks,
// shot, mule, margarita: coincide exacto), así que la única variable real
// que falta reflejar en 2D es el hueco entre `liquidTop` y el borde.
// Copas con tallo (base -> tallo angosto -> copa): dejan a propósito más
// espacio de cabeza que un vaso recto, tanto para airear/oler el trago
// como por convención de servicio, así que la fracción que ya sale del
// cálculo de abajo se deja tal cual para estas. Todo nombre de vaso que
// NO esté en esta lista (rocks, collins, highball, mule, tea cup, tiki,
// etc. -incluye vasos con pie/pedestal como poco grande, que no tienen un
// tallo angosto real-) es un vaso "derecho" sin tallo, que en la vida
// real se llena bastante más cerca del borde.
const VASOS_COPA = new Set([
	"martini",
	"coupe - coupette - champagne",
	"nick & nora",
	"margarita",
	"flute",
	"globet - wine",
	"copita - sherry",
	"sour",
	"snifer - brandy",
]);

// Empujón fijo que se le suma a la fracción ya calculada para los vasos
// SIN tallo (ver VASOS_COPA arriba): no cambia la fórmula en sí -sigue
// siendo el mismo espacio de cabeza real de cada perfil 3D-, solo corrige
// que, a ojo, un vaso recto se ve más vacío de lo que debería frente a una
// copa con la misma fracción numérica.
const EMPUJE_LLENADO_VASOS = 0.15;

export function obtenerFraccionLlenado(nombreVaso) {
	const perfil = obtenerPerfilVaso(nombreVaso);
	const { altura, liquidBottom, liquidTop } = perfil;
	const fondoCaja = altura - liquidBottom;
	if (fondoCaja <= 0) return 1;
	const fraccion = (liquidTop - liquidBottom) / fondoCaja;
	const alias = ALIAS_VASOS[nombreVaso] || nombreVaso;
	const fraccionAjustada = VASOS_COPA.has(alias)
		? fraccion
		: fraccion + EMPUJE_LLENADO_VASOS;
	return Math.min(1, Math.max(0.5, fraccionAjustada));
}

export default PERFILES_VASOS;
