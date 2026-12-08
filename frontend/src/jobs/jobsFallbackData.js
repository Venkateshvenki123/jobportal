export const JOBS_DEFAULT_URLS = {
  home: "/",
  jobs: "/jobs/",
  courses: "/courses/",
  internships: "/internships/",
  resources: "/career-resources/",
  about: "/about/",
  contact: "/contact/",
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
    responsibilities: [
      "Own end-to-end UX flows, interactive prototypes, and design token architecture.",
      "Partner with frontend engineers to preserve sub-pixel motion and visual craft.",
      "Conduct structured usability testing and iterate quickly on user feedback.",
    ],
    requirements: [
      "2–4 years designing modern SaaS or developer productivity software.",
      "Fluency in Figma component systems, spacing grids, and responsive layout patterns.",
      "Strong portfolio demonstrating shipped digital products and clear visual hierarchy.",
    ],
    skills: ["Figma", "Design Systems", "Prototyping", "UX Research"],
    deadline: "June 30, 2026",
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
    responsibilities: [
      "Design resilient REST/GraphQL APIs and zero-downtime database migrations.",
      "Build responsive client interfaces using React, TypeScript, and Tailwind CSS.",
      "Lead technical reviews and mentor junior backend and frontend engineers.",
    ],
    requirements: [
      "4+ years of production experience with Python/Django or Node.js and React.",
      "Solid mastery of PostgreSQL indexing, caching strategies, and CI/CD pipelines.",
    ],
    skills: ["React", "Python", "Django", "PostgreSQL", "TypeScript"],
    deadline: "July 15, 2026",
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
    responsibilities: [
      "Model clean, tested warehouse tables in dbt and BigQuery / Snowflake.",
      "Build executive telemetry dashboards and automated anomaly alerts.",
    ],
    requirements: [
      "1–3 years in analytics engineering, BI, or data modeling.",
      "Deep proficiency in SQL window functions, dbt Core, and Python.",
    ],
    skills: ["SQL", "dbt", "Python", "BigQuery"],
    deadline: "July 28, 2026",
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
