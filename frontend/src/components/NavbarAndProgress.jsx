import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Command, Menu, Search, Sparkles, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "/", key: "home" },
  { label: "Jobs", href: "/jobs/", key: "jobs" },
  { label: "Courses", href: "/courses/", key: "courses" },
  { label: "Internships", href: "/internships/", key: "internships" },
  { label: "Resources", href: "/career-resources/", key: "resources" },
  { label: "About", href: "/request/", key: "about" },
  { label: "Contact", href: "#newsletter", key: "contact" },
];

export default function NavbarAndProgress({ urls }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  const [activeNav, setActiveNav] = useState("home");
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modalQuery, setModalQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchModalOpen((prev) => !prev);
      } else if (event.key === "Escape") {
        setSearchModalOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleModalSearch = (e) => {
    e.preventDefault();
    const q = modalQuery.trim();
    window.location.href = q
      ? `${urls.search}?q=${encodeURIComponent(q)}`
      : urls.search;
  };

  return (
    <>
      {/* Top 2px Electric Lime Scroll Progress Bar */}
      <motion.div
        style={{ scaleX, transformOrigin: "0% 50%" }}
        className="fixed top-0 left-0 right-0 z-[70] h-[2px] bg-[#CCFF00] pointer-events-none shadow-[0_0_12px_rgba(204,255,0,0.75)]"
        aria-hidden="true"
      />

      {/* Sticky Centered Floating Dark-Glass Pill Navbar */}
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="sticky top-4 z-50 mx-auto w-full max-w-6xl px-4 sm:px-6"
      >
        <div className="flex items-center justify-between rounded-full border border-white/10 bg-[#0E0E11]/85 px-3 py-2 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.55)]">
          {/* Left: Lime Geometric Icon + career/hub */}
          <a
            href={urls.home}
            className="group flex items-center gap-2.5 pl-1.5 pr-2 shrink-0"
            aria-label="career/hub Home"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#CCFF00] text-[#050505] transition-transform duration-300 group-hover:rotate-12">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z" />
                <circle cx="12" cy="12" r="2.2" fill="currentColor" />
              </svg>
            </span>
            <span className="font-mono text-sm font-bold tracking-tight text-white">
              career<span className="text-[#CCFF00]">/</span>hub
            </span>
          </a>

          {/* Center: Navigation Links with Framer Motion layoutId Active Lime Pill */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Primary Navigation"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeNav === item.key;
              return (
                <a
                  key={item.key}
                  href={item.href}
                  onMouseEnter={() => setActiveNav(item.key)}
                  onMouseLeave={() => setActiveNav("home")}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "text-[#050505]"
                      : "text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#CCFF00] -z-10"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Right: Search (Cmd + K) Pill Trigger + Link + Electric Lime CTA Pill */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#232329] bg-[#16161B] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] transition hover:border-white/20 hover:text-white"
              aria-label="Open Command Search"
            >
              <Search className="h-3.5 w-3.5 text-[#71717A]" />
              <span className="hidden md:inline">Search</span>
              <kbd className="inline-flex items-center gap-0.5 rounded-md border border-[#232329] bg-[#0E0E11] px-1.5 py-0.5 font-mono text-[10px] text-[#71717A]">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            <a
              href={urls.resources}
              className="hidden xl:inline-flex items-center rounded-full px-2.5 py-1.5 text-xs font-medium text-[#A1A1AA] transition hover:text-white"
            >
              Archive
            </a>

            <a
              href={urls.jobs}
              className="lime-shimmer inline-flex items-center gap-1.5 rounded-full bg-[#CCFF00] px-4 py-1.5 text-xs font-bold text-[#050505] transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              <span>Explore Roles</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            id="mobile-menu-btn"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label="Toggle Menu"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#232329] bg-[#16161B] text-[#A1A1AA] hover:text-white sm:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              id="mobile-menu"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              aria-label="Mobile Navigation"
              className="mt-2 rounded-2xl border border-[#232329] bg-[#0E0E11]/95 p-4 backdrop-blur-xl sm:hidden"
            >
              <div className="flex flex-col space-y-1.5">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.key}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-xl px-3 py-2 text-sm font-semibold ${
                      item.key === "home"
                        ? "bg-[#CCFF00] text-[#050505]"
                        : "text-[#A1A1AA] hover:bg-[#16161B] hover:text-white"
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-[#232329] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSearchModalOpen(true);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#232329] bg-[#16161B] py-2 text-xs font-semibold text-[#A1A1AA]"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>Search (Cmd + K)</span>
                </button>
                <a
                  href={urls.jobs}
                  className="flex-1 rounded-xl bg-[#CCFF00] py-2 text-center text-xs font-bold text-[#050505]"
                >
                  Explore Roles
                </a>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Cmd + K Command Palette Modal */}
      <AnimatePresence>
        {searchModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-start justify-center bg-black/75 px-4 pt-24 backdrop-blur-md"
            onClick={() => setSearchModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -8 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#232329] bg-[#0E0E11] shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
              onClick={(e) => e.stopPropagation()}
            >
              <form
                onSubmit={handleModalSearch}
                className="flex items-center gap-3 border-b border-[#232329] px-4 py-3.5"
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
                  onClick={() => setSearchModalOpen(false)}
                  className="rounded-lg border border-[#232329] bg-[#16161B] px-2 py-1 font-mono text-[10px] text-[#71717A] hover:text-white"
                >
                  ESC
                </button>
              </form>
              <div className="p-4">
                <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                  <Sparkles className="h-3 w-3 text-[#CCFF00]" />
                  <span>Quick Destinations</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "Verified Tech Jobs", href: urls.jobs },
                    { label: "Free Skill Courses", href: urls.courses },
                    { label: "Paid Internships", href: urls.internships },
                    { label: "Resource Archive", href: urls.resources },
                  ].map((dest) => (
                    <a
                      key={dest.label}
                      href={dest.href}
                      className="flex items-center justify-between rounded-xl border border-[#232329] bg-[#16161B]/60 px-3 py-2.5 text-xs font-medium text-[#A1A1AA] transition hover:border-[#CCFF00]/50 hover:text-white"
                    >
                      <span>{dest.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#CCFF00]" />
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
