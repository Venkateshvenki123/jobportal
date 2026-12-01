import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Download,
  FileText,
  MessageSquare,
  Search,
  Table,
  Terminal,
  X,
} from "lucide-react";

const RESOURCE_CATEGORIES = [
  {
    id: "res-1",
    title: "Resume templates",
    keywords: "resume ats cv templates layout cover letter",
    icon: FileText,
    badgeClass: "bg-[#1C1633] text-indigo-300 border-indigo-400/20",
    href: "/career-resources/section/resume/",
  },
  {
    id: "res-2",
    title: "Interview preparation",
    keywords: "interview preparation hr behavioral dsa questions answers",
    icon: MessageSquare,
    badgeClass: "bg-[#2C1C18] text-orange-300 border-orange-400/20",
    href: "/career-resources/section/interview/",
  },
  {
    id: "res-3",
    title: "Technical notes",
    keywords: "technical notes architecture cloud sql python cheat sheets",
    icon: Terminal,
    badgeClass: "bg-[#152238] text-sky-300 border-sky-400/20",
    href: "/career-resources/section/roadmap/",
  },
  {
    id: "res-4",
    title: "E-books",
    keywords: "ebooks handbooks guides career playbooks strategy",
    icon: BookOpen,
    badgeClass: "bg-[#132922] text-emerald-300 border-emerald-400/20",
    href: "/career-resources/section/guide/",
  },
  {
    id: "res-5",
    title: "Excel resources",
    keywords: "excel sheets tracker models spreadsheets formulas pivot",
    icon: Table,
    badgeClass: "bg-[#29152B] text-fuchsia-300 border-fuchsia-400/20",
    href: "/career-resources/section/guide/?q=Excel",
  },
  {
    id: "res-6",
    title: "Programming guides",
    keywords: "programming guides code python javascript react roadmap",
    icon: Code2,
    badgeClass: "bg-[#282413] text-amber-300 border-amber-400/20",
    href: "/career-resources/section/roadmap/?q=Programming",
  },
];

const GRID_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function ResourcesIndexPage({ urls }) {
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return RESOURCE_CATEGORIES;
    return RESOURCE_CATEGORIES.filter((item) =>
      `${item.title} ${item.keywords}`.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden bg-[#050505] text-white"
    >
      {/* Subtle Ultra-Dark Midnight-Violet Ambient Radial Glow behind Hero */}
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

      {/* Hero & Search Header above full-width 1px hairline divider */}
      <section className="relative border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-14 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]"
          >
            <span className="h-2 w-2 rounded-full bg-[#CCFF00]" />
            <span>EXPLORE RESOURCES</span>
          </motion.div>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.75rem] lg:leading-[1.08]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                A little help, right when you
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{
                  duration: 0.55,
                  delay: 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="block"
              >
                need it.
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2 }}
            className="mt-4 max-w-lg text-sm leading-relaxed text-[#A1A1AA] sm:text-base"
          >
            Explore useful topics for every step of your journey.
          </motion.p>

          {/* Rounded Dark Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.28 }}
            className="mt-7 max-w-xl"
          >
            <motion.div
              animate={{ scale: searchFocused ? 1.01 : 1 }}
              transition={{ duration: 0.2 }}
              className={`relative flex items-center rounded-xl border bg-[#0B0B0E] transition-all duration-200 ${
                searchFocused
                  ? "border-[#CCFF00]/75 ring-2 ring-[#8B5CF6]/25 shadow-[0_0_32px_rgba(139,92,246,0.18)]"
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
                placeholder="Search resources..."
                aria-label="Search resources"
                className="w-full bg-transparent px-3.5 py-3.5 text-sm text-white placeholder-[#71717A] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="mr-3 rounded-lg p-1 text-[#71717A] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* "Explore Resources" 3x2 Compact Horizontal Cards Grid */}
      <section
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
        aria-labelledby="explore-resources-heading"
      >
        <div>
          <h2
            id="explore-resources-heading"
            className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Explore Resources
          </h2>
          <p className="mt-1.5 text-sm text-[#71717A]">
            Find a little inspiration for your next move.
          </p>
        </div>

        {filteredItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-10 text-center">
            <p className="text-sm font-bold text-white">No matching resources found</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-4 rounded-full bg-[#CCFF00] px-5 py-2 text-xs font-bold text-[#050505]"
            >
              Show All Resources
            </button>
          </div>
        ) : (
          <motion.div
            variants={GRID_VARIANTS}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            layout
            className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.a
                    key={item.id}
                    href={item.href}
                    layout
                    variants={CARD_VARIANTS}
                    exit={{ opacity: 0, scale: 0.96 }}
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="group flex items-center justify-between rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] px-5 py-4 transition-colors duration-200 hover:border-white/20 hover:bg-[#111116]"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${item.badgeClass}`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.85} />
                      </span>
                      <span className="text-sm font-bold text-white transition-colors group-hover:text-[#CCFF00]">
                        {item.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 pl-3">
                      <motion.span
                        className="text-[#71717A] transition-colors group-hover:text-white"
                        whileHover={{ y: [0, 3, 0] }}
                      >
                        <Download className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
                      </motion.span>
                      <ArrowRight className="h-4 w-4 text-[#A78BFA] transition-transform duration-200 group-hover:translate-x-[5px]" />
                    </div>
                  </motion.a>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </motion.main>
  );
}
