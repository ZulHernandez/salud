# Inventario ¡Salud! (herramienta local)

Interfaz local para administrar el catálogo: vasos, licores, toppings
(guarniciones) y tragos, con sus relaciones entre sí.

## Uso

```
npm run admin
```

Abre `http://localhost:5050`. Corre solo en tu máquina, no se publica ni se
sube al sitio: es una herramienta de trabajo, no una página del sitio.

## Qué hace

Lee y escribe directamente:
- `src/utils/licours.js`
- `src/utils/glassware.js` (vasos + el set global de toppings)
- `src/utils/drinks.js`
- assets nuevos en `src/assets/icons/glassware/*` y `src/assets/icons/ganish/*`

Después de cada guardado corre `scripts/build-drinks-data.mjs` (el mismo
script que ya usa CI) para regenerar `public/data/drinks.json` y validar
que todo el catálogo siga siendo consistente.

## Notas

- Los toppings y vasos solo aceptan SVG.
- No deja borrar ni renombrar un licor/vaso/topping que algún trago todavía
  esté usando (te dice cuáles).
- La primera vez que agregues/edites/borres un vaso o un topping,
  `glassware.js` se reescribe completo (mismo contenido, reformateado
  automáticamente) — vas a ver un diff grande una sola vez, es normal.
- Una vez que guardas algo acá, sigue el mismo flujo de siempre: revisa,
  haz commit y push, y el pipeline de GitHub Actions publica
  `salud-data`/Hostinger solo.
