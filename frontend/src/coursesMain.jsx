import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import CoursesFloatingNavbar from "./courses/CoursesFloatingNavbar";
import CoursesIndexPage from "./courses/CoursesIndexPage";
import CoursesMinimalFooter from "./courses/CoursesMinimalFooter";
import { COURSES_DEFAULT_URLS } from "./courses/coursesFallbackData";

const rootEl = document.getElementById("courses-index-root");
const dataEl = document.getElementById("careerhub-courses-data");

let payload = {};
if (dataEl && dataEl.textContent) {
  try {
    payload = JSON.parse(dataEl.textContent);
  } catch {
    payload = {};
  }
}

const urls = { ...COURSES_DEFAULT_URLS, ...(payload?.urls || {}) };
const rawCourses = Array.isArray(payload?.courses) ? payload.courses : [];
const hasActiveFilters = Boolean(payload?.has_active_filters);

if (rootEl) {
  createRoot(rootEl).render(
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#050505] text-white">
        <CoursesFloatingNavbar urls={urls} />
        <CoursesIndexPage
          courses={rawCourses}
          urls={urls}
          searchQuery={payload?.search_query || ""}
          hasActiveFilters={hasActiveFilters}
          pagination={payload?.pagination || null}
        />
        <CoursesMinimalFooter urls={urls} />
      </div>
    </MotionConfig>
  );
}
