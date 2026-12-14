import "../../styles/general/CoColorIndex.scss";

import { useUI } from "../context/UIContext";
import { useCatalog } from "../context/CatalogContext";
import { useLanguage } from "../context/LanguageContext";

// Espectro de color: el equivalente a CoIndex (el índice alfabético) para
// la vista "color" (ver useFilteredDrinks). Un botón-swatch por grupo de
// color -los mismos "infoFinal" que ya arma CatalogProvider, solo que acá
// "letter" es un hex, no una letra-, apilados en el mismo orden (por
// matiz) en el que useFilteredDrinks ya los dejó: no hay que volver a
// ordenar nada acá. scrollToLetter es el mismo que usa CoIndex -funciona
// igual sin cambios, porque solo le importa encontrar la fila por el valor
// de "letter", nunca si ese valor es una letra o un color-.
const CoColorIndex = () => {
	const { isNavVisible } = useUI();
	const { infoFinal, scrollToLetter } = useCatalog();
	const { t } = useLanguage();

	return (
		<div className={`color-index${!isNavVisible ? "--short" : ""}`}>
			{infoFinal.map((group) => (
				<button
					type="button"
					key={group.letter}
					className="color-index-swatch"
					style={{ backgroundColor: group.letter }}
					onClick={() => scrollToLetter(group.letter)}
					aria-label={
						group.drinks.length === 1
							? `1 ${t("main__bebida")}`
							: `${group.drinks.length} ${t("main__bebidas")}`
					}
				></button>
			))}
		</div>
	);
};

export default CoColorIndex;
