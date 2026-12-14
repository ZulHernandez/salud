<?php
/**
 * Helpers compartidos entre og-image.php (miniatura por trago) y
 * og-image-general.php (miniatura genérica de marca/catálogo) -para no
 * duplicar la tipografía, los helpers de texto ni la textura de puntos
 * del fondo en los dos archivos-.
 */

// --- Tipografía: Outfit en 4 pesos, instancias estáticas del variable
// font oficial de Google Fonts (el sitio ya usa Outfit vía Google Fonts
// CSS, pero GD necesita archivos .ttf de un peso fijo cada uno). ---
$FUENTES = [
	"black" => __DIR__ . "/fonts/outfit/Outfit-Black.ttf",
	"bold" => __DIR__ . "/fonts/outfit/Outfit-Bold.ttf",
	"semibold" => __DIR__ . "/fonts/outfit/Outfit-SemiBold.ttf",
	"regular" => __DIR__ . "/fonts/outfit/Outfit-Regular.ttf",
];

// Outfit es una fuente solo-latín (igual que en el sitio real: ahí
// "font-family: Outfit, sans-serif" cae sola a una fuente del sistema
// para los glifos que a Outfit le faltan). GD no hace ese fallback por
// glifo, así que para los textos que cambian de alfabeto según el idioma
// (marca, "catálogo de coctelería", etiqueta de alcohol) se usa Noto
// Sans (cirílico, para ru) o Noto Sans JP (para ja) en su lugar.
$FUENTE_MARCA_POR_IDIOMA = [
	"ja" => __DIR__ . "/fonts/outfit/NotoSansJP-Bold.ttf",
	"ru" => __DIR__ . "/fonts/outfit/NotoSans-Bold.ttf",
];

function slugify_php($valor) {
	// Espejo de src/utils/slug.js: NFD, quita acentos, minúsculas, todo lo
	// que no sea [a-z0-9] se vuelve "-", recorta guiones en las puntas.
	$transliterado = @iconv("UTF-8", "ASCII//TRANSLIT//IGNORE", $valor);
	if ($transliterado === false) $transliterado = $valor;
	$minusc = strtolower($transliterado);
	$conGuiones = preg_replace("/[^a-z0-9]+/", "-", $minusc);
	return trim($conGuiones, "-");
}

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

// Centra $texto (con tracking opcional) horizontalmente dentro de un
// bloque de ancho $anchoBloque cuyo borde izquierdo está en $xBloque.
function dibujar_texto_centrado($im, $fuente, $size, $color, $xBloque, $anchoBloque, $y, $texto, $tracking = 0) {
	[$ancho] = medir_texto($fuente, $size, $texto, $tracking);
	$x = $xBloque + (int) round(($anchoBloque - $ancho) / 2);
	dibujar_texto($im, $fuente, $size, $color, $x, $y, $texto, $tracking);
	return $ancho;
}

// Envuelve $texto en líneas que quepan en $maxAncho, reduciendo el tamaño
// de fuente (desde $sizeInicial, de a $paso, hasta $sizeMin) si con
// $maxLineas no alcanza. Corta por espacios -y por "・", el separador que
// usan las transliteraciones japonesas en vez de espacio- y, si ni así
// hay un punto de corte, se sigue achicando la fuente para que esa única
// línea quepa en $maxAncho en vez de desbordarse.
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

// Textura de puntos del fondo real (index.scss, body::before): grilla de
// 8px, dos capas desfasadas 4px/4px, rotadas 15°, mezcladas "multiply" -
// acá con el punto agrandado (2x2) y el oscurecido reforzado (15% en vez
// del 6% real) a propósito: la miniatura se ve en un feed a una escala
// mucho más chica que la página real, así que el punto de 1px/6% real
// directamente desaparece ahí -esto compensa esa reducción manteniendo la
// misma grilla/rotación/dos-capas reales, no un patrón inventado-. Se
// dibuja al final, encima de todo el contenido, igual que el z-index:9999
// real.
function dibujar_textura_puntos($im, $w, $h) {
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
