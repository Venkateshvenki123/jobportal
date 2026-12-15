import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Loader2, Search, Send } from "lucide-react";

const INPUT_CLASS =
  "w-full rounded-xl border border-[#1E1E24] bg-[#070709] px-4 py-3 text-sm text-white placeholder-[#71717A] transition-all duration-200 focus:border-[#CCFF00]/60 focus:shadow-[0_0_0_3px_rgba(204,255,0,0.08)] focus:outline-none";

function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : "";
}

export default function TrackRequestPage({
  urls,
  csrfToken,
  initialCode = "",
  initialEmail = "",
  initialRecord = null,
  initialError = "",
}) {
  const [code, setCode] = useState(initialCode);
  const [email, setEmail] = useState(initialEmail);
  const [record, setRecord] = useState(initialRecord);
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);

  const [replyText, setReplyText] = useState(initialRecord?.user_reply || "");
  const [replyState, setReplyState] = useState("idle"); // idle | saving | saved

  const handleLookup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `${urls.track}?code=${encodeURIComponent(code.trim())}&email=${encodeURIComponent(
          email.trim()
        )}`,
        {
          headers: {
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest",
          },
          credentials: "same-origin",
        }
      );
      const data = await res.json();
      if (res.ok && data.found) {
        setRecord(data.record);
        setReplyText(data.record.user_reply || "");
      } else {
        setRecord(null);
        setError(
          data.error || "No request found matching that code and email."
        );
      }
    } catch {
      setError("Unable to look up request right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!record || !replyText.trim()) return;
    setReplyState("saving");

    try {
      const token = csrfToken || getCookie("csrftoken");
      const formData = new FormData();
      formData.append("code", record.tracking_code);
      formData.append("email", email.trim());
      formData.append("user_reply", replyText.trim());
      if (token) formData.append("csrfmiddlewaretoken", token);

      const res = await fetch(urls.track, {
        method: "POST",
        body: formData,
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
          ...(token ? { "X-CSRFToken": token } : {}),
        },
      });
      const data = await res.json();
      if (res.ok && data.found) {
        setRecord(data.record);
        setReplyState("saved");
      } else {
        setReplyState("idle");
      }
    } catch {
      setReplyState("idle");
    }
  };

  return (
    <div className="bg-[#050505] text-white">
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <a
          href={urls.request}
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A1A1AA] hover:text-[#CCFF00]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to request form</span>
        </a>

        <p className="mt-5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CCFF00]">
          [ TRACK REQUEST ]
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-white">
          Track your request.
        </h1>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          Enter your <span className="font-mono text-white">REQ-XXXX</span> code
          and email address to view current review status or answer clarifying
          questions.
        </p>

        {/* Lookup Form */}
        <motion.form
          onSubmit={handleLookup}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:grid-cols-12"
        >
          <div className="sm:col-span-4">
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="REQ-XXXX"
              aria-label="Tracking Code"
              className={`${INPUT_CLASS} font-mono uppercase`}
            />
          </div>
          <div className="sm:col-span-5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              aria-label="Email Address"
              className={INPUT_CLASS}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-5 py-3 text-xs font-bold text-[#050505] sm:col-span-3"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            <span>Check Status</span>
          </button>
        </motion.form>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        {record && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 md:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1F1F26] pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-[#CCFF00]">
                  {record.tracking_code}
                </span>
                <h2 className="mt-1 text-xl font-bold text-white">
                  {record.title}
                </h2>
                <p className="mt-0.5 text-xs text-[#A1A1AA]">
                  {record.request_type} &bull; {record.category} &bull; Submitted{" "}
                  {record.created_at}
                </p>
              </div>
              <span
                className={`rounded-full border px-3 py-1 font-mono text-xs font-bold ${
                  record.status === "Approved" || record.status === "Published"
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : record.status === "Clarification Needed"
                      ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                      : record.status === "Rejected"
                        ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
                        : "border-[#CCFF00]/35 bg-[#101407] text-[#CCFF00]"
                }`}
              >
                {record.status_display}
              </span>
            </div>

            {record.rejection_reason && (
              <div className="mt-5 rounded-xl border border-rose-500/30 bg-rose-950/30 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-300">
                  DECISION NOTE / REASON
                </p>
                <p className="mt-1.5 text-sm text-rose-100">
                  {record.rejection_reason}
                </p>
              </div>
            )}

            {Array.isArray(record.comments) && record.comments.length > 0 ? (
              <div className="mt-5 space-y-2.5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  DISCUSSION THREAD
                </p>
                {record.comments.map((entry, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border p-4 ${
                      entry.author === "admin"
                        ? "border-[#CCFF00]/25 bg-[#101407]"
                        : "border-[#1E1E24] bg-[#070709]"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                      <span
                        className={
                          entry.author === "admin"
                            ? "font-bold text-[#CCFF00]"
                            : "font-bold text-white"
                        }
                      >
                        {entry.author === "admin" ? "ADMIN TEAM" : "YOU"}
                      </span>
                      <span className="text-[#71717A]">{entry.timestamp}</span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#D4D4D8]">{entry.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              record.admin_notes && (
                <div className="mt-5 rounded-xl border border-[#1E1E24] bg-[#070709] p-4">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#CCFF00]">
                    TEAM UPDATE / QUESTION
                  </p>
                  <p className="mt-1.5 text-sm text-[#D4D4D8]">
                    {record.admin_notes}
                  </p>
                </div>
              )
            )}

            {record.published_url && (
              <div className="mt-5">
                <a
                  href={record.published_url}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#CCFF00] px-5 py-2.5 text-xs font-bold text-[#050505]"
                >
                  Open Published Listing &rarr;
                </a>
              </div>
            )}

            <form onSubmit={handleReplySubmit} className="mt-6 space-y-3">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                YOUR FOLLOW-UP REPLY
              </label>
              <textarea
                rows={3}
                value={replyText}
                onChange={(e) => {
                  setReplyText(e.target.value);
                  setReplyState("idle");
                }}
                placeholder="Share clarifying details or feedback with our editorial team..."
                className={INPUT_CLASS}
              />
              <button
                type="submit"
                disabled={replyState === "saving"}
                className="inline-flex items-center gap-2 rounded-xl border border-[#CCFF00]/40 bg-[#101407] px-5 py-2.5 text-xs font-bold text-[#CCFF00] transition hover:bg-[#CCFF00] hover:text-[#050505]"
              >
                {replyState === "saving" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : replyState === "saved" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>
                  {replyState === "saved" ? "Reply Saved" : "Send Reply"}
                </span>
              </button>
            </form>
          </motion.div>
        )}
      </section>
    </div>
  );
}
