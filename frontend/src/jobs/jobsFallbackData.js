export const JOBS_DEFAULT_URLS = {
  home: "/",
  jobs: "/jobs/",
  courses: "/courses/",
  internships: "/internships/",
  resources: "/career-resources/",
  about: "/request/",
  contact: "/#newsletter",
  search: "/search/",
};

export const REFERENCE_SHOWCASE_JOBS = [
  {
    id: "ref-01",
    title: "Product Designer",
    company: "Layers Studio",
    company_subtitle: "Design Systems & Spatial UI",
    company_initial: "L",
    tint: "bg-indigo-500/15 text-indigo-300 border-indigo-400/25",
    category: "Design",
    filter_bucket: "Design",
    work_mode: "Remote",
    job_type: "Full-time",
    experience: "2–4 years",
    location: "Worldwide · Remote",
    salary: "$80k – $110k",
    status_badge: "OPEN · ACCEPTING",
    description:
      "Shape core product workflows, design tokens, and responsive interaction patterns across our flagship collaboration suite. You will partner closely with engineering to ship tactile, high-craft interfaces.",
    footer_note: "DIRECT EMPLOYER PIPELINE · NO RECRUITER INTERMEDIARIES",
    url: "/jobs/",
    apply_url: "/jobs/",
    is_featured: true,
  },
  {
    id: "ref-02",
    title: "Senior Full-Stack Engineer",
    company: "Northstar Labs",
    company_subtitle: "Developer Infrastructure",
    company_initial: "N",
    tint: "bg-emerald-500/15 text-emerald-300 border-emerald-400/25",
    category: "Engineering",
    filter_bucket: "Engineering",
    work_mode: "Hybrid",
    job_type: "Full-time",
    experience: "4–6 years",
    location: "Bangalore · Hybrid",
    salary: "$120k – $155k",
    status_badge: "FEATURED · PRIORITY",
    description:
      "Architect distributed APIs, low-latency React workspaces, and automated observability pipelines powering thousands of active developer teams daily.",
    footer_note: "DIRECT EMPLOYER PIPELINE · TRANSPARENT BANDS",
    url: "/jobs/",
    apply_url: "/jobs/",
    is_featured: true,
  },
  {
    id: "ref-03",
    title: "Analytics Engineer",
    company: "SignalFlow Data",
    company_subtitle: "Real-Time Telemetry",
    company_initial: "S",
    tint: "bg-sky-500/15 text-sky-300 border-sky-400/25",
    category: "Data",
    filter_bucket: "Data",
    work_mode: "Remote",
    job_type: "Full-time",
    experience: "1–3 years",
    location: "Remote · Global",
    salary: "$90k – $125k",
    status_badge: "OPEN · ACCEPTING",
    description:
      "Transform high-volume event streams into trusted analytical models using SQL, dbt, and Python while partnering with product leadership on metric governance.",
    footer_note: "DIRECT EMPLOYER PIPELINE · ZERO CONSULTANCY FEES",
    url: "/jobs/",
    apply_url: "/jobs/",
    is_featured: false,
  },
];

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
