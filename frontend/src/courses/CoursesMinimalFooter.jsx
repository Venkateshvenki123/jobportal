import React from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function CoursesMinimalFooter({ urls }) {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="border-t border-white/10 bg-[#050505] pt-14 pb-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Lime star icon + brand wordmark + 2-line tagline */}
          <div className="lg:col-span-5">
            <a href={urls.home} className="inline-flex items-center gap-2.5" aria-label="career/hub Home">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#CCFF00] text-[#050505]">
                <Sparkles className="h-3.5 w-3.5 fill-current" />
              </span>
              <span className="font-mono text-base font-bold tracking-tight text-white">
                career<span className="text-[#CCFF00]">/</span>hub
              </span>
            </a>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#71717A]">
              Structured learning tracks and real-world engineering courses built
              for the career you want next.
            </p>
          </div>

          {/* Column 2: EXPLORE */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
              EXPLORE
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#A1A1AA]">
              <li>
                <a href={urls.jobs} className="hover:text-[#CCFF00] transition-colors">
                  Find jobs
                </a>
              </li>
              <li>
                <a href={urls.courses} className="hover:text-[#CCFF00] transition-colors">
                  Browse courses
                </a>
              </li>
              <li>
                <a href={urls.internships} className="hover:text-[#CCFF00] transition-colors">
                  Internships
                </a>
              </li>
              <li>
                <a href={urls.resources} className="hover:text-[#CCFF00] transition-colors">
                  Resources
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: COMPANY */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
              COMPANY
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#A1A1AA]">
              <li>
                <a href={urls.about} className="hover:text-[#CCFF00] transition-colors">
                  About us
                </a>
              </li>
              <li>
                <a href={urls.contact} className="hover:text-[#CCFF00] transition-colors">
                  Contact
                </a>
              </li>
              <li>
                <a href={`${urls.about}?type=Course`} className="hover:text-[#CCFF00] transition-colors">
                  Request course
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: THE FINE PRINT */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
              THE FINE PRINT
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#A1A1AA]">
              <li>
                <a href="/robots.txt" className="hover:text-[#CCFF00] transition-colors">
                  Privacy policy
                </a>
              </li>
              <li>
                <a href="/sitemap.xml" className="hover:text-[#CCFF00] transition-colors">
                  Terms &amp; conditions
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-[#1F1F26] pt-6 text-xs text-[#71717A] sm:flex-row sm:items-center">
          <p className="tabular-nums">&copy; 2026 CareerHub. All rights reserved.</p>
          <p className="font-mono text-[11px] text-[#A1A1AA]">
            Dream big. Start small. Keep going. <span className="text-[#CCFF00]">*</span>
          </p>
        </div>
      </div>
    </motion.footer>
  );
}
