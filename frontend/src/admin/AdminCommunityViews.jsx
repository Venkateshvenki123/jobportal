import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Inbox,
  Mail,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
  XCircle,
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

/* ============================================================================
   VIEW 6: USER REQUESTS (Review Workflow + Request Inspector Drawer)
   ============================================================================ */
export function UserRequestsView({
  adminBase,
  csrfToken,
  notify,
  onMutated,
  globalSearchQuery,
  onCreateDraftFromRequest,
}) {
  const [items, setItems] = useState([]);
  const [statusTab, setStatusTab] = useState("All Requests");
  const [typeFilter, setTypeFilter] = useState("All");
  const [search, setSearch] = useState(globalSearchQuery || "");
  const [selectedReq, setSelectedReq] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [denyReason, setDenyReason] = useState("");
  const [showDenyBox, setShowDenyBox] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [approvedCheck, setApprovedCheck] = useState(false);

  const load = async () => {
    try {
      const data = await adminFetch(`${adminBase}api/requests/`, {}, csrfToken);
      setItems(data.items || []);
    } catch (err) {
      notify(err.message, true);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (typeof globalSearchQuery === "string" && globalSearchQuery) {
      setSearch(globalSearchQuery);
    }
  }, [globalSearchQuery]);

  const tabCounts = useMemo(() => {
    return {
      "All Requests": items.length,
      Pending: items.filter((r) => r.status === "Pending").length,
      "Clarification Needed": items.filter(
        (r) => r.status === "Clarification Needed"
      ).length,
      Approved: items.filter(
        (r) => r.status === "Approved" || r.status === "Published"
      ).length,
      Denied: items.filter(
        (r) => r.status === "Denied" || r.raw_status === "Rejected"
      ).length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((r) => {
      const matchesStatus =
        statusTab === "All Requests" ||
        r.status === statusTab ||
        (statusTab === "Approved" && r.status === "Published") ||
        (statusTab === "Denied" && r.raw_status === "Rejected");
      const matchesType = typeFilter === "All" || r.request_type === typeFilter;
      const matchesQ =
        !q ||
        `${r.full_name} ${r.email} ${r.title} ${r.tracking_code} ${r.technology_domain}`
          .toLowerCase()
          .includes(q);
      return matchesStatus && matchesType && matchesQ;
    });
  }, [items, statusTab, typeFilter, search]);

  const runAction = async (action, payload = {}) => {
    if (!selectedReq) return;
    setSubmitting(true);
    try {
      const res = await adminFetch(
        `${adminBase}api/requests/${selectedReq.id}/action/`,
        {
          method: "POST",
          body: JSON.stringify({ action, ...payload }),
        },
        csrfToken
      );
      setSelectedReq(res.item);
      setItems((prev) => prev.map((it) => (it.id === res.item.id ? res.item : it)));
      setCommentText("");
      setDenyReason("");
      setShowDenyBox(false);
      if (action === "approve") {
        setApprovedCheck(true);
        setTimeout(() => setApprovedCheck(false), 1400);
        notify("Request approved.");
      } else if (action === "clarify") {
        notify("Clarification note sent & synced to tracker.");
      } else {
        notify("Request denied.");
      }
      onMutated();
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSubmitting(false);
    }
  };

  const tabs = [
    "All Requests",
    "Pending",
    "Clarification Needed",
    "Approved",
    "Denied",
  ];

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#CCFF00]">
          [ REQUESTS INBOX ]
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white">User Requests</h1>
      </div>

      {/* Underline Status Tabs */}
      <div className="flex flex-wrap items-center gap-6 border-b border-[#1F1F26]">
        {tabs.map((tab) => {
          const active = statusTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`relative pb-3 text-xs font-bold transition-colors ${
                active ? "text-[#CCFF00]" : "text-[#A1A1AA] hover:text-white"
              }`}
            >
              <span>{tab}</span>
              <span className="ml-1.5 rounded-full border border-[#1F1F26] bg-[#141418] px-2 py-0.5 font-mono text-[10px] text-white tabular-nums">
                {tabCounts[tab] || 0}
              </span>
              {active && (
                <motion.span
                  layoutId="req-underline-tab"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#CCFF00]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Search + Type Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-3">
        <div className="relative min-w-[260px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#71717A]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, topic or code..."
            className="w-full rounded-xl border border-[#1E1E24] bg-[#070709] py-2 pl-8 pr-3 text-xs text-white placeholder-[#71717A] focus:border-[#CCFF00]/60 focus:outline-none"
          />
        </div>

        <div className="inline-flex rounded-full border border-[#1E1E24] bg-[#070709] p-1">
          {["All", "Course", "Internship"].map((t) => {
            const active = typeFilter === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`relative rounded-full px-3.5 py-1 text-[11px] font-bold transition-colors ${
                  active ? "text-[#050505]" : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="req-type-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#CCFF00]"
                  />
                )}
                <span className="relative z-10">{t}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table OR Inbox Zero Empty State */}
      {filtered.length === 0 ? (
        <div className={`${CARD_CLASS} p-12 text-center`}>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#1F1F26] bg-[#141418] text-[#CCFF00]">
            <Inbox className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-white">Inbox zero</h3>
          <p className="mt-1 text-xs text-[#71717A]">
            No requests match the current filter criteria.
          </p>
        </div>
      ) : (
        <div className={`${CARD_CLASS} overflow-x-auto`}>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1F1F26] font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                <th className="px-5 py-3.5">CODE</th>
                <th className="px-4 py-3.5">TOPIC</th>
                <th className="px-4 py-3.5">REQUESTER</th>
                <th className="px-4 py-3.5">TYPE</th>
                <th className="px-4 py-3.5">SUBMITTED</th>
                <th className="px-5 py-3.5">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F26]">
              {filtered.map((req) => (
                <tr
                  key={req.id}
                  onClick={() => {
                    setSelectedReq(req);
                    setShowDenyBox(false);
                    setCommentText("");
                  }}
                  className="cursor-pointer hover:bg-[#121216] transition-colors"
                >
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#CCFF00]">
                    {req.tracking_code}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-white">
                    {req.title}
                    {req.has_user_reply && (
                      <span className="ml-2 rounded border border-[#CCFF00]/40 bg-[#101407] px-1.5 py-0.5 font-mono text-[9px] text-[#CCFF00]">
                        User Replied
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-[#A1A1AA]">
                    <span className="block text-white">{req.full_name}</span>
                    <span className="text-[11px] text-[#71717A]">{req.email}</span>
                  </td>
                  <td className="px-4 py-3.5 text-[#A1A1AA]">{req.request_type}</td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-[#71717A] tabular-nums">
                    {req.created_at}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusPill status={req.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Request Inspector Slide-Over Drawer */}
      <AnimatePresence>
        {selectedReq && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex justify-end bg-black/80 backdrop-blur-md"
            onClick={() => setSelectedReq(null)}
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
                  <span className="font-mono text-xs font-bold text-[#CCFF00]">
                    {selectedReq.tracking_code} &bull; {selectedReq.request_type}
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-white">
                    {selectedReq.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReq(null)}
                  aria-label="Close inspector"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F1F26] bg-[#141418] text-[#A1A1AA] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-5 flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-white">{selectedReq.full_name}</p>
                    <p className="font-mono text-[11px] text-[#71717A]">{selectedReq.email}</p>
                  </div>
                  <StatusPill status={selectedReq.status} />
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#1F1F26] bg-[#070709] p-4 text-xs">
                  <div>
                    <span className="font-mono text-[10px] text-[#71717A]">CATEGORY</span>
                    <p className="mt-0.5 text-white">{selectedReq.program_type || "General"}</p>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-[#71717A]">MODE / DURATION</span>
                    <p className="mt-0.5 text-white">
                      {selectedReq.learning_mode} {selectedReq.preferred_duration ? `· ${selectedReq.preferred_duration}` : ""}
                    </p>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-[#71717A]">SKILL LEVEL</span>
                    <p className="mt-0.5 text-white">{selectedReq.skill_level || "Any"}</p>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-[#71717A]">TARGET DATE</span>
                    <p className="mt-0.5 text-white">{selectedReq.target_date || "Flexible"}</p>
                  </div>
                </div>

                {selectedReq.additional_requirements && (
                  <div>
                    <p className={LABEL_CLASS}>DETAILS &amp; REQUIREMENTS</p>
                    <p className="rounded-xl border border-[#1F1F26] bg-[#070709] p-3.5 text-xs leading-relaxed text-[#D4D4D8]">
                      {selectedReq.additional_requirements}
                    </p>
                  </div>
                )}

                {/* Chronological Comment Thread */}
                <div>
                  <p className={LABEL_CLASS}>COMMENT THREAD</p>
                  <div className="space-y-2">
                    {(selectedReq.comments || []).length === 0 ? (
                      <p className="text-xs text-[#71717A]">No messages posted yet.</p>
                    ) : (
                      (selectedReq.comments || []).map((c, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl border p-3 text-xs ${
                            c.author === "admin"
                              ? "border-[#CCFF00]/25 bg-[#101407]"
                              : "border-[#1F1F26] bg-[#070709]"
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono text-[10px]">
                            <span className={c.author === "admin" ? "font-bold text-[#CCFF00]" : "font-bold text-white"}>
                              {c.author === "admin" ? "ADMIN" : selectedReq.full_name}
                            </span>
                            <span className="text-[#71717A]">{c.timestamp}</span>
                          </div>
                          <p className="mt-1 text-[#D4D4D8]">{c.text}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Write Comment / Clarification Needed */}
                <div className="space-y-2 border-t border-[#1F1F26] pt-4">
                  <label className={LABEL_CLASS}>CLARIFICATION QUESTION / COMMENT</label>
                  <textarea
                    rows={2}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Ask a clarifying question (sets status to Clarification Needed and syncs to /track-request)..."
                    className={INPUT_CLASS}
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => runAction("clarify", { comment: commentText })}
                      className={BTN_GHOST}
                    >
                      <MessageSquare className="h-3.5 w-3.5 text-amber-300" />
                      <span>Clarification Needed</span>
                    </button>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => runAction("approve", { comment: commentText })}
                      className={BTN_LIME}
                    >
                      {approvedCheck ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Approved</span>
                        </>
                      ) : (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Approve Request</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowDenyBox((p) => !p)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-950/30 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-950/50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Deny</span>
                    </button>
                  </div>
                </div>

                {showDenyBox && (
                  <div className="space-y-2 rounded-xl border border-rose-500/30 bg-rose-950/20 p-4">
                    <label className={LABEL_CLASS}>DENIAL REASON (REQUIRED)</label>
                    <input
                      type="text"
                      value={denyReason}
                      onChange={(e) => setDenyReason(e.target.value)}
                      placeholder="Explain why this request was denied..."
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => runAction("deny", { reason: denyReason })}
                      className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white"
                    >
                      Confirm Deny
                    </button>
                  </div>
                )}

                {selectedReq.status === "Approved" && (
                  <div className="rounded-xl border border-[#CCFF00]/30 bg-[#101407] p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#CCFF00]">
                        1-Click Create Draft {selectedReq.request_type}
                      </p>
                      <p className="text-[11px] text-[#A1A1AA]">
                        Prefill the catalog drawer directly from this submission.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onCreateDraftFromRequest(selectedReq);
                        setSelectedReq(null);
                      }}
                      className={BTN_LIME}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Create Draft</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
   VIEW 7: USERS & SUBSCRIBERS
   ============================================================================ */
export function UsersSubscribersView({ adminBase, csrfToken, notify }) {
  const [subTab, setSubTab] = useState("Subscribers");
  const [search, setSearch] = useState("");
  const [data, setData] = useState({
    subscribers: [],
    contact_messages: [],
    accounts: [],
  });

  const load = async () => {
    try {
      const res = await adminFetch(`${adminBase}api/subscribers/`, {}, csrfToken);
      setData(res);
    } catch (err) {
      notify(err.message, true);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const deleteSubscriber = async (id) => {
    try {
      await adminFetch(`${adminBase}api/subscribers/${id}/`, { method: "DELETE" }, csrfToken);
      notify("Subscriber removed.");
      load();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const q = search.trim().toLowerCase();
  const activeRows =
    subTab === "Subscribers"
      ? (data.subscribers || []).filter((s) => !q || s.email.toLowerCase().includes(q))
      : subTab === "Contact messages"
        ? (data.contact_messages || []).filter(
            (m) =>
              !q ||
              `${m.name} ${m.email} ${m.message}`.toLowerCase().includes(q)
          )
        : (data.accounts || []).filter(
            (u) =>
              !q ||
              `${u.username} ${u.email}`.toLowerCase().includes(q)
          );

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#CCFF00]">
          [ AUDIENCE DIRECTORY ]
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white">Users &amp; Subscribers</h1>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-3">
        <div className="inline-flex rounded-full border border-[#1E1E24] bg-[#070709] p-1">
          {["Subscribers", "Contact messages", "Accounts"].map((tab) => {
            const active = subTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSubTab(tab)}
                className={`relative rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  active ? "text-[#050505]" : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="subs-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#CCFF00]"
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#71717A]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="w-full rounded-xl border border-[#1E1E24] bg-[#070709] py-2 pl-8 pr-3 text-xs text-white placeholder-[#71717A] focus:border-[#CCFF00]/60 focus:outline-none"
          />
        </div>
      </div>

      {activeRows.length === 0 ? (
        <div className={`${CARD_CLASS} p-12 text-center`}>
          <Mail className="mx-auto h-6 w-6 text-[#71717A]" />
          <h3 className="mt-3 text-base font-bold text-white">Nothing yet</h3>
          <p className="mt-1 text-xs text-[#71717A]">
            No entries recorded under {subTab} yet.
          </p>
        </div>
      ) : (
        <div className={`${CARD_CLASS} overflow-x-auto`}>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#1F1F26] font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                {subTab === "Subscribers" && (
                  <>
                    <th className="px-5 py-3.5">EMAIL ADDRESS</th>
                    <th className="px-4 py-3.5">JOINED</th>
                    <th className="px-5 py-3.5 text-right">ACTION</th>
                  </>
                )}
                {subTab === "Contact messages" && (
                  <>
                    <th className="px-5 py-3.5">SENDER</th>
                    <th className="px-4 py-3.5">MESSAGE</th>
                    <th className="px-5 py-3.5">DATE</th>
                  </>
                )}
                {subTab === "Accounts" && (
                  <>
                    <th className="px-5 py-3.5">USERNAME</th>
                    <th className="px-4 py-3.5">EMAIL</th>
                    <th className="px-4 py-3.5">ROLE</th>
                    <th className="px-5 py-3.5">JOINED</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F26]">
              {activeRows.map((row) => (
                <tr key={row.id} className="hover:bg-[#121216]/70 transition-colors">
                  {subTab === "Subscribers" && (
                    <>
                      <td className="px-5 py-3.5 font-bold text-white">{row.email}</td>
                      <td className="px-4 py-3.5 font-mono text-[#71717A]">{row.created_at}</td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => deleteSubscriber(row.id)}
                          className="rounded-lg border border-[#1F1F26] bg-[#141418] p-1.5 text-[#71717A] hover:text-rose-400"
                          aria-label="Delete subscriber"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </>
                  )}
                  {subTab === "Contact messages" && (
                    <>
                      <td className="px-5 py-3.5">
                        <span className="block font-bold text-white">{row.name}</span>
                        <span className="text-[11px] text-[#71717A]">{row.email}</span>
                      </td>
                      <td className="px-4 py-3.5 text-[#D4D4D8] max-w-md">{row.message}</td>
                      <td className="px-5 py-3.5 font-mono text-[#71717A]">{row.created_at}</td>
                    </>
                  )}
                  {subTab === "Accounts" && (
                    <>
                      <td className="px-5 py-3.5 font-bold text-white">{row.username}</td>
                      <td className="px-4 py-3.5 text-[#A1A1AA]">{row.email || "—"}</td>
                      <td className="px-4 py-3.5">
                        <StatusPill
                          status={
                            row.is_superuser
                              ? "Approved"
                              : row.is_staff
                                ? "Open"
                                : "Draft"
                          }
                        />
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[#71717A]">{row.date_joined}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   VIEW 8: SETTINGS (Admin Access & One-Time Email Code Portal Whitelist)
   ============================================================================ */
export function AdminSettingsView({ adminBase, csrfToken, notify }) {
  const [items, setItems] = useState([]);
  const [loginPath, setLoginPath] = useState(`${adminBase}login/`);
  const [newEmail, setNewEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await adminFetch(`${adminBase}api/settings/admins/`, {}, csrfToken);
      setItems(res.items || []);
      if (res.login_path) setLoginPath(res.login_path);
    } catch (err) {
      notify(err.message, true);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    setSaving(true);
    try {
      await adminFetch(
        `${adminBase}api/settings/admins/`,
        { method: "POST", body: JSON.stringify({ email: newEmail.trim() }) },
        csrfToken
      );
      setNewEmail("");
      notify("Admin email authorized.");
      load();
    } catch (err) {
      notify(err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminFetch(`${adminBase}api/settings/admins/${id}/`, { method: "DELETE" }, csrfToken);
      notify("Admin access removed.");
      load();
    } catch (err) {
      notify(err.message, true);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#CCFF00]">
          [ PORTAL SECURITY ]
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white">Settings</h1>
        <p className="mt-1.5 text-xs text-[#A1A1AA]">
          Who can access the admin portal. Admins sign in at{" "}
          <span className="font-mono text-[#CCFF00]">{loginPath}</span> with an
          emailed one-time code.
        </p>
      </div>

      <div className={`${CARD_CLASS} p-6`}>
        <form onSubmit={handleAdd} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="new.admin@company.com"
            className={`${INPUT_CLASS} flex-1`}
          />
          <button type="submit" disabled={saving} className={BTN_LIME}>
            <Plus className="h-3.5 w-3.5" />
            <span>{saving ? "Adding..." : "+ Add admin"}</span>
          </button>
        </form>

        <div className="mt-6 divide-y divide-[#1F1F26] border-t border-[#1F1F26]">
          {items.map((adminItem) => (
            <div
              key={adminItem.id}
              className="flex items-center justify-between gap-3 py-3.5"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#CCFF00]/30 bg-[#101407] text-[#CCFF00]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-white">{adminItem.email}</p>
                  <p className="font-mono text-[10px] text-[#71717A]">
                    Added by {adminItem.added_by} &bull; {adminItem.created_at}
                  </p>
                </div>
              </div>

              {adminItem.kind === "authorized" && (
                <button
                  type="button"
                  onClick={() => handleDelete(adminItem.id)}
                  className="rounded-lg border border-[#1F1F26] bg-[#141418] p-2 text-[#71717A] hover:text-rose-400"
                  aria-label={`Remove ${adminItem.email}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
