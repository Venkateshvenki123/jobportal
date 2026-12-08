import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import {
  PATHWISE_DEFAULT_URLS,
  PathwiseNavbar,
} from "./shared/PathwiseChrome";
import RequestOpportunityPage from "./request/RequestOpportunityPage";
import TrackRequestPage from "./request/TrackRequestPage";
import CareerHubFooter from "./request/CareerHubFooter";

const REQUEST_URLS = {
  ...PATHWISE_DEFAULT_URLS,
  track: "/track-request/",
};

const reqRoot = document.getElementById("request-page-root");
const reqDataEl = document.getElementById("careerhub-request-data");

if (reqRoot) {
  let payload = {};
  if (reqDataEl && reqDataEl.textContent) {
    try {
      payload = JSON.parse(reqDataEl.textContent);
    } catch {
      payload = {};
    }
  }
  const urls = { ...REQUEST_URLS, ...(payload?.urls || {}) };
  const csrfToken = reqRoot.dataset.csrfToken || "";

  createRoot(reqRoot).render(
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col justify-between bg-[#050505] text-white">
        <PathwiseNavbar activeKey="request" urls={urls} brand="careerhub" />
        <div className="flex-1">
          <RequestOpportunityPage
            urls={urls}
            csrfToken={csrfToken}
            initialType={payload?.initial_type || "Course"}
            initialSubmitted={Boolean(payload?.submitted)}
            initialTrackingCode={payload?.tracking_code || ""}
          />
        </div>
        <CareerHubFooter urls={urls} />
      </div>
    </MotionConfig>
  );
}

const trackRoot = document.getElementById("track-request-root");
const trackDataEl = document.getElementById("careerhub-track-data");

if (trackRoot) {
  let payload = {};
  if (trackDataEl && trackDataEl.textContent) {
    try {
      payload = JSON.parse(trackDataEl.textContent);
    } catch {
      payload = {};
    }
  }
  const urls = { ...REQUEST_URLS, ...(payload?.urls || {}) };
  const csrfToken = trackRoot.dataset.csrfToken || "";

  createRoot(trackRoot).render(
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col justify-between bg-[#050505] text-white">
        <PathwiseNavbar activeKey="request" urls={urls} brand="careerhub" />
        <div className="flex-1">
          <TrackRequestPage
            urls={urls}
            csrfToken={csrfToken}
            initialCode={payload?.initial_code || ""}
            initialEmail={payload?.initial_email || ""}
            initialRecord={payload?.record || null}
            initialError={payload?.error || ""}
          />
        </div>
        <CareerHubFooter urls={urls} />
      </div>
    </MotionConfig>
  );
}
