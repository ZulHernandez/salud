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
			{ alcohol: licours["rosso vermouth"], quantity: 30 },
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
			"enfría un old fashioned previo a la preparación",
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
			"prepara un poco de ralladura de limón y ensarta algunas cerezas maraschino en un palito como topping",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela el líquido en la copa fría",
		],
		adorno: [
			"exprime un poco de la cáscara de limón sobre el trago y descarta",
			"coloca las cerezas ensartadas como adorno final",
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
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 10 },
			{ alcohol: licours["lime juice"], quantity: 15 },
			{ alcohol: licours["light white rum"], quantity: 50 },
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
			"prepara un poco de cáscara de limón y una rodaja de limón",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela el líquido en la copa fría",
		],
		adorno: [
			"exprime un poco de cáscara sobre el coctel y descarta",
			"adorna con una rodaja de limón",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#e1dcd2",
	},
	"penicillin": {
		name: "penicillin",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["honey syrup"], quantity: 20 },
			{ alcohol: licours["lemon juice"], quantity: 20 },
			{ alcohol: licours["peated single malt whisky"], quantity: 10 },
			{ alcohol: licours["ginger liqueur"], quantity: 15 },
			{ alcohol: licours["blended scotch whisky"], quantity: 45 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.ginger,
		],
		unity: "ml",
		infoAli: {
			calories: 220,
			alcVol: 17.91,
		},
		preparacion: [
			"enfría previamente un old fashioned glass",
			"prepara un poco de jengibre azucarado como topping",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela el líquido en el vaso pre-enfriado, preferentemente sobre un bloque de hielo grande para mantener la temperatura",
		],
		adorno: [
			"adorna con el cubo de jengibre azucarado",
		],
		historia: [
			"adaptado de una receta de 2005 creada por Sam Ross en Milk & Honey en Manhattan, Nueva York. La receta original de Sam (abajo) requiere ¾ oz de jarabe de miel y jengibre en lugar de licor de jengibre y miel (ver más abajo).",
			"creé esta versión del clásico contemporáneo de Sam en marzo de 2009, usando licor de jengibre para evitar la molestia de hacer jarabe de miel de jengibre. Con un buen licor, conserva gran parte de las especias del jengibre, pero en una forma más suave que el calor del jugo de jengibre fresco.",
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#b8a169",
	},
	"margarita": {
		name: "margarita",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["saline solution"], quantity: 0.5 },
			{ alcohol: licours["agave syrup"], quantity: 5 },
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["triple sec liqueur"], quantity: 22.5 },
			{ alcohol: licours["reposado tequila"], quantity: 45 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 167,
			alcVol: 20.2,
		},
		preparacion: [
			"enfría previamente un old fashioned glass",
			"escarcha el vaso con sal y jugo de limón o naranja",
			"prepara una rodaja de limón",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"adorna con una rodaja de limón",
		],
		historia: [
			"La receta tradicional de Margarita es 2 partes de tequila, 1 parte de triple sec y 1 parte de jugo de limón. Esto produce un cóctel un poco ácido, y la dulzura del triple sec no equilibra del todo la acidez de la lima. Por eso, dependiendo de la acidez de las limas, me gusta añadir una cuchara (5 ml) de sirope de agave para realzar el sabor y mejorar el equilibrio de la bebida.",
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#c6beaa",
	},
	"south side rickey": {
		name: "south side rickey",
		glass: {
			name: "collins",
			glass: glassware["collins"],
		},
		ingredients: [
			{ alcohol: licours["soda water"], quantity: 40 },
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 22.5 },
			{ alcohol: licours["lime juice"], quantity: 30 },
			{ alcohol: licours["london dry gin"], quantity: 60 },
		],
		ganish: [
			glassware["collins"].ganish.ice_cube,
			glassware["collins"].ganish.lemon,
			glassware["collins"].ganish.mint,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: null,
		},
		preparacion: [
			"enfría previamente un collins",
			"prepara una rodaja de limón y algunas hojas de menta",
		],
		servir: [
			"agita el gin, el sirope, el jugo de limón y algunas hojas de menta con hielo",
			"cuela en el vaso lleno de hielo",
			"termina de llenar el vaso con agua gasificada",
		],
		adorno: [
			"adorna con una rodaja de limón y algunas hojas de menta",
		],
		historia: [
			"El clásico South Side Fizz sirvió como Ricky. (Las efervescencias se sirven en vasos altos sin hielo, mientras que los Rickeys se sirven sobre hielo picado)",
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#e9e2c6",
	},
	"mezcal margarita": {
		name: "mezcal margarita",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["saline solution"], quantity: 0.5 },
			{ alcohol: licours["agave syrup"], quantity: 5 },
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["triple sec liqueur"], quantity: 22.5 },
			{ alcohol: licours["mezcal cristalino"], quantity: 45 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 163,
			alcVol: 21.59,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara una rodaja de limón",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"adorna con la rodaja de limón",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#e8e0cd",
	},
	"sabot": {
		name: "sabot",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["vino espumoso"], quantity: 22.5 },
			{ alcohol: licours["egg white"], quantity: 15 },
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 10 },
			{ alcohol: licours["lemon juice"], quantity: 22.5 },
			{ alcohol: licours["triple sec liqueur"], quantity: 22.5 },
			{ alcohol: licours["london dry gin"], quantity: 45 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.lima,
		],
		unity: "ml",
		infoAli: {
			calories: 209,
			alcVol: 16.17,
		},
		preparacion: [
			"enfría previamente la copa",
			"prepara un adorno de cáscara de lima",
		],
		servir: [
			"agita el gin, el triple sec liqueur, el jugo de lima, el sirope de azucar y las claras de huevo con hielo",
			"ya agitado, retira el hielo y vuelve a agitar para emulsificar la mezcla",
			"cuela en la copa fría",
			"termina de llenar la copa con vino espumoso",
		],
		adorno: [
			"exprime un poco de la cáscara de lima sobre el trago y usa la cáscara como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d1cabc",
	},
	"left bank martini": {
		name: "left bank martini",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["dry vermouth"], quantity: 7.5 },
			{ alcohol: licours["chardonnay white wine"], quantity: 15 },
			{ alcohol: licours["elderflower liqueur"], quantity: 15 },
			{ alcohol: licours["london dry gin"], quantity: 60 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 190,
			alcVol: 24.93,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara una cáscara de limón enredada",
		],
		servir: [
			"mezcla todos los ingredientes con hielo",
			"cuela en la copa fría",
		],
		adorno: [
			"exprime un poco de la cáscara en el trago y usa la cáscara como adorno",
		],
		historia: [
		],
		nutricion: [
			"la receta contiene los siguientes alérgenos: vino blanco Chardonnay (Chablis), vermut seco — dióxido de azufre/sulfitos",
		],
		referencias: [
		],
		mix_color: "#dcd1c5",
	},
	"new york minute": {
		name: "new york minute",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 5 },
			{ alcohol: licours["maraschino liqueur"], quantity: 15 },
			{ alcohol: licours["vermouth antica"], quantity: 20 },
			{ alcohol: licours["reposado tequila"], quantity: 52.5 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.orange,
			glassware["coupe - coupette - champagne"].ganish.coffee_beans,
			glassware["coupe - coupette - champagne"].ganish.lima,
		],
		unity: "ml",
		infoAli: {
			calories: 201,
			alcVol: 23.85,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara cáscara de lima, cáscara de naranja y granos de café tostado",
		],
		servir: [
			"mezcla todos los ingredientes con hielo",
			"cuela en la copa fría",
		],
		adorno: [
			"exprime la cáscara de naranja y lima y descarta",
			"agrega 3 granos de café tostado como topping",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#e95e02",
	},
	"daiquiri no. 1": {
		name: "daiquiri no. 1",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 10 },
			{ alcohol: licours["lime juice"], quantity: 20 },
			{ alcohol: licours["light gold rum"], quantity: 60 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 165,
			alcVol: 19.61,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara una rodaja de limón",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en una copa fría",
		],
		adorno: [
			"adorna con la rodaja de limón",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#e9e0c5",
	},
	"brooklyn (perfect)": {
		name: "brooklyn (perfect)",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["water"], quantity: 10 },
			{ alcohol: licours["maraschino liqueur"], quantity: 10 },
			{ alcohol: licours["amer picon"], quantity: 10 },
			{ alcohol: licours["rosso vermouth"], quantity: 15 },
			{ alcohol: licours["dry vermouth"], quantity: 15 },
			{ alcohol: licours["straight rye whiskey"], quantity: 45 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.cherries,
		],
		unity: "ml",
		infoAli: {
			calories: 199,
			alcVol: 24.67,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara algunas cerezas maraschino",
		],
		servir: [
			"mezcla todos los ingredientes con hielo",
			"cuela en una copa fría",
		],
		adorno: [
			"adorna con algunas cerezas",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#7c0c09",
	},
	"damn it jimmy": {
		name: "damn it jimmy",
		glass: {
			name: "martini",
			glass: glassware["martini"],
		},
		ingredients: [
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 5 },
			{ alcohol: licours["dry vermouth"], quantity: 7.5, chill: true },
			{ alcohol: licours["jarana fino sherry"], quantity: 7.5, chill: true },
			{ alcohol: licours["light white rum"], quantity: 45 },
			{ alcohol: licours["sake"], quantity: 45, chill: true },
		],
		ganish: [
			glassware["martini"].ganish.olives_cheese,
		],
		unity: "ml",
		infoAli: {
			calories: 175,
			alcVol: 19.81,
		},
		preparacion: [
			"enfría previamente un vaso martini",
			"prepara unas aceitunas verdes con centro relleno de queso azul",
		],
		servir: [
			"mezcla los ingredientes con hielo",
			"cuela en el vaso frío",
		],
		adorno: [
			"ensarta algunas de tus aceitunas y decora el trago",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#b2a7a6",
	},
	"madurised old fashioned godfather": {
		name: "madurised old fashioned godfather",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["madeira wine"], quantity: 15 },
			{ alcohol: licours["amaretto liqueur"], quantity: 15 },
			{ alcohol: licours["blended scotch whisky"], quantity: 15 },
			{ alcohol: licours["straight rye whiskey"], quantity: 15 },
			{ alcohol: licours["bourbon whiskey"], quantity: 15 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.almond,
		],
		unity: "ml",
		infoAli: {
			calories: 180,
			alcVol: 28.5,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara algunas almendras tostadas",
		],
		servir: [
			"mezcla todos los ingredientes con hielo",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"adorna con algunas almendras tostadas",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#e29b45",
	},
	"the dante": {
		name: "the dante",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["lime juice"], quantity: 20 },
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 10 },
			{ alcohol: licours["kummel liqueur"], quantity: 10 },
			{ alcohol: licours["herbal liqueur"], quantity: 10 },
			{ alcohol: licours["plata tequila"], quantity: 40 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.basil,
		],
		unity: "ml",
		infoAli: {
			calories: 186,
			alcVol: 20.02,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara algunas hojas de albahaca",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en la copa fría",
		],
		adorno: [
			"deja flotando algunas hojas de albahaca",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#aba87e",
	},
	"mezcal dante": {
		name: "mezcal dante",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["lime juice"], quantity: 20 },
			{ alcohol: licours["agave syrup"], quantity: 10 },
			{ alcohol: licours["kummel liqueur"], quantity: 7.5 },
			{ alcohol: licours["herbal liqueur"], quantity: 10 },
			{ alcohol: licours["plata tequila"], quantity: 15 },
			{ alcohol: licours["mezcal cristalino"], quantity: 30 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.basil,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: 21.18,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara unas hojas de albahaca",
		],
		servir: [
			"agita todos los ingredientes",
			"cuela en la copa fría",
		],
		adorno: [
			"adorna con algunas hojas de albahaca",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#c3bd8d",
	},
	"one sip martini": {
		name: "one sip martini",
		glass: {
			name: "shot",
			glass: glassware["shot"],
		},
		ingredients: [
			{ alcohol: licours["jarana fino sherry"], quantity: 5, chill: true },
			{ alcohol: licours["amber vermouth"], quantity: 15, chill: true },
			{ alcohol: licours["vodka"], quantity: 30, chill: true },
		],
		ganish: [
			glassware["shot"].ganish.olives_cheese,
		],
		unity: "ml",
		infoAli: {
			calories: 91,
			alcVol: 24.34,
		},
		preparacion: [
			"enfría previamente un vaso de shot",
			"prepara algunas aceitunas rellenas de queso gorgonzola o roquefort y déjalas enfriando",
		],
		servir: [
			"mezcla los ingredientes con hielo",
			"cuela en un vaso frío o congelado de shot",
		],
		adorno: [
			"adorna con la aceituna rellena de queso",
		],
		historia: [
		],
		nutricion: [
			"La receta contiene los siguientes alérgenos: Ambrato/ambre/vermut ámbar, jerez Fino — Dióxido de azufre/Sulfitos",
		],
		referencias: [
		],
		mix_color: "#e3e3e5",
	},
	"poet's dream": {
		name: "poet's dream",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["dry vermouth"], quantity: 30 },
			{ alcohol: licours["d.o.m liqueur"], quantity: 22.5 },
			{ alcohol: licours["london dry gin"], quantity: 30 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.lima,
		],
		unity: "ml",
		infoAli: {
			calories: 175,
			alcVol: 25.54,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara una cáscara de lima",
		],
		servir: [
			"mezcla todos los ingredientes con hielo",
			"cuela en la copa fría",
		],
		adorno: [
			"exprime la cáscara sobre el trago y adorna con la misma",
		],
		historia: [
		],
		nutricion: [
			"La receta contiene los siguientes alérgenos: Vermut seco — Dióxido de azufre/Sulfitos",
		],
		referencias: [
		],
		mix_color: "#ae8739",
	},
	"dry martini \"preferred\"": {
		name: "dry martini \"preferred\"",
		glass: {
			name: "martini",
			glass: glassware["martini"],
		},
		ingredients: [
			{ alcohol: licours["dry vermouth"], quantity: 15, chill: true },
			{ alcohol: licours["london dry gin"], quantity: 75, chill: true },
		],
		ganish: [
			glassware["martini"].ganish.lima,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: null,
		},
		preparacion: [
			"enfría previamente un vaso para martini",
			"prepara algunas aceitunas y cáscara de lima",
		],
		servir: [
			"mezcla todos los ingredientes con hielo",
			"cuela en el vaso frío",
		],
		adorno: [
			"exprime un poco de la cáscara de lima en el trago y descarta",
			"agrega la aceituna fría al trago",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d8d0d7",
	},
	"californian margarita": {
		name: "californian margarita",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["saline solution"], quantity: 0.5 },
			{ alcohol: licours["falernum liqueur"], quantity: 7.5 },
			{ alcohol: licours["lemon juice"], quantity: 22.5 },
			{ alcohol: licours["triple sec liqueur"], quantity: 22.5 },
			{ alcohol: licours["plata tequila"], quantity: 45 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
		],
		unity: "ml",
		infoAli: {
			calories: 176,
			alcVol: 20.68,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"escarcha el vaso con jugo de limón y sal de grano",
			"prepara una rodaja de limón",
		],
		servir: [
			"agita todos los ingredientes",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"adorna con la rodaja de limón",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#dbd9c7",
	},
	"clover club (house-made)": {
		name: "clover club (house-made)",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["egg white"], quantity: 10 },
			{ alcohol: licours["lemon juice"], quantity: 22.5 },
			{ alcohol: licours["dry vermouth"], quantity: 15 },
			{ alcohol: licours["raspberry jam"], quantity: 22.5 },
			{ alcohol: licours["london dry gin"], quantity: 45 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.lima,
			glassware["coupe - coupette - champagne"].ganish.frambuesa,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: null,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara un poco de cáscara de lima y algunas frambuesas",
		],
		servir: [
			"agita los ingredientes con hielo",
			"vuelve a agitar ahora sin hielo para emulsificar",
			"cuela en la copa fría",
		],
		adorno: [
			"exprime un poco de la cáscara de lima y descarta",
			"adorna con frambuesas",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#ca6f65",
	},
	"martinez": {
		name: "martinez",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["dry curaçao liqueur"], quantity: 5 },
			{ alcohol: licours["dry vermouth"], quantity: 7.5 },
			{ alcohol: licours["rosso vermouth"], quantity: 22.5 },
			{ alcohol: licours["old genever"], quantity: 60 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.orange,
		],
		unity: "ml",
		infoAli: {
			calories: 156,
			alcVol: 25.68,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara un poco de cáscara de naranja",
		],
		servir: [
			"mezcla todos los ingredientes con hielo",
			"cuela en la copa fría",
		],
		adorno: [
			"exprime la cáscara de naranja sobre el trago y adorna con la misma",
		],
		historia: [
		],
		nutricion: [
			"La receta contiene los siguientes alérgenos: Rosso/rouge/vermut dulce (di Torino), vermut seco — dióxido de azufre/sulfitos",
		],
		referencias: [
		],
		mix_color: "#851905",
	},
	"pippin no. 2": {
		name: "pippin no. 2",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["campari-style liqueur"], quantity: 7.5 },
			{ alcohol: licours["maraschino liqueur"], quantity: 7.5 },
			{ alcohol: licours["rouge light quinquina"], quantity: 30 },
			{ alcohol: licours["london dry gin"], quantity: 45 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.orange,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: 23.05,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara un poco de cáscara de naranja",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en una copa fría",
		],
		adorno: [
			"exprime la cáscara de naranja y úsala como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#580c06",
	},
	"fruit cup no. 1": {
		name: "fruit cup no. 1",
		glass: {
			name: "collins",
			glass: glassware["collins"],
		},
		ingredients: [
			{ alcohol: licours["cola"], quantity: 60, chill: true },
			{ alcohol: licours["ginger ale"], quantity: 60, chill: true },
			{ alcohol: licours["rosso vermouth"], quantity: 22.5, chill: true },
			{ alcohol: licours["dry curaçao liqueur"], quantity: 22.5 },
			{ alcohol: licours["london dry gin"], quantity: 22.5 },
		],
		ganish: [
			glassware["collins"].ganish.fresa,
			glassware["collins"].ganish.ice_cube,
			glassware["collins"].ganish.lemon,
			glassware["collins"].ganish.mint,
			glassware["collins"].ganish.orange,
		],
		unity: "ml",
		infoAli: {
			calories: 205,
			alcVol: 10.7,
		},
		preparacion: [
			"enfría previamente un collins",
			"prepara rodajas de lima, naranja y rebanadas de fresa más hojas de menta",
		],
		servir: [
			"vierte todos los líquidos dentro del vaso",
			"llena la mitad del vaso con hielo",
			"agrega los frutos",
			"llena a tope con más hielo",
		],
		adorno: [
			"termina el trago con las hojas de menta",
		],
		historia: [
		],
		nutricion: [
			"La receta contiene los siguientes alérgenos: Rosso/rouge/vermut dulce (di Torino) — Dióxido de azufre/Sulfitos",
		],
		referencias: [
		],
		mix_color: "#7f2d08",
	},
	"dry martini montgomery's": {
		name: "dry martini montgomery's",
		glass: {
			name: "martini",
			glass: glassware["martini"],
		},
		ingredients: [
			{ alcohol: licours["dry vermouth"], quantity: 5 },
			{ alcohol: licours["london dry gin"], quantity: 75 },
		],
		ganish: [
			glassware["martini"].ganish.orange,
		],
		unity: "ml",
		infoAli: {
			calories: 171,
			alcVol: 29.2,
		},
		preparacion: [
			"enfría previamente un vaso de martini",
			"prepara un poco de cáscara de naranja",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en el vaso frío",
		],
		adorno: [
			"exprime un poco de la cáscara y adorna con la misma",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d8cec6",
	},
	"prescription julep": {
		name: "prescription julep",
		glass: {
			name: "julep",
			glass: glassware["julep"],
		},
		ingredients: [
			{ alcohol: licours["brown sugar syrup"], quantity: 7.5 },
			{ alcohol: licours["straight rye whiskey"], quantity: 15 },
			{ alcohol: licours["brandy"], quantity: 45 },
		],
		ganish: [
			glassware["julep"].ganish.ice_cube,
			glassware["julep"].ganish.orange,
			glassware["julep"].ganish.mint,
			glassware["julep"].ganish.azucar_glas,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: null,
		},
		preparacion: [
			"enfría previamente una julep",
			"prepara un poco de cáscara de naranja, algunas hojas de menta y azúcar glas",
		],
		servir: [
			"aplasta ligeramente las hojas de menta en el fondo del shaker para soltar aroma",
			"agrega el resto de ingredientes y agita con hielo",
			"cuela en el julep con hielo troceado",
			"revuelve con una cuchara para distribuir uniformemente el hielo",
			"agrega más hielo de ser necesario hasta llenar el julep",
		],
		adorno: [
			"exprime un poco de la cáscara de naranja sobre el coctel y descarta",
			"decora con hojas de menta y un poco de azúcar glas",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#bc4903",
	},
	"red snapper": {
		name: "red snapper",
		glass: {
			name: "collins",
			glass: glassware["collins"],
		},
		ingredients: [
			{ alcohol: licours["hot pepper sauce"], quantity: 0.5 },
			{ alcohol: licours["worcestershire sauce"], quantity: 2.5 },
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 7.5 },
			{ alcohol: licours["lemon juice"], quantity: 15 },
			{ alcohol: licours["tomato juice"], quantity: 120 },
			{ alcohol: licours["london dry gin"], quantity: 60 },
		],
		ganish: [
			glassware["collins"].ganish.ice_cube,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: null,
		},
		preparacion: [
			"enfría previamente un collins",
		],
		servir: [
			"escarcha el vaso con pimienta y sal molidas, usa jugo de naranja o limón",
			"rota los ingredientes con hielo dentro del shaker",
			"cuela en el vaso lleno de hielo",
			"rellena con más hielo hasta el tope",
		],
		adorno: [
		],
		historia: [
		],
		nutricion: [
			"La receta contiene los siguientes alérgenos: Salsa Worcestershire — Pescado Salsa Worcestershire — Cereales que contienen gluten Apio sal — Apio",
		],
		referencias: [
		],
		mix_color: "#c03b2f",
	},
	"tequila martini": {
		name: "tequila martini",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["bianco vermouth"], quantity: 30 },
			{ alcohol: licours["plata tequila"], quantity: 60 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.ice_cube,
			glassware["coupe - coupette - champagne"].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 176,
			alcVol: 24.15,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara un trozo de cáscara de limón del tamaño de una moneda con un poco de pulpa en ella",
		],
		servir: [
			"mezcla todos los ingredientes con hielo",
			"cuela en la copa llena con hielo",
		],
		adorno: [
			"exprime la pulpa del limón que preparaste y usa la cáscara como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d8d4d1",
	},
	"marsala martini": {
		name: "marsala martini",
		glass: {
			name: "nick & nora",
			glass: glassware["nick & nora"],
		},
		ingredients: [
			{ alcohol: licours["dry vermouth"], quantity: 5 },
			{ alcohol: licours["amaretto liqueur"], quantity: 7.5 },
			{ alcohol: licours["marsala semisecco"], quantity: 10 },
			{ alcohol: licours["london dry gin"], quantity: 50 },
		],
		ganish: [
			glassware["nick & nora"].ganish.almendras_en_salmuera,
		],
		unity: "ml",
		infoAli: {
			calories: 163,
			alcVol: 27.7,
		},
		preparacion: [
			"enfría previamente un nick & nora",
			"prepara algunas almendras en salmuera",
		],
		servir: [
			"mezcla todos los ingredientes con hielo",
			"cuela en el vaso frío",
		],
		adorno: [
			"adorna con algunas almendras en salmuera",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#f5d8a7",
	},
	"iron negroni": {
		name: "iron negroni",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["rosso vermouth"], quantity: 30 },
			{ alcohol: licours["quinine liqueur"], quantity: 30 },
			{ alcohol: licours["london dry gin"], quantity: 45 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.orange,
		],
		unity: "ml",
		infoAli: {
			calories: 215,
			alcVol: 22.23,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara un poco de cáscara de naranja",
		],
		servir: [
			"mezcla todos los ingredientes",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"exprime un poco de la cáscara de naranja y úsala como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#ae3d07",
	},
	"nero neroni": {
		name: "nero neroni",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["rosso vermouth"], quantity: 30 },
			{ alcohol: licours["quinine liqueur"], quantity: 30 },
			{ alcohol: licours["mezcal cristalino"], quantity: 30 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.orange,
		],
		unity: "ml",
		infoAli: {
			calories: 179,
			alcVol: 20.73,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara un poco de cáscara de naranja",
		],
		servir: [
			"mezcla todos los ingredientes",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"exprime un poco de la cáscara y úsala como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#952314",
	},
	"ferrobaldi cocktail": {
		name: "ferrobaldi cocktail",
		glass: {
			name: "highball - hi ball",
			glass: glassware["highball - hi ball"],
		},
		ingredients: [
			{ alcohol: licours["orange juice"], quantity: 120 },
			{ alcohol: licours["quinine liqueur"], quantity: 45 },
		],
		ganish: [
			glassware["highball - hi ball"].ganish.ice_cube,
			glassware["highball - hi ball"].ganish.orange,
		],
		unity: "ml",
		infoAli: {
			calories: 159,
			alcVol: 4.51,
		},
		preparacion: [
			"extrae el jugo de naranja sin nada de piel o gajo",
		],
		servir: [
			"revuelve rápidamente el jugo de naranja para hacerlo espumoso",
			"agrega el licor de quinina",
			"agrega 2-3 hielos y mezcla una vez más",
			"agrega el hielo suficiente para llenar el vaso",
		],
		adorno: [
			"adorna con la rodaja de naranja",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#601d01",
	},
	"paper plane": {
		name: "paper plane",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["lemon juice"], quantity: 22.5 },
			{ alcohol: licours["aperol-style liqueur"], quantity: 22.5 },
			{ alcohol: licours["quintessentia"], quantity: 22.5 },
			{ alcohol: licours["bourbon whiskey"], quantity: 22.5 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.lima,
			glassware["coupe - coupette - champagne"].ganish.paper_plane,
		],
		unity: "ml",
		infoAli: {
			calories: 168,
			alcVol: 16.73,
		},
		preparacion: [
			"enfría previamente una copa",
			"arma un pequeño avión de papel o un poco de cáscara de lima",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela todo en el vaso frío",
		],
		adorno: [
			"adorna con el avión de papel en un palillo o deja la cáscara de lima flotar",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#c03f02",
	},
	"vieux carré cocktail": {
		name: "vieux carré cocktail",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["d.o.m liqueur"], quantity: 10 },
			{ alcohol: licours["rosso vermouth"], quantity: 22.5 },
			{ alcohol: licours["brandy"], quantity: 22.5 },
			{ alcohol: licours["straight rye whiskey"], quantity: 22.5 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.lima,
		],
		unity: "ml",
		infoAli: {
			calories: 169,
			alcVol: 28.35,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara un poco de cáscara de lima",
		],
		servir: [
			"mezcla todos los ingredientes con hielo",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"exprime un poco de la cáscara en el trago y usa como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d04d00",
	},
	"whiskey sour": {
		name: "whiskey sour",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["egg white"], quantity: 15 },
			{ alcohol: licours["saline solution"], quantity: 0.5 },
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 20.5 },
			{ alcohol: licours["lemon juice"], quantity: 30 },
			{ alcohol: licours["bourbon whiskey"], quantity: 60 },
		],
		ganish: [
			glassware["old fashioned"].ganish.cherries,
			glassware["old fashioned"].ganish.lima,
		],
		unity: "ml",
		infoAli: {
			calories: 227,
			alcVol: 16,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara una rodaja de lima y algunas cerezas maraschino",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"regresa el trago al shaker y vuelve a agitar sin hielo",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"adorna con la rodaja de lima y las cerezas",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d49645",
	},
	"espresso martini": {
		name: "espresso martini",
		glass: {
			name: "martini",
			glass: glassware["martini"],
		},
		ingredients: [
			{ alcohol: licours["saline solution"], quantity: 0.5 },
			{ alcohol: licours["espresso coffee liqueur"], quantity: 20 },
			{ alcohol: licours["espresso coffee"], quantity: 30 },
			{ alcohol: licours["vodka"], quantity: 45 },
		],
		ganish: [
			glassware["martini"].ganish.coffee_beans,
			glassware["martini"].ganish.lima,
		],
		unity: "ml",
		infoAli: {
			calories: 175,
			alcVol: 18.57,
		},
		preparacion: [
			"enfría previamente un martini",
			"prepara una cáscara de lima y algunos granos de café tostado",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en el vaso frío",
		],
		adorno: [
			"exprime la cáscara en el trago",
			"adorna con granos de café en forma de flor al centro",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#2f1106",
	},
	"enzoni": {
		name: "enzoni",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 15 },
			{ alcohol: licours["lemon juice"], quantity: 20 },
			{ alcohol: licours["campari-style liqueur"], quantity: 30 },
			{ alcohol: licours["london dry gin"], quantity: 30 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.orange,
			glassware["old fashioned"].ganish.uva_sin_semilla,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: null,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara una rodaja de naranja y algunas uvas verdes sin semilla",
		],
		servir: [
			"macera algunas uvas en la base del shaker",
			"agrega el resto de ingredientes y agita con hielo",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"adorna con la cáscara de naranja y algunas uvas",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#c6482d",
	},
	"mojito": {
		name: "mojito",
		glass: {
			name: "collins",
			glass: glassware["collins"],
		},
		ingredients: [
			{ alcohol: licours["soda water"], quantity: 15 },
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 10 },
			{ alcohol: licours["lime juice"], quantity: 15 },
			{ alcohol: licours["light gold rum"], quantity: 60 },
		],
		ganish: [
			glassware["collins"].ganish.lemon,
			glassware["collins"].ganish.mint,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: null,
		},
		preparacion: [
			"enfría previamente un collins",
			"prepara algunas hojas de menta",
		],
		servir: [
			"agrega las hojas de menta, el ron, el jugo de limón y el sirope de azúcar al vaso lleno a 2/3 de hielo triturado",
			"mezcla todo con una cuchara",
			"rellena el vaso con más hielo triturado",
			"termina de llenar el vaso con agua gasificada",
		],
		adorno: [
			"adorna con más hojas de menta",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#bfc3ad",
	},
	"singapore sling": {
		name: "singapore sling",
		glass: {
			name: "collins",
			glass: glassware["collins"],
		},
		ingredients: [
			{ alcohol: licours["grenadine"], quantity: 2.5 },
			{ alcohol: licours["lime juice"], quantity: 15 },
			{ alcohol: licours["pineapple juice"], quantity: 45 },
			{ alcohol: licours["triple sec liqueur"], quantity: 7.5 },
			{ alcohol: licours["d.o.m liqueur"], quantity: 7.5 },
			{ alcohol: licours["cherry liqueur"], quantity: 15 },
			{ alcohol: licours["london dry gin"], quantity: 45 },
		],
		ganish: [
			glassware["collins"].ganish.cherries,
			glassware["collins"].ganish.ice_cube,
			glassware["collins"].ganish.pina,
		],
		unity: "ml",
		infoAli: {
			calories: 226,
			alcVol: 15.09,
		},
		preparacion: [
			"enfría previamente un collins",
			"prepara un trozo (aprox. 1/8 de rodaja) de piña y algunas cerezas maraschino",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"adorna con la piña y algunas cerezas",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d76a16",
	},
	"última palabra": {
		name: "última palabra",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["mineral water"], quantity: 10, chill: true },
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["pineapple juice"], quantity: 22.5 },
			{ alcohol: licours["maraschino liqueur"], quantity: 22.5 },
			{ alcohol: licours["herbal liqueur"], quantity: 22.5 },
			{ alcohol: licours["mezcal cristalino"], quantity: 22.5 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.tomillo,
		],
		unity: "ml",
		infoAli: {
			calories: 193,
			alcVol: 17.42,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara algunas ramitas pequeñas de tomillo",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en la copa fría",
		],
		adorno: [
			"adorna con el tomillo",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d5cb55",
	},
	"caipirinha": {
		name: "caipirinha",
		glass: {
			name: "highball - hi ball",
			glass: glassware["highball - hi ball"],
		},
		ingredients: [
			{ alcohol: licours["mineral water"], quantity: 22.5 },
			{ alcohol: licours["cachaça"], quantity: 60 },
		],
		ganish: [
			glassware["highball - hi ball"].ganish.azucar_glas,
			glassware["highball - hi ball"].ganish.ice_cube,
			glassware["highball - hi ball"].ganish.lemon,
			glassware["highball - hi ball"].ganish.palito_de_paleta,
			glassware["highball - hi ball"].ganish.pina,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: null,
		},
		preparacion: [
			"enfría previamente un highball",
			"ten a la mano un palito de paleta",
		],
		servir: [
			"corta un limón de polo a polo y retira el centro cortando en V",
			"corta de nuevo en rodajas a mitades hasta tener entre 6-8 rodajas en la base del shaker",
			"agrega 3 cucharaditas de azúcar glas y macera",
			"agrega un poco de hielo",
			"una vez que el azúcar y el jugo de limón estén bien integrados viértelos al vaso",
			"agrega la cachaça al shaker para recoger el resto del jugo de limón con azúcar que quedó revolviendo un poco y viértelo al vaso",
			"llena a la mitad el vaso con hielo trozado y mezcla con una cuchara",
			"termina de llenar el vaso con más hielo y agua mineral",
		],
		adorno: [
			"agrega el palito de paleta como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#ddcca4",
	},
	"well oiled mai tai": {
		name: "well oiled mai tai",
		glass: {
			name: "double old fashioned",
			glass: glassware["double old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["almond sugar syrup"], quantity: 15 },
			{ alcohol: licours["falernum liqueur"], quantity: 7.5 },
			{ alcohol: licours["caribbean blended rum"], quantity: 60 },
		],
		ganish: [
			glassware["double old fashioned"].ganish.pina,
		],
		unity: "ml",
		infoAli: {
			calories: 245,
			alcVol: 17.84,
		},
		preparacion: [
			"enfría previamente un double old fashioned",
			"prepara una mitad de cáscara de limón, hojas de menta, un cubito de piña y algunas cerezas maraschino",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en el vaso lleno de hielo trozado",
		],
		adorno: [
			"adorna con la cáscara de limón, bastantes hojas de menta y el trozo de piña",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#cbb378",
	},
	"tommy's margarita": {
		name: "tommy's margarita",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["agave syrup"], quantity: 15 },
			{ alcohol: licours["lime juice"], quantity: 30 },
			{ alcohol: licours["reposado tequila"], quantity: 60 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 180,
			alcVol: 15.97,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara una cáscara de limón",
		],
		servir: [
			"agita todos los ingredientes",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"usa la cáscara como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#c6c09b",
	},
	"old fashioned cocktail": {
		name: "old fashioned cocktail",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["saline solution"], quantity: 0.5 },
			{ alcohol: licours["brown sugar syrup"], quantity: 10 },
			{ alcohol: licours["straight rye whiskey"], quantity: 30 },
			{ alcohol: licours["bourbon whiskey"], quantity: 45 },
		],
		ganish: [
			glassware["old fashioned"].ganish.orange,
		],
		unity: "ml",
		infoAli: {
			calories: 213,
			alcVol: 32.62,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara un poco de cáscara de naranja",
		],
		servir: [
			"mezcla los ingredientes con hielo",
			"cuela en el vaso con un bloque grande de hielo",
		],
		adorno: [
			"exprime un poco de la cáscara y úsala como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d29e39",
	},
	"ruby": {
		name: "ruby",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["saline solution"], quantity: 0.5 },
			{ alcohol: licours["egg white"], quantity: 15 },
			{ alcohol: licours["lemon juice"], quantity: 22.5 },
			{ alcohol: licours["grapefruit juice"], quantity: 22.5 },
			{ alcohol: licours["aperol-style liqueur"], quantity: 15 },
			{ alcohol: licours["elderflower liqueur"], quantity: 22.5 },
			{ alcohol: licours["vodka"], quantity: 45 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.toronja,
		],
		unity: "ml",
		infoAli: {
			calories: 208,
			alcVol: 12.47,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara un poco de cáscara de toronja",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"vuelve a agitar ahora sin hielo",
			"cuela en la copa fría",
		],
		adorno: [
			"exprime un poco de la cáscara sobre el coctel y úsala como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#da6f3d",
	},
	"pisco sour": {
		name: "pisco sour",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["saline solution"], quantity: 0.5 },
			{ alcohol: licours["blossom water"], quantity: 2.5 },
			{ alcohol: licours["egg white"], quantity: 20 },
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 15 },
			{ alcohol: licours["lemon juice"], quantity: 7.5 },
			{ alcohol: licours["lime juice"], quantity: 15 },
			{ alcohol: licours["pisco"], quantity: 60 },
		],
		ganish: [
		],
		unity: "ml",
		infoAli: {
			calories: 155,
			alcVol: 14.7,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara unas gotas de aromático",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"vuelve a agitar sin hielo",
			"cuela en la copa fría",
		],
		adorno: [
			"agrega el aromático hasta arriba de la espuma",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#f2deb1",
	},
	"ramos gin fizz": {
		name: "ramos gin fizz",
		glass: {
			name: "collins",
			glass: glassware["collins"],
		},
		ingredients: [
			{ alcohol: licours["soda water"], quantity: 10 },
			{ alcohol: licours["crema batida"], quantity: 22.5 },
			{ alcohol: licours["egg white"], quantity: 22.5 },
			{ alcohol: licours["extracto de vainilla"], quantity: 0.5 },
			{ alcohol: licours["blossom water"], quantity: 1.5 },
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 22.5 },
			{ alcohol: licours["lime juice"], quantity: 15 },
			{ alcohol: licours["lemon juice"], quantity: 15 },
			{ alcohol: licours["gin"], quantity: 60 },
		],
		ganish: [
			glassware["collins"].ganish.orange,
		],
		unity: "ml",
		infoAli: {
			calories: 292,
			alcVol: 11.5,
		},
		preparacion: [
			"enfría previamente un collins",
			"prepara una rodaja de naranja y unas hojas de menta",
		],
		servir: [
			"agita todos los ingredientes exceptuando el agua gasificada con hielo",
			"agita una vez más ahora sin hielo para emulsificar",
			"vierte lentamente 2/3 de la mezcla en el vaso frío al mismo tiempo que agregas agua gasificada para mezclar perfectamente. No llenes el vaso, deja espacio para el resto de mezcla",
			"deja reposar el trago 1 minuto mientras mantienes la temperatura del vaso en un refrigerador",
			"termina de verter el resto de la mezcla al vaso",
		],
		adorno: [
			"adorna con un cuarto de la rodaja de naranja y algunas hojas de menta",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#fbf1ce",
	},
	"rum swizzle": {
		name: "rum swizzle",
		glass: {
			name: "collins",
			glass: glassware["collins"],
		},
		ingredients: [
			{ alcohol: licours["aromatic bitters"], quantity: 1 },
			{ alcohol: licours["brown sugar syrup"], quantity: 15 },
			{ alcohol: licours["lemon juice"], quantity: 7.5 },
			{ alcohol: licours["lime juice"], quantity: 15 },
			{ alcohol: licours["falernum liqueur"], quantity: 20 },
			{ alcohol: licours["caribbean blended rum"], quantity: 60 },
		],
		ganish: [
			glassware["collins"].ganish.mint,
			glassware["collins"].ganish.orange,
			glassware["collins"].ganish.popote,
		],
		unity: "ml",
		infoAli: {
			calories: 285,
			alcVol: 21.41,
		},
		preparacion: [
			"enfría previamente un collins",
			"prepara una rodaja de naranja y unas hojas de menta",
		],
		servir: [
			"vierte los ingredientes en el vaso frío",
			"rellena 2/3 del vaso con hielo triturado y mezcla",
			"agrega más hielo triturado y vuelve a mezclar",
		],
		adorno: [
			"adorna con la naranja y las hojas de menta",
			"sirve con un popote para beber mejor",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#dab337",
	},
	"winter": {
		name: "winter",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["aromatic bitters"], quantity: 0.5 },
			{ alcohol: licours["allspice liqueur"], quantity: 5 },
			{ alcohol: licours["ginger liqueur"], quantity: 5 },
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 15 },
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["jamaican rum"], quantity: 60 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.ginger,
		],
		unity: "ml",
		infoAli: {
			calories: 208,
			alcVol: 18.23,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara un cubo de jengibre con azúcar escarchada",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en la copa fría",
		],
		adorno: [
			"usa el jengibre como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#ab570d",
	},
	"irish coffee": {
		name: "irish coffee",
		glass: {
			name: "toddy",
			glass: glassware["toddy"],
		},
		ingredients: [
			{ alcohol: licours["heavy cream"], quantity: 30 },
			{ alcohol: licours["filter coffee"], quantity: 60 },
			{ alcohol: licours["brown sugar syrup"], quantity: 10 },
			{ alcohol: licours["irish whiskey"], quantity: 30 },
		],
		ganish: [
			glassware["toddy"].ganish.coffee_beans,
			glassware["toddy"].ganish.nuez_moscada,
		],
		unity: "ml",
		infoAli: {
			calories: 163,
			alcVol: 6.79,
		},
		preparacion: [
			"calienta previamente un toddy sumergiéndolo en agua hirviendo",
			"prepara un poco de nuez moscada rallada y algunos granos de café",
		],
		servir: [
			"calienta y bate o agita la crema para montarla, si tienes un espumador puedes usarlo",
			"vacía el agua caliente del vaso",
			"vierte el whiskey, el sirope de azúcar moreno y el café caliente",
			"mezcla ligeramente",
			"agrega la crema buscando que flote sobre el liquido",
		],
		adorno: [
			"adorno con un poco de ralladura de nuez y 3 granos de café tostado",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#1a0804",
	},
	"fire & brimstone": {
		name: "fire & brimstone",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["agave syrup"], quantity: 7.5 },
			{ alcohol: licours["lemon juice"], quantity: 20 },
			{ alcohol: licours["triple sec liqueur"], quantity: 15 },
			{ alcohol: licours["mezcal cristalino"], quantity: 45 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.jalapeno,
			glassware["old fashioned"].ganish.lima,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: null,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara un poco de cáscara de lima",
		],
		servir: [
			"macera algunos chiles sin semillas en el fondo del shaker",
			"agrega el resto de ingrediente y agita con hielo",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"exprime un poco de la cascara sobre el trago y usa como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#e0d2a7",
	},
	"mai tai": {
		name: "mai tai",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["saline solution"], quantity: 0.5 },
			{ alcohol: licours["absinthe"], quantity: 0.5 },
			{ alcohol: licours["white crème de menthe liqueur"], quantity: 2.5 },
			{ alcohol: licours["falernum liqueur"], quantity: 7.5 },
			{ alcohol: licours["amaretto liqueur"], quantity: 7.5 },
			{ alcohol: licours["almond sugar syrup"], quantity: 7.5 },
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["dry curaçao liqueur"], quantity: 15 },
			{ alcohol: licours["pineapple rum"], quantity: 30 },
			{ alcohol: licours["caribbean blended rum"], quantity: 30 },
		],
		ganish: [
			glassware["old fashioned"].ganish.cherries,
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.lemon,
			glassware["old fashioned"].ganish.mint,
			glassware["old fashioned"].ganish.pina,
		],
		unity: "ml",
		infoAli: {
			calories: 271,
			alcVol: 20.58,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara la cáscara la mitad de un limón, hojas de menta y un palillo con piña y cerezas ensartadas",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en el vaso lleno de hielo triturado",
		],
		adorno: [
			"adorna con la cáscara, las hojas y la fruta ensartada",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d4ab40",
	},
	"illegal margarita": {
		name: "illegal margarita",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["saline solution"], quantity: 0.5 },
			{ alcohol: licours["egg white"], quantity: 10 },
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 10 },
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["maraschino liqueur"], quantity: 5 },
			{ alcohol: licours["falernum liqueur"], quantity: 15 },
			{ alcohol: licours["jamaican white rum"], quantity: 15 },
			{ alcohol: licours["mezcal cristalino"], quantity: 30 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 195,
			alcVol: 18.02,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara un poco de cáscara de limón y una rodaja deshidratada también de limón",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"vuelve a agitar sin hielo para emulsificar",
			"cuela en la copa fría",
		],
		adorno: [
			"exprime un poco de la cáscara de limón en el trago y descarta",
			"deja la rodaja deshidrata de limón flotando en el trago",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d4c6a0",
	},
	"three dots and dash": {
		name: "three dots and dash",
		glass: {
			name: "tiki",
			glass: glassware["tiki"],
		},
		ingredients: [
			{ alcohol: licours["aromatic bitters"], quantity: 0.5 },
			{ alcohol: licours["honey syrup"], quantity: 15 },
			{ alcohol: licours["orange juice"], quantity: 15 },
			{ alcohol: licours["lime juice"], quantity: 15 },
			{ alcohol: licours["allspice liqueur"], quantity: 7.5 },
			{ alcohol: licours["falernum liqueur"], quantity: 7.5 },
			{ alcohol: licours["caribbean blended rum"], quantity: 15 },
			{ alcohol: licours["cane juice rum"], quantity: 45 },
		],
		ganish: [
			glassware["tiki"].ganish.cherries,
			glassware["tiki"].ganish.pina,
			glassware["tiki"].ganish.popote,
		],
		unity: "ml",
		infoAli: {
			calories: 268,
			alcVol: 22.24,
		},
		preparacion: [
			"enfría previamente el tiki",
			"prepara un palillo con 3 carezas y una rectángulo grande de piña (referencia al nombre)",
		],
		servir: [
			"mezcla rápidamente todos los ingredientes con aprox. 7oz de hielo triturado y viértelo al tiki",
		],
		adorno: [
			"usa la brocheta de fruta como adorno",
			"sírvelo con un popote",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#f6c76c",
	},
	"pink frozen margarita": {
		name: "pink frozen margarita",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["agave syrup"], quantity: 20 },
			{ alcohol: licours["lime juice"], quantity: 20 },
			{ alcohol: licours["campari-style liqueur"], quantity: 10 },
			{ alcohol: licours["triple sec liqueur"], quantity: 20 },
			{ alcohol: licours["plata tequila"], quantity: 30 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: null,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara una rodaja de limón",
		],
		servir: [
			"mezcla sin hielo todos los ingredientes",
			"agrega unas 7oz de hielo triturado y mezcla un poco más",
			"viértelo en la copa fría",
		],
		adorno: [
			"adorna con la rodaja de limón",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d79669",
	},
	"christmas negroni": {
		name: "christmas negroni",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["falernum liqueur"], quantity: 2.5 },
			{ alcohol: licours["sloe gin liqueur"], quantity: 5 },
			{ alcohol: licours["campari-style liqueur"], quantity: 10 },
			{ alcohol: licours["becherovka liqueur"], quantity: 15 },
			{ alcohol: licours["vermouth antica"], quantity: 30 },
			{ alcohol: licours["london dry gin"], quantity: 30 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.orange,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: 23.21,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara una rodaja de naranja",
		],
		servir: [
			"mezcla todos los ingredientes con hielo",
			"cuela sobre un vaso con hielo, preferentemente un bloque grande de hielo",
		],
		adorno: [
			"exprime un poco de la rodaja de naranja y úsala como adorno",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#f4570b",
	},
	"alpine negroni": {
		name: "alpine negroni",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["saline solution"], quantity: 0.5 },
			{ alcohol: licours["lemon bitters"], quantity: 0.5 },
			{ alcohol: licours["white crème de menthe liqueur"], quantity: 5 },
			{ alcohol: licours["génépy liqueur"], quantity: 15 },
			{ alcohol: licours["americano bianco"], quantity: 22.5 },
			{ alcohol: licours["gentiane liqueur"], quantity: 22.5 },
			{ alcohol: licours["london dry gin"], quantity: 30 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.romero,
		],
		unity: "ml",
		infoAli: {
			calories: 203,
			alcVol: 20.08,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"prepara una ramita de romero",
		],
		servir: [
			"mezcla todos los ingredientes con hielo",
			"cuela en el vaso frío con hielo, preferiblemente en un bloque grande de hielo",
		],
		adorno: [
			"agrega el romero como decoración",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#fcfacd",
	},
	"maid in cuba": {
		name: "maid in cuba",
		glass: {
			name: "coupe - coupette - champagne",
			glass: glassware["coupe - coupette - champagne"],
		},
		ingredients: [
			{ alcohol: licours["soda water"], quantity: 10, chill: true },
			{ alcohol: licours["sugar syrup \"rich\""], quantity: 15 },
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["light white rum"], quantity: 60 },
			{ alcohol: licours["absinthe"], quantity: 2.5 },
		],
		ganish: [
			glassware["coupe - coupette - champagne"].ganish.pepino,
		],
		unity: "ml",
		infoAli: {
			calories: null,
			alcVol: null,
		},
		preparacion: [
			"enfría previamente una copa",
			"prepara una rodaja de pepino",
		],
		servir: [
			"enjuaga la copa con absinthe mojando todo el cuerpo interior de la copa, descarta el exceso",
			"macera un poco de pepino con menta en el fondo del shaker",
			"agrega el ron, el jugo de limón y el azúcar, y agita con hielo",
			"cuela en la copa fría con el enjuague previo de absinthe",
			"llena con agua gasificada",
		],
		adorno: [
			"adorna con una rodaja de pepino flotando",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d5cc94",
	},
	"mezcalita": {
		name: "mezcalita",
		glass: {
			name: "old fashioned",
			glass: glassware["old fashioned"],
		},
		ingredients: [
			{ alcohol: licours["saline solution"], quantity: 0.5 },
			{ alcohol: licours["agave syrup"], quantity: 5 },
			{ alcohol: licours["orange juice"], quantity: 15 },
			{ alcohol: licours["lime juice"], quantity: 22.5 },
			{ alcohol: licours["triple sec liqueur"], quantity: 22.5 },
			{ alcohol: licours["mezcal cristalino"], quantity: 45 },
		],
		ganish: [
			glassware["old fashioned"].ganish.ice_cube,
			glassware["old fashioned"].ganish.lemon,
		],
		unity: "ml",
		infoAli: {
			calories: 170,
			alcVol: 18.66,
		},
		preparacion: [
			"enfría previamente un old fashioned",
			"escarcha con una combinación de polvo de chile, azúcar y sal usando juego de limón o naranja",
			"prepara una rodaja de limón",
		],
		servir: [
			"agita todos los ingredientes con hielo",
			"cuela en el vaso lleno de hielo",
		],
		adorno: [
			"adorna con la rodaja de limón",
		],
		historia: [
		],
		nutricion: [
		],
		referencias: [
		],
		mix_color: "#d8b74e",
	},
};

export default drinks;
