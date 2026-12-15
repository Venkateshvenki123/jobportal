import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  Clock,
  Code2,
  ExternalLink,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { POSTER_THEMES, pickThemeIndex } from "./coursesFallbackData";

const GRID_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  },
};

function PosterSymbol({ type }) {
  if (type === "asterisk") {
    return <Asterisk className="h-9 w-9 text-white/85" strokeWidth={1.75} />;
  }
  if (type === "arrowUpRight") {
    return <ArrowUpRight className="h-8 w-8 text-white/85" strokeWidth={1.75} />;
  }
  if (type === "code") {
    return <Code2 className="h-8 w-8 text-white/85" strokeWidth={1.75} />;
  }
  return <Sparkles className="h-8 w-8 text-white/85" strokeWidth={1.75} />;
}

export default function CoursesIndexPage({
  courses,
  urls,
  searchQuery,
  hasActiveFilters,
  pagination,
}) {
  const [query, setQuery] = useState(searchQuery || "");
  const [searchFocused, setSearchFocused] = useState(false);
  const [previewCourse, setPreviewCourse] = useState(null);

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((course) =>
      `${course.title} ${course.category} ${course.level} ${course.provider || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [courses, query]);

  const statusText = `${String(filteredCourses.length).padStart(2, "0")} ${
    filteredCourses.length === 1 ? "COURSE" : "COURSES"
  } AVAILABLE`;

  return (
    <div className="relative overflow-hidden bg-[#050505] text-white">
      {/* Subtle Dark Indigo / Violet Ambient Radial Hero Glow */}
      <motion.div
        animate={{ opacity: [0.65, 0.95, 0.65] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute left-1/2 -top-24 h-[460px] w-[960px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at 50% 25%, rgba(56, 36, 112, 0.32), rgba(24, 18, 48, 0.14) 50%, transparent 78%)",
        }}
        aria-hidden="true"
      />

      {/* B. Hero & Course Search Header */}
      <section className="relative border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-14 lg:px-8">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]"
          >
            <span className="h-2 w-2 rounded-full bg-[#CCFF00]" />
            <span>EXPLORE COURSES</span>
          </motion.div>

          {/* Bold 2-Line White Display Headline in Arvo */}
          <h1 className="mt-5 text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-[4.25rem] lg:leading-[1.04]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                Learn something
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{
                  duration: 0.6,
                  delay: 0.12,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="block"
              >
                wonderful.
              </motion.span>
            </span>
          </h1>

          {/* Concise Muted Silver Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24 }}
            className="mt-4 max-w-lg text-sm leading-relaxed text-[#A1A1AA] sm:text-base"
          >
            Build skills for the future you have in mind.
          </motion.p>

          {/* Rounded Dark Search Bar with Violet Magnifying Glass + Focus Animation */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32 }}
            className="mt-7 max-w-xl"
          >
            <motion.div
              animate={{ scale: searchFocused ? 1.01 : 1 }}
              transition={{ duration: 0.2 }}
              className={`relative flex items-center rounded-xl border bg-[#0B0B0E] transition-all duration-200 ${
                searchFocused
                  ? "border-[#CCFF00]/75 ring-2 ring-[#8B5CF6]/25 shadow-[0_0_32px_rgba(139,92,246,0.16)]"
                  : "border-[#1F1F28]"
              }`}
            >
              <Search className="pointer-events-none ml-4 h-4 w-4 text-[#A78BFA] shrink-0" />
              <input
                type="search"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search courses..."
                aria-label="Search courses"
                className="w-full bg-transparent px-3.5 py-3.5 text-sm text-white placeholder-[#71717A] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear course search"
                  className="mr-3 rounded-lg p-1 text-[#71717A] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* C. "Explore Courses" Section & 4-Column Card Grid */}
      <section
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
        aria-labelledby="explore-courses-heading"
      >
        {/* Section Header Row */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="explore-courses-heading"
              className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Explore Courses
            </h2>
            <p className="mt-1.5 text-sm text-[#71717A]">
              Find a little inspiration for your next move.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A] tabular-nums">
              {statusText}
            </span>
          </div>
        </div>

        {/* 4-Column Course Grid */}
        {filteredCourses.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-10 text-center"
          >
            <p className="font-mono text-xs uppercase tracking-widest text-[#CCFF00]">
              [ 00 COURSES ]
            </p>
            <h3 className="mt-3 text-xl font-bold text-white">
              {courses.length === 0 && !hasActiveFilters
                ? "No courses published yet."
                : "No results match your search."}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-xs text-[#A1A1AA]">
              {courses.length === 0 && !hasActiveFilters
                ? "Tell us which skill track or curriculum you need and our team will source it."
                : "Try adjusting your search keywords or resetting active filters."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {(query.trim() || hasActiveFilters) && (
                hasActiveFilters ? (
                  <a
                    href={urls.courses}
                    className="rounded-xl border border-[#1F1F26] bg-[#141418] px-5 py-2.5 text-xs font-bold text-white transition hover:border-white/25"
                  >
                    Reset filters
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="rounded-xl border border-[#1F1F26] bg-[#141418] px-5 py-2.5 text-xs font-bold text-white transition hover:border-white/25"
                  >
                    Reset filters
                  </button>
                )
              )}
              <a
                href={`${urls.request || "/request/"}?type=Course`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#CCFF00] px-5 py-2.5 text-xs font-bold text-[#050505]"
              >
                <span>Request a course</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>
        ) : (
          <motion.div
            variants={GRID_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            layout
            className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredCourses.map((course, idx) => {
                const themeIdx =
                  typeof course.themeIndex === "number"
                    ? course.themeIndex
                    : pickThemeIndex(course, idx);
                const theme = POSTER_THEMES[themeIdx];
                const trackNum = String(idx + 1).padStart(2, "0");

                return (
                  <motion.article
                    key={course.id}
                    layout
                    variants={CARD_VARIANTS}
                    exit={{ opacity: 0, scale: 0.96 }}
                    whileHover={{ y: -6 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className={`group flex flex-col overflow-hidden rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] transition-colors duration-200 ${theme.hoverBorder}`}
                  >
                    {/* 1. Top Editorial Poster Graphic (~175px height) */}
                    <a
                      href={course.url}
                      className="relative flex h-[175px] flex-col justify-between overflow-hidden p-5"
                      style={{ backgroundColor: theme.bg }}
                    >
                      {/* Outlined Circle on Right Half containing Minimalist Icon */}
                      <div className="pointer-events-none absolute -right-5 top-1/2 flex h-36 w-36 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 transition-transform duration-300 ease-out group-hover:scale-[1.08]">
                        <div className="transition-transform duration-300 ease-out group-hover:scale-[1.12] group-hover:rotate-6">
                          <PosterSymbol type={theme.symbol} />
                        </div>
                      </div>

                      {/* Top Tiny Micro-Label */}
                      <span className="relative z-10 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-white/60 tabular-nums">
                        COURSE TRACK / {trackNum}
                      </span>

                      {/* Middle Bold 2-Line Uppercase Poster Phrase */}
                      <div className="relative z-10 max-w-[70%]">
                        <p className="text-lg font-bold uppercase leading-[1.12] tracking-tight text-white">
                          {theme.phrase[0]}
                          <br />
                          {theme.phrase[1]}
                        </p>
                      </div>

                      {/* Bottom Tiny Micro-Label */}
                      <span className="relative z-10 inline-flex items-center gap-1 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-white/65 transition-transform duration-200 group-hover:translate-x-1">
                        LEARN SOMETHING NEW ↗
                      </span>
                    </a>

                    {/* 2. Bottom Course Details Zone */}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#71717A]">
                          {String(course.category || "TECH TRACK").toUpperCase()}
                        </span>

                        <h3 className="mt-2 line-clamp-2 text-[17px] font-bold leading-snug text-white transition-colors group-hover:text-[#CCFF00]">
                          <a href={course.url}>{course.title}</a>
                        </h3>

                        {/* Metadata Row: Clock + Duration & Level */}
                        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A1A1AA]">
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Clock className="h-3.5 w-3.5 text-[#71717A]" />
                            {course.duration}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#71717A]" />
                            {course.level}
                          </span>
                        </div>
                      </div>

                      {/* Subtle Hairline Divider + Lime CTA Row */}
                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/5 pt-4">
                        <a
                          href={course.url}
                          className="inline-flex items-center gap-2 text-xs font-bold text-[#CCFF00]"
                        >
                          <span>Explore course</span>
                          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[5px]" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setPreviewCourse(course)}
                          className="rounded-lg border border-[#1F1F26] bg-[#141418] px-2.5 py-1 text-[11px] font-bold text-zinc-300 transition hover:border-[#CCFF00]/50 hover:text-white"
                        >
                          Quick preview
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Pagination Controls (when server paginator > 1 page) */}
        {pagination && pagination.num_pages > 1 && (
          <div className="mt-10 flex items-center justify-between rounded-xl border border-[#1F1F26] bg-[#0B0B0E] px-5 py-3.5 text-xs">
            <span className="font-mono text-[#71717A] tabular-nums">
              PAGE {String(pagination.number).padStart(2, "0")} /{" "}
              {String(pagination.num_pages).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-2">
              {pagination.prev_url && (
                <a
                  href={pagination.prev_url}
                  className="rounded-lg border border-[#27272F] bg-[#141418] px-3.5 py-1.5 font-bold text-[#A1A1AA] hover:text-white"
                >
                  &larr; Prev
                </a>
              )}
              {pagination.next_url && (
                <a
                  href={pagination.next_url}
                  className="rounded-lg bg-[#CCFF00] px-3.5 py-1.5 font-bold text-[#050505]"
                >
                  Next &rarr;
                </a>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Course Quick-Preview Dark-Blur Modal */}
      <AnimatePresence>
        {previewCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            onClick={() => setPreviewCourse(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 shadow-2xl sm:p-8"
              role="dialog"
              aria-modal="true"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#CCFF00]">
                    {previewCourse.provider || "CURATED COURSE"} &bull;{" "}
                    {previewCourse.category || "TECH TRACK"}
                  </span>
                  <h2 className="mt-2 text-2xl font-bold text-white">
                    {previewCourse.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewCourse(null)}
                  aria-label="Close Preview"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#1F1F26] bg-[#141418] text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {previewCourse.duration && (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#121218] px-3 py-1 text-xs text-zinc-200 tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-[#71717A]" />
                    {previewCourse.duration}
                  </span>
                )}
                {previewCourse.level && (
                  <span className="rounded-md border border-white/10 bg-[#121218] px-3 py-1 text-xs text-zinc-200">
                    {previewCourse.level}
                  </span>
                )}
                {previewCourse.price_label && (
                  <span className="rounded-md border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-3 py-1 text-xs font-bold text-[#CCFF00] tabular-nums">
                    {previewCourse.price_label}
                  </span>
                )}
                {previewCourse.certificate_available && (
                  <span className="rounded-md border border-white/10 bg-[#121218] px-3 py-1 text-xs text-zinc-300">
                    Certificate Included
                  </span>
                )}
              </div>

              <div className="mt-5 border-t border-[#1F1F26] pt-5">
                <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                  SYLLABUS &amp; OVERVIEW
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                  {previewCourse.description ||
                    "Structured curriculum with hands-on projects and real-world workflows built for modern engineering and product careers."}
                </p>
              </div>

              {Array.isArray(previewCourse.skills) &&
                previewCourse.skills.length > 0 && (
                  <div className="mt-5">
                    <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                      SKILLS COVERED
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {previewCourse.skills.slice(0, 8).map((skill, idx) => (
                        <span
                          key={idx}
                          className="rounded-md border border-[#1F1F26] bg-[#141418] px-2.5 py-1 text-[11px] text-zinc-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

              <div className="mt-7 flex items-center gap-3 border-t border-[#1F1F26] pt-5">
                <a
                  href={previewCourse.enroll_url || previewCourse.url}
                  target={previewCourse.enroll_url ? "_blank" : undefined}
                  rel="noopener noreferrer nofollow"
                  className="group inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-5 py-3 text-xs font-bold text-[#050505]"
                >
                  <span>Enroll Now</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
                </a>
                <a
                  href={previewCourse.url}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#27272F] bg-[#141418] px-4 py-3 text-xs font-bold text-white hover:border-white/25"
                >
                  <span>Open Full Page</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
