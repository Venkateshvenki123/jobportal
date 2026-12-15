export const JOBS_DEFAULT_URLS = {
  home: "/",
  jobs: "/jobs/",
  courses: "/courses/",
  internships: "/internships/",
  resources: "/career-resources/",
  about: "/about/",
  contact: "/contact/",
  request: "/request/",
  search: "/search/",
};

export const ROLE_FILTER_TABS = ["All roles", "Design", "Engineering", "Data"];

export function inferFilterBucket(job) {
  const haystack = `${job.category || ""} ${job.title || ""} ${(job.skills || []).join(" ")}`.toLowerCase();
  if (
    haystack.includes("design") ||
    haystack.includes("ui") ||
    haystack.includes("ux") ||
    haystack.includes("figma") ||
    haystack.includes("product")
  ) {
    return "Design";
  }
  if (
    haystack.includes("data") ||
    haystack.includes("analytics") ||
    haystack.includes("sql") ||
    haystack.includes("bi") ||
    haystack.includes("ml") ||
    haystack.includes("scientist")
  ) {
    return "Data";
  }
  return "Engineering";
}
