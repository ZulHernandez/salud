import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Por default Vite embebe como base64 cualquier asset < 4kb. Los
    // SVGs de vasos y guarniciones caen casi todos ahí, así que quedaban
    // pegados al chunk JS: cualquier cambio de código forzaba a
    // redescargarlos todos de nuevo. Con esto se emiten como archivos
    // aparte, cacheables independientemente del JS.
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // El helper interno de Vite para import() dinámicos (y su
          // polyfill de modulepreload) no vive en node_modules -es un
          // módulo virtual-, así que sin esto el chunking automático de
          // Rollup para todo lo que esta función no asigna explícitamente
          // podía terminar metiéndolo DENTRO de vendor-three (se vio pasar
          // en la práctica), lo que a su vez obligaba a precargarlo entero
          // en la carga inicial -el mismo problema que con react más
          // abajo, pero con este módulo en particular-. Va con
          // vendor-react, que de cualquier forma ya se carga siempre.
          if (id.includes("vite/preload-helper") || id.includes("vite/modulepreload-polyfill")) {
            return "vendor-react";
          }

          if (!id.includes("node_modules")) return;

          // react/react-dom (+ scheduler, del que react-dom depende) se
          // separan ANTES de decidir el chunk de three: @react-three/fiber
          // también importa react, y si no se asigna react a un chunk
          // propio de forma explícita, el chunking automático de Rollup
          // para todo lo que esta función no asigna explícitamente termina
          // "arrastrando" react adentro del chunk de three -se vio pasar
          // en la práctica: react/react-dom quedaban mezclados dentro de
          // vendor-three-, y con eso la página principal necesita
          // precargar el chunk de three completo (~1.1Mb) para poder
          // arrancar, aunque el visitante nunca abra el visor 3D.
          if (
            id.includes("node_modules/react-dom") ||
            id.includes("node_modules/react/") ||
            id.includes("node_modules/scheduler")
          ) {
            return "vendor-react";
          }

          // three.js + @react-three/fiber + @react-three/drei son el
          // grueso del chunk del visor 3D (~960kb sin gzipear) y casi no
          // cambian de una versión del proyecto a la siguiente -muchísimo
          // menos seguido que CoTragoViewer3D/VasoLiquido3D/vasos3d/*,
          // que sí se tocan con cada ajuste del visor-. Separarlos en su
          // propio chunk de vendor significa que un cambio en el código
          // del visor no obliga a descargar de nuevo esas ~260kb
          // gzipeadas: el hash de este chunk solo cambia si cambia la
          // versión de three/fiber/drei en sí. Al quedar react aparte
          // (ver arriba), este chunk solo se pide cuando de verdad se
          // abre el detalle de un trago (import() perezoso en
          // CoTragoDetalle), nunca en la carga inicial del catálogo.
          if (id.includes("node_modules/three") || id.includes("node_modules/@react-three")) {
            return "vendor-three";
          }
        },
      },
    },
  },
  test: {
    // jsdom: los tests de componentes montan JSX y tocan el DOM
    // (document, localStorage, IntersectionObserver vía
    // useSeccionActiva, etc.). "environmentMatchGlobs" -que permitiría
    // dejar los tests de lógica pura en el entorno "node", más liviano-
    // no existe en esta versión de vitest (4.1.11); aplicar jsdom a todo
    // es lo que queda sin pasar a un config de "projects" separado.
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
    // Arrancar jsdom de cero por cada test file (el comportamiento por
    // default, pensado para aislar mejor entre archivos) es lo que
    // hacía que la corrida completa tardara varios minutos y terminara
    // en "Timeout waiting for worker to respond" en esta máquina -no es
    // una corrida con muchos tests, es un entorno lento para levantar
    // jsdom una y otra vez-. Reutilizar un solo entorno/worker para todo
    // es seguro acá porque cada test limpia su propio DOM (ver
    // afterEach(cleanup) en src/test/setup.js) y ninguno depende de
    // estado global de otro archivo.
    isolate: false,
    pool: "threads",
    fileParallelism: false,
  },
})
