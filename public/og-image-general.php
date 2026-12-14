<?php
/**
 * Genera la imagen de Open Graph (1200x630) GENÉRICA del sitio (home, o
 * cualquier ruta que no sea un trago específico -ver og.php-), con GD
 * (sin Imagick, igual que og-image.php, por lo mismo: así funciona en
 * cualquier hosting con PHP+GD sin depender de librsvg/Imagick).
 *
 * Sigue el mockup de Figma que armó el dueño del sitio para esta miniatura
 * (node 465:9011 de SALUD !), con las mismas reglas que ya usa la
 * miniatura por trago:
 *   - traducido según $lang (igual que og-image.php): la marca y el
 *     subtítulo salen de $TEXTOS (ver og-textos.php), no hay texto fijo
 *     en un solo idioma.
 *   - la fila de 25 copas es un repintado EN SILUETA (relleno plano
 *     #333333) de los mismos íconos reales "empty.svg" que ya usa el
 *     sitio (los mismos PNG pre-renderizados de public/vasos/, ver
 *     og-image.php) -no un dibujo aparte ni un ícono inventado-, en el
 *     mismo orden alfabético por slug que el mockup de Figma.
 *   - la misma textura de puntos del fondo del sitio que la miniatura
 *     por trago (ver og-helpers.php).
 *
 * Uso: og-image-general.php?lang=es
 * Devuelve: image/png
 */

header("Content-Type: image/png");

require __DIR__ . "/og-textos.php";
require __DIR__ . "/og-helpers.php";

$DIR_VASOS = __DIR__ . "/vasos";

$lang = isset($_GET["lang"]) ? trim($_GET["lang"]) : "es";
$lang = in_array($lang, $IDIOMAS_VALIDOS, true) ? $lang : "es";

// --- Lienzo base (igual que og-image.php) ---
$W = 1200;
$H = 630;
$im = imagecreatetruecolor($W, $H);
imagesavealpha($im, true);
imageantialias($im, true);

$COLOR_FONDO = gd_color($im, "#FAFAFA");
$COLOR_ROJO = gd_color($im, "#FF3F3F");
$COLOR_NEGRO = gd_color($im, "#333333");

imagefilledrectangle($im, 0, 0, $W, $H, $COLOR_FONDO);

// --- Repinta, en una sola fila que envuelve, la silueta plana (#333333)
// de un vaso vacío real: toma el PNG ya pre-renderizado del ícono real
// (public/vasos/{slug}-empty.png, el mismo que usa og-image.php) y
// conserva su canal alfa (la forma exacta, con el mismo antialiasing),
// pero reemplaza el color por uno plano -así es como se ve en el mockup:
// silueta lisa, sin las facetas/sombras de varios tonos del ícono real a
// color-. ---
function dibujar_vaso_silueta($im, $x0, $y0, $tamano, $slugVaso, $colorHex, $dirVasos) {
	$ruta = "$dirVasos/{$slugVaso}-empty.png";
	if (!file_exists($ruta)) return;
	$origen = imagecreatefrompng($ruta);
	if ($origen === false) return;
	$ladoOrigen = imagesx($origen);

	// Reescala primero (más barato recolorear ya en el tamaño chico final
	// que pixel por pixel sobre el PNG de 400x400).
	$chico = imagecreatetruecolor($tamano, $tamano);
	imagesavealpha($chico, true);
	imagealphablending($chico, false);
	imagefilledrectangle($chico, 0, 0, $tamano, $tamano, imagecolorallocatealpha($chico, 0, 0, 0, 127));
	imagecopyresampled($chico, $origen, 0, 0, 0, 0, $tamano, $tamano, $ladoOrigen, $ladoOrigen);

	[$r, $g, $b] = hex_a_rgb($colorHex);
	$silueta = imagecreatetruecolor($tamano, $tamano);
	imagesavealpha($silueta, true);
	imagealphablending($silueta, false);
	$transparente = imagecolorallocatealpha($silueta, 0, 0, 0, 127);
	imagefilledrectangle($silueta, 0, 0, $tamano, $tamano, $transparente);
	for ($y = 0; $y < $tamano; $y++) {
		for ($x = 0; $x < $tamano; $x++) {
			$rgba = imagecolorat($chico, $x, $y);
			$alpha = ($rgba >> 24) & 0x7F;
			if ($alpha >= 127) continue;
			$color = imagecolorallocatealpha($silueta, $r, $g, $b, $alpha);
			imagesetpixel($silueta, $x, $y, $color);
		}
	}

	imagealphablending($im, true);
	imagecopy($im, $silueta, $x0, $y0, 0, 0, $tamano, $tamano);

	imagedestroy($origen);
	imagedestroy($chico);
	imagedestroy($silueta);
}

// --- Las 25 copas reales, en el mismo orden alfabético por slug que usa
// el mockup de Figma (confirmado contra la capa de Figma: absinthe-glass,
// boston_pint-glass, collins, copita_sherry-glass, ... toddy-glass -el
// mismo orden que da ordenar alfabéticamente los 25 slugs-). ---
$slugsVasos = [];
foreach (glob("$DIR_VASOS/*-empty.png") ?: [] as $ruta) {
	$slugsVasos[] = basename($ruta, "-empty.png");
}
sort($slugsVasos);

// --- Texto: marca + subtítulo, en Outfit (o Noto si el idioma no tiene
// glifos latinos: ver og-helpers.php) -mismo criterio que og-image.php. ---
$esLatino = !in_array($lang, ["ja", "ru"], true);
$fuenteMarca = $FUENTE_MARCA_POR_IDIOMA[$lang] ?? $FUENTES["black"];
$fuenteCatalogo = $FUENTE_MARCA_POR_IDIOMA[$lang] ?? $FUENTES["bold"];

// El sitio entero fuerza text-transform:lowercase (ver body{} en
// index.scss) -igual que el "marca" de og-image.php-.
$nombreMarca = mb_strtolower($TEXTOS[$lang]["marca"], "UTF-8");
$catalogo = $TEXTOS[$lang]["catalogo"];

$COL_X = 80;
$COL_W = $W - 2 * $COL_X; // 1040, igual que el mockup

// Tamaños base del mockup de Figma (130/40). "На здоровье!" (ru) es
// bastante más largo que "¡salud!"/"cheers!"/"乾杯!", así que -mismo
// criterio que los stats de og-image.php- se va achicando la marca (sin
// bajar de $SIZE_MARCA_MIN) hasta que entre en $COL_W en una sola línea,
// en vez de desbordarse del lienzo.
$SIZE_MARCA_BASE = 130;
$SIZE_MARCA_MIN = 60;
$SIZE_CATALOGO = 40;
// Letter-spacing del mockup de Figma: +10% en la marca, -5% en el
// subtítulo -calibrado a Outfit; en ja/ru (Noto) se deja en 0, igual que
// ya hace og-image.php con su propio tracking calibrado a Outfit-.
$trackingCatalogo = $esLatino ? (int) round($SIZE_CATALOGO * -0.05) : 0;

$sizeMarca = $SIZE_MARCA_BASE;
while (true) {
	$trackingMarca = $esLatino ? (int) round($sizeMarca * 0.10) : 0;
	[$anchoMarca] = medir_texto($fuenteMarca, $sizeMarca, $nombreMarca, $trackingMarca);
	if ($anchoMarca <= $COL_W || $sizeMarca <= $SIZE_MARCA_MIN) break;
	$sizeMarca -= 4;
}

// --- Línea roja bajo la marca: 80% del ancho de la columna, centrada
// (igual proporción que el mockup: 832/1040) ---
$GROSOR_LINEA = 8;
$ANCHO_LINEA = (int) round($COL_W * 0.8);

$GAP_MARCA_LINEA = 20;
$GAP_TITULO_CATALOGO = 30;
$GAP_CATALOGO_VASOS = 76;
$GAP_VASOS = 20;
$DOT_VASO = 60;

// --- Fila de copas: envuelve a la izquierda (no centrada, igual que el
// mockup: justify-content/align-content flex-start) dentro de $COL_W ---
$porFila = max(1, (int) floor(($COL_W + $GAP_VASOS) / ($DOT_VASO + $GAP_VASOS)));
$filasVasos = (int) ceil(count($slugsVasos) / $porFila);
$altoVasos = $filasVasos > 0 ? ($filasVasos * $DOT_VASO + ($filasVasos - 1) * $GAP_VASOS) : 0;

// --- Medir todo primero para centrar el bloque completo verticalmente
// (mismo patrón que og-image.php) ---
[, $altoMarca] = medir_texto($fuenteMarca, $sizeMarca, $nombreMarca, $trackingMarca);
[, $altoCatalogo] = medir_texto($fuenteCatalogo, $SIZE_CATALOGO, $catalogo, $trackingCatalogo);

$altoBloqueMarca = $altoMarca + $GAP_MARCA_LINEA + $GROSOR_LINEA;
$altoTotal = $altoBloqueMarca + $GAP_TITULO_CATALOGO + $altoCatalogo + $GAP_CATALOGO_VASOS + $altoVasos;

$cursorY = intdiv($H - (int) $altoTotal, 2);

// --- Marca + línea roja, centradas ---
dibujar_texto_centrado($im, $fuenteMarca, $sizeMarca, $COLOR_ROJO, $COL_X, $COL_W, $cursorY, $nombreMarca, $trackingMarca);
$lineaY = $cursorY + $altoMarca + $GAP_MARCA_LINEA;
$lineaX = $COL_X + intdiv($COL_W - $ANCHO_LINEA, 2);
imagesetthickness($im, $GROSOR_LINEA);
imageline($im, $lineaX, $lineaY, $lineaX + $ANCHO_LINEA, $lineaY, $COLOR_ROJO);
imagesetthickness($im, 1);
$cursorY += $altoBloqueMarca + $GAP_TITULO_CATALOGO;

// --- Subtítulo "catálogo de coctelería", centrado ---
dibujar_texto_centrado($im, $fuenteCatalogo, $SIZE_CATALOGO, $COLOR_NEGRO, $COL_X, $COL_W, $cursorY, $catalogo, $trackingCatalogo);
$cursorY += $altoCatalogo + $GAP_CATALOGO_VASOS;

// --- Fila de copas en silueta, alineadas a la izquierda ---
$x = $COL_X;
$y = $cursorY;
$enFila = 0;
foreach ($slugsVasos as $slugVaso) {
	dibujar_vaso_silueta($im, $x, $y, $DOT_VASO, $slugVaso, "#333333", $DIR_VASOS);
	$enFila++;
	if ($enFila >= $porFila) {
		$enFila = 0;
		$x = $COL_X;
		$y += $DOT_VASO + $GAP_VASOS;
	} else {
		$x += $DOT_VASO + $GAP_VASOS;
	}
}

// --- Textura de puntos del fondo, encima de todo (igual z-index:9999
// del sitio real, ver og-helpers.php) ---
dibujar_textura_puntos($im, $W, $H);

// --- Salida ---
imagepng($im);
imagedestroy($im);
