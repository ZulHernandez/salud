<?php
/**
 * Vista previa para compartir (Open Graph) Y para buscadores (SEO) — la
 * ven los bots de previsualización de WhatsApp/Twitter/Slack/etc. Y los
 * crawlers reales (Googlebot, bingbot, etc.), nunca una persona real (ver
 * public/.htaccess, que es el único que decide quién llega acá, por
 * user-agent).
 *
 * El sitio es una SPA (React + Vite) servida como archivos estáticos: esos
 * bots no ejecutan JavaScript (o lo hacen con presupuesto/demora
 * limitados, según el crawler), así que si alguien comparte un link a un
 * trago (/home/es/trago/negroni) o un buscador lo indexa, lo único que
 * verían sin este script es el <div id="root"></div> vacío de index.html.
 * Este script sirve, YA resuelto del lado del servidor: <title>,
 * descripción, Open Graph, canonical, hreflang (alternates entre los 4
 * idiomas) y datos estructurados JSON-LD (Recipe para un trago, WebSite
 * para el resto) -con el trago correcto si la ruta es uno, los genéricos
 * del sitio si no-. Cualquier visita normal nunca toca este archivo.
 *
 * Fuente de datos: public/data/drinks.json y public/data/og-datos.json
 * (los mismos que consume el sitio/og-image.php, generados por
 * scripts/build-drinks-data.mjs), así que no hay que mantener una copia
 * aparte de nombres/ingredientes/traducciones.
 *
 * Nota de mantenimiento: los textos de marca/tagline/descripción (TEXTOS,
 * ver og-textos.php) son una copia mínima y a propósito de un puñado de
 * llaves de src/utils/i18n.js (navbar-head-logo__h1/h3 y, para la
 * descripción, seo__meta-descripcion). Si cambias esos textos ahí,
 * actualízalos en og-textos.php también -no vale la pena traer todo
 * i18n.js a PHP por un puñado de strings-.
 */

require __DIR__ . "/og-textos.php";

$SITIO = "https://salud.zulhernandez.com";

// Nombre de la categoría ("Cóctel"/"Cocktail"/...) para el JSON-LD de
// Recipe: una sola palabra por idioma, no vale la pena traer i18n.js
// entero para esto (mismo criterio que TEXTOS en og-textos.php).
$CATEGORIA_POR_IDIOMA = ["es" => "Cóctel", "en" => "Cocktail", "ja" => "カクテル", "ru" => "Коктейль"];

// --- 1) Interpretar la URL original (la manda .htaccess en "ruta") ---
$ruta = isset($_GET["ruta"]) ? trim($_GET["ruta"], "/") : "";
$partes = $ruta === "" ? [] : explode("/", $ruta);
// esperado: home / {lang} / trago / {slug}
$lang = (count($partes) >= 2 && $partes[0] === "home" && in_array($partes[1], $IDIOMAS_VALIDOS, true))
	? $partes[1]
	: "es";
$slug = (count($partes) >= 4 && $partes[2] === "trago") ? $partes[3] : null;

$t = $TEXTOS[$lang];

function slugify_php($valor) {
	// Espejo de src/utils/slug.js: NFD, quita acentos, minúsculas, todo lo
	// que no sea [a-z0-9] se vuelve "-", recorta guiones en las puntas.
	$transliterado = @iconv("UTF-8", "ASCII//TRANSLIT//IGNORE", $valor);
	if ($transliterado === false) $transliterado = $valor;
	$minusc = strtolower($transliterado);
	$conGuiones = preg_replace("/[^a-z0-9]+/", "-", $minusc);
	return trim($conGuiones, "-");
}

// ucfirst() de PHP solo mayusculiza el primer BYTE si es a-z ASCII: en ja/ru
// el primer carácter ocupa varios bytes y no empieza en ese rango, así que
// ucfirst() se queda sin hacer nada (la descripción quedaría en minúsculas
// en esos dos idiomas sin que ningún error lo avise). Esta versión opera
// sobre el primer CARÁCTER Unicode -funciona igual en los 4 idiomas, y en
// ja simplemente no hay mayúscula que aplicar, así que no cambia nada-.
function mb_ucfirst_php($texto) {
	if ($texto === "") return $texto;
	$primera = mb_strtoupper(mb_substr($texto, 0, 1, "UTF-8"), "UTF-8");
	return $primera . mb_substr($texto, 1, null, "UTF-8");
}

// Recorta $texto a ~$largoMax caracteres en el último espacio antes de
// ese límite (nunca a mitad de palabra), para usarlo como meta
// description -el estándar no escrito son ~155-160 caracteres; más que
// eso, Google lo trunca él mismo de todos modos-.
function recortar_para_meta($texto, $largoMax = 160) {
	$texto = trim(preg_replace("/\s+/u", " ", $texto));
	if (mb_strlen($texto, "UTF-8") <= $largoMax) return $texto;
	$cortado = mb_substr($texto, 0, $largoMax, "UTF-8");
	$ultimoEspacio = mb_strrpos($cortado, " ", 0, "UTF-8");
	if ($ultimoEspacio !== false) $cortado = mb_substr($cortado, 0, $ultimoEspacio, "UTF-8");
	return rtrim($cortado, " ,;:—-") . "…";
}

// Ruta (sin dominio) de la versión en $idioma de la página actual -mismo
// slug en los 4 idiomas (ver src/utils/slug.js), la vista de catálogo
// siempre "lista" (lista/tarjetas/cuadrícula son el mismo contenido con
// otro layout, no páginas aparte: no vale la pena linkear a una vista
// distinta por idioma)-.
function ruta_para_idioma($idioma, $esTrago, $slug) {
	return $esTrago ? "/home/$idioma/trago/$slug" : "/home/$idioma/lista";
}

$titulo = null;
$receta = null;

if ($slug !== null) {
	$rutaJson = __DIR__ . "/data/drinks.json";
	$rutaDatosOg = __DIR__ . "/data/og-datos.json";
	if (is_readable($rutaJson) && is_readable($rutaDatosOg)) {
		$drinks = json_decode(file_get_contents($rutaJson), true);
		$datosOg = json_decode(file_get_contents($rutaDatosOg), true) ?: [];
		$nombresTragos = $datosOg["nombresTragosPorIdioma"][$lang] ?? [];
		if (is_array($drinks)) {
			foreach ($drinks as $clave => $v) {
				if (slugify_php($clave) === $slug) {
					// Nombre YA en el idioma de la vista (igual que t(drink.name)
					// en el sitio real: en es/en es la misma clave -nombres
					// propios-, en ja/ru es la transliteración fonética).
					$titulo = $nombresTragos[$clave] ?? $clave;
					$receta = $v;
					break;
				}
			}
		}
	}
}

$esTrago = $slug !== null && $titulo !== null;
$urlCanonica = $SITIO . ruta_para_idioma($lang, $esTrago, $slug);

// Descripción: si es un trago CON historia real escrita (no el relleno
// Lorem ipsum de tragoPlaceholder.js, no vacía) Y la vista es en español
// -"historia" vive sin traducir en drinks.js, un solo idioma, así que
// solo es correcto mostrarla como descripción de una página que SE
// anuncia en ese idioma-, se usa esa (única por trago: mejor para SEO
// que la misma descripción genérica repetida en 50 páginas). Si no, la
// misma genérica de siempre.
$historiaReal = null;
if ($receta !== null && $lang === "es") {
	$primeraHistoria = $receta["historia"][0] ?? "";
	if ($primeraHistoria !== "" && !str_starts_with($primeraHistoria, "Lorem ipsum")) {
		$historiaReal = $primeraHistoria;
	}
}

$ogTitulo = $titulo !== null
	? mb_convert_case($titulo, MB_CASE_TITLE, "UTF-8") . " — " . $t["marca"]
	: $t["marca"] . " — " . $t["tagline"];
$ogDescripcion = $historiaReal !== null ? recortar_para_meta($historiaReal) : mb_ucfirst_php($t["ver"]);

// Imagen: si la ruta es de un trago real, se genera al vuelo con los
// datos de ESE trago (ver og-image.php); si no, la genérica del sitio
// (home, etc.) -también generada al vuelo, con el mismo criterio y
// traducida según $lang, ver og-image-general.php-.
$IMAGEN_OG = $esTrago
	? $SITIO . "/og-image.php?slug=" . rawurlencode($slug) . "&lang=" . rawurlencode($lang)
	: $SITIO . "/og-image-general.php?lang=" . rawurlencode($lang);

// --- JSON-LD: Recipe para un trago (nombre, imagen, ingredientes YA
// traducidos -nombresLicoursPorIdioma trae los 4 idiomas-, pasos reales
// de preparación/servir/adorno solo en es -esos, a diferencia del nombre
// del licor, viven sin traducir en drinks.js-, calorías), WebSite para
// el resto. ---
$jsonLd = null;
if ($esTrago && $receta !== null) {
	$nombresLicours = $datosOg["nombresLicoursPorIdioma"][$lang] ?? [];
	$unidad = $receta["unity"] ?? "";
	$ingredientesEsquema = [];
	foreach ($receta["ingredients"] ?? [] as $ingrediente) {
		$claveAlcohol = $ingrediente["alcohol"] ?? "";
		$nombreLicor = mb_convert_case($nombresLicours[$claveAlcohol] ?? $claveAlcohol, MB_CASE_TITLE, "UTF-8");
		$cantidad = $ingrediente["quantity"] ?? null;
		$ingredientesEsquema[] = trim(($cantidad !== null ? "$cantidad $unidad " : "") . $nombreLicor);
	}

	$pasosEsquema = [];
	if ($lang === "es") {
		foreach (["preparacion", "servir", "adorno"] as $seccion) {
			foreach ($receta[$seccion] ?? [] as $paso) {
				if ($paso === "" || str_starts_with($paso, "Lorem ipsum")) continue;
				$pasosEsquema[] = ["@type" => "HowToStep", "text" => $paso];
			}
		}
	}

	$jsonLd = [
		"@context" => "https://schema.org",
		"@type" => "Recipe",
		"name" => mb_convert_case($titulo, MB_CASE_TITLE, "UTF-8"),
		"inLanguage" => $lang,
		"url" => $urlCanonica,
		"image" => [$IMAGEN_OG],
		"recipeCategory" => $CATEGORIA_POR_IDIOMA[$lang] ?? "Cocktail",
		"keywords" => $t["tagline"],
		"author" => ["@type" => "Organization", "name" => $t["marca"], "url" => $SITIO],
	];
	if ($ingredientesEsquema) $jsonLd["recipeIngredient"] = $ingredientesEsquema;
	if ($pasosEsquema) $jsonLd["recipeInstructions"] = $pasosEsquema;
	if (isset($receta["infoAli"]["calories"])) {
		$jsonLd["nutrition"] = [
			"@type" => "NutritionInformation",
			"calories" => $receta["infoAli"]["calories"] . " kcal",
		];
	}
} else {
	$jsonLd = [
		"@context" => "https://schema.org",
		"@type" => "WebSite",
		"name" => $t["marca"],
		"alternateName" => $t["tagline"],
		"url" => $SITIO,
		"inLanguage" => $lang,
	];
}

function esc($s) {
	return htmlspecialchars($s, ENT_QUOTES, "UTF-8");
}
?><!doctype html>
<html lang="<?= esc($lang) ?>">
<head>
<meta charset="UTF-8" />
<title><?= esc($ogTitulo) ?></title>
<meta name="description" content="<?= esc($ogDescripcion) ?>" />
<link rel="canonical" href="<?= esc($urlCanonica) ?>" />
<?php foreach ($IDIOMAS_VALIDOS as $idiomaAlt): ?>
<link rel="alternate" hreflang="<?= esc($idiomaAlt) ?>" href="<?= esc($SITIO . ruta_para_idioma($idiomaAlt, $esTrago, $slug)) ?>" />
<?php endforeach; ?>
<link rel="alternate" hreflang="x-default" href="<?= esc($SITIO . ruta_para_idioma("es", $esTrago, $slug)) ?>" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="<?= esc($t["marca"]) ?>" />
<meta property="og:title" content="<?= esc($ogTitulo) ?>" />
<meta property="og:description" content="<?= esc($ogDescripcion) ?>" />
<meta property="og:image" content="<?= esc($IMAGEN_OG) ?>" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:url" content="<?= esc($urlCanonica) ?>" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="<?= esc($ogTitulo) ?>" />
<meta name="twitter:description" content="<?= esc($ogDescripcion) ?>" />
<meta name="twitter:image" content="<?= esc($IMAGEN_OG) ?>" />
<script type="application/ld+json"><?= /* JSON_UNESCAPED_UNICODE para que ja/ru salgan legibles; a propósito SIN
     JSON_UNESCAPED_SLASHES -las "/" quedan como "\/"-, para que una URL con
     "/" nunca pueda formar un "</script>" literal dentro del bloque. */
    json_encode($jsonLd, JSON_UNESCAPED_UNICODE) ?></script>
<meta http-equiv="refresh" content="0;url=<?= esc($urlCanonica) ?>" />
</head>
<body>
<p><a href="<?= esc($urlCanonica) ?>"><?= esc($ogTitulo) ?></a></p>
</body>
</html>
