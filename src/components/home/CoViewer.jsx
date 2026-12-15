import { memo, useMemo } from "react";

import { useLiquidLayers } from "./useLiquidLayers";
import { obtenerFraccionLlenado } from "../../utils/vasos3d/perfilesVasos3d";

const CoViewer = memo(({ drink, kind }) => {
	const layers = useLiquidLayers(drink);

	// Misma zona de llenado que ya respeta el visor 3D: un trago "lleno" no
	// toca el borde del vaso, deja el espacio de cabeza real de ese tipo de
	// vaso (ver obtenerFraccionLlenado, calculado con los mismos altura/
	// liquidBottom/liquidTop del perfil 3D). Antes, el líquido 2D llenaba el
	// 100% del recorte -hasta el borde mismo-, sin ese espacio.
	const fraccionLlenado = useMemo(
		() => obtenerFraccionLlenado(drink.glass.name),
		[drink.glass.name],
	);

	// Los adornos (ganish) YA NO se dibujan superpuestos sobre el vaso acá:
	// necesitaban una posición por anclaje + un reparto cuando se compartía
	// ese anclaje + un ajuste de tamaño por ícono, y eso dejaba de ser
	// manejable a medida que se agregaban más combinaciones. Ahora viven
	// como texto+ícono (viñeta) dentro de la ficha de ingredientes del
	// detalle (ver CoTragoDetalle), sin ninguna lógica de posicionamiento.
	return (
		<div className={`${kind}-viewer halftone`}>
			<div style={{ height: "0px" }}>
				<div
					className={`${kind}-viewer-liquid`}
					style={{
						clipPath: `path("${drink.glass.glass.liquid.path}")`,
						width: drink.glass.glass.liquid.width,
						height: drink.glass.glass.liquid.height,
						marginTop: drink.glass.glass.liquid.marginTop,
						marginLeft: drink.glass.glass.liquid.marginLeft || "0px",
						// Opcional: algunos vasos (ver glassware.js, ej. "toddy")
						// definen la forma del líquido calcada de la cavidad
						// real, que deja prácticamente cero pared visible -se
						// ve "pegado" al contorno-. `escala` encoge el relleno
						// (clip incluido) desde su propio centro, dejando un
						// borde de pared parejo en todo el contorno sin tocar
						// la posición/alineación ya corregida.
						transform: drink.glass.glass.liquid.escala
							? `scale(${drink.glass.glass.liquid.escala})`
							: undefined,
					}}
				>
					{/* El relleno real vive en este div interno, anclado abajo
					    (marginTop: "auto" dentro del flex-column del padre, que
					    por defecto alinea arriba) y con solo `fraccionLlenado`
					    de la altura total: arriba de él, dentro del mismo
					    recorte, queda transparente -el espacio de cabeza-. */}
					<div
						className={`${kind}-viewer-liquid-fill`}
						style={{
							marginTop: "auto",
							width: "100%",
							height: `${fraccionLlenado * 100}%`,
							display: "flex",
							flexDirection: "column",
							backgroundColor:
								drink.mix_color || drink.ingredients[0].alcohol.color,
						}}
					>
						{layers.map((ingredient, index) => (
							<div
								key={index}
								className={`${kind}-viewer-liquid-layer`}
								style={{
									backgroundColor: ingredient.alcohol.color,
									height: `${ingredient.visualHeight}%`,
									width: "100%",
								}}
							></div>
						))}
					</div>
				</div>
			</div>
			<img loading="lazy" src={drink.glass.glass.empty} alt={drink.name} />
		</div>
	);
});

export default CoViewer;
