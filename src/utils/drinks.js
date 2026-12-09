import glassware from "./glassware";
import licours from "./licours";
import { contenidoPendienteTrago } from "./tragoPlaceholder";

let vaso = ["double old fashioned",
	"coupe - coupette - champagne",
	"coupe - coupette - champagne",
	"coupe - coupette - champagne",
	"old fashioned",
	"rocks",
	"collins",
	"rocks",
	"coupe - coupette - champagne",
	"coupe - coupette - champagne",
	"coupe - coupette - champagne",
	"coupe - coupette - champagne",
	"martini",
	"old fashioned",
	"coupe - coupette - champagne",
	"coupe - coupette - champagne",
	"coupe - coupette - champagne",
];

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
			name: vaso[2],
			glass: glassware[vaso[2]],
		},
		ingredients: [
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["licor de genepi"], quantity: 22.5 },
			{ alcohol: licours["aperol"], quantity: 22.5 },
			{ alcohol: licours["mezcal"], quantity: 22.5 },
		],
		ganish: [
			glassware[vaso[2]].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 179,
			alcVol: 17.65,
		},
		...contenidoPendienteTrago(),
		mix_color: "#FE4D02",
	},
	"daiquiri": {
		name: "daiquiri",
		glass: {
			name: vaso[3],
			glass: glassware[vaso[3]],
		},
		ingredients: [
			{ alcohol: licours["water"], quantity: 7.5, chill: true },
			{ alcohol: licours["sirope de azucar"], quantity: 10 },
			{ alcohol: licours["lime juice"], quantity: 15 },
			{ alcohol: licours["ron blanco"], quantity: 50 },
		],
		ganish: [
			glassware[vaso[3]].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 139,
			alcVol: 17.84,
		},
		...contenidoPendienteTrago(),
		mix_color: "#E2DDD2",
	},
	"penicillin": {
		name: "penicillin",
		glass: {
			name: vaso[4],
			glass: glassware[vaso[4]],
		},
		ingredients: [
			{ alcohol: licours["sirope de miel"], quantity: 20 },
			{ alcohol: licours["lime juice"], quantity: 20 },
			{ alcohol: licours["single malt whisky"], quantity: 10 },
			{ alcohol: licours["licor de gengibre"], quantity: 15 },
			{ alcohol: licours["blended whisky"], quantity: 45 },
		],
		ganish: [
			glassware[vaso[4]].ganish.ice_cube,
			glassware[vaso[4]].ganish.ginger,
		],
		unity: "ml",
		infoAli: {
			calories: 220,
			alcVol: 17.91,
		},
		...contenidoPendienteTrago(),
		mix_color: "#B6A269",
	},
	"margarita en las rocas": {
		name: "margarita en las rocas",
		glass: {
			name: vaso[5],
			glass: glassware[vaso[5]],
		},
		ingredients: [
			{ alcohol: licours["sirope de agave"], quantity: 5 },
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["triple sec"], quantity: 22.5 },
			{ alcohol: licours["tequila"], quantity: 45 },
		],
		ganish: [
			glassware[vaso[5]].ganish.ice_cube,
			glassware[vaso[5]].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 167,
			alcVol: 20.9,
		},
		...contenidoPendienteTrago(),
		mix_color: "#C8C0AA",
	},
	"south side rickey": {
		name: "south side rickey",
		glass: {
			name: vaso[6],
			glass: glassware[vaso[6]],
		},
		ingredients: [
			{ alcohol: licours["mineral water"], quantity: 40 },
			{ alcohol: licours["sirope de azucar"], quantity: 22.5 },
			{ alcohol: licours["lime juice"], quantity: 30 },
			{ alcohol: licours["london dry gin"], quantity: 60 },
		],
		ganish: [
			glassware[vaso[6]].ganish.ice_cube,
			glassware[vaso[6]].ganish.lemon,
			glassware[vaso[6]].ganish.mint,
		],
		unity: "ml",
		infoAli: null,
		...contenidoPendienteTrago(),
		mix_color: "#E8E2C3",
	},
	"mezcal margarita": {
		name: "mezcal margarita",
		glass: {
			name: vaso[7],
			glass: glassware[vaso[7]],
		},
		ingredients: [
			{ alcohol: licours["sirope de agave"], quantity: 5 },
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["triple sec"], quantity: 22.5 },
			{ alcohol: licours["mezcal"], quantity: 45 },
		],
		ganish: [
			glassware[vaso[7]].ganish.lemon,
			glassware[vaso[7]].ganish.ice_cube,
		],
		unity: "ml",
		infoAli: {
			calories: 163,
			alcVol: 21.59,
		},
		...contenidoPendienteTrago(),
		mix_color: "#DDDCC8",
	},
	"sabot": {
		name: "sabot",
		glass: {
			name: vaso[8],
			glass: glassware[vaso[8]],
		},
		ingredients: [
			{ alcohol: licours["champagne"], quantity: 22.5 },
			{ alcohol: licours["clara de huevo"], quantity: 15 },
			{ alcohol: licours["sirope de azucar"], quantity: 10 },
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["triple sec"], quantity: 22.5 },
			{ alcohol: licours["london dry gin"], quantity: 45 },
		],
		ganish: [
			glassware[vaso[8]].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 209,
			alcVol: 16.17,
		},
		...contenidoPendienteTrago(),
		mix_color: "#CFC9B9",
	},
	"left bank martini": {
		name: "left bank martini",
		glass: {
			name: vaso[9],
			glass: glassware[vaso[9]],
		},
		ingredients: [
			{ alcohol: licours["vermouth"], quantity: 7.5 },
			{ alcohol: licours["vino blanco"], quantity: 15 },
			{ alcohol: licours["licor de flor de sauco"], quantity: 15 },
			{ alcohol: licours["london dry gin"], quantity: 60 },
		],
		ganish: [
			glassware[vaso[9]].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 190,
			alcVol: 24.93,
		},
		...contenidoPendienteTrago(),
		mix_color: "#D5CAB8",
	},
	"new york minute": {
		name: "new york minute",
		glass: {
			name: vaso[10],
			glass: glassware[vaso[10]],
		},
		ingredients: [
			{ alcohol: licours["sirope de azucar"], quantity: 5 },
			{ alcohol: licours["maraschino liqueur"], quantity: 15 },
			{ alcohol: licours["carpano"], quantity: 20 },
			{ alcohol: licours["tequila"], quantity: 52.5 },
		],
		ganish: [
			glassware[vaso[10]].ganish.coffe_beans,
		],
		unity: "ml",
		infoAli: {
			calories: 201,
			alcVol: 24.74,
		},
		...contenidoPendienteTrago(),
		mix_color: "#C73A02",
	},
	"brooklyn": {
		name: "brooklyn",
		glass: {
			name: vaso[11],
			glass: glassware[vaso[11]],
		},
		ingredients: [
			{ alcohol: licours["water"], quantity: 10, chill: true },
			{ alcohol: licours["maraschino liqueur"], quantity: 10 },
			{ alcohol: licours["amer picon"], quantity: 10 },
			{ alcohol: licours["vermouth Rosso"], quantity: 15 },
			{ alcohol: licours["vermouth seco"], quantity: 15 },
			{ alcohol: licours["whiskey"], quantity: 45 },
		],
		ganish: [
			glassware[vaso[11]].ganish.cherries,
		],
		unity: "ml",
		infoAli: {
			calories: 199,
			alcVol: 24.71,
		},
		...contenidoPendienteTrago(),
		mix_color: "#890B08",
	},
	"dam it jimmy": {
		name: "dam it jimmy",
		glass: {
			name: vaso[12],
			glass: glassware[vaso[12]],
		},
		ingredients: [
			{ alcohol: licours["sirope de azucar"], quantity: 5 },
			{ alcohol: licours["vermouth"], quantity: 7.5 },
			{ alcohol: licours["fino sherry"], quantity: 7.5 },
			{ alcohol: licours["ron blanco"], quantity: 45 },
			{ alcohol: licours["sake"], quantity: 45 },
		],
		ganish: [
			glassware[vaso[12]].ganish.olives_chesse,
		],
		unity: "ml",
		infoAli: {
			calories: 175,
			alcVol: 19.81,
		},
		...contenidoPendienteTrago(),
		mix_color: "#D1C4A6",
	},
	"maduraised old fashioned godfather": {
		name: "maduraised old fashioned godfather",
		glass: {
			name: vaso[13],
			glass: glassware[vaso[13]],
		},
		ingredients: [
			{ alcohol: licours["vino tinto"], quantity: 15 },
			{ alcohol: licours["amaretto"], quantity: 15 },
			{ alcohol: licours["blended whisky"], quantity: 15 },
			{ alcohol: licours["whiskey"], quantity: 15 },
			{ alcohol: licours["bourbon"], quantity: 15 },
		],
		ganish: [
			glassware[vaso[13]].ganish.almond,
			glassware[vaso[13]].ganish.ice_cube,
		],
		unity: "ml",
		infoAli: {
			calories: 180,
			alcVol: 28.52,
		},
		...contenidoPendienteTrago(),
		mix_color: "#CB7802",
	},
	"the dante": {
		name: "the dante",
		glass: {
			name: vaso[14],
			glass: glassware[vaso[14]],
		},
		ingredients: [
			{ alcohol: licours["lime juice"], quantity: 20 },
			{ alcohol: licours["sirope de azucar"], quantity: 10 },
			{ alcohol: licours["licor de kummel"], quantity: 10 },
			{ alcohol: licours["herbal liqueur"], quantity: 10 },
			{ alcohol: licours["tequila blanco"], quantity: 40 },
		],
		ganish: [
			glassware[vaso[14]].ganish.basil,
		],
		unity: "ml",
		infoAli: {
			calories: 186,
			alcVol: 20.67,
		},
		...contenidoPendienteTrago(),
		mix_color: "#AAAA81",
	},
	"mezcal dante": {
		name: "mezcal dante",
		glass: {
			name: vaso[15],
			glass: glassware[vaso[15]],
		},
		ingredients: [
			{ alcohol: licours["lime juice"], quantity: 20 },
			{ alcohol: licours["sirope de agave"], quantity: 10 },
			{ alcohol: licours["licor de kummel"], quantity: 7.5 },
			{ alcohol: licours["herbal liqueur"], quantity: 10 },
			{ alcohol: licours["tequila blanco"], quantity: 15 },
			{ alcohol: licours["mezcal"], quantity: 30 },
		],
		ganish: [
			glassware[vaso[15]].ganish.basil,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: 21.42,
		},
		...contenidoPendienteTrago(),
		mix_color: "#C3BD8C",
	},
	"martini de un trago": {
		name: "martini de un trago",
		glass: {
			name: "shot",
			glass: glassware["shot"],
		},
		ingredients: [
			{ alcohol: licours["fino sherry"], quantity: 5 },
			{ alcohol: licours["ambrato"], quantity: 15 },
			{ alcohol: licours["vodka"], quantity: 30 },
		],
		ganish: [
			glassware["shot"].ganish.olives_chesse,
		],
		unity: "ml",
		infoAli: {
			calories: 91,
			alcVol: 24.34,
		},
		...contenidoPendienteTrago(),
		mix_color: "#BFB9BF",
	},
	"daiquiri No.1": {
		name: "daiquiri No.1",
		glass: {
			name: vaso[3],
			glass: glassware[vaso[3]],
		},
		ingredients: [
			{ alcohol: licours["sirope de azucar"], quantity: 10 },
			{ alcohol: licours["lime juice"], quantity: 20 },
			{ alcohol: licours["ron añejo"], quantity: 50 },
		],
		ganish: [
			glassware[vaso[3]].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 139,
			alcVol: 17.84,
		},
		...contenidoPendienteTrago(),
		mix_color: "#E9E0C3",
	},
};

export default drinks;
