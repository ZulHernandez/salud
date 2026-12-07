import { createContext, useContext } from "react";

export const FavoritosContext = createContext();

export const useFavoritos = () => useContext(FavoritosContext);
