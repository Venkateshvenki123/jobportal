import React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import {
  PATHWISE_DEFAULT_URLS,
  PathwiseFooter,
  PathwiseNavbar,
} from "./shared/PathwiseChrome";
import JobDetailPage from "./detail/JobDetailPage";
import CourseDetailPage from "./detail/CourseDetailPage";
import InternshipDetailPage from "./detail/InternshipDetailPage";
import ArticleDetailPage from "./detail/ArticleDetailPage";

function mountDetail(rootId, scriptId, activeKey, renderFn) {
  const rootEl = document.getElementById(rootId);
  const dataEl = document.getElementById(scriptId);
  if (!rootEl || !dataEl) return;

  let payload = {};
  try {
    payload = JSON.parse(dataEl.textContent || "{}");
  } catch {
    payload = {};
  }
  const urls = { ...PATHWISE_DEFAULT_URLS, ...(payload.urls || {}) };

  createRoot(rootEl).render(
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col justify-between bg-[#050505] text-white">
        <PathwiseNavbar activeKey={activeKey} urls={urls} />
        <div className="flex-1">{renderFn(payload, urls)}</div>
        <PathwiseFooter urls={urls} />
      </div>
    </MotionConfig>
  );
}

mountDetail("job-detail-root", "careerhub-job-detail-data", "jobs", (p, urls) => (
  <JobDetailPage
    job={p.job}
    similarJobs={p.similar_jobs || []}
    urls={urls}
  />
));

mountDetail(
  "course-detail-root",
  "careerhub-course-detail-data",
  "courses",
  (p, urls) => (
    <CourseDetailPage
      course={p.course}
      relatedCourses={p.related_courses || []}
      urls={urls}
    />
  )
);

mountDetail(
  "internship-detail-root",
  "careerhub-internship-detail-data",
  "internships",
  (p, urls) => (
    <InternshipDetailPage
      internship={p.internship}
      similarInternships={p.similar_internships || []}
      urls={urls}
    />
  )
);

mountDetail(
  "article-detail-root",
  "careerhub-article-detail-data",
  "resources",
  (p, urls) => (
    <ArticleDetailPage
      article={p.article}
      relatedArticles={p.related_articles || []}
      urls={urls}
    />
  )
);
