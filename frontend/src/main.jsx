import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

const rootEl = document.getElementById("careerhub-root");
const dataEl = document.getElementById("careerhub-home-data");

let payload = {};
if (dataEl && dataEl.textContent) {
  try {
    payload = JSON.parse(dataEl.textContent);
  } catch {
    payload = {};
  }
}

const csrfToken = rootEl?.dataset?.csrfToken || "";

if (rootEl) {
  createRoot(rootEl).render(<App payload={payload} csrfToken={csrfToken} />);
}
