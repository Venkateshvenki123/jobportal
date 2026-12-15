import React from "react";
import { MotionConfig } from "framer-motion";
import NavbarAndProgress from "./components/NavbarAndProgress";
import HeroSection from "./components/HeroSection";
import SearchAndMarquees from "./components/SearchAndMarquees";
import OpportunitiesGlance from "./components/OpportunitiesGlance";
import LearnAndLand from "./components/LearnAndLand";
import ArchiveAndStepsAndMatrix from "./components/ArchiveAndStepsAndMatrix";
import SocialAndFooter from "./components/SocialAndFooter";
import { DEFAULT_URLS } from "./data/fallbackData";

export default function App({ payload, csrfToken }) {
  const urls = { ...DEFAULT_URLS, ...(payload?.urls || {}) };
  const jobs = Array.isArray(payload?.jobs) ? payload.jobs : [];
  const courses = Array.isArray(payload?.courses) ? payload.courses : [];
  const internships = Array.isArray(payload?.internships) ? payload.internships : [];
  const resources = Array.isArray(payload?.resources) ? payload.resources : [];
  const testimonials = Array.isArray(payload?.testimonials) ? payload.testimonials : [];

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
          <OpportunitiesGlance
            jobs={jobs}
            coursesCount={courses.length}
            internshipsCount={internships.length}
            resourcesCount={resources.length}
            urls={urls}
          />
          <LearnAndLand
            courses={courses}
            internships={internships}
            urls={urls}
          />
          <ArchiveAndStepsAndMatrix resources={resources} urls={urls} />
        </main>
        <SocialAndFooter
          testimonials={testimonials}
          urls={urls}
          csrfToken={csrfToken}
        />
      </div>
    </MotionConfig>
  );
}
