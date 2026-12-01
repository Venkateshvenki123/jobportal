import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import InternshipsFloatingNavbar from "./internships/InternshipsFloatingNavbar";
import InternshipsIndexPage from "./internships/InternshipsIndexPage";
import CoursesMinimalFooter from "./courses/CoursesMinimalFooter";
import {
  INTERNSHIPS_DEFAULT_URLS,
  REFERENCE_INTERNSHIPS,
} from "./internships/internshipsFallbackData";

const rootEl = document.getElementById("internships-index-root");
const dataEl = document.getElementById("careerhub-internships-data");

let payload = {};
if (dataEl && dataEl.textContent) {
  try {
    payload = JSON.parse(dataEl.textContent);
  } catch {
    payload = {};
  }
}

const urls = { ...INTERNSHIPS_DEFAULT_URLS, ...(payload?.urls || {}) };
const rawInternships = Array.isArray(payload?.internships)
  ? payload.internships
  : [];
const hasActiveFilters = Boolean(payload?.has_active_filters);

const useFallback = rawInternships.length === 0 && !hasActiveFilters;
const displayInternships = useFallback ? REFERENCE_INTERNSHIPS : rawInternships;

if (rootEl) {
  createRoot(rootEl).render(
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#050505] text-white">
        <InternshipsFloatingNavbar urls={urls} />
        <InternshipsIndexPage
          internships={displayInternships}
          urls={urls}
          searchQuery={payload?.search_query || ""}
          hasActiveFilters={hasActiveFilters}
          isFallbackShowcase={useFallback}
          pagination={payload?.pagination || null}
        />
        <CoursesMinimalFooter urls={urls} />
      </div>
    </MotionConfig>
  );
}
