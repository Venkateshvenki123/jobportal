import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Share2,
} from "lucide-react";

export default function CourseDetailPage({ course, relatedCourses = [], urls }) {
  const [openModule, setOpenModule] = useState(0);
  const [copied, setCopied] = useState(false);

  const paragraphs = (course.description || "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const modules = [
    {
      title: "01 · Core Foundations & Architecture",
      summary:
        paragraphs[0] ||
        `Structured fundamentals and practical tooling for ${course.title}.`,
    },
    {
      title: "02 · Applied Workflows & Real Projects",
      summary:
        paragraphs[1] ||
        `Hands-on exercises covering ${(course.skills || []).slice(0, 4).join(", ") || "industry workflows"}.`,
    },
    {
      title: "03 · Production Standards & Certification Prep",
      summary:
        paragraphs[2] ||
        "Portfolio review, assessment readiness, and real-world engineering standards.",
    },
  ];

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <a
          href={urls.courses}
          className="group inline-flex items-center gap-2 font-mono text-xs font-semibold text-zinc-400 transition-colors hover:text-[#CCFF00]"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
          <span>Back to all courses</span>
        </a>
        <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 tabular-nums">
          {course.views} learners viewed
        </span>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left (~65% -> 8 cols) */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-md border border-[#27272F] bg-[#16161B] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
                {course.provider}
              </span>
              <span className="rounded-full border border-[#CCFF00]/40 bg-[#CCFF00]/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#CCFF00]">
                {course.is_free ? "100% Free Course" : course.pricing}
              </span>
            </div>

            <h1 className="mt-5 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
              {course.title}
            </h1>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#121218] px-3 py-1 text-xs text-zinc-200">
                <Clock className="h-3.5 w-3.5 text-zinc-500" />
                {course.duration}
              </span>
              <span className="rounded-md border border-white/10 bg-[#121218] px-3 py-1 text-xs text-zinc-200">
                {course.level}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#121218] px-3 py-1 text-xs text-zinc-200">
                <Award className="h-3.5 w-3.5 text-[#CCFF00]" />
                {course.certificate_available ? "Certificate Included" : "Audit Track"}
              </span>
            </div>
          </section>

          {/* Animated Dark Curriculum Accordion with Electric Lime Active Indicators */}
          <section className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">
              CURRICULUM &amp; SYLLABUS
            </h2>
            <div className="mt-4 space-y-2.5">
              {modules.map((mod, idx) => {
                const isOpen = openModule === idx;
                return (
                  <div
                    key={mod.title}
                    className={`overflow-hidden rounded-xl border transition-colors ${
                      isOpen
                        ? "border-[#CCFF00]/45 bg-[#111116]"
                        : "border-[#1F1F26] bg-[#070709]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenModule(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                    >
                      <span
                        className={`text-sm font-bold ${
                          isOpen ? "text-[#CCFF00]" : "text-white"
                        }`}
                      >
                        {mod.title}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#CCFF00]" : "text-zinc-500"
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden border-t border-white/5 px-4 py-3.5 text-xs leading-relaxed text-zinc-300"
                        >
                          {mod.summary}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>

          {course.skills && course.skills.length > 0 && (
            <section className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">
                CORE COMPETENCIES
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {course.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-[#232329] bg-[#121218] px-3 py-1.5 font-mono text-xs text-zinc-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Sticky Card */}
        <aside className="space-y-6 lg:col-span-4">
          <section className="sticky top-28 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
              <BookOpen className="h-3.5 w-3.5 text-[#CCFF00]" />
              <span>COURSE SUMMARY</span>
            </div>

            <p className="mt-3 font-mono text-2xl font-bold text-[#CCFF00]">
              {course.is_free ? "100% Free" : course.pricing}
            </p>

            <dl className="mt-4 space-y-3 border-y border-[#1F1F26] py-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-zinc-500">Provider</dt>
                <dd className="font-bold text-white">{course.provider}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Discipline</dt>
                <dd className="font-bold text-white">{course.category}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Duration</dt>
                <dd className="font-bold text-white">{course.duration}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Level</dt>
                <dd className="font-bold text-white">{course.level}</dd>
              </div>
            </dl>

            <div className="mt-5 space-y-2.5">
              <motion.a
                href={course.enroll_url}
                target="_blank"
                rel="nofollow noopener noreferrer"
                data-track-click="course_affiliate_click"
                data-target-name={`${course.title} (${course.provider})`}
                data-destination-url={course.course_url}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-5 py-3.5 text-xs font-bold text-[#050505]"
              >
                <span>Start Learning</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
              </motion.a>
              <button
                type="button"
                onClick={handleShare}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#27272F] bg-[#141418] py-2.5 text-xs font-bold text-zinc-300 transition hover:border-[#CCFF00]/50 hover:text-[#CCFF00]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#CCFF00]" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Share Link</span>
                  </>
                )}
              </button>
            </div>
          </section>

          {relatedCourses.length > 0 && (
            <section className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6">
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                RELATED LEARNING PATHS
              </h3>
              <div className="mt-4 space-y-3.5">
                {relatedCourses.map((rel) => (
                  <a
                    key={rel.id}
                    href={rel.url}
                    className="group block border-b border-white/5 pb-3 last:border-0 last:pb-0"
                  >
                    <p className="text-xs font-bold text-white group-hover:text-[#CCFF00] transition-colors">
                      {rel.title}
                    </p>
                    <p className="mt-1 flex justify-between text-[11px] text-zinc-400">
                      <span>{rel.provider}</span>
                      <span className="font-mono text-[#CCFF00]">{rel.pricing}</span>
                    </p>
                  </a>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}
