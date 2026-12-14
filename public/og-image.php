<?php
/**
 * Genera la imagen de Open Graph (1200x630) para un trago específico, con
 * GD (sin Imagick: así funciona en cualquier hosting con PHP+GD, sin
 * depender de que el servidor tenga librsvg/Imagick instalado).
 *
 * Replica, simplificado para una miniatura chica, el mismo patrón visual
 * que ya usa el catálogo real:
 *   - el trago en su vaso real: el mismo ícono "empty" (src/assets/icons/
 *     glassware/empty/*.svg) y el mismo recorte de líquido (liquid.path
 *     de glassware.js, el que usa CoViewer.jsx) -pre-renderizados a PNG
 *     una sola vez por tipo de vaso, no inventados-, con el color YA
 *     mezclado (mix_color) relleno adentro, igual que se ve la card en
 *     el catálogo real por defecto (card.scss: las capas por ingrediente
 *     solo se revelan en :hover, así que la miniatura -que no puede tener
 *     hover- muestra el color mezclado, no las capas).
 *   - debajo, centrados (máximo 5 por fila, igual que el mockup), un
 *     swatch circular por ingrediente con su color real (licours.js) y
 *     el mismo borde punteado del sitio (card.scss: border:#333333
 *     dashed 2px) -capturado con una captura real del navegador, no
 *     aproximado a mano-.
 *   - "NNN cal" / "NN.N% alc./vol" igual que infoAli en las tarjetas.
 *   - la misma textura de puntos del fondo del sitio (index.scss,
 *     body::before: grilla de 8px, dos capas desfasadas 4px/4px,
 *     rotadas 15°, mezcladas a muy baja opacidad).
 *
 * Uso: og-image.php?slug=negroni&lang=es
 * Devuelve: image/png
 */

header("Content-Type: image/png");

require __DIR__ . "/og-textos.php";

// --- 0) Tipografía: Outfit en 4 pesos, instancias estáticas del variable
// font oficial de Google Fonts (el sitio ya usa Outfit vía Google Fonts
// CSS, pero GD necesita archivos .ttf de un peso fijo cada uno).
$FUENTES = [
	"black" => __DIR__ . "/fonts/outfit/Outfit-Black.ttf",
	"bold" => __DIR__ . "/fonts/outfit/Outfit-Bold.ttf",
	"semibold" => __DIR__ . "/fonts/outfit/Outfit-SemiBold.ttf",
	"regular" => __DIR__ . "/fonts/outfit/Outfit-Regular.ttf",
];

// Outfit es una fuente solo-latín (igual que en el sitio real: ahí
// "font-family: Outfit, sans-serif" cae sola a una fuente del sistema
// para los glifos que a Outfit le faltan). GD no hace ese fallback por
// glifo, así que para "marca" y la etiqueta de alcohol -los 2 únicos
// textos de la imagen que cambian de alfabeto según el idioma, ya que
// el nombre del trago se mantiene en su idioma original- se usa Noto
// Sans (cirílico, para ru) o Noto Sans JP (para ja) en su lugar.
$FUENTE_MARCA_POR_IDIOMA = [
	"ja" => __DIR__ . "/fonts/outfit/NotoSansJP-Bold.ttf",
	"ru" => __DIR__ . "/fonts/outfit/NotoSans-Bold.ttf",
];

$DIR_VASOS = __DIR__ . "/vasos";

// --- 1) Leer datos del trago ---
$slug = isset($_GET["slug"]) ? trim($_GET["slug"]) : "";
$lang = isset($_GET["lang"]) ? trim($_GET["lang"]) : "es";

function slugify_php($valor) {
	$transliterado = @iconv("UTF-8", "ASCII//TRANSLIT//IGNORE", $valor);
	if ($transliterado === false) $transliterado = $valor;
	$minusc = strtolower($transliterado);
	$conGuiones = preg_replace("/[^a-z0-9]+/", "-", $minusc);
	return trim($conGuiones, "-");
}

$drinks = json_decode(file_get_contents(__DIR__ . "/data/drinks.json"), true) ?: [];
$datosOg = json_decode(file_get_contents(__DIR__ . "/data/og-datos.json"), true) ?: [];
$colores = $datosOg["coloresLicours"] ?? [];
$nombresPorIdioma = $datosOg["nombresTragosPorIdioma"] ?? [];
$perfilesVasos = $datosOg["perfilesVasos"] ?? [];
$cajasLiquido = $datosOg["cajasLiquido"] ?? [];

$clave = null;
$receta = null;
foreach ($drinks as $k => $v) {
	if (slugify_php($k) === $slug) {
		$clave = $k;
		$receta = $v;
		break;
	}
}

// --- 2) Lienzo base ---
$W = 1200;
$H = 630;
$im = imagecreatetruecolor($W, $H);
imagesavealpha($im, true);
imageantialias($im, true);

function gd_color($im, $hex) {
	$hex = ltrim($hex, "#");
	if (strlen($hex) === 3) {
		$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
	}
	$r = hexdec(substr($hex, 0, 2));
	$g = hexdec(substr($hex, 2, 2));
	$b = hexdec(substr($hex, 4, 2));
	return imagecolorallocate($im, $r, $g, $b);
}

function hex_a_rgb($hex) {
	$hex = ltrim($hex, "#");
	if (strlen($hex) === 3) {
		$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
	}
	return [hexdec(substr($hex, 0, 2)), hexdec(substr($hex, 2, 2)), hexdec(substr($hex, 4, 2))];
}

$COLOR_FONDO = gd_color($im, "#FAFAFA");
$COLOR_ROJO = gd_color($im, "#FF3F3F");
$COLOR_NEGRO = gd_color($im, "#333333");
$COLOR_GRIS_SWATCH = gd_color($im, "#E3E3E3");
$COLOR_BLANCO = gd_color($im, "#FFFFFF");

imagefilledrectangle($im, 0, 0, $W, $H, $COLOR_FONDO);

// --- Helpers de texto (tamaños en "size" de imagettftext, que para Outfit
// a este DPI quedan muy cerca del tamaño en px que se ve en el mockup) ---

function medir_texto($fuente, $size, $texto, $tracking = 0) {
	// Con tracking manual: GD no soporta letter-spacing nativo, así que
	// sumamos el ancho letra por letra si tracking != 0.
	if ($tracking === 0) {
		$box = imagettfbbox($size, 0, $fuente, $texto);
		return [$box[2] - $box[0], $box[1] - $box[7]];
	}
	$ancho = 0;
	$alturaMax = 0;
	$chars = preg_split("//u", $texto, -1, PREG_SPLIT_NO_EMPTY);
	foreach ($chars as $i => $ch) {
		$box = imagettfbbox($size, 0, $fuente, $ch);
		$ancho += ($box[2] - $box[0]);
		if ($i < count($chars) - 1) $ancho += $tracking;
		$alturaMax = max($alturaMax, $box[1] - $box[7]);
	}
	return [$ancho, $alturaMax];
}

function dibujar_texto($im, $fuente, $size, $color, $x, $y, $texto, $tracking = 0) {
	// $y acá es el TOPE visual del texto (no la baseline que pide GD).
	$box = imagettfbbox($size, 0, $fuente, "Hg");
	$ascenso = abs($box[7]);
	$baselineY = $y + $ascenso;

	if ($tracking === 0) {
		imagettftext($im, $size, 0, $x, $baselineY, $color, $fuente, $texto);
		return;
	}
	$cursorX = $x;
	$chars = preg_split("//u", $texto, -1, PREG_SPLIT_NO_EMPTY);
	foreach ($chars as $ch) {
		imagettftext($im, $size, 0, $cursorX, $baselineY, $color, $fuente, $ch);
		$chBox = imagettfbbox($size, 0, $fuente, $ch);
		$cursorX += ($chBox[2] - $chBox[0]) + $tracking;
	}
}

// Envuelve $texto en líneas que quepan en $maxAncho, reduciendo el tamaño
// de fuente (desde $sizeInicial, de a $paso, hasta $sizeMin) si con
// $maxLineas no alcanza. Corta por espacios -y por "・", el separador que
// usan las transliteraciones japonesas en vez de espacio- y, si ni así
// hay un punto de corte (p. ej. un nombre en katakana de una sola
// palabra, sin espacios ni "・"), se sigue achicando la fuente para que
// esa única línea quepa en $maxAncho en vez de desbordarse.
function envolver_texto($fuente, $sizeInicial, $sizeMin, $paso, $texto, $maxAncho, $maxLineas) {
	$texto = str_replace("・", " ・", $texto);
	$size = $sizeInicial;
	$ultimoIntento = [$texto];
	while ($size >= $sizeMin) {
		$palabras = preg_split('/\s+/u', trim($texto), -1, PREG_SPLIT_NO_EMPTY);
		$lineas = [];
		$lineaActual = "";
		foreach ($palabras as $palabra) {
			$intento = $lineaActual === "" ? $palabra : "$lineaActual $palabra";
			[$ancho] = medir_texto($fuente, $size, $intento);
			if ($ancho <= $maxAncho || $lineaActual === "") {
				$lineaActual = $intento;
			} else {
				$lineas[] = $lineaActual;
				$lineaActual = $palabra;
			}
		}
		if ($lineaActual !== "") $lineas[] = $lineaActual;
		$lineas = array_map(fn($l) => str_replace(" ・", "・", $l), $lineas);
		$ultimoIntento = $lineas;

		$anchoMaximoDeLinea = 0;
		foreach ($lineas as $linea) {
			[$anchoLinea] = medir_texto($fuente, $size, $linea);
			$anchoMaximoDeLinea = max($anchoMaximoDeLinea, $anchoLinea);
		}

		if ((count($lineas) <= $maxLineas && $anchoMaximoDeLinea <= $maxAncho) || $size <= $sizeMin) {
			return [$size, $lineas];
		}
		$size -= $paso;
	}
	return [$size, $ultimoIntento];
}

// --- El trago en su vaso real: compone, sobre los PNG pre-renderizados a
// partir de los assets reales del sitio (empty.svg + liquid.path de
// glassware.js), el color YA MEZCLADO (mix_color) dentro del recorte real
// del líquido, respetando el espacio de cabeza real (fraccionLlenado) -
// igual que se ve la card por defecto, sin los estados de :hover-. ---
function dibujar_trago_en_vaso($im, $x0, $y0, $tamano, $slugVaso, $cajaLiquido, $fraccionLlenado, $colorMezclaHex, $dirVasos) {
	$rutaEmpty = "$dirVasos/{$slugVaso}-empty.png";
	$rutaMask = "$dirVasos/{$slugVaso}-mask.png";
	if (!file_exists($rutaEmpty) || !file_exists($rutaMask) || $cajaLiquido === null) return;

	$emptyImg = imagecreatefrompng($rutaEmpty);
	$maskImg = imagecreatefrompng($rutaMask);
	if ($emptyImg === false || $maskImg === false) return;

	$lienzo = imagesx($emptyImg);
	$escalaPng = $lienzo / 200;
	[$r, $g, $b] = hex_a_rgb($colorMezclaHex);

	$capaLiquido = imagecreatetruecolor($lienzo, $lienzo);
	imagesavealpha($capaLiquido, true);
	imagealphablending($capaLiquido, false);
	$transparente = imagecolorallocatealpha($capaLiquido, 0, 0, 0, 127);
	imagefilledrectangle($capaLiquido, 0, 0, $lienzo, $lienzo, $transparente);

	$cajaAncho = $cajaLiquido["width"] * $escalaPng;
	$cajaAlto = $cajaLiquido["height"] * $escalaPng;
	$cajaX = ((200 - $cajaLiquido["width"]) / 2 + $cajaLiquido["marginLeft"]) * $escalaPng;
	$cajaY = $cajaLiquido["marginTop"] * $escalaPng;

	// Espacio de cabeza: igual que el sitio real, solo se pinta el tramo
	// de abajo (fraccionLlenado) de la caja de líquido; el resto, arriba,
	// queda transparente -se ve el fondo de la página a través-.
	$topePintadoY = $cajaY + $cajaAlto * (1 - $fraccionLlenado);
	$filaDesde = max(0, (int) floor($topePintadoY));
	$filaHasta = min($lienzo - 1, (int) ceil($cajaY + $cajaAlto));
	$colDesde = max(0, (int) floor($cajaX));
	$colHasta = min($lienzo - 1, (int) ceil($cajaX + $cajaAncho));

	for ($y = $filaDesde; $y <= $filaHasta; $y++) {
		for ($x = $colDesde; $x <= $colHasta; $x++) {
			$rgba = imagecolorat($maskImg, $x, $y);
			$alphaMask = ($rgba >> 24) & 0x7F; // GD: 0=opaco, 127=transparente
			if ($alphaMask >= 120) continue;
			$color = imagecolorallocatealpha($capaLiquido, $r, $g, $b, $alphaMask);
			imagesetpixel($capaLiquido, $x, $y, $color);
		}
	}

	// Combina: líquido abajo, el ícono real del vaso (facetas/contorno)
	// encima -mismo orden que el DOM real: el <img> pinta después del div
	// de líquido-.
	$vasoFinal = imagecreatetruecolor($lienzo, $lienzo);
	imagesavealpha($vasoFinal, true);
	imagealphablending($vasoFinal, false);
	imagefilledrectangle($vasoFinal, 0, 0, $lienzo, $lienzo, $transparente);
	imagealphablending($vasoFinal, true);
	imagecopy($vasoFinal, $capaLiquido, 0, 0, 0, 0, $lienzo, $lienzo);
	imagecopy($vasoFinal, $emptyImg, 0, 0, 0, 0, $lienzo, $lienzo);

	$resize = imagecreatetruecolor($tamano, $tamano);
	imagesavealpha($resize, true);
	imagealphablending($resize, false);
	imagefilledrectangle($resize, 0, 0, $tamano, $tamano, imagecolorallocatealpha($resize, 0, 0, 0, 127));
	imagecopyresampled($resize, $vasoFinal, 0, 0, 0, 0, $tamano, $tamano, $lienzo, $lienzo);

	imagealphablending($im, true);
	imagecopy($im, $resize, $x0, $y0, 0, 0, $tamano, $tamano);

	imagedestroy($capaLiquido);
	imagedestroy($vasoFinal);
	imagedestroy($resize);
	imagedestroy($emptyImg);
	imagedestroy($maskImg);
}

// Swatch circular: relleno sólido del color real del ingrediente +, encima,
// el anillo punteado capturado con una captura real de Chromium sobre la
// regla CSS real (card.scss: border:#333333 dashed 2px;border-radius:50%),
// reescalado -no una elipse punteada aproximada a mano-.
function dibujar_swatch($im, $x, $y, $dot, $colorHex, $anilloImg) {
	[$r, $g, $b] = hex_a_rgb($colorHex);
	$color = imagecolorallocate($im, $r, $g, $b);
	imagefilledellipse($im, (int) round($x + $dot / 2), (int) round($y + $dot / 2), $dot, $dot, $color);

	if ($anilloImg !== null) {
		$anilloLado = imagesx($anilloImg);
		$temp = imagecreatetruecolor($dot, $dot);
		imagesavealpha($temp, true);
		imagealphablending($temp, false);
		imagefilledrectangle($temp, 0, 0, $dot, $dot, imagecolorallocatealpha($temp, 0, 0, 0, 127));
		imagecopyresampled($temp, $anilloImg, 0, 0, 0, 0, $dot, $dot, $anilloLado, $anilloLado);
		imagealphablending($im, true);
		imagecopy($im, $temp, (int) round($x), (int) round($y), 0, 0, $dot, $dot);
		imagedestroy($temp);
	}
}

// Textura de puntos del fondo real (index.scss, body::before): grilla de
// 8px, dos capas desfasadas 4px/4px, rotadas 15°, mezcladas a opacity
// 0.06 sobre blanco -ya resuelto acá al color final (#FAFAFA * 0.94)
// porque GD no mezcla con "multiply" nativamente-. Se dibuja al final,
// encima de todo el contenido, igual que el z-index:9999 real.
function dibujar_textura_puntos($im, $w, $h) {
	// "multiply" real: cada punto oscurece lo que ya hay debajo -mismo
	// mecanismo que el sitio real (multiplicar por negro dentro del
	// punto, el resto sin tocar)-, pero con el punto un poco más grande
	// (2x2 en vez de 1px) y el oscurecido más fuerte (15% en vez del 6%
	// real) a propósito: la miniatura se comparte y se ve en un feed a
	// una escala mucho más chica que la página real (2 a 4 veces más
	// reducida), así que el punto de 1px/6% real directamente desaparece
	// ahí -esto compensa esa reducción mantiendo la misma grilla/
	// rotación/dos-capas reales, no un patrón inventado-.
	$centroX = $w / 2;
	$centroY = $h / 2;
	$anguloRad = deg2rad(15);
	$cos = cos($anguloRad);
	$sin = sin($anguloRad);
	$margen = 150;
	$factor = 0.85;
	$cacheColores = [];

	foreach ([[0, 0], [4, 4]] as [$fx, $fy]) {
		for ($py = -$margen; $py <= $h + $margen; $py += 8) {
			for ($px = -$margen; $px <= $w + $margen; $px += 8) {
				$x0 = $px + $fx - $centroX;
				$y0 = $py + $fy - $centroY;
				$xr = (int) round($x0 * $cos - $y0 * $sin + $centroX);
				$yr = (int) round($x0 * $sin + $y0 * $cos + $centroY);
				foreach ([[0, 0], [1, 0], [0, 1], [1, 1]] as [$dx, $dy]) {
					$x = $xr + $dx;
					$y = $yr + $dy;
					if ($x < 0 || $x >= $w || $y < 0 || $y >= $h) continue;
					$actual = imagecolorat($im, $x, $y);
					if (!isset($cacheColores[$actual])) {
						$r = ($actual >> 16) & 0xFF;
						$g = ($actual >> 8) & 0xFF;
						$b = $actual & 0xFF;
						$cacheColores[$actual] = imagecolorallocate(
							$im,
							(int) round($r * $factor),
							(int) round($g * $factor),
							(int) round($b * $factor)
						);
					}
					imagesetpixel($im, $x, $y, $cacheColores[$actual]);
				}
			}
		}
	}
}

// --- 3) Caja izquierda: el trago en su vaso real + sus swatches debajo,
// centrados ---
$BOX_SIZE = 250;
$BOX_X = 90;
$GAP_BOX_SWATCHES = 30;

$ingredientes = $receta["ingredients"] ?? [];
$nombreVaso = $receta["glass"] ?? "rocks";
$slugVaso = slugify_php($nombreVaso);
$perfilVaso = $perfilesVasos[$nombreVaso] ?? ($perfilesVasos["rocks"] ?? null);
$cajaLiquido = $cajasLiquido[$nombreVaso] ?? ($cajasLiquido["rocks"] ?? null);
$fraccionLlenado = $perfilVaso["fraccionLlenado"] ?? 1;

$colorMezclaHex = $receta["mix_color"]
	?? ($colores[$ingredientes[0]["alcohol"] ?? ""] ?? "#CCCCCC");

// Máximo 5 swatches por fila (igual que el mockup); si hay más, se
// acomodan en filas de abajo, siempre centradas -nunca pegadas a la
// izquierda-.
$PORFILA_MAX = 5;
$DOT = 28;
$GAP_SWATCH = (int) round($DOT * 0.5); // misma proporción gap:diámetro que el sitio real (1rem de gap : 2rem de diámetro)

$filasIngredientes = array_chunk($ingredientes, $PORFILA_MAX);
$filasSwatches = count($filasIngredientes);
$altoSwatches = $filasSwatches > 0 ? ($filasSwatches * $DOT + ($filasSwatches - 1) * $GAP_SWATCH) : 0;
$altoColIzq = $BOX_SIZE + ($filasSwatches > 0 ? $GAP_BOX_SWATCHES + $altoSwatches : 0);
$BOX_Y = intdiv($H - $altoColIzq, 2);

dibujar_trago_en_vaso($im, $BOX_X, $BOX_Y, $BOX_SIZE, $slugVaso, $cajaLiquido, $fraccionLlenado, $colorMezclaHex, $DIR_VASOS);

if ($filasSwatches > 0) {
	$rutaAnillo = "$DIR_VASOS/swatch-ring.png";
	$anilloImg = file_exists($rutaAnillo) ? imagecreatefrompng($rutaAnillo) : null;

	$y = $BOX_Y + $BOX_SIZE + $GAP_BOX_SWATCHES;
	foreach ($filasIngredientes as $fila) {
		$n = count($fila);
		$anchoFila = $n * $DOT + ($n - 1) * $GAP_SWATCH;
		$x = $BOX_X + intdiv($BOX_SIZE - $anchoFila, 2);
		foreach ($fila as $ingrediente) {
			$claveAlcohol = $ingrediente["alcohol"] ?? null;
			$colorHex = ($claveAlcohol !== null && !empty($colores[$claveAlcohol])) ? $colores[$claveAlcohol] : "#E3E3E3";
			dibujar_swatch($im, $x, $y, $DOT, $colorHex, $anilloImg);
			$x += $DOT + $GAP_SWATCH;
		}
		$y += $DOT + $GAP_SWATCH;
	}

	if ($anilloImg !== null) imagedestroy($anilloImg);
}

// --- 4) Columna derecha: arma la lista de bloques a dibujar, mide todo
// primero para poder centrar verticalmente el conjunto (útil porque la
// fila de stats puede faltar si infoAli viene vacío) ---
$COL_X = $BOX_X + $BOX_SIZE + 80;
$COL_W = $W - $COL_X - 90;

// Mismo texto de marca que usa el navbar real (navbar-head-logo__h1 en
// i18n.js: "¡Salud!", "Cheers!", etc.), en minúsculas porque el sitio
// entero fuerza text-transform:lowercase -ver body{} en index.scss-.
$lang = in_array($lang, $IDIOMAS_VALIDOS, true) ? $lang : "es";
$nombreMarca = mb_strtolower($TEXTOS[$lang]["marca"], "UTF-8");

// Nombre del trago EN ESE IDIOMA: igual que el sitio real (t(drink.name),
// ver i18n.js -> drinks), no la clave cruda. En es/en el nombre queda
// igual que la clave (son nombres propios, política ya acordada); en
// ja/ru es la transliteración fonética real (ej. "negroni" -> "ネグローニ"
// / "негрони"), nunca la clave en inglés/español.
$nombreTrago = $clave !== null
	? mb_strtolower($nombresPorIdioma[$lang][$clave] ?? $clave, "UTF-8")
	: "";

// Fuente negra (900) para "marca": Outfit de por sí, o Noto en ja/ru.
$fuenteMarca = $FUENTE_MARCA_POR_IDIOMA[$lang] ?? $FUENTES["black"];
$fuenteLabel = $FUENTE_MARCA_POR_IDIOMA[$lang] ?? $FUENTES["regular"];
// El nombre del trago en ja/ru va en su propio alfabeto (katakana/
// cirílico): Outfit no lo tiene, así que ahí también cae a Noto.
$fuenteTitulo = $FUENTE_MARCA_POR_IDIOMA[$lang] ?? $FUENTES["bold"];

// Stats (igual que CoCard.jsx: solo si el valor existe)
$cal = $receta["infoAli"]["calories"] ?? null;
$alc = $receta["infoAli"]["alcVol"] ?? null;
$labelAlc = $lang === "ja" ? "アルコール分" : ($lang === "ru" ? "алк./об." : "alc./vol.");

// "NNN kcal" y "NN.N% <label>" SIEMPRE van en una sola fila (nunca
// apiladas): si no caben a 70/38 (tamaño base), se van achicando -número
// y etiqueta a la misma proporción- hasta que entren en $COL_W. La
// etiqueta japonesa es bastante más ancha que "alc./vol.", así que suele
// ser la que fuerza el achique.
$SIZE_NUM_BASE = 70;
$SIZE_LABEL_BASE = 38;
$SIZE_NUM_MIN = 40;

function medir_grupo_stat($fuenteNum, $sizeNum, $textoNum, $fuenteLabel, $sizeLabel, $textoLabel) {
	[$a1] = medir_texto($fuenteNum, $sizeNum, $textoNum);
	[$a2] = medir_texto($fuenteLabel, $sizeLabel, $textoLabel);
	return $a1 + 12 + $a2;
}

$textoCal = $cal !== null ? "$cal" : null;
$textoAlc = $alc !== null ? "$alc%" : null;

$sizeNum = $SIZE_NUM_BASE;
$sizeLabel = $SIZE_LABEL_BASE;
while (true) {
	$anchoGrupoCal = $textoCal !== null
		? medir_grupo_stat($FUENTES["semibold"], $sizeNum, $textoCal, $FUENTES["regular"], $sizeLabel, "kcal")
		: 0;
	$anchoGrupoAlc = $textoAlc !== null
		? medir_grupo_stat($FUENTES["semibold"], $sizeNum, $textoAlc, $fuenteLabel, $sizeLabel, $labelAlc)
		: 0;
	$anchoTotalStats = $anchoGrupoCal + ($textoCal !== null && $textoAlc !== null ? 50 : 0) + $anchoGrupoAlc;
	if ($anchoTotalStats <= $COL_W || $sizeNum <= $SIZE_NUM_MIN) break;
	$sizeNum = max($SIZE_NUM_MIN, $sizeNum - 2);
	$sizeLabel = (int) round($SIZE_LABEL_BASE * ($sizeNum / $SIZE_NUM_BASE));
}
$offsetLabel = (int) round(28 * ($sizeNum / $SIZE_NUM_BASE));

// Medir bloques
[$anchoMarca, $altoMarca] = medir_texto($fuenteMarca, 48, $nombreMarca, 5);
[$sizeTitulo, $lineasTitulo] = envolver_texto($fuenteTitulo, 80, 36, 4, $nombreTrago, $COL_W, 2);
$altoLineaTitulo = $sizeTitulo * 1.15;
$altoTitulo = $altoLineaTitulo * count($lineasTitulo);

$hayStats = ($cal !== null) || ($alc !== null);
$altoStats = $hayStats ? (int) round(74 * ($sizeNum / $SIZE_NUM_BASE)) : 0;

$GAP_MARCA_LINEA = 14;
$GROSOR_LINEA = 3;
$GAP_LINEA_TITULO = 25;
$GAP_TITULO_STATS = 35;

$altoMarcaYLinea = $altoMarca + $GAP_MARCA_LINEA + $GROSOR_LINEA + $GAP_LINEA_TITULO;

$altoTotal = $altoMarcaYLinea + $altoTitulo
	+ ($hayStats ? $GAP_TITULO_STATS + $altoStats : 0);

$cursorY = intdiv($H - (int) $altoTotal, 2);

// --- 4a) "salud!" + línea roja de ancho completo DEBAJO de la palabra
// (no al lado) ---
dibujar_texto($im, $fuenteMarca, 48, $COLOR_ROJO, $COL_X, $cursorY, $nombreMarca, 5);
$lineaY = $cursorY + $altoMarca + $GAP_MARCA_LINEA;
imagesetthickness($im, $GROSOR_LINEA);
imageline($im, $COL_X, $lineaY, $COL_X + $COL_W, $lineaY, $COLOR_ROJO);
imagesetthickness($im, 1);
$cursorY += $altoMarcaYLinea;

// --- 4b) Nombre del trago, YA en el idioma de la vista (en minúsculas,
// como lo fuerza el sitio). El tracking negativo (-1) es el de Outfit en
// el mockup; en ja/ru -con Noto, no Outfit- se deja en 0 porque ese
// ajuste fue calibrado a ojo para Outfit y en otra fuente no aplica.
$trackingTitulo = ($fuenteTitulo === $FUENTES["bold"]) ? -1 : 0;
foreach ($lineasTitulo as $linea) {
	dibujar_texto($im, $fuenteTitulo, $sizeTitulo, $COLOR_NEGRO, $COL_X, $cursorY, $linea, $trackingTitulo);
	$cursorY += $altoLineaTitulo;
}

// --- 4c) Stats: calorías / % alcohol (igual que CoCard.jsx), siempre en
// una sola fila -se achican (ver $sizeNum/$sizeLabel más arriba) en vez
// de apilarse en 2 filas-. ---
if ($hayStats) {
	$cursorY += $GAP_TITULO_STATS;
	$x = $COL_X;

	if ($textoCal !== null) {
		dibujar_texto($im, $FUENTES["semibold"], $sizeNum, $COLOR_NEGRO, $x, $cursorY, $textoCal);
		[$anchoCal] = medir_texto($FUENTES["semibold"], $sizeNum, $textoCal);
		$x += $anchoCal + 12;
		dibujar_texto($im, $FUENTES["regular"], $sizeLabel, $COLOR_NEGRO, $x, $cursorY + $offsetLabel, "kcal");
		[$anchoLabel] = medir_texto($FUENTES["regular"], $sizeLabel, "kcal");
		$x += $anchoLabel + 50;
	}
	if ($textoAlc !== null) {
		dibujar_texto($im, $FUENTES["semibold"], $sizeNum, $COLOR_NEGRO, $x, $cursorY, $textoAlc);
		[$anchoAlc] = medir_texto($FUENTES["semibold"], $sizeNum, $textoAlc);
		$x += $anchoAlc + 12;
		dibujar_texto($im, $fuenteLabel, $sizeLabel, $COLOR_NEGRO, $x, $cursorY + $offsetLabel, $labelAlc);
	}
}

// --- 5) Textura de puntos del fondo, encima de todo (igual z-index:9999
// del sitio real) ---
dibujar_textura_puntos($im, $W, $H);

// --- 6) Salida ---
imagepng($im);
imagedestroy($im);
