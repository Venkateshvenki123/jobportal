import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Calendar,
  Check,
  ExternalLink,
  MapPin,
  Share2,
  X,
} from "lucide-react";

const SECTION_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
};

const SECTION_ITEM = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function JdPreviewContent({
  job,
  isDrawer = false,
  onClose = null,
  onOpenDrawer = null,
}) {
  const [copied, setCopied] = useState(false);
  if (!job) return null;

  const responsibilities =
    job.responsibilities && job.responsibilities.length > 0
      ? job.responsibilities
      : [
          "Own end-to-end technical delivery across core product workflows and shared platform services.",
          "Collaborate closely with design, product, and engineering peers through architecture reviews.",
          "Maintain crisp code quality, reliability benchmarks, and measurable performance standards.",
        ];

  const requirements =
    job.requirements && job.requirements.length > 0
      ? job.requirements
      : [
          `${job.experience || "Relevant"} hands-on experience building production systems.`,
          "Strong fundamentals in clean architecture, automated testing, and modern tooling.",
          job.qualification || "Bachelor's degree in CS/Engineering or equivalent practical track record.",
        ];

  const handleShare = () => {
    const absoluteUrl = job.url?.startsWith("http")
      ? job.url
      : `${window.location.origin}${job.url || "/jobs/"}`;
    navigator.clipboard?.writeText(absoluteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.div
      variants={SECTION_CONTAINER}
      initial="hidden"
      animate="visible"
      className="flex flex-col"
    >
      {/* Top Header Bar */}
      <motion.div
        variants={SECTION_ITEM}
        className="flex items-center justify-between gap-2"
      >
        <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-zinc-500">
          ROLE DETAIL / LIVE PREVIEW
        </span>
        <div className="flex items-center gap-2">
          <span className="rounded border border-[#CCFF00]/40 bg-[#CCFF00]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#CCFF00]">
            {job.status_badge || "OPEN"}
          </span>
          <span className="rounded border border-white/10 bg-[#121218] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-300">
            {job.work_mode}
          </span>
          {isDrawer && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close JD Preview"
              className="ml-1 flex h-7 w-7 items-center justify-center rounded-lg border border-[#1F1F26] bg-[#16161B] text-zinc-400 transition hover:border-white/20 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </motion.div>

      {/* Company & Role Header */}
      <motion.div
        variants={SECTION_ITEM}
        className="mt-5 flex items-start gap-3.5"
      >
        {job.company_logo ? (
          <img
            src={job.company_logo}
            alt={job.company}
            className="h-12 w-12 shrink-0 rounded-xl border border-[#27272F] bg-[#16161B] object-contain p-1.5"
          />
        ) : (
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border text-base font-bold ${
              job.tint || "border-[#27272F] bg-[#16161B] text-[#CCFF00]"
            }`}
          >
            {job.company_initial}
          </div>
        )}
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
            <span className="font-semibold text-zinc-300">{job.company}</span>
            <span>&middot;</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-zinc-500" />
              {job.location}
            </span>
          </p>
          <h2 className="mt-1 text-2xl font-bold leading-tight text-white md:text-[1.65rem]">
            {job.title}
          </h2>
        </div>
      </motion.div>

      {/* Outlined Dark Metadata Chips */}
      <motion.div
        variants={SECTION_ITEM}
        className="mt-5 flex flex-wrap items-center gap-2"
      >
        {[job.job_type, job.work_mode, job.experience, job.location]
          .filter(Boolean)
          .filter((v, i, a) => a.indexOf(v) === i)
          .map((chip) => (
            <span
              key={chip}
              className="rounded-md border border-white/10 bg-[#121218] px-3 py-1 text-xs text-zinc-200"
            >
              {chip}
            </span>
          ))}
      </motion.div>

      {/* Compensation & Deadline Band (Hairline-Divided) */}
      <motion.div
        variants={SECTION_ITEM}
        className="my-5 flex flex-wrap items-center justify-between gap-4 border-y border-[#1F1F26] py-4"
      >
        <div>
          <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500">
            ESTIMATED COMPENSATION
          </span>
          <span className="mt-1 block font-mono text-xl font-bold text-[#CCFF00] tabular-nums">
            {job.salary || "Not Disclosed"}
          </span>
        </div>
        <div className="text-left sm:text-right">
          <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500">
            APPLICATION DEADLINE
          </span>
          <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-zinc-200 tabular-nums">
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            {job.deadline || "Rolling"}
          </span>
        </div>
      </motion.div>

      {/* Structured JD Content */}
      <div className="space-y-5">
        {/* About the Role */}
        <motion.div variants={SECTION_ITEM}>
          <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
            ABOUT THE ROLE
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-[13px]">
            {job.description}
          </p>
        </motion.div>

        {/* Key Responsibilities */}
        <motion.div variants={SECTION_ITEM}>
          <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
            KEY RESPONSIBILITIES
          </h3>
          <ul className="mt-2 space-y-1.5">
            {responsibilities.slice(0, isDrawer ? 6 : 3).map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-300"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#CCFF00]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Requirements & Qualifications */}
        {isDrawer && (
          <motion.div variants={SECTION_ITEM}>
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
              REQUIREMENTS &amp; QUALIFICATIONS
            </h3>
            <ul className="mt-2 space-y-1.5">
              {requirements.slice(0, 5).map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-300"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Required Skills */}
        {job.skills && job.skills.length > 0 && (
          <motion.div variants={SECTION_ITEM}>
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
              REQUIRED SKILLS
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-[#232329] bg-[#121218] px-2.5 py-1 font-mono text-[11px] text-zinc-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Sticky Bottom Action Bar */}
      <motion.div
        variants={SECTION_ITEM}
        className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[#1F1F26] pt-5"
      >
        <motion.a
          href={job.apply_url || job.url}
          target={job.apply_url && job.apply_url !== "/jobs/" ? "_blank" : undefined}
          rel="noopener noreferrer nofollow"
          data-track-click="job_apply_click"
          data-target-name={`${job.title} (${job.company})`}
          data-destination-url={job.application_url || job.url}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="group inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-5 py-3 text-xs font-bold text-[#050505] shadow-[0_0_24px_rgba(204,255,0,0.18)] transition-shadow hover:shadow-[0_0_34px_rgba(204,255,0,0.36)]"
        >
          <span>Apply Now</span>
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
        </motion.a>

        {!isDrawer && onOpenDrawer ? (
          <button
            type="button"
            onClick={onOpenDrawer}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#27272F] bg-[#141418] px-4 py-3 text-xs font-bold text-white transition hover:border-white/25"
          >
            <span>Quick Drawer</span>
          </button>
        ) : (
          <a
            href={job.url}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#27272F] bg-[#141418] px-4 py-3 text-xs font-bold text-white transition hover:border-white/25"
          >
            <span>Open Full Page</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}

        <button
          type="button"
          onClick={handleShare}
          title="Copy Share Link"
          aria-label="Share Link"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#27272F] bg-[#141418] px-3.5 py-3 text-xs font-bold text-zinc-300 transition hover:border-[#CCFF00]/50 hover:text-[#CCFF00]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#CCFF00]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Share Link</span>
            </>
          )}
        </button>
      </motion.div>
    </motion.div>
  );
}
