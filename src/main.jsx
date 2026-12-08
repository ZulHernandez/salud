import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import ScrollToTop from "./components/context/ScrollToTop";

import { GlassFilterProvider } from "./components/context/GlassFilterProvider.jsx";
import { UIContextProvider } from "./components/context/UIProvider.jsx";
import { LanguageContextProvider } from "./components/context/LanguageProvider.jsx";
import { ViewContextProvider } from "./components/context/ViewProvider.jsx";
import { ThemeContextProvider } from "./components/context/ThemeProvider.jsx";
import { FavoritosContextProvider } from "./components/context/FavoritosProvider.jsx";
import CoMetaDinamica from "./components/general/CoMetaDinamica.jsx";

import "./styles/index.scss";

import App from "./App.jsx";

const root = ReactDOM.createRoot(document.getElementById("root"));
// main.jsx
root.render(
    <React.StrictMode>
        <BrowserRouter>
            <ScrollToTop />
            <LanguageContextProvider>
                <ViewContextProvider>
                    <ThemeContextProvider>
                        <GlassFilterProvider>
                            <FavoritosContextProvider>
                                <UIContextProvider>
                                    <CoMetaDinamica />
                                    <App />
                                </UIContextProvider>
                            </FavoritosContextProvider>
                        </GlassFilterProvider>
                    </ThemeContextProvider>
                </ViewContextProvider>
            </LanguageContextProvider>
        </BrowserRouter>
    </React.StrictMode>,
);
