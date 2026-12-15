import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import {
  PATHWISE_DEFAULT_URLS,
  PathwiseFooter,
  PathwiseNavbar,
} from "./shared/PathwiseChrome";
import ResourcesIndexPage from "./resources/ResourcesIndexPage";

const rootEl = document.getElementById("resources-index-root");
const dataEl = document.getElementById("careerhub-resources-data");

let payload = {};
if (dataEl && dataEl.textContent) {
  try {
    payload = JSON.parse(dataEl.textContent);
  } catch {
    payload = {};
  }
}

const urls = { ...PATHWISE_DEFAULT_URLS, ...(payload?.urls || {}) };
const rawResources = Array.isArray(payload?.resources) ? payload.resources : [];

if (rootEl) {
  createRoot(rootEl).render(
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#050505] text-white">
        <PathwiseNavbar activeKey="resources" urls={urls} />
        <div className="flex-1">
          <ResourcesIndexPage resources={rawResources} urls={urls} />
        </div>
        <PathwiseFooter urls={urls} />
      </div>
    </MotionConfig>
  );
}
