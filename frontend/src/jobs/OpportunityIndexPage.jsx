import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { ROLE_FILTER_TABS } from "./jobsFallbackData";
import JdPreviewContent from "./JdPreviewContent";

const CONTAINER_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const ROW_VARIANTS = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  },
};

function formatIndex(idx) {
  return String(idx + 1).padStart(2, "0");
}

export default function OpportunityIndexPage({
  jobs,
  urls,
  searchQuery,
  hasActiveFilters,
  pagination,
}) {
  const [activeFilter, setActiveFilter] = useState("All roles");
  const [localSearch, setLocalSearch] = useState(searchQuery || "");
  const [drawerJob, setDrawerJob] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setDrawerJob(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filteredJobs = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesTab =
        activeFilter === "All roles" ||
        job.filter_bucket === activeFilter ||
        (job.category || "").toLowerCase().includes(activeFilter.toLowerCase());
      const matchesSearch =
        !q ||
        `${job.title} ${job.company} ${job.location} ${job.category} ${(job.skills || []).join(" ")}`
          .toLowerCase()
          .includes(q);
      return matchesTab && matchesSearch;
    });
  }, [jobs, activeFilter, localSearch]);

  const [selectedId, setSelectedId] = useState(
    () => (jobs[0] ? jobs[0].id : null)
  );

  const activeJob = useMemo(() => {
    if (filteredJobs.length === 0) return null;
    return (
      filteredJobs.find((j) => j.id === selectedId) || filteredJobs[0]
    );
  }, [filteredJobs, selectedId]);

  const formattedCount = `${String(filteredJobs.length).padStart(2, "0")} ${
    filteredJobs.length === 1 ? "ROLE" : "ROLES"
  }`;

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-[#CCFF00] selection:text-[#050505]">
      {/* B. Top Index Metadata Bar */}
      <div className="mt-6 border-y border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#A1A1AA] tabular-nums">
            [ OPPORTUNITY INDEX / 2026 ]
          </span>
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#71717A] tabular-nums">
            ROLES &middot; SELECT TO INSPECT
          </span>
        </div>
      </div>

      {/* C. Asymmetric Hero Header */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14 sm:pb-10 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]"
        >
          <span className="h-2 w-2 rounded-full bg-[#CCFF00]" />
          <span>FIND YOUR NEXT MOVE</span>
        </motion.div>

        <div className="mt-5 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl lg:col-span-7 lg:text-[4.25rem] lg:leading-[1.03]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="block text-white"
              >
                Work that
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
                className="block text-[#CCFF00]"
              >
                moves you.
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="max-w-md text-sm leading-relaxed text-[#A1A1AA] sm:text-base lg:col-span-5 lg:justify-self-end"
          >
            Good work starts with a good fit. Explore opportunities, then find
            the path that feels like yours.
          </motion.p>
        </div>
      </section>

      {/* D. Category Filter Bar + Live Role Counter */}
      <section
        id="opportunity-workspace"
        className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {ROLE_FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`relative rounded-md border px-4 py-2 text-xs font-bold transition-colors ${
                    isActive
                      ? "border-[#CCFF00] text-[#050505]"
                      : "border-[#1F1F26] bg-[#0B0B0E] text-[#A1A1AA] hover:border-white/20 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="role-filter"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-[5px] bg-[#CCFF00]"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}

            <div className="relative ml-0 sm:ml-2">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#71717A]" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Filter list..."
                aria-label="Filter roles by keyword"
                className="w-40 rounded-md border border-[#1F1F26] bg-[#0B0B0E] py-1.5 pl-8 pr-7 text-xs text-white placeholder-[#71717A] transition focus:border-[#CCFF00]/60 focus:outline-none"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch("")}
                  aria-label="Clear filter"
                  className="absolute right-2 top-2 text-[#71717A] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#71717A] tabular-nums">
              {formattedCount}
            </span>
          </div>
        </div>

        {/* E. Master-Detail Split Jobs Workspace */}
        {filteredJobs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-10 text-center"
          >
            <p className="font-mono text-xs uppercase tracking-widest text-[#CCFF00]">
              [ {jobs.length === 0 ? "00 ROLES" : "00 MATCHES"} ]
            </p>
            <h2 className="mt-3 text-xl font-bold text-white">
              {jobs.length === 0 && !hasActiveFilters
                ? "No open roles right now."
                : "No results match your search."}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
              {jobs.length === 0 && !hasActiveFilters
                ? "New opportunities will appear here as soon as they're published."
                : "Try adjusting your filters or clearing your search query."}
            </p>
            {(localSearch || activeFilter !== "All roles" || hasActiveFilters) && (
              <div className="mt-6 flex items-center justify-center gap-3">
                {hasActiveFilters ? (
                  <a
                    href={urls.jobs}
                    className="rounded-xl border border-[#1F1F26] bg-[#141418] px-5 py-2.5 text-xs font-bold text-white transition hover:border-white/25"
                  >
                    Reset filters
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilter("All roles");
                      setLocalSearch("");
                    }}
                    className="rounded-xl border border-[#1F1F26] bg-[#141418] px-5 py-2.5 text-xs font-bold text-white transition hover:border-white/25"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            )}
          </motion.div>
        ) : (
          <div className="mt-8 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
            {/* Left Column (~56% -> 7 cols): Interactive Role List */}
            <div className="lg:col-span-7">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#71717A]">
                  LIVE ROLES &middot; SELECT TO INSPECT
                </span>
                <span className="font-mono text-[10px] font-semibold text-[#CCFF00] tabular-nums">
                  {String(filteredJobs.length).padStart(2, "0")} ROLES
                </span>
              </div>
              <motion.div
                variants={CONTAINER_VARIANTS}
                initial="hidden"
                animate="visible"
                layout
                className="space-y-3"
              >
                <AnimatePresence mode="popLayout">
                  {filteredJobs.map((job, idx) => {
                    const isSelected = activeJob?.id === job.id;
                    return (
                      <motion.div
                        key={job.id}
                        layout
                        variants={ROW_VARIANTS}
                        exit={{ opacity: 0, scale: 0.98 }}
                        onClick={() => {
                          setSelectedId(job.id);
                          if (window.innerWidth < 1024) {
                            setDrawerJob(job);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedId(job.id);
                          }
                        }}
                        className={`group relative flex cursor-pointer items-center justify-between gap-4 overflow-hidden rounded-lg border p-4 sm:p-5 transition-colors duration-200 ${
                          isSelected
                            ? "border-white/20 bg-[#111116]"
                            : "border-[#1F1F26] bg-[#0B0B0E] hover:border-white/15 hover:bg-[#131318]"
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="active-role-bar"
                            transition={{
                              type: "spring",
                              stiffness: 450,
                              damping: 34,
                            }}
                            className="absolute bottom-0 left-0 top-0 w-[3px] bg-[#CCFF00]"
                            aria-hidden="true"
                          />
                        )}

                        <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                          <span
                            className={`hidden font-mono text-xs tabular-nums sm:inline-block ${
                              isSelected ? "text-[#CCFF00]" : "text-[#71717A]"
                            }`}
                          >
                            {formatIndex(idx)}
                          </span>

                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border text-sm font-bold ${
                              job.tint ||
                              "border-[#27272F] bg-[#18181D] text-[#CCFF00]"
                            }`}
                          >
                            {job.company_initial}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#71717A]">
                              {job.company} / {job.work_mode}
                            </p>
                            <h3 className="mt-1 truncate text-base font-bold text-white transition-colors group-hover:text-[#CCFF00] sm:text-[17px]">
                              {job.title}
                            </h3>
                            <p className="mt-1 truncate text-xs text-[#A1A1AA]">
                              {job.job_type} &middot; {job.experience}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3 pl-2">
                          <span className="hidden font-mono text-xs font-medium text-white tabular-nums sm:inline-block">
                            {job.salary}
                          </span>
                          <ArrowRight className="h-4 w-4 text-[#CCFF00] transition-transform duration-200 group-hover:translate-x-[5px]" />
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>

              {pagination && pagination.num_pages > 1 && (
                <div className="mt-6 flex items-center justify-between rounded-lg border border-[#1F1F26] bg-[#0B0B0E] px-4 py-3 text-xs">
                  <span className="font-mono text-[#71717A] tabular-nums">
                    PAGE {String(pagination.number).padStart(2, "0")} /{" "}
                    {String(pagination.num_pages).padStart(2, "0")}
                  </span>
                  <div className="flex items-center gap-2">
                    {pagination.prev_url && (
                      <a
                        href={pagination.prev_url}
                        className="rounded border border-[#27272F] bg-[#18181D] px-3 py-1 font-bold text-[#A1A1AA] hover:text-white"
                      >
                        &larr; Prev
                      </a>
                    )}
                    {pagination.next_url && (
                      <a
                        href={pagination.next_url}
                        className="rounded bg-[#CCFF00] px-3 py-1 font-bold text-[#050505]"
                      >
                        Next &rarr;
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column (~44% -> 5 cols): Sticky Carbon Noir Live JD Preview */}
            <aside className="lg:col-span-5">
              <div className="sticky top-28 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
                <AnimatePresence mode="wait">
                  {activeJob && (
                    <motion.div
                      key={activeJob.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <JdPreviewContent
                        job={activeJob}
                        onOpenDrawer={() => setDrawerJob(activeJob)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </aside>
          </div>
        )}
      </section>

      {/* Slide-Over Quick-Preview JD Drawer */}
      <AnimatePresence>
        {drawerJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex justify-end bg-black/80 backdrop-blur-md"
            onClick={() => setDrawerJob(null)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-full max-w-xl overflow-y-auto border-l border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8 shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-label={`Job Preview: ${drawerJob.title}`}
            >
              <JdPreviewContent
                job={drawerJob}
                isDrawer
                onClose={() => setDrawerJob(null)}
              />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
