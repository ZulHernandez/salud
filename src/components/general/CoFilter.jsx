import close from "../../assets/icons/close--white.svg";
import "../../styles/general/CoFilter.scss";

import glassware from "../../utils/glassware"; // El objeto con los imports de SVGs
import licours from "../../utils/licours";
import { useLanguage } from "../context/LanguageContext";
import { useGlassFilter } from "../context/GlassFilterContext";

const CoFilter = ({ text, type, label }) => {
	const { t } = useLanguage();
	const { toggleGlass, toggleSpirit, toggleColor, allFilters } = useGlassFilter();

	const technicalKey = text?.toLowerCase();

	// 1. Decidimos qué icono o color mostrar
	const iconEntry = glassware[technicalKey];
	const licourEntry = licours[technicalKey];

	// 2. Verificamos si este filtro específico está activo
	const isActive = allFilters.some((f) => f.text === text);

	// 3. LA CLAVE: Seleccionar la función de toggle correcta según el tipo
	const handleToggle = () => {
		if (type === "licours") {
			toggleSpirit(text);
		} else if (type === "color") {
			toggleColor(text);
		} else {
			toggleGlass(text);
		}
	};

	// Para los chips de color, `text` es un hex (ej. "#e9e2c6"), no una
	// llave traducible -el nombre a mostrar viene del balde ya calculado
	// por useColorClusters (ver CoFilterMenu), no de t()-. No se pinta
	// como texto (el usuario prefirió el swatch solo, sin "adivinarle"
	// nombre a cada tono), pero se deja como title/aria-label para que
	// el swatch siga siendo describible al pasar el mouse o con lector
	// de pantalla.
	const etiqueta = type === "color" ? label : t(technicalKey);

	return (
		<div
			className={`filter-toogle${isActive ? "--active" : ""}${type === "color" ? " filter-toogle--color" : ""}`}
			onClick={handleToggle} // <--- Ahora sí sabe qué filtrar
			title={type === "color" ? etiqueta : undefined}
			aria-label={type === "color" ? etiqueta : undefined}
		>
			{type === "licours" ? (
				<div
					style={{
						backgroundColor: licourEntry?.color || "#ccc",
						width: "1rem",
						height: "1rem",
						borderRadius: "50%",
						border: "#333 dashed 3px",
						flexShrink: 0,
					}}
				></div>
			) : type === "color" ? (
				<div
					style={{
						backgroundColor: text,
						width: "1rem",
						height: "1rem",
						borderRadius: "50%",
						border: "#333 solid 2px",
						flexShrink: 0,
					}}
				></div>
			) : (
				<>
					<img
						className="filter-toogle-icon--white"
						src={iconEntry?.fillWhite}
						alt={t(technicalKey)}
					/>
					<img
						className="filter-toogle-icon"
						src={iconEntry?.fillBlack}
						alt={t(technicalKey)}
					/>
				</>
			)}
			{type !== "color" && <span>{etiqueta}</span>}
			<img className="filter-toogle-close" src={close} alt="close" />
		</div>
	);
};

export default CoFilter;
