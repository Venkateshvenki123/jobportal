import React, { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, BookOpen, Briefcase, GraduationCap, MapPin, Sparkles } from "lucide-react";

const HEADLINE_LINES = [
  { text: "Build Your Career.", color: "text-white" },
  { text: "Learn New Skills.", color: "text-[#71717A]" },
  { text: "Discover Opportunities.", color: "text-[#CCFF00]" },
];

export default function HeroSection({ jobs, courses, internships, urls }) {
  const stackRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 140, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 140, damping: 20 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-7, 7]);

  // Magnetic pull for primary CTA
  const ctaX = useMotionValue(0);
  const ctaY = useMotionValue(0);
  const smoothCtaX = useSpring(ctaX, { stiffness: 280, damping: 18 });
  const smoothCtaY = useSpring(ctaY, { stiffness: 280, damping: 18 });

  const handleStackMove = (e) => {
    if (!stackRef.current) return;
    const rect = stackRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleStackLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleCtaMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    ctaX.set(dx);
    ctaY.set(dy);
  };

  const heroJob = jobs[0];
  const heroCourse = courses[0];
  const heroIntern = internships[0];

  return (
    <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
      {/* Subtle Ambient Background Grid */}
      <div className="bg-faint-grid pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Column (~55% -> 7 of 12 cols) */}
          <div className="lg:col-span-7">
            {/* Monospace Eyebrow Badge with Pulsing Lime Dot */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#232329] bg-[#0E0E11] px-3.5 py-1.5 font-mono text-[11px] font-medium tracking-wider text-[#A1A1AA]"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#CCFF00] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#CCFF00]" />
              </span>
              <span>[ ALL-IN-ONE CAREER ECOSYSTEM ]</span>
            </motion.div>

            {/* 3-Line Masked Headline Reveal */}
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[3.55rem] lg:leading-[1.06]">
              {HEADLINE_LINES.map((line, idx) => (
                <span key={line.text} className="block overflow-hidden pb-1">
                  <motion.span
                    initial={{ y: "105%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    transition={{
                      duration: 0.65,
                      delay: 0.08 * idx + 0.1,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`block ${line.color}`}
                  >
                    {line.text}
                  </motion.span>
                </span>
              ))}
            </h1>

            {/* Short Muted Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.38 }}
              className="mt-5 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-[17px]"
            >
              Audited tech roles, free skill tracks, paid internships, and sharp
              career templates—crafted in one high-signal workspace with direct
              company pipelines.
            </motion.p>

            {/* Side-by-Side CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.48 }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <motion.a
                href={urls.jobs}
                style={{ x: smoothCtaX, y: smoothCtaY }}
                onMouseMove={handleCtaMove}
                onMouseLeave={() => {
                  ctaX.set(0);
                  ctaY.set(0);
                }}
                whileTap={{ scale: 0.97 }}
                className="lime-shimmer inline-flex items-center gap-2 rounded-full bg-[#CCFF00] px-6 py-3.5 text-sm font-bold text-[#050505] shadow-[0_0_28px_rgba(204,255,0,0.22)] transition-shadow hover:shadow-[0_0_38px_rgba(204,255,0,0.4)]"
              >
                <span>Explore Opportunities</span>
                <ArrowRight className="h-4 w-4" />
              </motion.a>

              <a
                href={urls.courses}
                className="inline-flex items-center gap-2 rounded-full border border-[#232329] bg-[#0E0E11] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/25 hover:bg-[#16161B]"
              >
                <span>Start Learning</span>
              </a>
            </motion.div>

            {/* Subtle Metadata Line */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-[#71717A]"
            >
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#CCFF00]" />
                Zero consultancy fees
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                Direct employer links
              </span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
                Verified weekly updates
              </span>
            </motion.div>
          </div>

          {/* Right Column (~45% -> 5 of 12 cols): Tilted 3-Card Dark Glass Bento Stack */}
          <div
            ref={stackRef}
            onMouseMove={handleStackMove}
            onMouseLeave={handleStackLeave}
            className="relative lg:col-span-5"
            style={{ perspective: "1100px" }}
          >
            {/* Soft Radial Lime Ambient Glow */}
            <div
              className="pointer-events-none absolute -inset-6 rounded-full opacity-75 blur-3xl"
              style={{
                background:
                  "radial-gradient(circle at 55% 45%, rgba(204, 255, 0, 0.2), rgba(56, 189, 248, 0.06) 45%, transparent 72%)",
              }}
              aria-hidden="true"
            />

            <motion.div
              style={{ rotateX, rotateY }}
              className="relative mx-auto flex max-w-md flex-col gap-3.5 py-2"
            >
              {/* Card 1: Live Featured Job Card or Sync Card */}
              {heroJob ? (
                <motion.a
                  href={heroJob.url}
                  initial={{ opacity: 0, y: 24, rotate: -2 }}
                  animate={{
                    opacity: 1,
                    y: [0, -6, 0],
                    rotate: -1.5,
                  }}
                  transition={{
                    opacity: { duration: 0.6, delay: 0.2 },
                    y: { duration: 5.5, repeat: Infinity, ease: "easeInOut" },
                  }}
                  whileHover={{ rotate: 0, scale: 1.02 }}
                  className="group block rounded-2xl border border-[#232329] bg-[#0E0E11]/95 p-4 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] transition-colors hover:border-[#CCFF00]/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFF00]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#CCFF00]">
                      <Briefcase className="h-3 w-3" />
                      Featured Role
                    </span>
                    <span className="rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2 py-0.5 font-mono text-[10px] text-[#38BDF8]">
                      {heroJob.work_mode}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-[#CCFF00] transition-colors">
                        {heroJob.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#A1A1AA]">
                        {heroJob.company} &bull; {heroJob.salary}
                      </p>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#232329] bg-[#16161B] font-mono text-xs font-bold text-[#CCFF00]">
                      {heroJob.company_initial}
                    </span>
                  </div>
                </motion.a>
              ) : (
                <motion.a
                  href={urls.jobs}
                  initial={{ opacity: 0, y: 24, rotate: -2 }}
                  animate={{ opacity: 1, y: 0, rotate: -1.5 }}
                  whileHover={{ rotate: 0, scale: 1.02 }}
                  className="group block rounded-2xl border border-[#1F1F26] bg-[#0B0B0E]/95 p-5 backdrop-blur-xl transition-colors hover:border-[#CCFF00]/40"
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#CCFF00]">
                    [ LIVE JOBS INDEX ]
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-white">
                    No open roles right now.
                  </h3>
                  <p className="mt-1 text-xs text-[#71717A]">
                    New opportunities will appear here as soon as they&apos;re published.
                  </p>
                </motion.a>
              )}

              {/* Card 2: Course Preview Card or Request Card */}
              {heroCourse ? (
                <motion.a
                  href={heroCourse.url}
                  initial={{ opacity: 0, y: 24, rotate: 2 }}
                  animate={{
                    opacity: 1,
                    y: [0, 6, 0],
                    rotate: 1.4,
                  }}
                  transition={{
                    opacity: { duration: 0.6, delay: 0.34 },
                    y: { duration: 6.2, repeat: Infinity, ease: "easeInOut", delay: 0.4 },
                  }}
                  whileHover={{ rotate: 0, scale: 1.02 }}
                  className="group ml-4 sm:ml-7 block rounded-2xl border border-[#232329] bg-[#16161B]/95 p-4 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.65)] transition-colors hover:border-[#CCFF00]/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                      <BookOpen className="h-3 w-3" />
                      Skill Track
                    </span>
                    <span className="font-mono text-[10px] text-[#A1A1AA]">
                      {heroCourse.duration} &bull; {heroCourse.pricing}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-white group-hover:text-[#CCFF00] transition-colors">
                    {heroCourse.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#71717A]">
                    <span>{heroCourse.provider}</span>
                    <span className="font-semibold text-[#CCFF00]">Explore course &rarr;</span>
                  </div>
                </motion.a>
              ) : (
                <motion.a
                  href={urls.request}
                  initial={{ opacity: 0, y: 24, rotate: 2 }}
                  animate={{ opacity: 1, y: 0, rotate: 1.4 }}
                  whileHover={{ rotate: 0, scale: 1.02 }}
                  className="group ml-4 sm:ml-7 block rounded-2xl border border-[#1F1F26] bg-[#0B0B0E]/95 p-5 backdrop-blur-xl transition-colors hover:border-[#CCFF00]/40"
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                    [ SKILL TRACKS ]
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-white">
                    No courses published yet.
                  </h3>
                  <span className="mt-2 inline-block text-xs font-bold text-[#CCFF00]">
                    Request a course &rarr;
                  </span>
                </motion.a>
              )}

              {/* Card 3: Internship Preview Card or Request Card */}
              {heroIntern ? (
                <motion.a
                  href={heroIntern.url}
                  initial={{ opacity: 0, y: 24, rotate: -1 }}
                  animate={{
                    opacity: 1,
                    y: [0, -5, 0],
                    rotate: -0.9,
                  }}
                  transition={{
                    opacity: { duration: 0.6, delay: 0.46 },
                    y: { duration: 5.8, repeat: Infinity, ease: "easeInOut", delay: 0.8 },
                  }}
                  whileHover={{ rotate: 0, scale: 1.02 }}
                  className="group mr-3 sm:mr-6 block rounded-2xl border border-[#232329] bg-[#0E0E11]/95 p-4 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] transition-colors hover:border-[#CCFF00]/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                      <GraduationCap className="h-3.5 w-3.5 text-[#CCFF00]" />
                      Paid Internship
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#CCFF00]">
                      <Sparkles className="h-3 w-3" />
                      {heroIntern.stipend}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-white group-hover:text-[#CCFF00] transition-colors">
                    {heroIntern.title}
                  </h3>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-[#71717A]">
                    <span>{heroIntern.company}</span>
                    <span>&bull;</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {heroIntern.location}
                    </span>
                  </div>
                </motion.a>
              ) : (
                <motion.a
                  href={urls.request}
                  initial={{ opacity: 0, y: 24, rotate: -1 }}
                  animate={{ opacity: 1, y: 0, rotate: -0.9 }}
                  whileHover={{ rotate: 0, scale: 1.02 }}
                  className="group mr-3 sm:mr-6 block rounded-2xl border border-[#1F1F26] bg-[#0B0B0E]/95 p-5 backdrop-blur-xl transition-colors hover:border-[#CCFF00]/40"
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#A1A1AA]">
                    [ INTERNSHIPS ]
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-white">
                    No internships open right now.
                  </h3>
                  <span className="mt-2 inline-block text-xs font-bold text-[#CCFF00]">
                    Request an internship &rarr;
                  </span>
                </motion.a>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
