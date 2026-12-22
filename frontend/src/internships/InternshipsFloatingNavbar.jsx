import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Command, Menu, Search, Sparkles, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", href: "/", key: "home" },
  { label: "Jobs", href: "/jobs/", key: "jobs" },
  { label: "Courses", href: "/courses/", key: "courses" },
  { label: "Internships", href: "/internships/", key: "internships" },
  { label: "Resources", href: "/career-resources/", key: "resources" },
  { label: "About Us", href: "/about/", key: "about" },
  { label: "Contact", href: "/contact/", key: "contact" },
];

export default function InternshipsFloatingNavbar({ urls }) {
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
      ? `${urls.internships}?q=${encodeURIComponent(q)}`
      : urls.internships;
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
          {/* Left: Electric Lime rounded-square geometric star icon + career/hub */}
          <a
            href={urls.home}
            className="group flex items-center gap-2.5 pl-1 pr-2 shrink-0"
            aria-label="career/hub Home"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#CCFF00] text-[#050505] transition-transform duration-300 group-hover:rotate-12">
              <Sparkles className="h-3.5 w-3.5 fill-current" />
            </span>
            <span className="font-mono text-sm font-bold tracking-tight text-white">
              career<span className="text-[#CCFF00]">/</span>hub
            </span>
          </a>

          {/* Center: Navigation links with layoutId active highlight on Internships */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Internships Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isInternships = item.key === "internships";
              return (
                <a
                  key={item.key}
                  href={item.href}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    isInternships
                      ? "text-[#CCFF00]"
                      : "text-[#A1A1AA] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {isInternships && (
                    <motion.span
                      layoutId="internships-nav-pill"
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
              aria-label="Search internships"
            >
              <Search className="h-3.5 w-3.5 text-[#71717A]" />
              <span>Search</span>
              <kbd className="inline-flex items-center gap-0.5 rounded border border-[#27272F] bg-[#0B0B0E] px-1.5 py-0.5 font-mono text-[10px] text-[#71717A]">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            <a
              href="/request/"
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
                      item.key === "internships"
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
                  href="/request/"
                  className="flex-1 rounded-full bg-[#CCFF00] py-2 text-center text-xs font-bold text-[#050505]"
                >
                  Request Course / Internship
                </a>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Command Palette Search Modal */}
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
                  placeholder="Search internships by role, company, or duration..."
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
                  Quick Filters:
                </span>
                {[
                  { label: "Remote Only", href: `${urls.internships}?work_mode=remote` },
                  { label: "3 Months", href: `${urls.internships}?duration=3+Months` },
                  { label: "Featured Programs", href: `${urls.internships}?featured=true` },
                ].map((quick) => (
                  <a
                    key={quick.label}
                    href={quick.href}
                    className="rounded-full border border-[#27272F] bg-[#18181D] px-3 py-1 text-[11px] text-[#A1A1AA] transition hover:border-[#CCFF00]/50 hover:text-[#CCFF00]"
                  >
                    {quick.label}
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
