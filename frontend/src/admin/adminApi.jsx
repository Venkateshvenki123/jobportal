export const CARD_CLASS =
  "rounded-2xl border border-[#1F1F26] bg-[#0B0B0E]";

export const INPUT_CLASS =
  "w-full rounded-xl border border-[#1E1E24] bg-[#070709] px-3.5 py-2.5 text-xs text-white placeholder-[#71717A] transition-all focus:border-[#CCFF00]/60 focus:shadow-[0_0_0_3px_rgba(204,255,0,0.08)] focus:outline-none [color-scheme:dark]";

export const LABEL_CLASS =
  "mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]";

export const BTN_LIME =
  "inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#CCFF00] px-4 py-2.5 text-xs font-bold text-[#050505] transition hover:brightness-105 active:scale-[0.98]";

export const BTN_GHOST =
  "inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#1F1F26] bg-[#141418] px-3.5 py-2 text-xs font-bold text-[#D4D4D8] transition hover:border-white/25 hover:text-white";

export function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : "";
}

export async function adminFetch(url, options = {}, csrfToken = "") {
  const token = csrfToken || getCookie("csrftoken");
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { "X-CSRFToken": token } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function StatusPill({ status }) {
  const s = String(status || "");
  if (s === "Published" || s === "Open" || s === "Approved") {
    return (
      <span className="inline-flex items-center rounded-full border border-[#CCFF00]/35 bg-[#101407] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#CCFF00]">
        {s}
      </span>
    );
  }
  if (s === "Closing Soon" || s === "Clarification Needed" || s === "Pending") {
    return (
      <span className="inline-flex items-center rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
        {s}
      </span>
    );
  }
  if (s === "Denied" || s === "Rejected" || s === "Closed") {
    return (
      <span className="inline-flex items-center rounded-full border border-rose-500/35 bg-rose-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-rose-300">
        {s === "Rejected" ? "Denied" : s}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-[#27272F] bg-[#141418] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#A1A1AA]">
      {s || "Draft"}
    </span>
  );
}
