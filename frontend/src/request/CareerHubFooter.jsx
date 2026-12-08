import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export default function CareerHubFooter({ urls }) {
  const watermarkRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: watermarkRef,
    offset: ["start end", "end end"],
  });
  const watermarkY = useTransform(scrollYProgress, [0, 1], [28, 0]);

  return (
    <motion.footer
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="border-t border-white/10 bg-[#050505] pt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Lime Dot-Ring Icon + career/hub + 2-Line Tagline + Monospace Contact Email */}
          <div className="lg:col-span-4">
            <a href={urls.home} className="inline-flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#CCFF00] bg-[#CCFF00]/10">
                <span className="h-2.5 w-2.5 rounded-full bg-[#CCFF00]" />
              </span>
              <span className="font-mono text-base font-bold tracking-tight text-white">
                career<span className="text-[#CCFF00]">/</span>hub
              </span>
            </a>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#71717A]">
              Curated courses, direct internships, and verified opportunities
              sourced for modern builders.
            </p>
            <p className="mt-4 font-mono text-xs text-[#A1A1AA]">
              hello@careerhub.io
            </p>
          </div>

          {/* 4 Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <div>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                EXPLORE
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-[#A1A1AA]">
                <li>
                  <a href={urls.jobs} className="hover:text-[#CCFF00] transition-colors">
                    Jobs
                  </a>
                </li>
                <li>
                  <a href={urls.courses} className="hover:text-[#CCFF00] transition-colors">
                    Courses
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

            <div>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                COMPANY
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-[#A1A1AA]">
                <li>
                  <a href={urls.about} className="hover:text-[#CCFF00] transition-colors">
                    About Us
                  </a>
                </li>
                <li>
                  <a href={urls.contact} className="hover:text-[#CCFF00] transition-colors">
                    Contact
                  </a>
                </li>
                <li>
                  <a href={urls.track} className="hover:text-[#CCFF00] transition-colors">
                    Track Request
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                LEGAL
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-[#A1A1AA]">
                <li>
                  <a href={`${urls.about}#privacy`} className="hover:text-[#CCFF00] transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href={`${urls.about}#terms`} className="hover:text-[#CCFF00] transition-colors">
                    Terms &amp; Conditions
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                SOCIAL
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-[#A1A1AA]">
                <li>
                  <a href={urls.home} className="hover:text-[#CCFF00] transition-colors">
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a href={urls.home} className="hover:text-[#CCFF00] transition-colors">
                    Twitter / X
                  </a>
                </li>
                <li>
                  <a href={urls.home} className="hover:text-[#CCFF00] transition-colors">
                    Instagram
                  </a>
                </li>
                <li>
                  <a href={urls.home} className="hover:text-[#CCFF00] transition-colors">
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Oversized Subtle Dark Charcoal career/hub Watermark */}
      <div
        ref={watermarkRef}
        className="overflow-hidden border-t border-white/5 pt-3 select-none"
      >
        <motion.div
          style={{ y: watermarkY }}
          className="mx-auto w-full text-center font-extrabold tracking-[-0.06em] text-[#141418] leading-[0.82]"
        >
          <span className="block text-[17.5vw] whitespace-nowrap">
            career/hub
          </span>
        </motion.div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="border-t border-[#1F1F26] bg-[#050505] py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#71717A] sm:px-6 lg:px-8">
          <span className="tabular-nums">&copy; 2026 CAREERHUB</span>
          <span>BUILT FOR GROWTH</span>
        </div>
      </div>
    </motion.footer>
  );
}
