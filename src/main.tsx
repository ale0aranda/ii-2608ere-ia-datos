import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";

const rootElement = document.getElementById("app");

if (!rootElement) {
  throw new Error('No se encontró el elemento raíz "#app".');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
