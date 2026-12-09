import { lazy, Suspense, useCallback, useMemo, useState } from "react";

import "../../styles/pages/trago/detalle.scss";
import { useLanguage } from "../context/LanguageContext";
import { useSeccionActiva } from "../../hooks/useSeccionActiva";
import { dividirEnDosColumnas } from "../../utils/dividirEnDosColumnas";

import CoFavoritoBoton from "../home/CoFavoritoBoton";

import chill from "../../assets/icons/chill.svg";
import iconoCompartir from "../../assets/icons/compartir.svg";

import iconoCerrar from "../../assets/icons/drink-detail/close.svg";
import iconoIngredientes from "../../assets/icons/drink-detail/ingredients.svg";
import iconoPreparacion from "../../assets/icons/drink-detail/coocking.svg";
import iconoServir from "../../assets/icons/drink-detail/serveit.svg";
import iconoAdorno from "../../assets/icons/drink-detail/topping.svg";
import iconoHistoria from "../../assets/icons/drink-detail/history.svg";
import iconoNutricion from "../../assets/icons/drink-detail/nutrimental.svg";
import iconoReferencias from "../../assets/icons/drink-detail/references.svg";

// three.js + react-three-fiber + drei pesan bastante del bundle principal
// (ver warning de Rollup en el build); como el visor 3D solo hace falta
// cuando alguien abre el detalle de un trago, lo cargamos perezosamente en
// vez de meterlo en el chunk inicial que descarga todo el mundo para ver
// el catálogo.
const CoTragoViewer3D = lazy(() => import("./CoTragoViewer3D"));

// Secciones fijas de la vista de detalle, en el orden en que se muestran.
// `campo` es la llave del trago hidratado (ver hydrateDrinks.js) que trae
// el contenido; una sección con el arreglo vacío simplemente no se pinta
// (así, más adelante, dejar un campo vacío en drinks.js alcanza para
// quitar esa sección de un trago puntual).
const SECCIONES = [
	{ id: "preparacion", campo: "preparacion", tituloKey: "trago-detalle__preparacion", icono: iconoPreparacion },
	{ id: "servir", campo: "servir", tituloKey: "trago-detalle__servir", icono: iconoServir },
	{ id: "adorno", campo: "adorno", tituloKey: "trago-detalle__adorna", icono: iconoAdorno },
	{ id: "historia", campo: "historia", tituloKey: "trago-detalle__historia", icono: iconoHistoria },
	{ id: "nutricion", campo: "nutricion", tituloKey: "trago-detalle__nutricion", icono: iconoNutricion },
	{ id: "referencias", campo: "referencias", tituloKey: "trago-detalle__referencias", icono: iconoReferencias },
];

const CoTragoDetalle = ({ drink, onCerrar, variante = "pagina", scrollRootRef }) => {
	const { t, language } = useLanguage();
	const [copiado, setCopiado] = useState(false);

	// Compartir: Web Share API nativa cuando existe (mobile, la mayoría de
	// navegadores modernos), con fallback a copiar el link al portapapeles
	// -no bloqueamos con un prompt si ninguna de las dos está disponible,
	// simplemente el botón no hace nada en ese caso extremo-. Siempre
	// compartimos la URL de página completa (no la de la modal, que
	// depende de un backgroundLocation que no existe para quien recibe el
	// link).
	const compartir = useCallback(async () => {
		const url = `${window.location.origin}/home/${language}/trago/${drink.slug}`;

		if (navigator.share) {
			try {
				await navigator.share({ title: t(drink.name), url });
			} catch {
				// La persona cerró el share sheet sin elegir nada: no es un
				// error que debamos mostrarle.
			}
			return;
		}

		try {
			await navigator.clipboard.writeText(url);
			setCopiado(true);
			setTimeout(() => setCopiado(false), 2000);
		} catch {
			// Sin acceso al portapapeles (permisos, contexto no seguro): no
			// hay una alternativa razonable sin bloquear con un prompt.
		}
	}, [drink, language, t]);

	const seccionesConContenido = useMemo(
		() => SECCIONES.filter((s) => Array.isArray(drink[s.campo]) && drink[s.campo].length > 0),
		[drink],
	);

	// Ficha de ingredientes: los ingredientes líquidos van con su cantidad
	// y color de siempre; los adornos (hielo, cítricos, hierbas...) se
	// agregan a la MISMA lista -solo con su ícono como viñeta y su nombre,
	// sin cantidad-, en vez de dibujarse superpuestos sobre el vaso (eso
	// pedía una posición por tipo de anclaje + repartir cuando dos
	// compartían el mismo anclaje + un ajuste de tamaño por ícono, y no
	// era sostenible a medida que se agregaban combinaciones nuevas). Acá
	// no hace falta ningún ajuste al agregar un adorno: entra a la lista
	// y ya.
	const itemsIngredientes = useMemo(
		() => [
			...drink.ingredients.map((item) => ({ tipo: "ingrediente", item })),
			...drink.ganish.map((item) => ({ tipo: "adorno", item })),
		],
		[drink.ingredients, drink.ganish],
	);
	const idsNav = useMemo(
		() => ["ingredientes", ...seccionesConContenido.map((s) => s.id)],
		[seccionesConContenido],
	);
	const activa = useSeccionActiva(idsNav, scrollRootRef);

	const irA = (id) => (evento) => {
		evento.preventDefault();
		document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
	};

	return (
		<div className={`trago-detalle trago-detalle--${variante}`}>
			{onCerrar && (
				<button
					className="trago-detalle-cerrar"
					onClick={onCerrar}
					aria-label={t("trago-detalle__cerrar")}
				>
					<img src={iconoCerrar} alt="" />
				</button>
			)}

			<button
				className={`trago-detalle-compartir${onCerrar ? "" : " trago-detalle-compartir--sola"}`}
				onClick={compartir}
				aria-label={t("trago-detalle__compartir")}
			>
				<img src={iconoCompartir} alt="" />
				{copiado && (
					<span className="trago-detalle-compartir-aviso">
						{t("trago-detalle__link-copiado")}
					</span>
				)}
			</button>

			<nav className="trago-detalle-nav" aria-label={t("trago-detalle__nav-aria")}>
				<a
					href="#ingredientes"
					className={activa === "ingredientes" ? "activo" : ""}
					onClick={irA("ingredientes")}
					aria-label={t("trago-detalle__ingredientes")}
				>
					<img src={iconoIngredientes} alt="" />
					<span>{t("trago-detalle__ingredientes")}</span>
				</a>
				{seccionesConContenido.map((s) => (
					<a
						key={s.id}
						href={`#${s.id}`}
						className={activa === s.id ? "activo" : ""}
						onClick={irA(s.id)}
						aria-label={t(s.tituloKey)}
					>
						<img src={s.icono} alt="" />
						<span>{t(s.tituloKey)}</span>
					</a>
				))}
			</nav>

			<div className="trago-detalle-visor">
				<CoFavoritoBoton drinkKey={drink.key} className="trago-detalle-visor-favorito" />
				<h1>{t(drink.name)}</h1>
				<Suspense fallback={<div className="detalle-viewer-3d detalle-viewer-3d--cargando" />}>
					<CoTragoViewer3D drink={drink} />
				</Suspense>
			</div>

			<div className="trago-detalle-contenido">
				<section id="ingredientes">
					<h2>
						<img src={iconoIngredientes} alt="" /> {t("trago-detalle__ingredientes")}
					</h2>
					<div className="trago-detalle-ingredientes">
						{dividirEnDosColumnas(itemsIngredientes).map((columna, colIndex) => (
							<ul className="trago-detalle-ingredientes-columna" key={colIndex}>
								{columna.map((entrada, index) =>
									entrada.tipo === "adorno" ? (
										<li key={index}>
											<img
												className="trago-detalle-ingredientes-icono"
												src={entrada.item.icon}
												alt=""
											/>
											<span>{t(entrada.item.name)}</span>
										</li>
									) : (
										<li key={index}>
											<span
												className="trago-detalle-ingredientes-color"
												style={{ backgroundColor: entrada.item.alcohol.color }}
											/>
											<strong>
												{entrada.item.quantity} {drink.unity}
											</strong>
											<span className="trago-detalle-ingredientes-separador">|</span>
											<span>
												{entrada.item.chill && (
													<img style={{ width: "1rem" }} src={chill} alt="chill icon" />
												)}
												&nbsp;{t(entrada.item.alcohol.name)}
											</span>
										</li>
									),
								)}
							</ul>
						))}
					</div>
				</section>

				{seccionesConContenido.map((s) => (
					<section id={s.id} key={s.id}>
						<h2>
							<img src={s.icono} alt="" /> {t(s.tituloKey)}
						</h2>
						{s.campo === "referencias" ? (
							<ul className="trago-detalle-referencias">
								{drink.referencias.map((ref, index) => (
									<li key={index}>
										{ref.url ? (
											<a href={ref.url} target="_blank" rel="noreferrer">
												{ref.texto}
											</a>
										) : (
											ref.texto
										)}
									</li>
								))}
							</ul>
						) : s.campo === "nutricion" ? (
							<>
								{drink.infoAli && (
									<div className="trago-detalle-info-ali">
										{drink.infoAli.calories != null && (
											<span>
												{drink.infoAli.calories} <span>{t("list-info-ali--kcal")}</span>
											</span>
										)}
										{drink.infoAli.alcVol != null && (
											<span>
												{language === "ja" ? (
													<>
														<span>アルコール分</span> {drink.infoAli.alcVol}%
													</>
												) : language === "ru" ? (
													<>
														{drink.infoAli.alcVol}% <span>алк./об.</span>
													</>
												) : (
													<>
														{drink.infoAli.alcVol}% <span>alc./vol.</span>
													</>
												)}
											</span>
										)}
									</div>
								)}
								{drink[s.campo].map((parrafo, index) => <p key={index}>{parrafo}</p>)}
							</>
						) : s.campo === "historia" ? (
							drink[s.campo].map((parrafo, index) => <p key={index}>{parrafo}</p>)
						) : (
							<ol>
								{drink[s.campo].map((paso, index) => (
									<li key={index}>{paso}</li>
								))}
							</ol>
						)}
					</section>
				))}
			</div>
		</div>
	);
};

export default CoTragoDetalle;
