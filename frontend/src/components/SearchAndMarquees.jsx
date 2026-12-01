import React, { useState } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { MARQUEE_ROW_ONE, MARQUEE_ROW_TWO } from "../data/fallbackData";

const SEARCH_MODES = [
  { id: "jobs", label: "Jobs", placeholder: "Search software, QA, cloud, data roles..." },
  { id: "courses", label: "Courses", placeholder: "Search Python, SQL, AWS, React courses..." },
  { id: "internships", label: "Internships", placeholder: "Search summer, remote, or paid internships..." },
  { id: "guides", label: "Resources", placeholder: "Search resume templates, roadmaps, interview kits..." },
];

const POPULAR_TAGS = [
  { label: "Python", query: "Python" },
  { label: "Remote", query: "Remote" },
  { label: "QA Automation", query: "QA" },
  { label: "React", query: "React" },
  { label: "Data Analyst", query: "Data" },
  { label: "Cloud DevOps", query: "Cloud" },
];

export default function SearchAndMarquees({ urls }) {
  const [mode, setMode] = useState("jobs");
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const activeConfig = SEARCH_MODES.find((m) => m.id === mode) || SEARCH_MODES[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();
    const targetUrl =
      mode === "jobs"
        ? `${urls.jobs}?q=${encodeURIComponent(q)}`
        : mode === "courses"
          ? `${urls.courses}?q=${encodeURIComponent(q)}`
          : mode === "internships"
            ? `${urls.internships}?q=${encodeURIComponent(q)}`
            : `${urls.search}?tab=guides&q=${encodeURIComponent(q)}`;
    window.location.href = targetUrl;
  };

  return (
    <section className="relative py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Command Search Box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className={`mx-auto max-w-3xl rounded-2xl border bg-[#0E0E11] p-4 sm:p-5 transition-all duration-300 ${
            focused
              ? "border-[#CCFF00]/65 shadow-[0_0_40px_rgba(204,255,0,0.12)]"
              : "border-[#232329] shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
          }`}
        >
          {/* Top Mode Pills with layoutId */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#232329] pb-3.5">
            {SEARCH_MODES.map((item) => {
              const isSelected = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "text-[#050505]"
                      : "text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="search-mode-pill"
                      transition={{ type: "spring", stiffness: 440, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#CCFF00]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Input + Lime Search Button */}
          <form
            onSubmit={handleSubmit}
            className="mt-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center"
          >
            <div className="relative flex flex-1 items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#71717A]" />
              <input
                type="search"
                value={query}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={activeConfig.placeholder}
                className="w-full rounded-xl border border-[#232329] bg-[#16161B] py-3 pl-10 pr-4 text-sm text-white placeholder-[#71717A] transition focus:border-[#CCFF00] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="lime-shimmer inline-flex items-center justify-center rounded-xl bg-[#CCFF00] px-6 py-3 text-sm font-bold text-[#050505] transition hover:brightness-105 active:scale-[0.98]"
            >
              Search
            </button>
          </form>

          {/* Bottom Popular Tag Chips */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2 pt-1">
            <span className="font-mono text-[11px] text-[#71717A]">Popular:</span>
            {POPULAR_TAGS.map((tag) => (
              <a
                key={tag.label}
                href={`${urls.search}?q=${encodeURIComponent(tag.query)}`}
                className="rounded-full border border-[#232329] bg-[#16161B]/70 px-2.5 py-1 text-[11px] font-medium text-[#A1A1AA] transition hover:border-[#CCFF00]/50 hover:text-[#CCFF00]"
              >
                {tag.label}
              </a>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Dual Opposing Infinite Horizontal Marquee Rows */}
      <div className="relative mt-10 space-y-3 overflow-hidden">
        {/* Edge Fade Masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#050505] to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#050505] to-transparent sm:w-28" />

        {/* Row 1 (Scrolls Left) */}
        <div className="marquee-row overflow-hidden">
          <div className="marquee-track-left gap-3">
            {[...MARQUEE_ROW_ONE, ...MARQUEE_ROW_ONE].map((pill, idx) => (
              <a
                key={`r1-${idx}-${pill.label}`}
                href={`${urls.jobs}?q=${encodeURIComponent(pill.query)}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#232329] bg-[#0E0E11] px-4 py-2 text-xs font-medium text-[#A1A1AA] transition hover:border-[#CCFF00]/60 hover:bg-[#16161B] hover:text-white"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#CCFF00]" />
                <span>{pill.label}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Row 2 (Scrolls Right) */}
        <div className="marquee-row overflow-hidden">
          <div className="marquee-track-right gap-3">
            {[...MARQUEE_ROW_TWO, ...MARQUEE_ROW_TWO].map((pill, idx) => (
              <a
                key={`r2-${idx}-${pill.label}`}
                href={`${urls.jobs}?q=${encodeURIComponent(pill.query)}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#232329] bg-[#0E0E11] px-4 py-2 text-xs font-medium text-[#A1A1AA] transition hover:border-[#38BDF8]/60 hover:bg-[#16161B] hover:text-white"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                <span>{pill.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
