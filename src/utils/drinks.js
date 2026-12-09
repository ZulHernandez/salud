import glassware from "./glassware";
import licours from "./licours";

const drinks = {
	"negroni": {
		name: "negroni",
		glass: {
			name: "double old fashioned",
			glass: glassware["double old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["vermouth Rosso"], quantity: 30 },
			{ alcohol: licours["campari-style liqueur"], quantity: 30 },
			{ alcohol: licours["london dry gin"], quantity: 30 },
		],
		ganish: [
			glassware["double old fashioned"].ganish.ice_cube,
			glassware["double old fashioned"].ganish.orange,
		],
		unity: "ml",
		infoAli: {
			calories: 183,
			alcVol: 21.57,
		},
		preparacion: [
			"enfría un old-fashined previo a la preparación",
			"prepara una rodaja de naranja o un poco de rayadura de naranja",
		],
		servir: [
			"vierte todos los ingredientes al vaso lleno de hielo",
			"revuelve hasta combinar todos los líquidos",
		],
		adorno: [
			"agrega una rodaja de naranja o un poco de rayadura de naranja",
		],
		historia: [
			"James Bond bebió un Negroni cuando no tenía ganas de un Martini, y cuando Orson Welles probó el primero en 1947, comentó: \"Los amargos son excelentes para el hígado, la ginebra es mala para ti. \"Se equilibran entre sí.\"",
		],
		nutricion: [
			"La receta contiene lo siguiente alérgenos: Rosso/rouge/vermut dulce (di Torino) — Dióxido de azufre/Sulfitos",
		],
		referencias: [
			{ texto: "Historia e historia detrás del cóctel Negroni", url: "https://www.diffordsguide.com/g/1078/negroni-cocktail/history" },
		],
		mix_color: "#D55633",
	},
	"last word": {
		name: "last word",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["water"], quantity: 7.5, chill: true },
			{ alcohol: licours["lime juice"], quantity: 20 },
			{ alcohol: licours["maraschino liqueur"], quantity: 20 },
			{ alcohol: licours["herbal liqueur"], quantity: 20 },
			{ alcohol: licours["london dry gin"], quantity: 30 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.lemon,
			glassware["coupe - coupette - champagne"].ganish.cherries,
		],
		unity: "ml",
		infoAli: {
			calories: 185,
			alcVol: 21.88,
		},
		preparacion: [
			"enfría una coupe previamente",
			"prepara un poco de ralladura de limón y ensarta algunas cerezas marrasquino en un palito como topping",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela el líquido en la copa fría",
		],
		adorno: [
			"exprime un poco de la cascara de limón sobre el trago y descarta",
			"coloca las cereza ensartadas como adorno final",
		],
		historia: [
			"La referencia escrita más antigua conocida a la Última Palabra se encuentra entre una lista de nombres de cócteles en un menú de recuerdo enviado a los miembros del Detroit Athletic Club con la edición de julio-agosto de 1916 de su revista. No hay receta adjunta, solo el nombre del cóctel y su precio respectivo entre los demás cócteles enumerados. A 35 centavos, la última palabra cuesta el doble del precio de un Manhattan.",
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#D1CAAA",
	},
	"naked & famous": {
		name: "naked & famous",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["génépy liqueur"], quantity: 22.5 },
			{ alcohol: licours["aperol-style liqueur"], quantity: 22.5 },
			{ alcohol: licours["mezcal cristalino"], quantity: 22.5 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 179,
			alcVol: 17.65,
		},
		preparacion: [
			"enfría previamente un coupe",
			"prepara una rodaja de limón deshidratado",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en una copa fría",
		],
		adorno: [
			"agrega la rodaja de limón deshidratado",
		],
		historia: [
			"Adapted from a recipe created in 2011 by Joaquín Simó, the Naked & Famous is best known for its early appearance at Death & Co. in Manhattan, New York City, but premiered on the opening menu at Candelaria in Paris and at Teardrop Lounge in Portland, Oregon. Joaquín's original recipe calls for Del Maguey Chichicapa Mezcal.",
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#fb4a00",
	},
	"daiquiri": {
		name: "daiquiri",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["mineral water"], quantity: 7.5 },
			{ alcohol: licours["Sugar syrup \"rich\""], quantity: 10 },
			{ alcohol: licours["lime juice"], quantity: 15 },
			{ alcohol: licours["light white rum (charcoal-filtered 1-4 years old)"], quantity: 50 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: 17.84,
		},
		preparacion: [
			"enfría previamente una coupe",
			"prepara un poco de cascara de limón y na rodaja de limón",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela el liquido en la copa fría",
		],
		adorno: [
			"exprime un poco de cascara sobre el coctel y descarta",
			"adorna con una rodaja de limón",
		],
		historia: [
			"Mi propia fórmula probada y con alto contenido de ron: 10 partes de ron por 3 partes de lima por 2 partes de azúcar. Esta es mi receta preferida cuando preparo un Daiquiri puro con un ron blanco claro seco (filtrado con carbón). Cuando uso un ron con más cuerpo, sigo una receta de Daiquiri 6:2:1, que se adapta mejor a los rones \"dorados\".",
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#e1dcd2",
	},
};

export default drinks;
