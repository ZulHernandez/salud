// Chequeos de "¿esto está en uso por algún trago?" contra el JSON ya
// compilado (public/data/drinks.json), para bloquear ediciones/borrados
// que dejarían referencias colgando en drinks.js.
export function tragosQueUsanLicor(tragos, key) {
	return Object.entries(tragos)
		.filter(([, t]) => t.ingredients?.some((i) => i.alcohol === key))
		.map(([k]) => k);
}

export function tragosQueUsanVaso(tragos, key) {
	return Object.entries(tragos)
		.filter(([, t]) => t.glass === key)
		.map(([k]) => k);
}

export function tragosQueUsanTopping(tragos, key) {
	return Object.entries(tragos)
		.filter(([, t]) => t.ganish?.includes(key))
		.map(([k]) => k);
}
