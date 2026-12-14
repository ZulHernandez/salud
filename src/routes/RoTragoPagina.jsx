import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";

import "../styles/general/route.scss";
import { useDrinkBySlug } from "../hooks/useDrinkBySlug";
import { useLanguage } from "../components/context/LanguageContext";
import { tituloDeReposo } from "../utils/seoDom";
import CoNav from "../components/general/CoNav";
import CoTragoDetalle from "../components/trago/CoTragoDetalle";
import CoTragoNoEncontrado from "../components/trago/CoTragoNoEncontrado";

// Página completa del detalle de un trago: lo que ve alguien que abre un
// link compartido directo (sin el catálogo detrás, sin backgroundLocation
// -ver App.jsx-). Reutiliza el mismo contenido que la modal (CoTragoDetalle).
const RoTragoPagina = () => {
	const { slug, lang } = useParams();
	const { t } = useLanguage();
	const drink = useDrinkBySlug(slug);

	useEffect(() => {
		// El fallback (al desmontar) usa tituloDeReposo() -la misma función
		// que CoMetaDinamica, no un literal ni una versión propia armada acá-
		// para que la pestaña vuelva exactamente al mismo título "marca —
		// tagline" que deja de "reposo" en el resto del sitio, sea cual sea
		// el idioma activo.
		if (drink) document.title = `${t(drink.name)} — ${t("navbar-head-logo__h1")}`;
		return () => {
			document.title = tituloDeReposo(t);
		};
	}, [drink, t]);

	return (
		<>
			<CoNav />
			<div className="main main-trago">
				<Link className="trago-detalle-volver" to={`/home/${lang}/lista`}>
					← {t("trago-detalle__volver")}
				</Link>
				{drink ? (
					<CoTragoDetalle drink={drink} variante="pagina" />
				) : (
					<CoTragoNoEncontrado lang={lang} />
				)}
			</div>
		</>
	);
};

export default RoTragoPagina;
