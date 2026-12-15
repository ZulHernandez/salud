import "../../styles/general/CoFilterMenu.scss";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { useMemo, useState } from "react";

import { useAvailableFilters } from "../../hooks/useAvailableFilters";
import { useUI } from "../context/UIContext";
import { useGlassFilter } from "../context/GlassFilterContext";
import { slugify } from "../../utils/slug";

import CoFilter from "./CoFilter";
import CoFilterRango from "./CoFilterRango";

import icon_chevron from "../../assets/icons/chevron.svg";
import icon_favorito from "../../assets/icons/favorito.svg";
import icon_buscar from "../../assets/icons/buscar.svg";

// `buscable` cambia la lista plana de chips (la de siempre, para vasos y
// colores -11 y como mucho 10 opciones, un muro de chips no estorba-) por
// un buscador: los ya activos se ven como chips arriba (igual que
// siempre, para poder quitarlos con un click) y el resto solo aparece
// como sugerencia al escribir -nunca se pintan los 88+ licores de un
// jalón, así que esto sigue sirviendo igual de bien aunque el catálogo
// (y la lista de licores) crezca mucho más-. `obtenerEtiqueta(item)` es
// opcional: para licores/vasos ya tenía sentido dejar que CoFilter
// resuelva su propio t(); para color, `item` es un hex, así que hace
// falta pasarle el nombre ya resuelto.
const CoColapsable = ({ title, list, desc, type, buscable = false, obtenerEtiqueta }) => {
	const { t } = useLanguage();
	const [isOpen, setIsOpen] = useState(true);
	const [query, setQuery] = useState("");
	const { allFilters } = useGlassFilter();

	const activos = list.filter((item) => allFilters.some((f) => f.text === item));

	const queryNormalizada = slugify(query);
	const coincidencias = useMemo(() => {
		if (!buscable || !queryNormalizada) return [];
		return list
			.filter((item) => !activos.includes(item))
			.filter((item) =>
				slugify(obtenerEtiqueta ? obtenerEtiqueta(item) : t(item.toLowerCase())).includes(
					queryNormalizada,
				),
			)
			.slice(0, 40);
		// activos se deriva de allFilters/list en cada render, no hace falta
		// como dependencia aparte -eslint no lo sabe, pero recalcular de más
		// acá es barato (como mucho un filtro sobre unos cientos de items)-.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [buscable, queryNormalizada, list, t, obtenerEtiqueta]);

	// Si ninguna opción de esta sección deja resultados con lo que ya está
	// activo/buscado, no tiene caso mostrar un encabezado colapsable vacío.
	// Va DESPUÉS de los hooks (useState/useMemo de arriba): un return
	// condicional antes rompe las reglas de hooks en cuanto list cambia de
	// vacío a no-vacío entre renders.
	if (list.length === 0) return null;

	return (
		<div className="colapsable">
			{desc && <span className="colapsable-desc">{desc}</span>}
			<div className="colapsable-header" onClick={() => setIsOpen(!isOpen)}>
				<h3>
					{t(title)}{" "}
					<span className="colapsable-header-count">({list.length})</span>
				</h3>
				<img
					style={
						isOpen
							? { transform: "rotate(180deg)" }
							: { transform: "rotate(0deg)" }
					}
					src={icon_chevron}
					alt="toggle"
				/>
			</div>
			{isOpen && !buscable && (
				<div className="colapsable-content">
					{list.map((item) => (
						<CoFilter key={item} text={item} type={type} label={obtenerEtiqueta?.(item)} />
					))}
				</div>
			)}
			{isOpen && buscable && (
				<div className="colapsable-content colapsable-content--buscable">
					{activos.length > 0 && (
						<div className="colapsable-activos">
							{activos.map((item) => (
								<CoFilter key={item} text={item} type={type} label={obtenerEtiqueta?.(item)} />
							))}
						</div>
					)}
					<div className="colapsable-buscador">
						<img src={icon_buscar} alt="" className="colapsable-buscador-icono" />
						<input
							type="text"
							value={query}
							onChange={(evento) => setQuery(evento.target.value)}
							placeholder={t("colapsable-buscador__placeholder")}
						/>
					</div>
					{query && (
						<ul className="colapsable-buscador-resultados">
							{coincidencias.length === 0 ? (
								<li className="colapsable-buscador-vacio">
									{t("colapsable-buscador__sin-resultados")}
								</li>
							) : (
								coincidencias.map((item) => (
									<li key={item}>
										<CoFilter text={item} type={type} label={obtenerEtiqueta?.(item)} />
									</li>
								))
							)}
						</ul>
					)}
				</div>
			)}
		</div>
	);
};

const CoFilterMenu = () => {
	const { t } = useLanguage();
	const { accentColor } = useTheme();
	const { toggleSidebar, closeSidebar, isSidebarOpen } = useUI();
	const { vasosDisponibles, licoresDisponibles, baldesColor, limitesIngredientes } =
		useAvailableFilters();
	const { soloFavoritos, toggleSoloFavoritos } = useGlassFilter();

	const nombrePorHex = useMemo(
		() => new Map(baldesColor.map((b) => [b.hex, b.nombre])),
		[baldesColor],
	);
	const obtenerNombreColor = (hex) => t(nombrePorHex.get(hex));

	return (
		<>
			{/* Fondo clickeable detrás del panel: clic afuera = cerrar, igual
			    que el botón "x". Es su propio elemento (no un listener en
			    document) a propósito -así el click que cierra el panel queda
			    atrapado acá y nunca le "pasa de largo" a la card de trago que
			    hubiera debajo, que si no, abriría su detalle con el mismo
			    click-. Solo existe mientras el panel está abierto. */}
			{isSidebarOpen && (
				<div className="sidebar-backdrop" onClick={closeSidebar}></div>
			)}
			<div className={`sidebar${!isSidebarOpen ? "--close" : ""}`}>
			<div className="sidebar-head">
				<h2>{t("navbar-browse-links__filtros")}</h2>
				<div className="sidebar-head-close" onClick={toggleSidebar}>
					<svg
						width="24"
						height="24"
						viewBox="0 0 16 16"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path
							d="M12 4L4 12M4 4L12 12"
							stroke={accentColor}
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				</div>
			</div>
			<div className="sidebar-body">
				<button
					type="button"
					className={`sidebar-favoritos-toggle${soloFavoritos ? " sidebar-favoritos-toggle--activo" : ""}`}
					onClick={toggleSoloFavoritos}
					aria-pressed={soloFavoritos}
				>
					<img src={icon_favorito} alt="" />
					<span>{t("filtro-favoritos__label")}</span>
				</button>
				<CoColapsable
					title="colapsable-title__vasos"
					list={vasosDisponibles}
					desc={t("colapsable-desc__general")}
					type={"glassware"}
				/>
				<CoColapsable
					title="colapsable-title__color"
					list={baldesColor.map((b) => b.hex)}
					desc={null}
					type={"color"}
					obtenerEtiqueta={obtenerNombreColor}
				/>
				<CoColapsable
					title="colapsable-title__licores"
					list={licoresDisponibles}
					desc={null}
					type={"licours"}
					buscable
				/>
				<CoFilterRango limites={limitesIngredientes} />
			</div>
		</div>
		</>
	);
};

export default CoFilterMenu;
