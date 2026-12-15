import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Cloud,
  Code2,
  Database,
  Layers,
  ShieldCheck,
  Terminal,
} from "lucide-react";

const ICON_MAP = {
  code: Code2,
  database: Database,
  cloud: Cloud,
  shield: ShieldCheck,
  terminal: Terminal,
  layers: Layers,
};

function getVisualIcon(item, index) {
  if (item.iconType && ICON_MAP[item.iconType]) {
    return ICON_MAP[item.iconType];
  }
  const list = [Code2, Database, Cloud, ShieldCheck, Terminal];
  return list[index % list.length];
}

export default function LearnAndLand({ courses, internships, urls }) {
  const [activeTab, setActiveTab] = useState("courses");
  const [selectedChip, setSelectedChip] = useState("All");

  const rawItems = activeTab === "courses" ? courses : internships;
  const chips = [
    "All",
    ...Array.from(new Set(rawItems.map((item) => item.category))).slice(0, 4),
  ];

  const filteredItems =
    selectedChip === "All"
      ? rawItems.slice(0, 5)
      : rawItems.filter((item) => item.category === selectedChip).slice(0, 5);

  const handleTabSwitch = (nextTab) => {
    setActiveTab(nextTab);
    setSelectedChip("All");
  };

  return (
    <section className="border-t border-[#232329] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Column (~40% -> 5 cols) */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#CCFF00]">
                [ SKILL ACCELERATION ]
              </span>
              <h2 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl leading-[1.05]">
                <span className="block text-white">Learn it.</span>
                <span className="block text-[#71717A]">Then land it.</span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A1A1AA]">
                Switch seamlessly between curated skill courses and hands-on
                internships engineered to turn theory into verified offers.
              </p>

              {/* Toggle Pills (Courses / Internships) */}
              <div className="mt-7 inline-flex rounded-full border border-[#232329] bg-[#0E0E11] p-1">
                {[
                  { id: "courses", label: "Courses" },
                  { id: "internships", label: "Internships" },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleTabSwitch(tab.id)}
                      className={`relative rounded-full px-5 py-2 text-xs font-bold transition-colors ${
                        isActive
                          ? "text-[#050505]"
                          : "text-[#A1A1AA] hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="learn-land-toggle"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#CCFF00]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Category Chips */}
              <div className="mt-6 flex flex-wrap gap-2">
                {chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setSelectedChip(chip)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      selectedChip === chip
                        ? "border-[#CCFF00]/60 bg-[#CCFF00]/10 text-[#CCFF00]"
                        : "border-[#232329] bg-[#0E0E11] text-[#71717A] hover:text-white"
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Count Summary Card */}
              <div className="mt-8 rounded-2xl border border-[#232329] bg-[#0E0E11] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
                      Active Catalog
                    </p>
                    <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                      {activeTab === "courses"
                        ? `${courses.length} ${courses.length === 1 ? "Course" : "Courses"}`
                        : `${internships.length} ${internships.length === 1 ? "Internship" : "Internships"}`}
                    </p>
                  </div>
                  <a
                    href={activeTab === "courses" ? urls.courses : urls.internships}
                    className="inline-flex items-center gap-1 rounded-full border border-[#232329] bg-[#16161B] px-3.5 py-2 text-xs font-semibold text-[#CCFF00] transition hover:border-[#CCFF00]/50"
                  >
                    <span>Explore all</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Scrolling Bento Feed (~60% -> 7 cols) */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {filteredItems.length === 0 ? (
                <motion.div
                  key={`${activeTab}-empty`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-10 text-center"
                >
                  <p className="font-mono text-xs uppercase tracking-widest text-[#CCFF00]">
                    [ 00 LIVE ITEMS ]
                  </p>
                  <h3 className="mt-3 text-xl font-bold text-white">
                    {activeTab === "courses"
                      ? "No courses published yet."
                      : "No internships open right now."}
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-xs text-[#A1A1AA]">
                    Want a specific topic or program sourced by our team?
                  </p>
                  <a
                    href={`${urls.request}?type=${
                      activeTab === "courses" ? "Course" : "Internship"
                    }`}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#CCFF00] px-5 py-2.5 text-xs font-bold text-[#050505]"
                  >
                    <span>
                      {activeTab === "courses"
                        ? "Request a course"
                        : "Request an internship"}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </motion.div>
              ) : (
              <motion.div
                key={`${activeTab}-${selectedChip}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                {filteredItems.map((item, idx) => {
                  // Alternating pattern: index 0, 3, 6... are full-width (sm:col-span-2); others half-width (1 col)
                  const isFullWidth = idx % 3 === 0;
                  const IconComponent = getVisualIcon(item, idx);

                  return (
                    <article
                      key={item.id}
                      className={`group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#232329] bg-[#0E0E11] p-5 transition-colors hover:border-[#CCFF00]/45 ${
                        isFullWidth ? "sm:col-span-2" : "sm:col-span-1"
                      }`}
                    >
                      {/* Dark Visual Container with Soft Centered Radial Lime Spotlight Glow */}
                      <div
                        className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-[#232329] bg-[#050505] ${
                          isFullWidth ? "h-44 sm:h-48" : "h-36"
                        }`}
                      >
                        <div
                          className="pointer-events-none absolute h-36 w-36 rounded-full opacity-45 blur-2xl transition-all duration-500 group-hover:scale-150 group-hover:opacity-80"
                          style={{
                            background:
                              "radial-gradient(circle, rgba(204,255,0,0.45) 0%, transparent 70%)",
                          }}
                        />
                        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#232329] bg-[#16161B]/90 text-[#CCFF00] transition-transform duration-300 group-hover:scale-110">
                          <IconComponent className="h-6 w-6" />
                        </div>

                        <span className="absolute right-3 top-3 rounded-full border border-[#232329] bg-[#0E0E11]/90 px-2.5 py-0.5 font-mono text-[10px] text-[#38BDF8]">
                          {activeTab === "courses" ? item.pricing : item.stipend}
                        </span>
                      </div>

                      {/* Metadata & Title */}
                      <div className="mt-4">
                        <div className="flex items-center gap-2 font-mono text-[11px] text-[#71717A]">
                          <span className="text-[#A1A1AA]">{item.category}</span>
                          <span>&bull;</span>
                          <span>{item.duration}</span>
                        </div>
                        <h3 className="mt-1.5 text-lg font-bold tracking-tight text-white">
                          <a href={item.url} className="hover:text-[#CCFF00] transition-colors">
                            {item.title}
                          </a>
                        </h3>
                      </div>

                      {/* Lime Action Link Underneath */}
                      <div className="mt-4 flex items-center justify-between border-t border-[#232329]/70 pt-3">
                        <span className="text-xs text-[#71717A]">
                          {activeTab === "courses" ? item.provider : item.company}
                        </span>
                        <a
                          href={item.url}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#CCFF00] transition group-hover:translate-x-0.5"
                        >
                          <span>
                            {activeTab === "courses" ? "Start course" : "View internship"}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
