import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  MapPin,
  Share2,
  ShieldCheck,
} from "lucide-react";

const CONTAINER = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const ITEM = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function JobDetailPage({ job, similarJobs = [], urls }) {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const responsibilities =
    job.responsibilities && job.responsibilities.length > 0
      ? job.responsibilities
      : job.description
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 5);

  const requirements =
    job.requirements && job.requirements.length > 0
      ? job.requirements
      : [
          `${job.experience || "Relevant"} practical experience in production systems.`,
          job.qualification || "Strong technical fundamentals and collaborative engineering habits.",
        ];

  return (
    <motion.main
      variants={CONTAINER}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
    >
      {/* Top Breadcrumb */}
      <motion.div variants={ITEM} className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <a
          href={urls.jobs}
          className="group inline-flex items-center gap-2 font-mono text-xs font-semibold text-zinc-400 transition-colors hover:text-[#CCFF00]"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
          <span>Back to all jobs</span>
        </a>

        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
          <a href={job.category_url} className="hover:text-[#CCFF00]">
            {job.category}
          </a>
          <span>&bull;</span>
          <span className="tabular-nums">{job.views} views</span>
        </div>
      </motion.div>

      {/* Expired Banner */}
      {job.is_expired && (
        <motion.div
          variants={ITEM}
          role="status"
          className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-500/30 bg-rose-950/30 px-5 py-4"
        >
          <p className="text-sm font-bold text-rose-300">
            This position has expired and is no longer accepting new applications.
          </p>
          <a
            href={job.category_url}
            className="font-mono text-xs font-bold text-[#CCFF00] hover:underline"
          >
            View similar active openings &rarr;
          </a>
        </motion.div>
      )}

      {/* 2-Column Layout (~65% JD Left / ~35% Sticky Summary & Apply Right) */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left (~65% -> 8 cols) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Role Header Card */}
          <motion.section
            variants={ITEM}
            className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                {job.company_logo ? (
                  <img
                    src={job.company_logo}
                    alt={job.company}
                    className="h-14 w-14 shrink-0 rounded-xl border border-[#27272F] bg-[#16161B] object-contain p-1.5"
                  />
                ) : (
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#27272F] bg-[#16161B] font-mono text-xl font-bold text-[#CCFF00]">
                    {job.company_initial}
                  </span>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <span className="font-semibold text-white">{job.company}</span>
                    {job.is_verified && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#CCFF00]/30 bg-[#101407] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#CCFF00]">
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                      </span>
                    )}
                    <span>&middot;</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-zinc-500" />
                      {job.location}
                    </span>
                  </div>
                  <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                    {job.title}
                  </h1>
                </div>
              </div>

              {job.is_featured && (
                <span className="rounded-full border border-[#CCFF00]/40 bg-[#CCFF00]/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#CCFF00]">
                  FEATURED
                </span>
              )}
            </div>

            {/* Metadata Pills */}
            <div className="mt-6 flex flex-wrap gap-2">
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
            </div>
          </motion.section>

          {/* About the Role */}
          <motion.section
            variants={ITEM}
            className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8"
          >
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">
              ABOUT THE ROLE
            </h2>
            <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
              {job.description}
            </div>
          </motion.section>

          {/* Key Responsibilities */}
          {responsibilities.length > 0 && (
            <motion.section
              variants={ITEM}
              className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8"
            >
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">
                KEY RESPONSIBILITIES
              </h2>
              <ul className="mt-4 space-y-2.5">
                {responsibilities.map((line, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-sm leading-relaxed text-zinc-300"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#CCFF00]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </motion.section>
          )}

          {/* Requirements & Qualifications */}
          {requirements.length > 0 && (
            <motion.section
              variants={ITEM}
              className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8"
            >
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">
                REQUIREMENTS &amp; QUALIFICATIONS
              </h2>
              <ul className="mt-4 space-y-2.5">
                {requirements.map((line, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-sm leading-relaxed text-zinc-300"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-500" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </motion.section>
          )}

          {/* Required Skills */}
          {job.skills && job.skills.length > 0 && (
            <motion.section
              variants={ITEM}
              className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8"
            >
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">
                REQUIRED SKILLS
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-[#232329] bg-[#121218] px-3 py-1.5 font-mono text-xs text-zinc-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.section>
          )}
        </div>

        {/* Right (~35% -> 4 cols): Sticky Apply & Summary Card */}
        <aside className="space-y-6 lg:col-span-4">
          <motion.section
            variants={ITEM}
            className="sticky top-28 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
          >
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
              ROLE SUMMARY
            </span>

            <div className="mt-4 border-b border-[#1F1F26] pb-4">
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                ESTIMATED COMPENSATION
              </span>
              <p className="mt-1 font-mono text-2xl font-bold text-[#CCFF00] tabular-nums">
                {job.salary}
              </p>
            </div>

            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-500">Work Mode</dt>
                <dd className="font-bold text-white">{job.work_mode}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-500">Employment</dt>
                <dd className="font-bold text-white">{job.job_type}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-500">Experience</dt>
                <dd className="font-bold text-white">{job.experience}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-500">Deadline</dt>
                <dd className="inline-flex items-center gap-1 font-mono font-semibold text-zinc-200 tabular-nums">
                  <Calendar className="h-3 w-3 text-zinc-500" />
                  {job.deadline}
                </dd>
              </div>
              {job.posted_date && (
                <div className="flex justify-between gap-2">
                  <dt className="text-zinc-500">Posted</dt>
                  <dd className="inline-flex items-center gap-1 font-mono text-zinc-300 tabular-nums">
                    <Clock className="h-3 w-3 text-zinc-500" />
                    {job.posted_date}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-6 space-y-2.5 border-t border-[#1F1F26] pt-5">
              {!job.is_expired ? (
                <motion.a
                  href={job.apply_url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  data-track-click="job_apply_click"
                  data-target-name={`${job.title} (${job.company})`}
                  data-destination-url={job.application_url}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-5 py-3.5 text-xs font-bold text-[#050505] shadow-[0_0_24px_rgba(204,255,0,0.18)] transition-shadow hover:shadow-[0_0_34px_rgba(204,255,0,0.36)]"
                >
                  <span>Apply Now</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
                </motion.a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-[#27272F] bg-[#16161B] py-3.5 text-xs font-bold text-zinc-500"
                >
                  Application Closed
                </button>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#27272F] bg-[#141418] py-2.5 text-xs font-bold text-zinc-300 transition hover:border-[#CCFF00]/50 hover:text-[#CCFF00]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#CCFF00]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" />
                      <span>Share Link</span>
                    </>
                  )}
                </button>
                {job.company_website && (
                  <a
                    href={job.company_website}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="flex items-center justify-center gap-1 rounded-xl border border-[#27272F] bg-[#141418] px-3.5 py-2.5 text-xs font-bold text-zinc-300 transition hover:text-white"
                  >
                    <span>Site</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </motion.section>

          {similarJobs.length > 0 && (
            <motion.section
              variants={ITEM}
              className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6"
            >
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                SIMILAR OPENINGS
              </h3>
              <div className="mt-4 space-y-3.5">
                {similarJobs.map((sim) => (
                  <a
                    key={sim.id}
                    href={sim.url}
                    className="block border-b border-white/5 pb-3 last:border-0 last:pb-0 group"
                  >
                    <p className="text-xs font-bold text-white group-hover:text-[#CCFF00] transition-colors">
                      {sim.title}
                    </p>
                    <p className="mt-1 flex items-center justify-between text-[11px] text-zinc-400">
                      <span>{sim.company}</span>
                      <span className="font-mono text-[#CCFF00]">{sim.salary}</span>
                    </p>
                  </a>
                ))}
              </div>
            </motion.section>
          )}
        </aside>
      </div>
    </motion.main>
  );
}
