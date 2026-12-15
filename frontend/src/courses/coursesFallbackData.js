export const COURSES_DEFAULT_URLS = {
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

export const POSTER_THEMES = [
  {
    bg: "#241C3B",
    hoverBorder: "hover:border-[#8B5CF6]/55",
    phrase: ["DESIGN YOUR", "FUTURE"],
    symbol: "asterisk",
  },
  {
    bg: "#32221B",
    hoverBorder: "hover:border-[#F59E0B]/50",
    phrase: ["MAKE DATA", "MAKE SENSE"],
    symbol: "arrowUpRight",
  },
  {
    bg: "#1A2A44",
    hoverBorder: "hover:border-[#38BDF8]/55",
    phrase: ["BUILD WHAT'S", "NEXT"],
    symbol: "code",
  },
  {
    bg: "#1A332A",
    hoverBorder: "hover:border-[#34D399]/55",
    phrase: ["IDEAS INTO", "IMPACT"],
    symbol: "spark",
  },
];

export function pickThemeIndex(course, idx) {
  const text = `${course.category || ""} ${course.title || ""}`.toLowerCase();
  if (text.includes("design") || text.includes("ui") || text.includes("ux")) return 0;
  if (text.includes("data") || text.includes("sql") || text.includes("analytics")) return 1;
  if (
    text.includes("dev") ||
    text.includes("python") ||
    text.includes("cloud") ||
    text.includes("code") ||
    text.includes("web")
  )
    return 2;
  if (text.includes("market") || text.includes("growth") || text.includes("product")) return 3;
  return idx % POSTER_THEMES.length;
}
