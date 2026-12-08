import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Command, Menu, Search, Sparkles, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", href: "/", key: "home" },
  { label: "Jobs", href: "/jobs/", key: "jobs" },
  { label: "Courses", href: "/courses/", key: "courses" },
  { label: "Internships", href: "/internships/", key: "internships" },
  { label: "Resources", href: "/career-resources/", key: "resources" },
  { label: "About", href: "/about/", key: "about" },
  { label: "Contact", href: "/contact/", key: "contact" },
];

export const PATHWISE_DEFAULT_URLS = {
  home: "/",
  jobs: "/jobs/",
  courses: "/courses/",
  internships: "/internships/",
  resources: "/career-resources/",
  about: "/about/",
  contact: "/contact/",
  request: "/request/",
  search: "/search/",
};

export function PathwiseNavbar({
  activeKey = "resources",
  urls = PATHWISE_DEFAULT_URLS,
  brand = "pathwise",
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modalQuery, setModalQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (event.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleModalSubmit = (e) => {
    e.preventDefault();
    const q = modalQuery.trim();
    window.location.href = q
      ? `${urls.search}?q=${encodeURIComponent(q)}`
      : urls.search;
  };

  return (
    <>
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="sticky top-4 z-50 mx-auto w-full max-w-7xl px-4 sm:px-6"
      >
        <div className="flex items-center justify-between rounded-full border border-white/10 bg-[#0B0B0E]/90 px-3 py-2 backdrop-blur-xl shadow-[0_14px_45px_rgba(0,0,0,0.65)]">
          {/* Left: Brand Icon + pathwise. or career/hub */}
          <a
            href={urls.home}
            className="group flex items-center gap-2.5 pl-1 pr-2 shrink-0"
            aria-label={brand === "careerhub" ? "career/hub Home" : "pathwise. Home"}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#CCFF00] text-[#050505] transition-transform duration-300 group-hover:rotate-12">
              <Sparkles className="h-3.5 w-3.5 fill-current" />
            </span>
            {brand === "careerhub" ? (
              <span className="font-mono text-sm font-bold tracking-tight text-white">
                career<span className="text-[#CCFF00]">/</span>hub
              </span>
            ) : (
              <span className="text-sm font-bold tracking-tight text-white">
                pathwise<span className="text-[#CCFF00]">.</span>
              </span>
            )}
          </a>

          {/* Center Nav Links with layoutId="nav-pill" */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Site Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = item.key === activeKey;
              return (
                <a
                  key={item.key}
                  href={item.href}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    isActive
                      ? "text-[#CCFF00]"
                      : "text-[#A1A1AA] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full border border-[#CCFF00]/30 bg-[#CCFF00]/10"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Right: Search (⌘ K) dark pill trigger + Lime CTA */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#1F1F26] bg-[#141418] px-3.5 py-1.5 text-xs text-[#A1A1AA] transition hover:border-white/20 hover:text-white"
              aria-label="Search site"
            >
              <Search className="h-3.5 w-3.5 text-[#71717A]" />
              <span>Search</span>
              <kbd className="inline-flex items-center gap-0.5 rounded border border-[#27272F] bg-[#0B0B0E] px-1.5 py-0.5 font-mono text-[10px] text-[#71717A]">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            <a
              href={urls.request || "/request/"}
              className="lime-shimmer inline-flex items-center gap-1.5 rounded-full bg-[#CCFF00] px-4 py-1.5 text-xs font-bold text-[#050505] shadow-[0_0_20px_rgba(204,255,0,0.16)] transition hover:scale-[1.03] hover:shadow-[0_0_28px_rgba(204,255,0,0.34)] active:scale-[0.97]"
            >
              <span>Request Course / Internship</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle Menu"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1F1F26] bg-[#141418] text-[#A1A1AA] hover:text-white sm:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="mt-2 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E]/95 p-4 backdrop-blur-xl sm:hidden"
            >
              <div className="flex flex-col space-y-1.5">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.key}
                    href={item.href}
                    className={`rounded-xl px-3 py-2 text-sm font-bold ${
                      item.key === activeKey
                        ? "border border-[#CCFF00]/30 bg-[#CCFF00]/10 text-[#CCFF00]"
                        : "text-[#A1A1AA] hover:bg-[#141418] hover:text-white"
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
              </div>
              <div className="mt-3 flex gap-2 border-t border-[#1F1F26] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setSearchOpen(true);
                  }}
                  className="flex-1 rounded-full border border-[#1F1F26] bg-[#141418] py-2 text-xs text-[#A1A1AA]"
                >
                  Search (⌘ K)
                </button>
                <a
                  href={urls.request || "/request/"}
                  className="flex-1 rounded-full bg-[#CCFF00] py-2 text-center text-xs font-bold text-[#050505]"
                >
                  Request Course / Internship
                </a>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Command Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-start justify-center bg-black/75 px-4 pt-24 backdrop-blur-md"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
            >
              <form
                onSubmit={handleModalSubmit}
                className="flex items-center gap-3 border-b border-[#1F1F26] px-4 py-3.5"
              >
                <Search className="h-4 w-4 text-[#CCFF00] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={modalQuery}
                  onChange={(e) => setModalQuery(e.target.value)}
                  placeholder="Search jobs, courses, internships, or resources..."
                  className="w-full bg-transparent text-sm text-white placeholder-[#71717A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="rounded border border-[#27272F] bg-[#18181D] px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA] hover:text-white"
                >
                  ESC
                </button>
              </form>
              <div className="flex flex-wrap items-center gap-2 p-4">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#71717A]">
                  Jump to:
                </span>
                {[
                  { label: "Jobs", href: urls.jobs },
                  { label: "Courses", href: urls.courses },
                  { label: "Internships", href: urls.internships },
                  { label: "Resources", href: urls.resources },
                  { label: "About Us", href: urls.about },
                  { label: "Contact", href: urls.contact },
                ].map((dest) => (
                  <a
                    key={dest.label}
                    href={dest.href}
                    className="rounded-full border border-[#27272F] bg-[#18181D] px-3 py-1 text-[11px] text-[#A1A1AA] transition hover:border-[#CCFF00]/50 hover:text-[#CCFF00]"
                  >
                    {dest.label}
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function PathwiseFooter({ urls = PATHWISE_DEFAULT_URLS }) {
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
          {/* Column 1: Lime star icon + pathwise. + 2-line tagline */}
          <div className="lg:col-span-5">
            <a href={urls.home} className="inline-flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#CCFF00] text-[#050505]">
                <Sparkles className="h-3.5 w-3.5 fill-current" />
              </span>
              <span className="text-base font-bold tracking-tight text-white">
                pathwise<span className="text-[#CCFF00]">.</span>
              </span>
            </a>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#71717A]">
              Curated roles, skill courses, and career toolkits built to help
              you move forward with clarity.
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
                <a href={urls.request || "/request/"} className="hover:text-[#CCFF00] transition-colors">
                  Request track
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
          <p className="tabular-nums">&copy; 2026 CareerPortal. All rights reserved.</p>
          <p className="font-mono text-[11px] text-[#A1A1AA]">
            Dream big. Start small. Keep going. <span className="text-[#CCFF00]">*</span>
          </p>
        </div>
      </div>
    </motion.footer>
  );
}
