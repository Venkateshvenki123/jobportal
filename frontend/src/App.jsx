import React from "react";
import { MotionConfig } from "framer-motion";
import NavbarAndProgress from "./components/NavbarAndProgress";
import HeroSection from "./components/HeroSection";
import SearchAndMarquees from "./components/SearchAndMarquees";
import OpportunitiesGlance from "./components/OpportunitiesGlance";
import LearnAndLand from "./components/LearnAndLand";
import ArchiveAndStepsAndMatrix from "./components/ArchiveAndStepsAndMatrix";
import SocialAndFooter from "./components/SocialAndFooter";
import {
  DEFAULT_URLS,
  FALLBACK_COURSES,
  FALLBACK_INTERNSHIPS,
  FALLBACK_JOBS,
} from "./data/fallbackData";

function mergeWithFallback(liveList, fallbackList, minCount) {
  const safeLive = Array.isArray(liveList) ? liveList : [];
  if (safeLive.length >= minCount) return safeLive;
  const existingTitles = new Set(safeLive.map((item) => item.title));
  const extras = fallbackList.filter((item) => !existingTitles.has(item.title));
  return [...safeLive, ...extras].slice(0, Math.max(minCount, safeLive.length));
}

export default function App({ payload, csrfToken }) {
  const urls = { ...DEFAULT_URLS, ...(payload?.urls || {}) };
  const jobs = mergeWithFallback(payload?.jobs, FALLBACK_JOBS, 5);
  const courses = mergeWithFallback(payload?.courses, FALLBACK_COURSES, 5);
  const internships = mergeWithFallback(
    payload?.internships,
    FALLBACK_INTERNSHIPS,
    5
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#050505] text-white selection:bg-[#CCFF00] selection:text-[#050505]">
        <NavbarAndProgress urls={urls} />
        <main>
          <HeroSection
            jobs={jobs}
            courses={courses}
            internships={internships}
            urls={urls}
          />
          <SearchAndMarquees urls={urls} />
          <OpportunitiesGlance jobs={jobs} urls={urls} />
          <LearnAndLand
            courses={courses}
            internships={internships}
            urls={urls}
          />
          <ArchiveAndStepsAndMatrix urls={urls} />
        </main>
        <SocialAndFooter urls={urls} csrfToken={csrfToken} />
      </div>
    </MotionConfig>
  );
}
