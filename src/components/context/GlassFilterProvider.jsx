import { useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useLocationDeFondo } from "../../hooks/useLocationDeFondo";
import { BitmaskService } from "../../utils/bitmask";
import { glassware_names } from "../../utils/glassware";
import { licoursNames } from "../../utils/licours";
import { GlassFilterContext } from "./GlassFilterContext";

export const GlassFilterProvider = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocationDeFondo();

    // --- 1. LECTURA INTEGRADA (Chips + Search) ---
    const { activeFilters, searchQuery, soloFavoritos, activeColors, ingredientRange } = useMemo(() => {
        const searchParams = new URLSearchParams(location.search);

        // Decodificamos Cristaleria (parametro 'g')
        const gHex = searchParams.get("g");
        const glass = gHex ? BitmaskService.decode(gHex, glassware_names) : [];

        // Decodificamos Licores (parametro 's')
        const sHex = searchParams.get("s");
        const spirits = sHex ? BitmaskService.decode(sHex, licoursNames) : [];

        // Leemos busqueda (parametro 'q')
        const q = searchParams.get("q") || "";

        // Toggle de "solo favoritos" (parametro 'fav'), independiente del
        // bitmask de cristalería/licores -no es un atributo del trago, es
        // membresía en el Set de FavoritosProvider- pero vive en el mismo
        // querystring que el resto de los filtros para que sea compartible
        // y sobreviva un refresh igual que ellos.
        const soloFavoritos = searchParams.get("fav") === "1";

        // Filtro por color (parametro 'mc', de "mix color"): a diferencia
        // de vasos/licores no se guarda como bitmask -los baldes de color
        // salen de clusterizarColores (ver useColorClusters) y no son una
        // lista fija con orden estable entre renders/catálogos, así que se
        // guardan directo los hex representantes, separados por coma-.
        const mcParam = searchParams.get("mc");
        const colors = mcParam ? mcParam.split(",").filter(Boolean) : [];

        // Slider de cantidad de ingredientes ('imin'/'imax'): ausentes =
        // sin filtro (null), no 0/Infinity, para no tener que acordarse de
        // sincronizar ese límite con el máximo real del catálogo acá.
        const iminParam = searchParams.get("imin");
        const imaxParam = searchParams.get("imax");
        const ingredientRange = {
            min: iminParam !== null ? Number(iminParam) : null,
            max: imaxParam !== null ? Number(imaxParam) : null,
        };

        return {
            activeFilters: { glass, spirits },
            searchQuery: q,
            soloFavoritos,
            activeColors: colors,
            ingredientRange,
        };
    }, [location.search]);

    // --- 2. LOGICA DE TOGGLE (Para los Chips) ---
    const toggleFilter = useCallback(
        (name, type) => {
            const isGlass = type === "glass";
            const currentList = isGlass ? activeFilters.glass : activeFilters.spirits;
            const pool = isGlass ? glassware_names : licoursNames;
            const paramKey = isGlass ? "g" : "s";

            const next = currentList.includes(name)
                ? currentList.filter((f) => f !== name)
                : [...currentList, name];

            const hex = BitmaskService.encode(next, pool);
            const newParams = new URLSearchParams(location.search);

            if (hex !== "0" && hex !== "") {
                newParams.set(paramKey, hex);
            } else {
                newParams.delete(paramKey);
            }

            navigate(
                { pathname: location.pathname, search: newParams.toString() },
                { replace: true }
            );
        },
        [activeFilters, location.pathname, location.search, navigate]
    );

    // --- 3. LOGICA DE BUSQUEDA (Para el input) ---
    const setSearchQuery = useCallback(
        (val) => {
            const newParams = new URLSearchParams(location.search);

            if (val) {
                newParams.set("q", val);
            } else {
                newParams.delete("q");
            }

            navigate(
                { pathname: location.pathname, search: newParams.toString() },
                { replace: true }
            );
        },
        [location.pathname, location.search, navigate]
    );

    // --- 3b. LOGICA DE "SOLO FAVORITOS" ---
    const toggleSoloFavoritos = useCallback(() => {
        const newParams = new URLSearchParams(location.search);

        if (soloFavoritos) {
            newParams.delete("fav");
        } else {
            newParams.set("fav", "1");
        }

        navigate(
            { pathname: location.pathname, search: newParams.toString() },
            { replace: true }
        );
    }, [soloFavoritos, location.pathname, location.search, navigate]);

    // --- 3c. LOGICA DE TOGGLE (Para los chips de color) ---
    const toggleColor = useCallback(
        (hex) => {
            const next = activeColors.includes(hex)
                ? activeColors.filter((c) => c !== hex)
                : [...activeColors, hex];

            const newParams = new URLSearchParams(location.search);
            if (next.length > 0) {
                newParams.set("mc", next.join(","));
            } else {
                newParams.delete("mc");
            }

            navigate(
                { pathname: location.pathname, search: newParams.toString() },
                { replace: true }
            );
        },
        [activeColors, location.pathname, location.search, navigate]
    );

    // --- 3d. LOGICA DEL SLIDER DE INGREDIENTES ---
    // Recibe null en cualquiera de los dos para quitar ese límite (ej.
    // volver a "sin mínimo" o "sin máximo" sin tener que acordarse del
    // otro extremo).
    const setIngredientRange = useCallback(
        (min, max) => {
            const newParams = new URLSearchParams(location.search);

            if (min == null) newParams.delete("imin");
            else newParams.set("imin", String(min));

            if (max == null) newParams.delete("imax");
            else newParams.set("imax", String(max));

            navigate(
                { pathname: location.pathname, search: newParams.toString() },
                { replace: true }
            );
        },
        [location.pathname, location.search, navigate]
    );

    // --- 4. VALORES EXPUESTOS ---
    const value = useMemo(
        () => ({
            activeGlass: activeFilters.glass,
            activeSpirits: activeFilters.spirits,
            searchQuery, // El texto actual del buscador
            setSearchQuery, // La funcion para actualizar la busqueda
            soloFavoritos, // Si el toggle de "solo favoritos" está activo
            toggleSoloFavoritos, // La funcion para prenderlo/apagarlo
            activeColors, // Hex representantes de los baldes de color activos
            toggleColor, // Prende/apaga un balde de color
            ingredientRange, // { min, max } del slider, cualquiera puede ser null
            setIngredientRange, // Actualiza el slider
            totalFilters:
                activeFilters.glass.length +
                activeFilters.spirits.length +
                activeColors.length +
                (ingredientRange.min != null || ingredientRange.max != null ? 1 : 0),
            toggleGlass: (name) => toggleFilter(name, "glass"),
            toggleSpirit: (name) => toggleFilter(name, "licours"),

            // Mapeo para los chips de la UI
            allFilters: [
                ...activeFilters.glass.map((name) => ({ text: name, type: "glass" })),
                ...activeFilters.spirits.map((name) => ({ text: name, type: "licours" })),
                ...activeColors.map((hex) => ({ text: hex, type: "color" })),
            ],
        }),
        [
            activeFilters,
            toggleFilter,
            searchQuery,
            setSearchQuery,
            soloFavoritos,
            toggleSoloFavoritos,
            activeColors,
            toggleColor,
            ingredientRange,
            setIngredientRange,
        ]
    );

    return (
        <GlassFilterContext.Provider value={value}>
            {children}
        </GlassFilterContext.Provider>
    );
};
