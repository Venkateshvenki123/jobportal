import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  BookOpen,
  Briefcase,
  ChevronDown,
  FileText,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  PanelLeft,
  Plus,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { adminFetch } from "./adminApi";
import AdminOverviewView from "./AdminOverviewView";
import {
  ManageCoursesView,
  ManageInternshipsView,
  ManageJobsView,
  ManageResourcesView,
} from "./AdminCatalogViews";
import {
  AdminSettingsView,
  UserRequestsView,
  UsersSubscribersView,
} from "./AdminCommunityViews";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "courses", label: "Manage Courses", icon: BookOpen },
  { id: "jobs", label: "Manage Jobs", icon: Briefcase },
  { id: "internships", label: "Manage Internships", icon: GraduationCap },
  { id: "resources", label: "Career Resources", icon: FileText },
  { id: "requests", label: "User Requests", icon: Inbox },
  { id: "subscribers", label: "Users & Subscribers", icon: Users },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function AdminPortalApp({
  adminBase,
  csrfToken,
  logoutUrl,
  username,
  userEmail,
}) {
  const [activeView, setActiveView] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [overview, setOverview] = useState(null);
  const [globalSearch, setGlobalSearch] = useState("");
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Signals to trigger Slide-Over Add Drawers via Quick Add or Request Prefill
  const [courseTrigger, setCourseTrigger] = useState(null);
  const [jobTrigger, setJobTrigger] = useState(null);
  const [internshipTrigger, setInternshipTrigger] = useState(null);
  const [resourceTrigger, setResourceTrigger] = useState(null);

  const notify = useCallback((message, isError = false) => {
    setToast({ id: Date.now(), message, isError });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const loadOverview = useCallback(async () => {
    try {
      const data = await adminFetch(`${adminBase}api/overview/`, {}, csrfToken);
      setOverview(data);
    } catch (err) {
      notify(err.message, true);
    }
  }, [adminBase, csrfToken, notify]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const pendingCount = overview?.kpis?.pending_requests || 0;
  const initials = (username || "AD")
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("") || "AD";

  const handleQuickAdd = (type) => {
    setQuickAddOpen(false);
    const stamp = { ts: Date.now(), prefill: null };
    if (type === "course") {
      setActiveView("courses");
      setCourseTrigger(stamp);
    } else if (type === "job") {
      setActiveView("jobs");
      setJobTrigger(stamp);
    } else if (type === "internship") {
      setActiveView("internships");
      setInternshipTrigger(stamp);
    } else if (type === "resource") {
      setActiveView("resources");
      setResourceTrigger(stamp);
    }
  };

  const handleCreateDraftFromRequest = (reqItem) => {
    const stamp = Date.now();
    if (reqItem.request_type === "Internship") {
      setActiveView("internships");
      setInternshipTrigger({
        ts: stamp,
        prefill: {
          title: reqItem.title,
          category: reqItem.program_type || "Internship Opportunity",
          work_mode: reqItem.learning_mode || "Remote",
          duration: reqItem.preferred_duration || "3 Months",
          description: reqItem.additional_requirements || "",
          status: "Draft",
        },
      });
    } else {
      setActiveView("courses");
      setCourseTrigger({
        ts: stamp,
        prefill: {
          title: reqItem.title,
          category: reqItem.program_type || "Technical Course",
          level: reqItem.skill_level || "Beginner",
          duration: reqItem.preferred_duration || "6 Weeks",
          description: reqItem.additional_requirements || "",
          status: "Draft",
        },
      });
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050505] text-white">
      {/* Collapsible Left Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 228 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="sticky top-0 flex h-screen shrink-0 flex-col justify-between border-r border-[#1F1F26] bg-[#0B0B0E] py-4"
      >
        <div>
          {/* Sidebar Brand Header + Collapse Toggle */}
          <div className="flex items-center justify-between px-4 pb-4 border-b border-[#1F1F26]">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#CCFF00] bg-[#CCFF00]/10">
                <span className="h-2.5 w-2.5 rounded-full bg-[#CCFF00]" />
              </span>
              {!collapsed && (
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-white whitespace-nowrap">
                  ADMIN
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Toggle sidebar"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#1F1F26] bg-[#141418] text-[#A1A1AA] hover:text-white"
            >
              <PanelLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* 8 Nav Items */}
          <nav className="mt-4 space-y-1 px-2" aria-label="Admin sections">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`relative flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                    isActive
                      ? "bg-[#121216] text-white"
                      : "text-[#A1A1AA] hover:bg-[#121216]/60 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-nav-bar"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#CCFF00]"
                    />
                  )}
                  <span className="flex items-center gap-3 overflow-hidden">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-[#CCFF00]" : "text-[#71717A]"
                      }`}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && item.id === "requests" && pendingCount > 0 && (
                    <span className="rounded-full bg-[#CCFF00] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#050505] tabular-nums">
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Pinned Logout */}
        <div className="border-t border-[#1F1F26] px-2 pt-3">
          <form method="post" action={logoutUrl}>
            <input type="hidden" name="csrfmiddlewaretoken" value={csrfToken} />
            <button
              type="submit"
              title="Logout"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold text-[#A1A1AA] transition hover:bg-rose-950/30 hover:text-rose-300"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Logout</span>}
            </button>
          </form>
        </div>
      </motion.aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Command Header */}
        <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-[#1F1F26] bg-[#050505]/90 px-6 py-3.5 backdrop-blur-xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setActiveView("requests");
            }}
            className="relative w-full max-w-md"
          >
            <Search className="pointer-events-none absolute left-3.5 top-2.5 h-3.5 w-3.5 text-[#71717A]" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                if (e.target.value.trim()) setActiveView("requests");
              }}
              placeholder="Search requests by name or topic..."
              className="w-full rounded-xl border border-[#1F1F26] bg-[#0B0B0E] py-2 pl-9 pr-4 text-xs text-white placeholder-[#71717A] focus:border-[#CCFF00]/60 focus:outline-none"
            />
          </form>

          <div className="flex items-center gap-3">
            {/* Electric Lime + Quick Add Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setQuickAddOpen((p) => !p);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#CCFF00] px-4 py-2 text-xs font-bold text-[#050505] transition hover:brightness-105"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Quick Add</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              <AnimatePresence>
                {quickAddOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 400, damping: 28 }}
                    className="absolute right-0 mt-2 w-48 rounded-xl border border-[#1F1F26] bg-[#0B0B0E] p-1.5 shadow-2xl"
                  >
                    {[
                      { id: "course", label: "Course", icon: BookOpen },
                      { id: "job", label: "Job", icon: Briefcase },
                      { id: "internship", label: "Internship", icon: GraduationCap },
                      { id: "resource", label: "Career Resource", icon: FileText },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleQuickAdd(opt.id)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#D4D4D8] hover:bg-[#141418] hover:text-[#CCFF00]"
                      >
                        <opt.icon className="h-3.5 w-3.5" />
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setQuickAddOpen(false);
                }}
                aria-label="Incoming request notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#1F1F26] bg-[#0B0B0E] text-[#A1A1AA] hover:text-white"
              >
                <Bell className="h-4 w-4" />
                {pendingCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#CCFF00]" />
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-4 shadow-2xl"
                  >
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CCFF00]">
                      INCOMING REQUESTS
                    </p>
                    <div className="mt-3 space-y-2">
                      {(overview?.notifications || []).length === 0 ? (
                        <p className="text-xs text-[#71717A]">All caught up.</p>
                      ) : (
                        (overview?.notifications || []).slice(0, 4).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              setGlobalSearch(n.tracking_code);
                              setActiveView("requests");
                            }}
                            className="block w-full rounded-xl border border-[#1F1F26] bg-[#070709] p-2.5 text-left hover:border-[#CCFF00]/40"
                          >
                            <p className="truncate text-xs font-bold text-white">
                              {n.title}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] text-[#71717A]">
                              {n.full_name} &bull; {n.tracking_code}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Circular Electric Lime Admin Avatar */}
            <div
              title={userEmail || username}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#CCFF00] font-mono text-xs font-bold text-[#050505]"
            >
              {initials}
            </div>
          </div>
        </header>

        {/* Active Admin View */}
        <main className="flex-1 p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {activeView === "overview" && (
                <AdminOverviewView
                  overview={overview}
                  onNavigate={setActiveView}
                />
              )}
              {activeView === "courses" && (
                <ManageCoursesView
                  adminBase={adminBase}
                  csrfToken={csrfToken}
                  notify={notify}
                  onMutated={loadOverview}
                  externalTrigger={courseTrigger}
                />
              )}
              {activeView === "jobs" && (
                <ManageJobsView
                  adminBase={adminBase}
                  csrfToken={csrfToken}
                  notify={notify}
                  onMutated={loadOverview}
                  externalTrigger={jobTrigger}
                />
              )}
              {activeView === "internships" && (
                <ManageInternshipsView
                  adminBase={adminBase}
                  csrfToken={csrfToken}
                  notify={notify}
                  onMutated={loadOverview}
                  externalTrigger={internshipTrigger}
                />
              )}
              {activeView === "resources" && (
                <ManageResourcesView
                  adminBase={adminBase}
                  csrfToken={csrfToken}
                  notify={notify}
                  onMutated={loadOverview}
                  externalTrigger={resourceTrigger}
                />
              )}
              {activeView === "requests" && (
                <UserRequestsView
                  adminBase={adminBase}
                  csrfToken={csrfToken}
                  notify={notify}
                  onMutated={loadOverview}
                  globalSearchQuery={globalSearch}
                  onCreateDraftFromRequest={handleCreateDraftFromRequest}
                />
              )}
              {activeView === "subscribers" && (
                <UsersSubscribersView
                  adminBase={adminBase}
                  csrfToken={csrfToken}
                  notify={notify}
                />
              )}
              {activeView === "settings" && (
                <AdminSettingsView
                  adminBase={adminBase}
                  csrfToken={csrfToken}
                  notify={notify}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Dark Toast Alert */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`fixed bottom-6 right-6 z-[110] rounded-xl border px-4 py-3 text-xs font-bold shadow-2xl ${
              toast.isError
                ? "border-rose-500/40 bg-rose-950/90 text-rose-200"
                : "border-[#CCFF00]/45 bg-[#101407] text-[#CCFF00]"
            }`}
            role="status"
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
