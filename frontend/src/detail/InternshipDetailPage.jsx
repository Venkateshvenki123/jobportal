import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Calendar,
  Check,
  MapPin,
  Share2,
} from "lucide-react";

export default function InternshipDetailPage({
  internship,
  similarInternships = [],
  urls,
}) {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <a
          href={urls.internships}
          className="group inline-flex items-center gap-2 font-mono text-xs font-semibold text-zinc-400 transition-colors hover:text-[#CCFF00]"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
          <span>Back to all internships</span>
        </a>
        <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 tabular-nums">
          {internship.views} views
        </span>
      </div>

      {internship.is_expired && (
        <div
          role="status"
          className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-500/30 bg-rose-950/30 px-5 py-4"
        >
          <p className="text-sm font-bold text-rose-300">
            This internship has expired and is no longer accepting applications.
          </p>
          <a
            href={urls.internships}
            className="font-mono text-xs font-bold text-[#CCFF00] hover:underline"
          >
            View active internships &rarr;
          </a>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#161620] text-[#CCFF00]">
                <Briefcase className="h-5 w-5" />
              </span>
              <div>
                <p className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                  <span className="font-semibold text-white">
                    {internship.company}
                  </span>
                  <span>&middot;</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-zinc-500" />
                    {internship.location}
                  </span>
                </p>
                <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  {internship.title}
                </h1>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {[
                internship.duration,
                internship.work_mode,
                internship.stipend,
                internship.location,
              ].map((chip, idx) => (
                <span
                  key={idx}
                  className="rounded-md border border-white/10 bg-[#121218] px-3 py-1 text-xs text-zinc-200 tabular-nums"
                >
                  {chip}
                </span>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">
                INTERNSHIP OVERVIEW
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                {internship.description}
              </p>
            </div>

            {internship.eligibility && (
              <div className="border-t border-white/5 pt-5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">
                  ELIGIBILITY CRITERIA
                </h3>
                <p className="mt-2.5 text-sm text-zinc-300">
                  {internship.eligibility}
                </p>
              </div>
            )}

            {internship.responsibilities &&
              internship.responsibilities.length > 0 && (
                <div className="border-t border-white/5 pt-5">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">
                    WHAT YOU WILL WORK ON
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {internship.responsibilities.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-zinc-300"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#CCFF00]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            {internship.skills && internship.skills.length > 0 && (
              <div className="border-t border-white/5 pt-5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#CCFF00]">
                  TARGET SKILLS
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {internship.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-[#232329] bg-[#121218] px-3 py-1 font-mono text-xs text-zinc-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <section className="sticky top-28 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
              INTERNSHIP HIGHLIGHTS
            </span>
            <p className="mt-2 font-mono text-2xl font-bold text-[#CCFF00] tabular-nums">
              {internship.stipend}
            </p>

            <dl className="mt-4 space-y-3 border-y border-[#1F1F26] py-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-zinc-500">Duration</dt>
                <dd className="font-bold text-white">{internship.duration}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Work Mode</dt>
                <dd className="font-bold text-white">{internship.work_mode}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Deadline</dt>
                <dd className="inline-flex items-center gap-1 font-mono font-semibold text-zinc-200 tabular-nums">
                  <Calendar className="h-3 w-3 text-zinc-500" />
                  {internship.deadline}
                </dd>
              </div>
            </dl>

            <div className="mt-5 space-y-2.5">
              {!internship.is_expired ? (
                <motion.a
                  href={internship.apply_url}
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  data-track-click="internship_apply_click"
                  data-target-name={`${internship.title} (${internship.company})`}
                  data-destination-url={internship.application_url}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-5 py-3.5 text-xs font-bold text-[#050505]"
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

          {similarInternships.length > 0 && (
            <section className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6">
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                SIMILAR INTERNSHIPS
              </h3>
              <div className="mt-4 space-y-3.5">
                {similarInternships.map((sim) => (
                  <a
                    key={sim.id}
                    href={sim.url}
                    className="group block border-b border-white/5 pb-3 last:border-0 last:pb-0"
                  >
                    <p className="text-xs font-bold text-white group-hover:text-[#CCFF00] transition-colors">
                      {sim.title}
                    </p>
                    <p className="mt-1 flex justify-between text-[11px] text-zinc-400">
                      <span>{sim.company}</span>
                      <span className="font-mono text-[#CCFF00]">{sim.stipend}</span>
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
