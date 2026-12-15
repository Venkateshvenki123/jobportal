import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Briefcase, ExternalLink, Search, X } from "lucide-react";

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

export default function InternshipsIndexPage({
  internships,
  urls,
  searchQuery,
  hasActiveFilters,
  pagination,
}) {
  const [query, setQuery] = useState(searchQuery || "");
  const [searchFocused, setSearchFocused] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setPreviewItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filteredInternships = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return internships;
    return internships.filter((item) =>
      `${item.title} ${item.company} ${item.work_mode} ${item.duration} ${item.stipend} ${item.location || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [internships, query]);

  const countLabel = `${String(filteredInternships.length).padStart(2, "0")} ${
    filteredInternships.length === 1 ? "INTERNSHIP" : "INTERNSHIPS"
  } OPEN`;

  return (
    <div className="relative overflow-hidden bg-[#050505] text-white">
      {/* Ultra-Dark Midnight-Violet Ambient Radial Glow behind Hero */}
      <motion.div
        animate={{ opacity: [0.65, 0.95, 0.65] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute left-1/2 -top-24 h-[440px] w-[940px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at 50% 25%, rgba(79, 46, 138, 0.30), rgba(30, 27, 75, 0.16) 48%, transparent 78%)",
        }}
        aria-hidden="true"
      />

      {/* B. Hero & Internship Search Header */}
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
            <span>EXPLORE INTERNSHIPS</span>
          </motion.div>

          {/* Bold Single-Line White Display Headline in Arvo */}
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.85rem] lg:leading-[1.06]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                Your first step starts here.
              </motion.span>
            </span>
          </h1>

          {/* Concise Muted Silver Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="mt-4 max-w-lg text-sm leading-relaxed text-[#A1A1AA] sm:text-base"
          >
            Explore internships and find room to grow.
          </motion.p>

          {/* Rounded Dark Search Bar with Violet Magnifying Glass + Focus Animation */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24 }}
            className="mt-7 max-w-xl"
          >
            <motion.div
              animate={{ scale: searchFocused ? 1.01 : 1 }}
              transition={{ duration: 0.2 }}
              className={`relative flex items-center rounded-xl border bg-[#0B0B0E] transition-all duration-200 ${
                searchFocused
                  ? "border-[#CCFF00]/75 ring-2 ring-[#8B5CF6]/25 shadow-[0_0_32px_rgba(99,102,241,0.18)]"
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
                placeholder="Search internships..."
                aria-label="Search internships"
                className="w-full bg-transparent px-3.5 py-3.5 text-sm text-white placeholder-[#71717A] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear internship search"
                  className="mr-3 rounded-lg p-1 text-[#71717A] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* C. "Explore Internships" Section & 3-Column Card Grid */}
      <section
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
        aria-labelledby="explore-internships-heading"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="explore-internships-heading"
              className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Explore Internships
            </h2>
            <p className="mt-1.5 text-sm text-[#71717A]">
              Find a little inspiration for your next move.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717A] tabular-nums">
              {countLabel}
            </span>
          </div>
        </div>

        {/* 3-Column Internship Cards Grid */}
        {filteredInternships.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-10 text-center"
          >
            <p className="font-mono text-xs uppercase tracking-widest text-[#CCFF00]">
              [ 00 INTERNSHIPS ]
            </p>
            <h3 className="mt-3 text-xl font-bold text-white">
              {internships.length === 0 && !hasActiveFilters
                ? "No internships open right now."
                : "No results match your search."}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-xs text-[#A1A1AA]">
              {internships.length === 0 && !hasActiveFilters
                ? "Looking for a specific domain or mentorship program? Let our team know."
                : "Try adjusting your search keywords or resetting active filters."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {(query.trim() || hasActiveFilters) && (
                hasActiveFilters ? (
                  <a
                    href={urls.internships}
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
                href={`${urls.request || "/request/"}?type=Internship`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#CCFF00] px-5 py-2.5 text-xs font-bold text-[#050505]"
              >
                <span>Request an internship</span>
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
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredInternships.map((item) => (
                <motion.article
                  key={item.id}
                  layout
                  variants={CARD_VARIANTS}
                  exit={{ opacity: 0, scale: 0.96 }}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 transition-colors duration-300 hover:border-indigo-400/35"
                >
                  {/* Top-Edge Nocturnal Indigo/Violet Spotlight Glow on Hover */}
                  <div
                    className="pointer-events-none absolute -top-12 left-1/2 h-40 w-[85%] -translate-x-1/2 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(ellipse at 50% 0%, rgba(99, 102, 241, 0.22), rgba(99, 102, 241, 0.08) 55%, transparent 80%)",
                    }}
                    aria-hidden="true"
                  />

                  <div className="relative z-10">
                    {/* 1. Top Row: Briefcase Icon Box + Violet Status Pill */}
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#161620] text-[#D4D4D8] transition-transform duration-200 group-hover:scale-[1.08] group-hover:text-white">
                        <Briefcase className="h-4 w-4" strokeWidth={1.75} />
                      </span>

                      <span className="rounded-full border border-indigo-400/20 bg-[#1B1834] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                        {item.status_badge || "OPEN"}
                      </span>
                    </div>

                    {/* 2. Title & Company */}
                    <div className="mt-5">
                      <h3 className="text-lg font-bold leading-snug text-white transition-colors group-hover:text-[#CCFF00]">
                        <a href={item.url}>{item.title}</a>
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#A1A1AA]">
                        {item.company}
                      </p>
                    </div>

                    {/* 3. Metadata Tag Chips Row (Duration, Work Mode, Stipend) */}
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                      {[item.duration, item.work_mode, item.stipend].map((chip, cIdx) => (
                        <span
                          key={`${item.id}-chip-${cIdx}`}
                          className="rounded-md border border-white/10 bg-[#121218] px-2.5 py-1 text-xs text-[#D4D4D8] tabular-nums"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 4. Hairline Divider + 5. Bottom Action Row */}
                  <div className="relative z-10">
                    <hr className="my-5 border-white/5" />
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="text-[#71717A] tabular-nums">
                        Deadline: {item.deadline}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setPreviewItem(item)}
                          className="font-mono text-[11px] text-zinc-400 transition hover:text-white"
                        >
                          Quick preview
                        </button>
                        <a
                          href={item.url}
                          className="inline-flex items-center gap-1.5 font-bold text-[#CCFF00]"
                        >
                          <span>View details</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-[5px]" />
                        </a>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Pagination Controls */}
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

      {/* Internship Slide-Over Quick-Preview Drawer */}
      <AnimatePresence>
        {previewItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex justify-end bg-black/80 backdrop-blur-md"
            onClick={() => setPreviewItem(null)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8 shadow-2xl"
              role="dialog"
              aria-modal="true"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
                    INTERNSHIP / QUICK PREVIEW
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewItem(null)}
                    aria-label="Close Preview"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F1F26] bg-[#16161B] text-zinc-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-6 flex items-center gap-3.5">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#161620] text-[#CCFF00]">
                    <Briefcase className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs text-zinc-400">
                      {previewItem.company} &bull; {previewItem.location || previewItem.work_mode}
                    </p>
                    <h2 className="mt-0.5 text-2xl font-bold text-white">
                      {previewItem.title}
                    </h2>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {[previewItem.duration, previewItem.work_mode, previewItem.stipend].map(
                    (chip, idx) => (
                      <span
                        key={idx}
                        className="rounded-md border border-white/10 bg-[#121218] px-3 py-1 text-xs text-zinc-200 tabular-nums"
                      >
                        {chip}
                      </span>
                    )
                  )}
                </div>

                <div className="my-5 flex items-center justify-between border-y border-[#1F1F26] py-4">
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                      MONTHLY STIPEND
                    </span>
                    <span className="mt-1 block font-mono text-xl font-bold text-[#CCFF00] tabular-nums">
                      {previewItem.stipend}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                      DEADLINE
                    </span>
                    <span className="mt-1 block font-mono text-xs text-zinc-200 tabular-nums">
                      {previewItem.deadline}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                      OVERVIEW
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                      {previewItem.description ||
                        "Hands-on early-career internship working directly with product and engineering teams."}
                    </p>
                  </div>
                  {previewItem.eligibility && (
                    <div>
                      <h3 className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                        ELIGIBILITY
                      </h3>
                      <p className="mt-2 text-xs text-zinc-300">
                        {previewItem.eligibility}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-8 flex items-center gap-3 border-t border-[#1F1F26] pt-5">
                <a
                  href={previewItem.apply_url || previewItem.url}
                  target={previewItem.apply_url ? "_blank" : undefined}
                  rel="noopener noreferrer nofollow"
                  className="group inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-5 py-3 text-xs font-bold text-[#050505]"
                >
                  <span>Apply Now</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
                </a>
                <a
                  href={previewItem.url}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#27272F] bg-[#141418] px-4 py-3 text-xs font-bold text-white"
                >
                  <span>Full Details</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
