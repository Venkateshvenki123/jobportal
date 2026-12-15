import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Check, Loader2, Quote, Star } from "lucide-react";

function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : "";
}

export default function SocialAndFooter({ testimonials = [], urls, csrfToken }) {
  const [activeQuote, setActiveQuote] = useState(0);
  const [email, setEmail] = useState("");
  const [subscribeState, setSubscribeState] = useState("idle"); // idle | loading | success | error
  const [subscribeMsg, setSubscribeMsg] = useState("");

  const footerWordmarkRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: footerWordmarkRef,
    offset: ["start end", "end end"],
  });
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [36, 0]);
  const wordmarkOpacity = useTransform(scrollYProgress, [0, 0.7, 1], [0.45, 0.85, 1]);

  const hasTestimonials = Array.isArray(testimonials) && testimonials.length > 0;
  const currentTestimonial = hasTestimonials
    ? testimonials[activeQuote % testimonials.length]
    : null;

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribeState("loading");
    setSubscribeMsg("");

    try {
      const token = csrfToken || getCookie("csrftoken");
      const formData = new FormData();
      formData.append("email", email.trim());
      if (token) formData.append("csrfmiddlewaretoken", token);

      const response = await fetch(urls.newsletter, {
        method: "POST",
        body: formData,
        credentials: "same-origin",
        headers: token ? { "X-CSRFToken": token } : {},
      });

      if (response.ok) {
        setSubscribeState("success");
        setSubscribeMsg("Subscribed! Watch your inbox for curated openings.");
        setEmail("");
      } else {
        setSubscribeState("error");
        setSubscribeMsg("Please enter a valid email address.");
      }
    } catch {
      setSubscribeState("error");
      setSubscribeMsg("Unable to subscribe right now. Please try again.");
    }
  };

  return (
    <>
      {/* 9. "In their words." (Hidden cleanly when 0 DB testimonials exist) */}
      {hasTestimonials && currentTestimonial && (
      <section className="border-t border-[#232329] py-16 sm:py-20" aria-labelledby="testimonials-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#CCFF00]">
                [ COMMUNITY OUTCOMES ]
              </span>
              <h2
                id="testimonials-heading"
                className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
              >
                In their words.
              </h2>
            </div>
          </div>

          <div className="mx-auto max-w-5xl rounded-2xl border border-[#232329] bg-[#0E0E11] p-6 sm:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeQuote}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 items-center gap-8 md:grid-cols-12"
              >
                {/* Quote Text Left (8 cols) */}
                <div className="md:col-span-8">
                  <Quote className="h-6 w-6 text-[#CCFF00]/70" />
                  <p className="mt-4 text-lg font-medium leading-relaxed text-white sm:text-xl">
                    &ldquo;{currentTestimonial.quote}&rdquo;
                  </p>
                </div>

                {/* Author Avatar + Role + Rating Right (4 cols) */}
                <div className="flex flex-row items-center gap-4 border-t border-[#232329] pt-5 md:col-span-4 md:flex-col md:items-start md:border-l md:border-t-0 md:pl-8 md:pt-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#CCFF00]/40 bg-[#16161B] font-mono text-sm font-bold text-[#CCFF00]">
                    {currentTestimonial.initials}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {currentTestimonial.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#A1A1AA]">
                      {currentTestimonial.role}
                    </p>
                    <div className="mt-2.5 flex items-center gap-1 text-[#CCFF00]">
                      {Array.from({ length: currentTestimonial.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Pagination Dots */}
          <div className="mt-5 flex items-center justify-center gap-2">
            {testimonials.map((t, idx) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setActiveQuote(idx)}
                aria-label={`View quote by ${t.name}`}
                className={`h-2 rounded-full transition-all ${
                  activeQuote === idx
                    ? "w-7 bg-[#CCFF00]"
                    : "w-2 bg-[#232329] hover:bg-[#71717A]"
                }`}
              />
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 10. "Never Miss an Opportunity." (Split Newsletter Band) */}
      <section
        id="newsletter"
        className="border-t border-[#232329] bg-[#0E0E11]/60 py-14 sm:py-16"
        aria-labelledby="newsletter-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#CCFF00]">
                [ WEEKLY DISPATCH ]
              </span>
              <h2
                id="newsletter-heading"
                className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
              >
                Never Miss an Opportunity.
              </h2>
              <p className="mt-2 text-sm text-[#A1A1AA]">
                Receive vetted engineering jobs, free skill roadmaps, and open
                internships delivered directly—no noise or spam.
              </p>
            </div>

            <div className="w-full max-w-md">
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="email"
                  name="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  aria-label="Email address"
                  className="flex-1 rounded-full border border-[#232329] bg-[#050505] px-5 py-3 text-sm text-white placeholder-[#71717A] transition focus:border-[#CCFF00] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={subscribeState === "loading"}
                  className="lime-shimmer inline-flex items-center justify-center gap-2 rounded-full bg-[#CCFF00] px-6 py-3 text-sm font-bold text-[#050505] transition hover:brightness-105 disabled:opacity-75"
                >
                  {subscribeState === "loading" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending</span>
                    </>
                  ) : subscribeState === "success" ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Subscribed</span>
                    </>
                  ) : (
                    <span>Subscribe</span>
                  )}
                </button>
              </form>
              {subscribeMsg && (
                <p
                  className={`mt-2 text-xs font-medium ${
                    subscribeState === "error" ? "text-rose-400" : "text-[#CCFF00]"
                  }`}
                >
                  {subscribeMsg}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 11. Multi-Column Footer + Oversized Lime Wordmark */}
      <footer className="border-t border-[#232329] bg-[#050505] pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 pb-14 md:grid-cols-12">
            {/* Brand Blurb Left */}
            <div className="md:col-span-4">
              <a href={urls.home} className="inline-flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#CCFF00] font-mono text-xs font-black text-[#050505]">
                  //
                </span>
                <span className="font-mono text-base font-bold text-white">
                  career<span className="text-[#CCFF00]">/</span>hub
                </span>
              </a>
              <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#71717A]">
                All-in-one career discovery workspace connecting builders and
                learners to direct tech openings, skill tracks, and audited
                resources.
              </p>
              <p className="mt-5 font-mono text-[11px] text-[#71717A]">
                &copy; {new Date().getFullYear()} CareerPortal. All rights reserved.
              </p>
            </div>

            {/* 4 Clean Navigation Link Columns Right */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 md:col-span-8">
              <div>
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                  Opportunities
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-xs text-[#A1A1AA]">
                  <li>
                    <a href={urls.jobs} className="hover:text-[#CCFF00] transition-colors">
                      All Jobs
                    </a>
                  </li>
                  <li>
                    <a
                      href={`${urls.jobs}?work_mode=remote`}
                      className="hover:text-[#CCFF00] transition-colors"
                    >
                      Remote Roles
                    </a>
                  </li>
                  <li>
                    <a href={urls.internships} className="hover:text-[#CCFF00] transition-colors">
                      Internships
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                  Learning
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-xs text-[#A1A1AA]">
                  <li>
                    <a href={urls.courses} className="hover:text-[#CCFF00] transition-colors">
                      All Courses
                    </a>
                  </li>
                  <li>
                    <a
                      href={`${urls.courses}?price_type=free`}
                      className="hover:text-[#CCFF00] transition-colors"
                    >
                      Free Tracks
                    </a>
                  </li>
                  <li>
                    <a href={urls.roadmap_resources} className="hover:text-[#CCFF00] transition-colors">
                      Roadmaps
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                  Archive
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-xs text-[#A1A1AA]">
                  <li>
                    <a href={urls.resume_resources} className="hover:text-[#CCFF00] transition-colors">
                      Resume Guides
                    </a>
                  </li>
                  <li>
                    <a href={urls.interview_resources} className="hover:text-[#CCFF00] transition-colors">
                      Interview Prep
                    </a>
                  </li>
                  <li>
                    <a href={urls.resources} className="hover:text-[#CCFF00] transition-colors">
                      Resource Hub
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                  Platform
                </h3>
                <ul className="mt-3.5 space-y-2.5 text-xs text-[#A1A1AA]">
                  <li>
                    <a href="/about/" className="hover:text-[#CCFF00] transition-colors">
                      About us
                    </a>
                  </li>
                  <li>
                    <a href="/contact/" className="hover:text-[#CCFF00] transition-colors">
                      Contact
                    </a>
                  </li>
                  <li>
                    <a href={urls.request} className="hover:text-[#CCFF00] transition-colors">
                      Request Track
                    </a>
                  </li>
                  <li>
                    <a href={urls.search} className="hover:text-[#CCFF00] transition-colors">
                      Global Search
                    </a>
                  </li>
                  <li>
                    <a href="/sitemap.xml" className="hover:text-[#CCFF00] transition-colors">
                      Sitemap
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Edge-to-Edge Oversized Electric Lime Wordmark */}
        <div
          ref={footerWordmarkRef}
          className="overflow-hidden border-t border-[#232329]/70 pt-4 pb-2 select-none"
        >
          <motion.div
            style={{ y: wordmarkY, opacity: wordmarkOpacity }}
            className="mx-auto w-full text-center font-extrabold tracking-[-0.06em] text-[#CCFF00] leading-[0.82] drop-shadow-[0_0_45px_rgba(204,255,0,0.22)]"
          >
            <span className="block text-[17.5vw] whitespace-nowrap">
              career/hub
            </span>
          </motion.div>
        </div>
      </footer>
    </>
  );
}
