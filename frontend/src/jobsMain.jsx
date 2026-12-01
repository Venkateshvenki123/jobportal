import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import { JobsFloatingNavbar } from "./jobs/JobsFloatingNavbar";
import OpportunityIndexPage from "./jobs/OpportunityIndexPage";
import JobsMinimalFooter from "./jobs/JobsMinimalFooter";
import {
  JOBS_DEFAULT_URLS,
  REFERENCE_SHOWCASE_JOBS,
  inferFilterBucket,
} from "./jobs/jobsFallbackData";

const rootEl = document.getElementById("jobs-index-root");
const dataEl = document.getElementById("careerhub-jobs-data");

let payload = {};
if (dataEl && dataEl.textContent) {
  try {
    payload = JSON.parse(dataEl.textContent);
  } catch {
    payload = {};
  }
}

const urls = { ...JOBS_DEFAULT_URLS, ...(payload?.urls || {}) };
const rawJobs = Array.isArray(payload?.jobs) ? payload.jobs : [];
const hasActiveFilters = Boolean(payload?.has_active_filters);

const TINTS = [
  "bg-indigo-500/15 text-indigo-300 border-indigo-400/25",
  "bg-emerald-500/15 text-emerald-300 border-emerald-400/25",
  "bg-sky-500/15 text-sky-300 border-sky-400/25",
  "bg-amber-500/15 text-amber-300 border-amber-400/25",
];

const normalizedLiveJobs = rawJobs.map((job, idx) => ({
  ...job,
  tint: TINTS[idx % TINTS.length],
  filter_bucket: inferFilterBucket(job),
}));

const useShowcaseFallback = normalizedLiveJobs.length === 0 && !hasActiveFilters;
const displayJobs = useShowcaseFallback
  ? REFERENCE_SHOWCASE_JOBS
  : normalizedLiveJobs;

if (rootEl) {
  createRoot(rootEl).render(
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#050505] text-white">
        <JobsFloatingNavbar urls={urls} />
        <OpportunityIndexPage
          jobs={displayJobs}
          urls={urls}
          searchQuery={payload?.search_query || ""}
          hasActiveFilters={hasActiveFilters}
          isFallbackShowcase={useShowcaseFallback}
          pagination={payload?.pagination || null}
        />
        <JobsMinimalFooter urls={urls} />
      </div>
    </MotionConfig>
  );
}
