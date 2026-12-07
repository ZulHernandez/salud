import React, { useState, useEffect, useRef, useCallback } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useView } from "../context/ViewContext";
import { useTheme } from "../context/ThemeContext";
import { useUI } from "../context/UIContext";
import { useGlassFilter } from "../context/GlassFilterContext";
import { useRandomDrink } from "../../hooks/useRandomDrink";
import { useAbrirTrago } from "../../hooks/useAbrirTrago";

import "../../styles/general/CoNav.scss";
import colores from "../../utils/colorTheme";

// Imports de iconos (asumiendo tu estructura de carpetas)
import icon_random from "../../assets/icons/random.svg";
import icon_lenguaje from "../../assets/icons/lenguaje.svg";
import icon_perso from "../../assets/icons/perso.svg";
import icon_buscar from "../../assets/icons/buscar.svg";
import icon_list from "../../assets/icons/list.svg";
import icon_card from "../../assets/icons/card.svg";
import icon_grid from "../../assets/icons/grid.svg";
import icon_filtros from "../../assets/icons/filtros.svg";
import icon_favorito from "../../assets/icons/favorito.svg";
import { useLocation } from "react-router-dom";

const idiomas = [
	{ name: "español", value: "es" },
	{ name: "english", value: "en" },
	{ name: "日本語", value: "ja" },
	{ name: "русский", value: "ru" },
];

const CoDropMenu = ({ list, action, closeMenu }) => {
	const { setLanguage } = useLanguage();
	const { accentColor, setAccentColor, modoOscuro, toggleModoOscuro } = useTheme();
	const { t } = useLanguage();

	switch (action) {
		case "color":
			return (
				<div className="drop-menu">
					<div className="drop-menu-pallete">
						{list.map((item) => (
							<div
								className="drop-menu-pallete-color"
								key={item.value}
								style={{ backgroundColor: item.value }}
								onClick={(e) => {
									e.stopPropagation();
									if (action === "language") {
										setLanguage(item.value);
									} else if (action === "color") {
										// Usamos el contexto para que se guarde en la URL
										setAccentColor(item.name);
									}
									closeMenu();
								}}
							></div>
						))}
					</div>
					<hr />
					<button
						type="button"
						className={`drop-menu-modo-oscuro${modoOscuro ? " drop-menu-modo-oscuro--activo" : ""}`}
						onClick={(e) => {
							e.stopPropagation();
							toggleModoOscuro();
						}}
						aria-pressed={modoOscuro}
					>
						{t(modoOscuro ? "personalizacion__modo-claro" : "personalizacion__modo-oscuro")}
					</button>
					<hr />
					<div
						className="drop-menu-selected-color"
						style={{ backgroundColor: accentColor }}
					>
						{(() => {
							const colorEncontrado = list.find(
								(c) => c.value.toLowerCase() === accentColor.toLowerCase(),
							);

							// Si lo encuentra, le pasamos solo el nombre (ej. "pitaya") a t()
							// La función t() ahora buscará automáticamente en translations[language].themeColors["pitaya"]
							return colorEncontrado
								? t(colorEncontrado.name)
								: "Personalizado";
						})()}
					</div>
				</div>
			);
		default:
			return (
				<div className="drop-menu">
					{list.map((item) => (
						<React.Fragment key={item.value}>
							<div
								className="drop-menu-option"
								onClick={(e) => {
									e.stopPropagation();
									if (action === "language") {
										setLanguage(item.value);
									}
								}}
							>
								{action === "color" && (
									<div
										style={{
											backgroundColor: item.value,
											width: "1.2rem",
											height: "1.2rem",
											borderRadius: "50%",
											marginRight: "0.5rem",
											aspectRatio: "1 / 1",
										}}
									></div>
								)}
								<span>{item.name}</span>
							</div>
							<hr />
						</React.Fragment>
					))}
				</div>
			);
	}
};

const CoNavLink = ({ name, path, icon, list, action, onAction, activo }) => {
	const [isOpen, setIsOpen] = useState(false);
	const containerRef = useRef(null);
	const { view, setView } = useView();
	const { toggleSidebar } = useUI();

	useEffect(() => {
		const handleClickOutside = (event) => {
			if (
				containerRef.current &&
				!containerRef.current.contains(event.target)
			) {
				setIsOpen(false);
			}
		};

		if (isOpen) {
			document.addEventListener("click", handleClickOutside);
		}
		return () => document.removeEventListener("click", handleClickOutside);
	}, [isOpen]);

	return (
		<div
			className={`nav-link-container${activo ? " nav-link-container--activo" : ""}`}
			ref={containerRef}
			style={{ position: "relative" }}
		>
			<a
				href={path || "#"}
				className="nav-link-wrapper"
				onClick={(e) => {
					e.preventDefault();

					if (action === "toggleView") {
						// Simplemente disparamos el cambio, el Contexto hará el resto con la URL
						const nextView =
							view === "lista"
								? "tarjetas"
								: view === "tarjetas"
									? "cuadricula"
									: "lista";

						setView(nextView);
					} else if (action === "toggleSidebar") {
						toggleSidebar();
					} else if (onAction) {
						onAction();
					}

					if (list) {
						setIsOpen(!isOpen);
					}
				}}
			>
				<div className="navbar-head-links-element">
					<div className="navbar-head-links-element-info">
						<span>{name}</span>
						{icon && <img src={icon} alt={name} />}
					</div>
				</div>
			</a>

			{/* Solo se renderiza si está abierto y hay lista */}
			{list && isOpen && (
				<CoDropMenu
					list={list}
					action={action}
					closeMenu={() => setIsOpen(false)}
				/>
			)}
		</div>
	);
};

const CoInput = ({ placeholder }) => {

	const { searchQuery, setSearchQuery } = useGlassFilter();

	// searchQuery viene de la URL (ver GlassFilterProvider: cada tecla
	// dispara un navigate({replace:true}) para guardar ?q=... ahí). Un
	// input 100% controlado por ese valor pierde texto cuando llegan
	// varios caracteres de golpe -autocompletado del teclado, pegar,
	// dictado por voz, o simplemente escribir rápido en un celular-: cada
	// 'onChange' arma la URL nueva a partir de un 'location.search' que
	// todavía no se actualizó (closure stale mientras el router procesa
	// la navegación anterior), así que una tanda rápida de cambios puede
	// pisarse entre sí y terminar guardando solo el último caracter.
	// Estado local: lo que se ve en el campo se actualiza en el momento,
	// directo del DOM, sin pasar por ese viaje de ida y vuelta por la URL.
	const [valor, setValor] = useState(searchQuery);

	// Si la búsqueda cambia desde AFUERA de este campo (atrás/adelante del
	// navegador, se limpia desde otro lado, etc.) sí hay que reflejarlo.
	useEffect(() => {
		setValor(searchQuery);
	}, [searchQuery]);

	return (
		<div className="navbar-browse-input">
			<input
				type="text"
				value={valor}
				onChange={(e) => {
					setValor(e.target.value);
					setSearchQuery(e.target.value);
				}}
				placeholder={placeholder}
			/>
			<img src={icon_buscar} alt={placeholder} />
		</div>
	);
};

const CoNav = () => {
	const { t } = useLanguage();
	const { view } = useView();
	const location = useLocation();
	const { isNavVisible, viewport } = useUI();
	// Solo true para las rutas del catálogo (lista/tarjetas/cuadrícula): la
	// barra de búsqueda/filtros/vista no aplica en la página de detalle de un
	// trago (/home/:lang/trago/:slug).
	const isHome = /^\/home\/[^/]+\/(lista|tarjetas|cuadricula)(\/|$)/.test(
		location.pathname,
	);
	const { totalFilters, soloFavoritos, toggleSoloFavoritos } = useGlassFilter();

	// Botón "aleatorio": antes esta entrada no tenía ni 'action' ni 'list',
	// así que el click de CoNavLink no entraba en ninguna rama y no hacía
	// absolutamente nada. Abre un trago al azar igual que una card del
	// catálogo (modal con URL propia, ver useAbrirTrago).
	const obtenerAleatorio = useRandomDrink();
	const abrirTrago = useAbrirTrago();
	const alAzar = useCallback(() => {
		const drink = obtenerAleatorio();
		if (drink) abrirTrago(drink);
	}, [obtenerAleatorio, abrirTrago]);

	// 2. DESPUÉS definimos los links que usan ese array
	const navHeadLinks = [
		{
			name: t("navbar-head-links__personalizacion"),
			list: colores, // Ahora 'colores' ya existe
			icon: icon_perso,
			action: "color",
		},
		{
			name: t("navbar-head-links__idioma"),
			list: idiomas,
			icon: icon_lenguaje,
			action: "language",
		},
		{ name: t("navbar-head-links__aleatorio"), icon: icon_random, onAction: alAzar },
		{
			name: t("navbar-head-links__favoritos"),
			icon: icon_favorito,
			onAction: toggleSoloFavoritos,
			activo: soloFavoritos,
		},
	];

	// SUSTITUYE las líneas de splice y setView por esto:
	const navBrowseLinks = [];

	// 1. Solo añadimos el botón de vista si NO es móvil
	if (!viewport.isMobile) {
		navBrowseLinks.push({
			name: t(`navbar-browse-links__${view}`),
			path: "/", // Este path no se usa por el e.preventDefault()
			icon:
				view === "lista"
					? icon_list
					: view === "tarjetas"
						? icon_card
						: icon_grid,
			action: "toggleView",
		});
	}

	// 2. Botón de filtros (siempre va)
	navBrowseLinks.push({
		name:
			t("navbar-browse-links__filtros") +
			(totalFilters > 0 ? ` (${totalFilters})` : ""),
		path: "/",
		icon: icon_filtros,
		action: "toggleSidebar",
	});

	return (
		<div className={`navbar${isNavVisible ? "" : "--hidden"}`}>
			<div className="navbar-head">
				<div className="navbar-head-logo">
					<h1>{t("navbar-head-logo__h1")}</h1>
					<h3>{t("navbar-head-logo__h3")}</h3>
				</div>
				<div className="navbar-head-links">
					{navHeadLinks.map((link) => (
						<CoNavLink
							key={link.name}
							name={link.name}
							path={link.path}
							icon={link.icon}
							list={link.list}
							action={link.action}
							onAction={link.onAction}
							activo={link.activo}
						/>
					))}
				</div>
			</div>
			{isHome && (
				<div className="navbar-browse">
					<CoInput placeholder={t("navbar-browse-input__placeholder")} />
					<div className="navbar-browse-links">
						{navBrowseLinks.map((link, index) => (
							<CoNavLink
								key={index}
								name={link.name}
								path={link.path}
								icon={link.icon}
								list={link.list}
								action={link.action}
							/>
						))}
					</div>
				</div>
			)}
		</div>
	);
};

export default CoNav;
