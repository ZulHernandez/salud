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
			[17.588, 34.891], [34.222, 40.015], [36.639, 57.276], [38.405, 74.808],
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
			[14.075, 51.691], [26.613, 58.814], [39.958, 64.193], [53.888, 67.963],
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
			[16.752, 51.47], [32.464, 57.581], [46.05, 67.566], [55.072, 81.415],
			[59.06, 97.846], [63.048, 114.277], [67.036, 130.707], [71.024, 147.138],
			[75.012, 163.569],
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
			[16.065, 37.17], [27.607, 48.514], [30.434, 64.63], [31.372, 81.112],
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
			[7.141, 114.288], [11.666, 121.487], [15.509, 129.131], [19.55, 136.672],
			[23.771, 144.113], [28.144, 151.467], [32.621, 158.758], [37.187, 165.993],
			[41.899, 173.132],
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
			[0.012, 116.0], [1.443, 116.01], [2.874, 116.041], [4.303, 116.093], [5.732, 116.167],
			[7.16, 116.262], [8.586, 116.38], [10.01, 116.522], [11.431, 116.686], [12.849, 116.876],
			[14.264, 117.09], [15.674, 117.329], [17.08, 117.595], [18.481, 117.889], [19.875, 118.21],
			[21.262, 118.56], [22.642, 118.94], [24.012, 119.351], [25.372, 119.794], [26.721, 120.272],
			[28.056, 120.787], [29.375, 121.341], [30.674, 121.94], [31.948, 122.592], [33.177, 123.323],
			[34.381, 124.096], [35.58, 124.877], [36.771, 125.67], [37.948, 126.484], [39.107, 127.323],
			[40.245, 128.19], [41.361, 129.085], [42.454, 130.009], [43.521, 130.962], [44.559, 131.946],
			[45.567, 132.961], [46.541, 134.009], [47.479, 135.09], [48.379, 136.202], [49.236, 137.347],
			[50.05, 138.524], [50.818, 139.731], [51.539, 140.967], [52.211, 142.23], [52.833, 143.518],
			[53.406, 144.83], [53.93, 146.161], [54.405, 147.51], [54.833, 148.876], [55.216, 150.254],
			[55.555, 151.644], [55.853, 153.043], [56.113, 154.451], [56.335, 155.864], [56.522, 157.282],
			[56.678, 158.705], [56.803, 160.13], [56.901, 161.557], [56.973, 162.986], [57.019, 164.416],
			[57.003, 165.847], [56.926, 167.276], [56.806, 168.701], [56.652, 170.124], [56.47, 171.543],
			[56.264, 172.959], [56.035, 174.371], [55.783, 175.78], [55.526, 177.187], [55.265, 178.594],
			[55.0, 180],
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
			[13.479, 68.225], [25.773, 73.475], [28.302, 86.769], [30.803, 100.093],
			[33.32, 113.414], [35.847, 126.733], [38.379, 140.051], [40.916, 153.368],
			[43.456, 166.684],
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
			[20.51, 6.422], [34.221, 16.222],
			[35.509, 36.698], [36.841, 57.171], [38.187, 77.644], [39.541, 98.116],
			[40.9, 118.587], [42.263, 139.058], [43.63, 159.529],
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
			[8.785, 29.407], [17.465, 30.806], [25.811, 33.549], [33.335, 38.06],
			[39.168, 44.59],
			[42.162, 52.788],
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
			[20.007, 30.283],
			[20.834, 51.672], [21.687, 73.06], [22.545, 94.448], [23.406, 115.836],
			[24.269, 137.224], [25.134, 158.612],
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
			[12.06, 57.581], [22.796, 63.199], [30.359, 72.68], [34.59, 84.094],
			[36.483, 96.138], [36.825, 108.332], [36.086, 120.511], [34.544, 132.616],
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
			[7.595, 109.205], [14.627, 112.349], [21.041, 116.636], [27.038, 121.48],
			[31.86, 127.486], [35.235, 134.413], [37.588, 141.762], [39.301, 149.287],
			[40.529, 156.907], [41.367, 164.58], [41.863, 172.283],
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
			[8.41, 89.939], [16.875, 94.02], [24.483, 99.656], [30.779, 106.696],
			[33.938, 115.528], [33.474, 124.979], [31.708, 134.284], [29.122, 143.398],
			[26.324, 152.451], [25.066, 161.787], [26.811, 171.085],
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
			[7.848, 81.984], [12.359, 89.834], [15.098, 98.497], [16.884, 107.411],
			[18.063, 116.426], [18.813, 125.488], [19.235, 134.571], [19.395, 143.663],
			[19.333, 152.756], [19.075, 161.846], [18.634, 170.929],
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
			[8.501, 80.365], [15.12, 85.545], [20.857, 91.712], [25.785, 98.543],
			[29.781, 105.956], [32.71, 113.851], [34.462, 122.087], [34.922, 130.487],
			[33.858, 138.847], [32.588, 147.179], [31.096, 155.474], [29.354, 163.719],
			[27.316, 171.897],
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
			[11.817, 47.24], [22.278, 55.053], [29.682, 65.749], [31.982, 78.522],
			[30.401, 91.494], [26.986, 104.126], [23.498, 116.739], [21.379, 129.644],
			[21.118, 142.72], [22.695, 155.702], [26.143, 168.315],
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
			[12.025, 79.181], [22.219, 85.104], [27.269, 96.1], [30.611, 107.724],
			[32.115, 119.73], [32.351, 131.834], [32.08, 143.939], [31.383, 156.024],
			[29.891, 168.04],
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
			[8.657, 93.427], [15.996, 97.916], [20.91, 105.205], [24.003, 113.406],
			[26.773, 121.752], [27.825, 130.473], [28.213, 139.261], [28.502, 148.041],
			[35.284, 152.956], [43.963, 154.381], [52.424, 156.692], [58.398, 162.939],
			[61.212, 171.243],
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
