import React from "react";
import { motion } from "framer-motion";
import {
  ArrowDownToLine,
  ArrowUpRight,
  BookOpen,
  Code2,
  FileText,
  Layers,
  MessageSquare,
  Table,
} from "lucide-react";
import { MATRIX_FEATURES, PROCESS_STEPS } from "../data/fallbackData";

export default function ArchiveAndStepsAndMatrix({ resources = [], urls }) {
  return (
    <>
      {/* 6. "The archive." (Live Learning Resources Grid or Carbon Noir Empty State) */}
      <section className="border-t border-[#232329] py-16 sm:py-20" aria-labelledby="archive-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#CCFF00]">
                [ CURATED TOOLKIT ]
              </span>
              <h2
                id="archive-heading"
                className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
              >
                The archive.
              </h2>
            </div>
            <a
              href={urls.resources}
              className="lime-shimmer inline-flex w-fit items-center gap-1.5 rounded-full bg-[#CCFF00] px-5 py-2.5 text-xs font-bold text-[#050505] transition hover:brightness-105"
            >
              <span>View All Resources</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {resources.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              className="mt-8 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-10 text-center"
            >
              <p className="font-mono text-xs uppercase tracking-widest text-[#CCFF00]">
                [ 00 RESOURCES ]
              </p>
              <h3 className="mt-3 text-xl font-bold text-white">
                No resources uploaded yet.
              </h3>
              <p className="mx-auto mt-2 max-w-md text-xs text-[#A1A1AA]">
                Check back soon for guides, templates, and notes.
              </p>
            </motion.div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {resources.map((item, idx) => {
                const Icon =
                  item.resource_type === "Interview Questions"
                    ? MessageSquare
                    : item.resource_type === "Skill Roadmap"
                      ? Code2
                      : item.resource_type === "Resume Guide"
                        ? FileText
                        : BookOpen;
                return (
                  <motion.a
                    key={item.id || item.slug}
                    href={item.file_url || item.url}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.45, delay: idx * 0.06 }}
                    className="group flex flex-col justify-between rounded-2xl border border-[#232329] bg-[#0E0E11] p-6 transition-all hover:border-[#CCFF00]/50 hover:bg-[#16161B]/70"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#232329] bg-[#16161B] text-[#CCFF00]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="rounded-md border border-[#232329] bg-[#050505] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#38BDF8]">
                          {item.file_type || "GUIDE"}
                        </span>
                      </div>
                      <h3 className="mt-5 text-base font-bold text-white group-hover:text-[#CCFF00] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-1 text-xs text-[#A1A1AA]">
                        {item.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#1F1F26]/70 pt-3">
                      <span className="font-mono text-[10px] text-[#71717A]">
                        {item.reading_time}
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#232329] bg-[#16161B] text-[#A1A1AA] transition-all group-hover:translate-y-0.5 group-hover:border-[#CCFF00] group-hover:bg-[#CCFF00] group-hover:text-[#050505]">
                        <ArrowDownToLine className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </motion.a>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 7. "Four steps. One trajectory." (4-Step Horizontal Row) */}
      <section className="border-t border-[#232329] py-14 sm:py-16" aria-labelledby="steps-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#CCFF00]">
              [ HOW IT WORKS ]
            </span>
            <h2
              id="steps-heading"
              className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
            >
              Four steps. One trajectory.
            </h2>
          </div>

          <div className="relative">
            {/* Animated Horizontal Lime Connector Line across Steps 01-04 (Desktop) */}
            <div className="pointer-events-none absolute left-8 right-8 top-9 hidden h-px bg-[#232329] lg:block">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: "0% 50%" }}
                className="h-full w-full bg-gradient-to-r from-[#CCFF00] via-[#CCFF00]/60 to-[#38BDF8]/40"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((step, idx) => (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="relative rounded-2xl border border-[#232329] bg-[#0E0E11] p-5"
                >
                  <div className="relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#CCFF00]/40 bg-[#050505] font-mono text-xs font-bold text-[#CCFF00]">
                    {step.num}
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. "Built differently." (3x2 Editorial Matrix) */}
      <section className="border-t border-[#232329] py-16 sm:py-20" aria-labelledby="matrix-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#CCFF00]">
              [ PLATFORM PRINCIPLES ]
            </span>
            <h2
              id="matrix-heading"
              className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
            >
              Built differently.
            </h2>
          </div>

          <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#232329] bg-[#232329] gap-px sm:grid-cols-2 lg:grid-cols-3">
            {MATRIX_FEATURES.map((feat, idx) => (
              <motion.div
                key={feat.index}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="group bg-[#0E0E11] p-6 sm:p-7 transition-colors hover:bg-[#16161B]"
              >
                <span className="inline-block font-mono text-xs font-bold text-[#71717A] transition-all duration-200 group-hover:scale-110 group-hover:text-[#CCFF00]">
                  {feat.index}
                </span>
                <h3 className="mt-4 text-base font-bold text-white">
                  {feat.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                  {feat.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
