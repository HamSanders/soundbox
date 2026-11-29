// First, before anything that reads persisted state: see legacy-storage.ts.
import "./lib/legacy-storage.ts";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.tsx";
// Optional features register their setup step before first render.
import "./components/cloud-setup";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
