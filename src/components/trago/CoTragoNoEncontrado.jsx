import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { useRandomDrink } from "../../hooks/useRandomDrink";
import { useAbrirTrago } from "../../hooks/useAbrirTrago";

import "../../styles/general/CoTragoNoEncontrado.scss";

// Estado de "no encontramos este trago" (slug inválido o ya no existe),
// compartido por RoTragoModal y RoTragoPagina. Antes era solo un h2+span
// pelado; ahora, en vez de dejar a la persona en un callejón sin salida, le
// damos dos caminos: volver al catálogo (la salida obvia) o, ya que está
// ahí, probar un trago al azar (reusa el mismo mecanismo del botón
// "aleatorio" del nav, ver useRandomDrink/useAbrirTrago).
const CoTragoNoEncontrado = ({ lang }) => {
	const { t } = useLanguage();
	const obtenerAleatorio = useRandomDrink();
	const abrirTrago = useAbrirTrago();

	const probarAlAzar = () => {
		const drink = obtenerAleatorio();
		if (drink) abrirTrago(drink);
	};

	return (
		<div className="main-no-results trago-no-encontrado">
			<h2>{t("trago-detalle__no-encontrado__h2")}</h2>
			<span>{t("trago-detalle__no-encontrado__span")}</span>
			<div className="trago-no-encontrado-acciones">
				<Link className="trago-no-encontrado-boton" to={`/home/${lang}/lista`}>
					{t("trago-detalle__volver")}
				</Link>
				<button
					type="button"
					className="trago-no-encontrado-boton trago-no-encontrado-boton--secundario"
					onClick={probarAlAzar}
				>
					{t("trago-detalle__no-encontrado__probar-azar")}
				</button>
			</div>
		</div>
	);
};

export default CoTragoNoEncontrado;
