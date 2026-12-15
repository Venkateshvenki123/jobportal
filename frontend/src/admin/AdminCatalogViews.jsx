import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutGrid,
  List,
  MoreHorizontal,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  BTN_GHOST,
  BTN_LIME,
  CARD_CLASS,
  INPUT_CLASS,
  LABEL_CLASS,
  StatusPill,
  adminFetch,
} from "./adminApi";

function SlideDrawer({ open, title, eyebrow, onClose, children }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex justify-end bg-black/80 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#1F1F26] pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#CCFF00]">
                  {eyebrow}
                </p>
                <h2 className="mt-1 text-xl font-bold text-white">{title}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F1F26] bg-[#141418] text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-6 flex-1">{children}</div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CatalogToolbar({
  title,
  count,
  ctaLabel,
  onAdd,
  search,
  onSearch,
  tabs,
  activeTab,
  onTab,
  tabIdPrefix,
  viewMode,
  onViewMode,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#CCFF00]">
            [ CATALOG MANAGEMENT ]
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">
            {title}{" "}
            <span className="ml-1.5 font-mono text-xs text-[#71717A] tabular-nums">
              ({count})
            </span>
          </h1>
        </div>
        <button type="button" onClick={onAdd} className={BTN_LIME}>
          <Plus className="h-3.5 w-3.5" />
          <span>{ctaLabel}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[210px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#71717A]" />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search..."
              className="w-full rounded-xl border border-[#1E1E24] bg-[#070709] py-2 pl-8 pr-3 text-xs text-white placeholder-[#71717A] focus:border-[#CCFF00]/60 focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-full border border-[#1E1E24] bg-[#070709] p-1">
            {tabs.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onTab(tab)}
                  className={`relative rounded-full px-3.5 py-1 text-[11px] font-bold transition-colors ${
                    active ? "text-[#050505]" : "text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`${tabIdPrefix}-filter-pill`}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#CCFF00]"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-[#1E1E24] bg-[#070709] p-1">
          <button
            type="button"
            onClick={() => onViewMode("table")}
            aria-label="Table view"
            className={`rounded-lg p-1.5 transition ${
              viewMode === "table"
                ? "bg-[#141418] text-[#CCFF00]"
                : "text-[#71717A] hover:text-white"
            }`}
          >
            <List className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onViewMode("grid")}
            aria-label="Grid view"
            className={`rounded-lg p-1.5 transition ${
              viewMode === "grid"
                ? "bg-[#141418] text-[#CCFF00]"
                : "text-[#71717A] hover:text-white"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function RowActionsMenu({ onEdit, onToggleStatus, onDelete, viewUrl }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#1F1F26] bg-[#141418] text-[#A1A1AA] hover:text-white"
        aria-label="Actions"
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>
      {open && (
        <div
          onMouseLeave={() => setOpen(false)}
          className="absolute right-0 z-30 mt-1 w-40 rounded-xl border border-[#1F1F26] bg-[#0B0B0E] p-1.5 shadow-2xl"
        >
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
            className="block w-full rounded-lg px-3 py-1.5 text-left text-xs text-white hover:bg-[#141418]"
          >
            Edit
          </button>
          {onToggleStatus && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onToggleStatus();
              }}
              className="block w-full rounded-lg px-3 py-1.5 text-left text-xs text-[#CCFF00] hover:bg-[#141418]"
            >
              Toggle Status
            </button>
          )}
          {viewUrl && (
            <a
              href={viewUrl}
              target="_blank"
              rel="noreferrer"
              className="block w-full rounded-lg px-3 py-1.5 text-left text-xs text-[#A1A1AA] hover:bg-[#141418] hover:text-white"
            >
              View Live &nearr;
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="block w-full rounded-lg px-3 py-1.5 text-left text-xs text-rose-400 hover:bg-rose-950/30"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   VIEW 2: MANAGE COURSES (with Curriculum Module Builder)
   ============================================================================ */
export function ManageCoursesView({
  adminBase,
  csrfToken,
  notify,
  onMutated,
  externalTrigger,
}) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [viewMode, setViewMode] = useState("table");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    title: "",
    provider: "career/hub",
    category: "Technical Course",
    level: "Beginner",
    duration: "6 Weeks",
    pricing_type: "Free",
    price_text: "Free",
    course_url: "https://careerhub.io/courses/",
    skills_covered: "Python, Projects",
    description: "",
    status: "Published",
    is_featured: false,
    modules: [{ title: "Module 1: Core Foundations", duration: "2 Weeks", lessons: ["Environment setup", "Key concepts"] }],
  };
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    try {
      const data = await adminFetch(`${adminBase}api/courses/`, {}, csrfToken);
      setItems(data.items || []);
    } catch (err) {
      notify(err.message, true);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!externalTrigger) return;
    setEditing(null);
    setForm({ ...emptyForm, ...(externalTrigger.prefill || {}) });
    setDrawerOpen(true);
  }, [externalTrigger]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesTab = filter === "All" || item.status === filter;
      const matchesQ =
        !q ||
        `${item.title} ${item.category} ${item.level} ${item.provider}`
          .toLowerCase()
          .includes(q);
      return matchesTab && matchesQ;
    });
  }, [items, search, filter]);

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      ...emptyForm,
      ...item,
      modules: Array.isArray(item.modules) ? item.modules : [],
    });
    setDrawerOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await adminFetch(
          `${adminBase}api/courses/${editing.id}/`,
          { method: "PATCH", body: JSON.stringify(form) },
          csrfToken
        );
        notify("Course updated.");
      } else {
        await adminFetch(
          `${adminBase}api/courses/`,
          { method: "POST", body: JSON.stringify(form) },
          csrfToken
        );
        notify("Course published to catalog.");
      }
      setDrawerOpen(false);
      await load();
      onMutated();
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item) => {
    const next = item.status === "Published" ? "Draft" : "Published";
    try {
      await adminFetch(
        `${adminBase}api/courses/${item.id}/`,
        { method: "PATCH", body: JSON.stringify({ status: next }) },
        csrfToken
      );
      notify(`Course set to ${next}.`);
      await load();
      onMutated();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleDelete = async (item) => {
    try {
      await adminFetch(
        `${adminBase}api/courses/${item.id}/`,
        { method: "DELETE" },
        csrfToken
      );
      notify("Course deleted.");
      await load();
      onMutated();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const addModule = () => {
    setForm((prev) => ({
      ...prev,
      modules: [
        ...(prev.modules || []),
        {
          title: `Module ${(prev.modules?.length || 0) + 1}`,
          duration: "1 Week",
          lessons: ["Topic overview"],
        },
      ],
    }));
  };

  return (
    <div className="space-y-5">
      <CatalogToolbar
        title="Manage Courses"
        count={filtered.length}
        ctaLabel="+ Add Course"
        onAdd={() => {
          setEditing(null);
          setForm(emptyForm);
          setDrawerOpen(true);
        }}
        search={search}
        onSearch={setSearch}
        tabs={["All", "Published", "Draft"]}
        activeTab={filter}
        onTab={setFilter}
        tabIdPrefix="courses"
        viewMode={viewMode}
        onViewMode={setViewMode}
      />

      {filtered.length === 0 ? (
        <div className={`${CARD_CLASS} p-10 text-center`}>
          <p className="text-sm font-bold text-white">No courses found</p>
          <p className="mt-1 text-xs text-[#71717A]">
            Click + Add Course to create your first live curriculum.
          </p>
        </div>
      ) : viewMode === "table" ? (
        <div className={`${CARD_CLASS} overflow-x-auto`}>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1F1F26] font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                <th className="px-5 py-3.5">TITLE</th>
                <th className="px-4 py-3.5">CATEGORY</th>
                <th className="px-4 py-3.5">LEVEL</th>
                <th className="px-4 py-3.5">MODULES</th>
                <th className="px-4 py-3.5">ACCESS</th>
                <th className="px-4 py-3.5">STATUS</th>
                <th className="px-5 py-3.5 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F26]">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#121216]/70 transition-colors">
                  <td className="px-5 py-3.5 font-bold text-white">{c.title}</td>
                  <td className="px-4 py-3.5 text-[#A1A1AA]">{c.category}</td>
                  <td className="px-4 py-3.5 text-[#A1A1AA]">{c.level}</td>
                  <td className="px-4 py-3.5 font-mono text-[#A1A1AA] tabular-nums">
                    {c.modules_count || 0}
                  </td>
                  <td className="px-4 py-3.5 text-[#D4D4D8]">{c.price_text || c.pricing_type}</td>
                  <td className="px-4 py-3.5">
                    <StatusPill status={c.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <RowActionsMenu
                      onEdit={() => openEdit(c)}
                      onToggleStatus={() => handleToggle(c)}
                      onDelete={() => handleDelete(c)}
                      viewUrl={c.url}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filtered.map((c) => (
              <motion.div
                key={c.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className={`${CARD_CLASS} flex flex-col justify-between p-5`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <StatusPill status={c.status} />
                    <RowActionsMenu
                      onEdit={() => openEdit(c)}
                      onToggleStatus={() => handleToggle(c)}
                      onDelete={() => handleDelete(c)}
                      viewUrl={c.url}
                    />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-white">{c.title}</h3>
                  <p className="mt-1 text-xs text-[#71717A]">
                    {c.category} &bull; {c.level} &bull; {c.modules_count || 0} modules
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#1F1F26] pt-3 text-xs text-[#A1A1AA]">
                  <span>{c.duration}</span>
                  <span className="font-mono text-[#CCFF00]">{c.price_text || c.pricing_type}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <SlideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow={editing ? "EDIT COURSE" : "NEW COURSE"}
        title={editing ? editing.title : "Create Course"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>TITLE</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Full-Stack Django & React"
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>CATEGORY</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>PROVIDER</label>
              <input
                type="text"
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={LABEL_CLASS}>LEVEL</label>
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className={INPUT_CLASS}
              >
                {["Beginner", "Intermediate", "Advanced", "All Levels"].map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>ACCESS</label>
              <select
                value={form.pricing_type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    pricing_type: e.target.value,
                    price_text: e.target.value === "Free" ? "Free" : form.price_text || "Paid",
                  })
                }
                className={INPUT_CLASS}
              >
                <option value="Free">Free</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>STATUS</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={INPUT_CLASS}
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>DURATION</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>COURSE URL</label>
              <input
                type="url"
                value={form.course_url}
                onChange={(e) => setForm({ ...form, course_url: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>DESCRIPTION</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>

          {/* Curriculum Module Builder */}
          <div className="rounded-xl border border-[#1F1F26] bg-[#070709] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#CCFF00]">
                CURRICULUM MODULE BUILDER ({(form.modules || []).length})
              </span>
              <button
                type="button"
                onClick={addModule}
                className="rounded-lg border border-[#1F1F26] bg-[#141418] px-2.5 py-1 text-[11px] font-bold text-[#CCFF00]"
              >
                + Add Module
              </button>
            </div>
            {(form.modules || []).map((mod, idx) => (
              <div key={idx} className="space-y-2 rounded-lg border border-[#1E1E24] bg-[#0B0B0E] p-3">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={mod.title || ""}
                    onChange={(e) => {
                      const next = [...form.modules];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setForm({ ...form, modules: next });
                    }}
                    placeholder="Module title"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    value={mod.duration || ""}
                    onChange={(e) => {
                      const next = [...form.modules];
                      next[idx] = { ...next[idx], duration: e.target.value };
                      setForm({ ...form, modules: next });
                    }}
                    placeholder="Duration"
                    className={`${INPUT_CLASS} max-w-[110px]`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        modules: form.modules.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 text-[#71717A] hover:text-rose-400"
                    aria-label="Remove module"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setDrawerOpen(false)} className={BTN_GHOST}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={BTN_LIME}>
              {saving ? "Saving..." : editing ? "Save Changes" : "Publish Course"}
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}

/* ============================================================================
   VIEW 3: MANAGE JOBS
   ============================================================================ */
export function ManageJobsView({
  adminBase,
  csrfToken,
  notify,
  onMutated,
  externalTrigger,
}) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [viewMode, setViewMode] = useState("table");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    title: "",
    company: "",
    category: "Software Development",
    work_mode: "Remote",
    job_type: "Full Time",
    experience_level: "0-2 Years",
    location: "Remote",
    salary: "Competitive",
    skills: "Python, React, SQL",
    application_url: "https://example.com/apply",
    description: "",
    responsibilities: "",
    requirements: "",
    status: "Published",
    is_featured: false,
  };
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    try {
      const data = await adminFetch(`${adminBase}api/jobs/`, {}, csrfToken);
      setItems(data.items || []);
    } catch (err) {
      notify(err.message, true);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!externalTrigger) return;
    setEditing(null);
    setForm(emptyForm);
    setDrawerOpen(true);
  }, [externalTrigger]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesTab = filter === "All" || item.status === filter;
      const matchesQ =
        !q ||
        `${item.title} ${item.company} ${item.work_mode} ${item.category}`
          .toLowerCase()
          .includes(q);
      return matchesTab && matchesQ;
    });
  }, [items, search, filter]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await adminFetch(
          `${adminBase}api/jobs/${editing.id}/`,
          { method: "PATCH", body: JSON.stringify(form) },
          csrfToken
        );
        notify("Job updated.");
      } else {
        await adminFetch(
          `${adminBase}api/jobs/`,
          { method: "POST", body: JSON.stringify(form) },
          csrfToken
        );
        notify("Job added.");
      }
      setDrawerOpen(false);
      await load();
      onMutated();
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item) => {
    const next = item.status === "Published" ? "Draft" : "Published";
    try {
      await adminFetch(
        `${adminBase}api/jobs/${item.id}/`,
        { method: "PATCH", body: JSON.stringify({ status: next }) },
        csrfToken
      );
      notify(`Job marked ${next}.`);
      await load();
      onMutated();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleDelete = async (item) => {
    try {
      await adminFetch(`${adminBase}api/jobs/${item.id}/`, { method: "DELETE" }, csrfToken);
      notify("Job deleted.");
      await load();
      onMutated();
    } catch (err) {
      notify(err.message, true);
    }
  };

  return (
    <div className="space-y-5">
      <CatalogToolbar
        title="Manage Jobs"
        count={filtered.length}
        ctaLabel="+ Add Job"
        onAdd={() => {
          setEditing(null);
          setForm(emptyForm);
          setDrawerOpen(true);
        }}
        search={search}
        onSearch={setSearch}
        tabs={["All", "Published", "Draft", "Closed"]}
        activeTab={filter}
        onTab={setFilter}
        tabIdPrefix="jobs"
        viewMode={viewMode}
        onViewMode={setViewMode}
      />

      {filtered.length === 0 ? (
        <div className={`${CARD_CLASS} p-10 text-center`}>
          <p className="text-sm font-bold text-white">No jobs found</p>
          <p className="mt-1 text-xs text-[#71717A]">
            Publish a verified opening using + Add Job.
          </p>
        </div>
      ) : viewMode === "table" ? (
        <div className={`${CARD_CLASS} overflow-x-auto`}>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1F1F26] font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                <th className="px-5 py-3.5">TITLE</th>
                <th className="px-4 py-3.5">COMPANY</th>
                <th className="px-4 py-3.5">MODE</th>
                <th className="px-4 py-3.5">FEATURED</th>
                <th className="px-4 py-3.5">POSTED</th>
                <th className="px-4 py-3.5">STATUS</th>
                <th className="px-5 py-3.5 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F26]">
              {filtered.map((j) => (
                <tr key={j.id} className="hover:bg-[#121216]/70 transition-colors">
                  <td className="px-5 py-3.5 font-bold text-white">{j.title}</td>
                  <td className="px-4 py-3.5 text-[#A1A1AA]">{j.company}</td>
                  <td className="px-4 py-3.5 text-[#A1A1AA]">{j.work_mode}</td>
                  <td className="px-4 py-3.5 font-mono text-xs">
                    {j.is_featured ? (
                      <span className="inline-flex items-center gap-1 text-[#CCFF00]">
                        <Star className="h-3 w-3 fill-current" /> Featured
                      </span>
                    ) : (
                      <span className="text-[#71717A]">&mdash;</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-[#71717A] tabular-nums">
                    {j.posted_date}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusPill status={j.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <RowActionsMenu
                      onEdit={() => {
                        setEditing(j);
                        setForm({ ...emptyForm, ...j });
                        setDrawerOpen(true);
                      }}
                      onToggleStatus={() => handleToggle(j)}
                      onDelete={() => handleDelete(j)}
                      viewUrl={j.url}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((j) => (
            <div key={j.id} className={`${CARD_CLASS} flex flex-col justify-between p-5`}>
              <div>
                <div className="flex items-center justify-between">
                  <StatusPill status={j.status} />
                  <RowActionsMenu
                    onEdit={() => {
                      setEditing(j);
                      setForm({ ...emptyForm, ...j });
                      setDrawerOpen(true);
                    }}
                    onToggleStatus={() => handleToggle(j)}
                    onDelete={() => handleDelete(j)}
                    viewUrl={j.url}
                  />
                </div>
                <h3 className="mt-3 text-base font-bold text-white">{j.title}</h3>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  {j.company} &bull; {j.work_mode}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#1F1F26] pt-3 font-mono text-[11px] text-[#71717A]">
                <span>{j.is_featured ? "★ Featured" : j.location}</span>
                <span>{j.posted_date}</span>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      <SlideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow={editing ? "EDIT JOB" : "NEW JOB"}
        title={editing ? editing.title : "Create Job"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>ROLE TITLE</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>COMPANY</label>
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>CATEGORY</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={LABEL_CLASS}>MODE</label>
              <select
                value={form.work_mode}
                onChange={(e) => setForm({ ...form, work_mode: e.target.value })}
                className={INPUT_CLASS}
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>SALARY</label>
              <input
                type="text"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>STATUS</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={INPUT_CLASS}
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>LOCATION</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>APPLICATION URL</label>
              <input
                type="url"
                value={form.application_url}
                onChange={(e) => setForm({ ...form, application_url: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>SKILLS (COMMA SEPARATED)</label>
            <input
              type="text"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>JOB DESCRIPTION</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-white">
            <input
              type="checkbox"
              checked={Boolean(form.is_featured)}
              onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              className="accent-[#CCFF00]"
            />
            <span>Feature on homepage spotlight</span>
          </label>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setDrawerOpen(false)} className={BTN_GHOST}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={BTN_LIME}>
              {saving ? "Saving..." : editing ? "Save Job" : "Publish Job"}
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}

/* ============================================================================
   VIEW 4: MANAGE INTERNSHIPS
   ============================================================================ */
export function ManageInternshipsView({
  adminBase,
  csrfToken,
  notify,
  onMutated,
  externalTrigger,
}) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [viewMode, setViewMode] = useState("table");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    title: "",
    company: "",
    category: "Internship Opportunity",
    work_mode: "Remote",
    location: "Remote",
    duration: "3 Months",
    stipend: "Competitive",
    eligibility: "Students & Fresh Graduates",
    skills: "Python, Git",
    application_url: "https://example.com/internship",
    description: "",
    deadline_iso: "",
    status: "Open",
    is_featured: false,
  };
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    try {
      const data = await adminFetch(`${adminBase}api/internships/`, {}, csrfToken);
      setItems(data.items || []);
    } catch (err) {
      notify(err.message, true);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!externalTrigger) return;
    setEditing(null);
    setForm({ ...emptyForm, ...(externalTrigger.prefill || {}) });
    setDrawerOpen(true);
  }, [externalTrigger]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesTab = filter === "All" || item.status === filter;
      const matchesQ =
        !q ||
        `${item.title} ${item.company} ${item.stipend} ${item.duration}`
          .toLowerCase()
          .includes(q);
      return matchesTab && matchesQ;
    });
  }, [items, search, filter]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await adminFetch(
          `${adminBase}api/internships/${editing.id}/`,
          { method: "PATCH", body: JSON.stringify(form) },
          csrfToken
        );
        notify("Internship updated.");
      } else {
        await adminFetch(
          `${adminBase}api/internships/`,
          { method: "POST", body: JSON.stringify(form) },
          csrfToken
        );
        notify("Internship published.");
      }
      setDrawerOpen(false);
      await load();
      onMutated();
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    try {
      await adminFetch(`${adminBase}api/internships/${item.id}/`, { method: "DELETE" }, csrfToken);
      notify("Internship deleted.");
      await load();
      onMutated();
    } catch (err) {
      notify(err.message, true);
    }
  };

  return (
    <div className="space-y-5">
      <CatalogToolbar
        title="Manage Internships"
        count={filtered.length}
        ctaLabel="+ Add Internship"
        onAdd={() => {
          setEditing(null);
          setForm(emptyForm);
          setDrawerOpen(true);
        }}
        search={search}
        onSearch={setSearch}
        tabs={["All", "Open", "Closing Soon", "Closed", "Draft"]}
        activeTab={filter}
        onTab={setFilter}
        tabIdPrefix="internships"
        viewMode={viewMode}
        onViewMode={setViewMode}
      />

      {filtered.length === 0 ? (
        <div className={`${CARD_CLASS} p-10 text-center`}>
          <p className="text-sm font-bold text-white">No internships found</p>
          <p className="mt-1 text-xs text-[#71717A]">
            Add a verified internship opening using + Add Internship.
          </p>
        </div>
      ) : viewMode === "table" ? (
        <div className={`${CARD_CLASS} overflow-x-auto`}>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1F1F26] font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                <th className="px-5 py-3.5">TITLE</th>
                <th className="px-4 py-3.5">COMPANY</th>
                <th className="px-4 py-3.5">STIPEND</th>
                <th className="px-4 py-3.5">DURATION</th>
                <th className="px-4 py-3.5">DEADLINE</th>
                <th className="px-4 py-3.5">STATUS</th>
                <th className="px-5 py-3.5 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F26]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#121216]/70 transition-colors">
                  <td className="px-5 py-3.5 font-bold text-white">{item.title}</td>
                  <td className="px-4 py-3.5 text-[#A1A1AA]">{item.company}</td>
                  <td className="px-4 py-3.5 font-mono text-[#CCFF00] tabular-nums">{item.stipend}</td>
                  <td className="px-4 py-3.5 text-[#A1A1AA]">{item.duration}</td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-[#71717A] tabular-nums">{item.deadline}</td>
                  <td className="px-4 py-3.5"><StatusPill status={item.status} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <RowActionsMenu
                      onEdit={() => {
                        setEditing(item);
                        setForm({ ...emptyForm, ...item });
                        setDrawerOpen(true);
                      }}
                      onDelete={() => handleDelete(item)}
                      viewUrl={item.url}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div key={item.id} className={`${CARD_CLASS} flex flex-col justify-between p-5`}>
              <div>
                <div className="flex items-center justify-between">
                  <StatusPill status={item.status} />
                  <RowActionsMenu
                    onEdit={() => {
                      setEditing(item);
                      setForm({ ...emptyForm, ...item });
                      setDrawerOpen(true);
                    }}
                    onDelete={() => handleDelete(item)}
                    viewUrl={item.url}
                  />
                </div>
                <h3 className="mt-3 text-base font-bold text-white">{item.title}</h3>
                <p className="mt-1 text-xs text-[#A1A1AA]">{item.company}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#1F1F26] pt-3 text-xs">
                <span className="font-mono text-[#CCFF00]">{item.stipend}</span>
                <span className="text-[#71717A]">{item.duration}</span>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      <SlideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow={editing ? "EDIT INTERNSHIP" : "NEW INTERNSHIP"}
        title={editing ? editing.title : "Create Internship"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>TITLE</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>COMPANY</label>
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>STIPEND</label>
              <input
                type="text"
                value={form.stipend}
                onChange={(e) => setForm({ ...form, stipend: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={LABEL_CLASS}>DURATION</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>DEADLINE</label>
              <input
                type="date"
                value={form.deadline_iso || ""}
                onChange={(e) => setForm({ ...form, deadline_iso: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>STATUS</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={INPUT_CLASS}
              >
                <option value="Open">Open</option>
                <option value="Closing Soon">Closing Soon</option>
                <option value="Closed">Closed</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>WORK MODE</label>
              <select
                value={form.work_mode}
                onChange={(e) => setForm({ ...form, work_mode: e.target.value })}
                className={INPUT_CLASS}
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>APPLY URL</label>
              <input
                type="url"
                value={form.application_url}
                onChange={(e) => setForm({ ...form, application_url: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>DESCRIPTION</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setDrawerOpen(false)} className={BTN_GHOST}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={BTN_LIME}>
              {saving ? "Saving..." : editing ? "Save Internship" : "Publish Internship"}
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}

/* ============================================================================
   VIEW 5: CAREER RESOURCES (with Real File Upload & Missing File Indicator)
   ============================================================================ */
export function ManageResourcesView({
  adminBase,
  csrfToken,
  notify,
  onMutated,
  externalTrigger,
}) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [viewMode, setViewMode] = useState("table");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    title: "",
    resource_type: "Career Guide",
    category: "Career Guidance",
    summary: "",
    content: "",
    status: "Published",
    fileObj: null,
  };
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    try {
      const data = await adminFetch(`${adminBase}api/resources/`, {}, csrfToken);
      setItems(data.items || []);
    } catch (err) {
      notify(err.message, true);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!externalTrigger) return;
    setEditing(null);
    setForm(emptyForm);
    setDrawerOpen(true);
  }, [externalTrigger]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesTab = filter === "All" || item.status === filter;
      const matchesQ =
        !q ||
        `${item.title} ${item.resource_type} ${item.category} ${item.file_name || ""}`
          .toLowerCase()
          .includes(q);
      return matchesTab && matchesQ;
    });
  }, [items, search, filter]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("resource_type", form.resource_type);
      fd.append("category", form.category);
      fd.append("summary", form.summary);
      fd.append("content", form.content || form.summary || form.title);
      fd.append("status", form.status);
      if (form.fileObj) fd.append("attachment", form.fileObj);

      if (editing) {
        await adminFetch(
          `${adminBase}api/resources/${editing.id}/`,
          { method: "POST", body: fd },
          csrfToken
        );
        notify("Resource updated.");
      } else {
        await adminFetch(
          `${adminBase}api/resources/`,
          { method: "POST", body: fd },
          csrfToken
        );
        notify("Resource created.");
      }
      setDrawerOpen(false);
      await load();
      onMutated();
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item) => {
    const next = item.status === "Published" ? "Draft" : "Published";
    try {
      await adminFetch(
        `${adminBase}api/resources/${item.id}/`,
        { method: "PATCH", body: JSON.stringify({ status: next }) },
        csrfToken
      );
      notify(`Resource set to ${next}.`);
      await load();
      onMutated();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleDelete = async (item) => {
    try {
      await adminFetch(`${adminBase}api/resources/${item.id}/`, { method: "DELETE" }, csrfToken);
      notify("Resource deleted.");
      await load();
      onMutated();
    } catch (err) {
      notify(err.message, true);
    }
  };

  return (
    <div className="space-y-5">
      <CatalogToolbar
        title="Career Resources"
        count={filtered.length}
        ctaLabel="+ Add Resource"
        onAdd={() => {
          setEditing(null);
          setForm(emptyForm);
          setDrawerOpen(true);
        }}
        search={search}
        onSearch={setSearch}
        tabs={["All", "Published", "Draft"]}
        activeTab={filter}
        onTab={setFilter}
        tabIdPrefix="resources"
        viewMode={viewMode}
        onViewMode={setViewMode}
      />

      {filtered.length === 0 ? (
        <div className={`${CARD_CLASS} p-10 text-center`}>
          <p className="text-sm font-bold text-white">No resources uploaded yet</p>
          <p className="mt-1 text-xs text-[#71717A]">
            Upload PDF, DOCX, XLSX, or ZIP files using + Add Resource.
          </p>
        </div>
      ) : viewMode === "table" ? (
        <div className={`${CARD_CLASS} overflow-x-auto`}>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1F1F26] font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                <th className="px-5 py-3.5">TITLE</th>
                <th className="px-4 py-3.5">TYPE</th>
                <th className="px-4 py-3.5">FILE</th>
                <th className="px-4 py-3.5">DOWNLOADS</th>
                <th className="px-4 py-3.5">STATUS</th>
                <th className="px-5 py-3.5 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F26]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#121216]/70 transition-colors">
                  <td className="px-5 py-3.5 font-bold text-white">{item.title}</td>
                  <td className="px-4 py-3.5 text-[#A1A1AA]">{item.resource_type}</td>
                  <td className="px-4 py-3.5 font-mono text-xs">
                    {item.has_file ? (
                      <a href={item.file_url} className="text-[#CCFF00] hover:underline">
                        {item.file_name}
                      </a>
                    ) : (
                      <span className="rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-[#F59E0B]">
                        Missing
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[#A1A1AA] tabular-nums">
                    {item.downloads || 0}
                  </td>
                  <td className="px-4 py-3.5"><StatusPill status={item.status} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <RowActionsMenu
                      onEdit={() => {
                        setEditing(item);
                        setForm({ ...emptyForm, ...item, fileObj: null });
                        setDrawerOpen(true);
                      }}
                      onToggleStatus={() => handleToggle(item)}
                      onDelete={() => handleDelete(item)}
                      viewUrl={item.url}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div key={item.id} className={`${CARD_CLASS} flex flex-col justify-between p-5`}>
              <div>
                <div className="flex items-center justify-between">
                  <StatusPill status={item.status} />
                  <RowActionsMenu
                    onEdit={() => {
                      setEditing(item);
                      setForm({ ...emptyForm, ...item, fileObj: null });
                      setDrawerOpen(true);
                    }}
                    onToggleStatus={() => handleToggle(item)}
                    onDelete={() => handleDelete(item)}
                    viewUrl={item.url}
                  />
                </div>
                <h3 className="mt-3 text-base font-bold text-white">{item.title}</h3>
                <p className="mt-1 text-xs text-[#A1A1AA]">{item.resource_type}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#1F1F26] pt-3 font-mono text-[11px]">
                <span className={item.has_file ? "text-[#CCFF00]" : "text-[#F59E0B]"}>
                  {item.has_file ? item.file_name : "Missing file"}
                </span>
                <span className="text-[#71717A] tabular-nums">{item.downloads || 0} dl</span>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      <SlideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        eyebrow={editing ? "EDIT RESOURCE" : "NEW RESOURCE"}
        title={editing ? editing.title : "Upload Career Resource"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>TITLE</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>TYPE</label>
              <select
                value={form.resource_type}
                onChange={(e) => setForm({ ...form, resource_type: e.target.value })}
                className={INPUT_CLASS}
              >
                <option value="Career Guide">Career Guide</option>
                <option value="Resume Guide">Resume Guide</option>
                <option value="Interview Questions">Interview Questions</option>
                <option value="Skill Roadmap">Skill Roadmap</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>STATUS</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={INPUT_CLASS}
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>UPLOAD FILE (PDF, DOCX, XLSX, ZIP)</label>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#1F1F26] bg-[#070709] p-4 text-xs text-[#A1A1AA] hover:border-[#CCFF00]/50">
              <Upload className="h-4 w-4 text-[#CCFF00]" />
              <span className="truncate">
                {form.fileObj
                  ? form.fileObj.name
                  : editing?.has_file
                    ? `Current: ${editing.file_name}`
                    : "Choose a file to upload..."}
              </span>
              <input
                type="file"
                accept=".pdf,.docx,.xlsx,.zip,.doc,.csv"
                onChange={(e) =>
                  setForm({ ...form, fileObj: e.target.files?.[0] || null })
                }
                className="sr-only"
              />
            </label>
          </div>
          <div>
            <label className={LABEL_CLASS}>SUMMARY</label>
            <textarea
              rows={3}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className={INPUT_CLASS}
            />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setDrawerOpen(false)} className={BTN_GHOST}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={BTN_LIME}>
              {saving ? "Uploading..." : editing ? "Save Resource" : "Create Resource"}
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}
