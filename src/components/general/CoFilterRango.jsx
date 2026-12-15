import { useLanguage } from "../context/LanguageContext";
import { useGlassFilter } from "../context/GlassFilterContext";
import "../../styles/general/CoFilterRango.scss";

// Slider de dos manijas (min/max) para filtrar por cantidad de
// ingredientes: dos <input type="range"> nativos superpuestos sobre el
// mismo riel (ver CoFilterRango.scss) en vez de un componente de terceros
// -con solo dos valores numéricos no hace falta más, y así no se suma una
// dependencia nueva solo para esto.
//
// `limites` son los topes REALES del catálogo completo (ver
// useAvailableFilters/useColorClusters): si el trago con menos
// ingredientes del catálogo tiene 1 y el que más tiene 10, el slider va
// de 1 a 10, no de un rango inventado.
const CoFilterRango = ({ limites }) => {
	const { t } = useLanguage();
	const { ingredientRange, setIngredientRange } = useGlassFilter();

	const { min: piso, max: techo } = limites;
	// Sin filtro activo todavía, el slider arranca mostrando el rango
	// completo (piso/techo) -no tiene sentido pintar las manijas en 0/0
	// solo porque la URL no trae imin/imax todavía-.
	const minActual = ingredientRange.min ?? piso;
	const maxActual = ingredientRange.max ?? techo;

	// Si solo hay un valor posible (todo el catálogo tiene la misma
	// cantidad de ingredientes, caso límite pero posible con pocos
	// tragos), un slider no suma nada -y un <input type="range"> con
	// min===max se ve "roto"-, así que no se pinta.
	if (piso >= techo) return null;

	function cambiarMin(valor) {
		const siguiente = Math.min(Number(valor), maxActual);
		setIngredientRange(siguiente === piso ? null : siguiente, ingredientRange.max);
	}

	function cambiarMax(valor) {
		const siguiente = Math.max(Number(valor), minActual);
		setIngredientRange(ingredientRange.min, siguiente === techo ? null : siguiente);
	}

	return (
		<div className="filtro-rango">
			<span className="filtro-rango-label">
				{t("filtro-ingredientes__label")}{" "}
				<strong>
					{minActual}–{maxActual}
				</strong>
			</span>
			<div className="filtro-rango-riel">
				<div
					className="filtro-rango-riel-relleno"
					style={{
						left: `${((minActual - piso) / (techo - piso)) * 100}%`,
						right: `${100 - ((maxActual - piso) / (techo - piso)) * 100}%`,
					}}
				/>
				<input
					type="range"
					min={piso}
					max={techo}
					step={1}
					value={minActual}
					onChange={(evento) => cambiarMin(evento.target.value)}
					aria-label={t("filtro-ingredientes__minimo-aria")}
				/>
				<input
					type="range"
					min={piso}
					max={techo}
					step={1}
					value={maxActual}
					onChange={(evento) => cambiarMax(evento.target.value)}
					aria-label={t("filtro-ingredientes__maximo-aria")}
				/>
			</div>
		</div>
	);
};

export default CoFilterRango;
