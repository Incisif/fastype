import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./store/store.ts";
import { startSync } from "./features/parcours/sync";
import { startMeasure } from "./features/consent/consent";
import App from "./App";
import "./fonts/font.css";
import "./styles/main.css";
import "./styles/reset.css";

// Avant le premier affichage : chaque page lit tout de suite la bonne progression.
startSync(() => store.getState().login.user?.uid ?? null, store.subscribe);
startMeasure();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
