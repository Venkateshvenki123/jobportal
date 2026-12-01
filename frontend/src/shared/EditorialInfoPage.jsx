import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function EditorialInfoPage({
  eyebrow = "PATHWISE",
  heading,
  description,
  homeUrl = "/",
}) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="bg-[#050505] text-white"
    >
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
        {/* Lime Dot + PATHWISE Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]"
        >
          <span className="h-2 w-2 rounded-full bg-[#CCFF00]" />
          <span>{eyebrow}</span>
        </motion.div>

        {/* Bold Display Heading in Arvo (Masked Upward Reveal) */}
        <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.75rem] lg:leading-[1.08]">
          <span className="block overflow-hidden pb-1">
            <motion.span
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="block"
            >
              {heading}
            </motion.span>
          </span>
        </h1>

        {/* Concise 2-Line Muted Silver Paragraph */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16 }}
          className="mt-5 max-w-lg text-sm leading-relaxed text-[#A1A1AA] sm:text-base"
        >
          {description}
        </motion.p>

        {/* Solid Electric Lime Rounded-XL Button */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.24 }}
          className="mt-8"
        >
          <motion.a
            href={homeUrl}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="group inline-flex items-center gap-2 rounded-xl bg-[#CCFF00] px-6 py-3.5 text-xs font-bold text-[#050505] shadow-[0_0_24px_rgba(204,255,0,0.18)] transition-shadow hover:shadow-[0_0_34px_rgba(204,255,0,0.36)]"
          >
            <span>Back to home</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-[4px]" />
          </motion.a>
        </motion.div>
      </section>
    </motion.main>
  );
}
