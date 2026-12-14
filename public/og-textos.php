<?php
/**
 * Copia mínima y a propósito de un puñado de llaves de src/utils/i18n.js
 * (navbar-head-logo__h1/h3 y seo__meta-descripcion), compartida entre
 * og.php, og-image.php y og-image-general.php para no duplicarla varias
 * veces. Si cambias esos textos en i18n.js, actualízalos aquí también -no
 * vale la pena traer todo i18n.js a PHP por un puñado de strings-.
 *
 * "ver": espejo de la llave "seo__meta-descripcion" de i18n.js (la que
 * usa CoMetaDinamica/seoDom.js del lado del cliente para el <meta
 * name="description"> por defecto) -mismo texto en los 4 idiomas, dos
 * copias por la misma razón de siempre: PHP no puede importar i18n.js-.
 *
 * "catalogo": subtítulo de la miniatura genérica del sitio (no existe
 * todavía en i18n.js como llave propia -es texto nuevo del mockup de
 * Figma de og-image-general.php-, así que se traduce acá directamente en
 * vez de copiarlo de otro lado.
 */
$TEXTOS = [
	"es" => ["marca" => "¡Salud!", "tagline" => "cócteles • bebidas • mocktails", "ver" => "receta, ingredientes y visor 3D interactivo", "catalogo" => "Catálogo de coctelería"],
	"en" => ["marca" => "Cheers!", "tagline" => "cocktails • drinks • mocktails", "ver" => "recipe, ingredients and interactive 3D viewer", "catalogo" => "Cocktail Catalog"],
	"ja" => ["marca" => "乾杯!", "tagline" => "カクテル • ドリンク • モクテル", "ver" => "レシピ、材料、インタラクティブな3Dビューア", "catalogo" => "カクテルカタログ"],
	"ru" => ["marca" => "На здоровье!", "tagline" => "коктейли • напитки • моктейли", "ver" => "рецепт, ингредиенты и интерактивный 3D-просмотр", "catalogo" => "Каталог коктейлей"],
];
$IDIOMAS_VALIDOS = array_keys($TEXTOS);
