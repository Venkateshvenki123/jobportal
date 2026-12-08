import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Loader2,
  MessageSquare,
  Send,
} from "lucide-react";

const CATEGORY_OPTIONS = [
  "Free Online Course",
  "Technical Course",
  "Non-Technical Course",
  "Internship Opportunity",
  "Internship with Certificate",
  "Job-Oriented Training",
  "Skill Development Program",
  "Industry-Based Training",
];

const SKILL_LEVEL_OPTIONS = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "All Levels",
];

const MODE_OPTIONS = ["Remote", "Online", "Hybrid", "On-site"];

const STEPS_CARDS = [
  {
    num: "01",
    title: "Submit",
    desc: "Share what you need in as much detail as you can.",
  },
  {
    num: "02",
    title: "We review",
    desc: "Our team reads every request, and may ask a clarifying question.",
  },
  {
    num: "03",
    title: "Track & reply",
    desc: "Use your code + email to see status and answer questions.",
  },
];

const STEP_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const STEP_ITEM = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  },
};

function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : "";
}

const INPUT_CLASS =
  "w-full rounded-xl border border-[#1E1E24] bg-[#070709] px-4 py-3 text-sm text-white placeholder-[#71717A] transition-all duration-200 focus:border-[#CCFF00]/60 focus:shadow-[0_0_0_3px_rgba(204,255,0,0.08)] focus:outline-none";

const LABEL_CLASS =
  "mb-2 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]";

export default function RequestOpportunityPage({
  urls,
  csrfToken,
  initialType = "Course",
  initialSubmitted = false,
  initialTrackingCode = "",
}) {
  const [requestType, setRequestType] = useState(
    initialType === "Internship" ? "Internship" : "Course"
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [skillLevel, setSkillLevel] = useState("");
  const [learningMode, setLearningMode] = useState("");
  const [duration, setDuration] = useState("");
  const [details, setDetails] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [dateInputActive, setDateInputActive] = useState(false);
  const dateInputRef = useRef(null);
  const sentTimerRef = useRef(null);
  const [submitState, setSubmitState] = useState(
    initialSubmitted && initialTrackingCode ? "success" : "idle"
  ); // idle | submitting | sent | success | error
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmedResult, setConfirmedResult] = useState(
    initialSubmitted && initialTrackingCode
      ? {
          tracking_code: initialTrackingCode,
          email: "",
          title: "",
          request_type: initialType,
        }
      : null
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (sentTimerRef.current) clearTimeout(sentTimerRef.current);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitState("submitting");
    setErrorMessage("");

    try {
      const token = csrfToken || getCookie("csrftoken");
      const formData = new FormData();
      formData.append("full_name", fullName.trim());
      formData.append("email", email.trim());
      formData.append("request_type", requestType);
      formData.append(
        "program_type",
        category ||
          (requestType === "Internship"
            ? "Internship Opportunity"
            : "Free Online Course")
      );
      formData.append("title", title.trim());
      formData.append("technology_domain", category || requestType);
      formData.append("skill_level", skillLevel);
      formData.append("learning_mode", learningMode || "Online");
      formData.append("preferred_duration", duration.trim());
      if (targetDate) formData.append("target_date", targetDate);
      formData.append("additional_requirements", details.trim());
      if (token) formData.append("csrfmiddlewaretoken", token);

      const response = await fetch(urls.request, {
        method: "POST",
        body: formData,
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
          "X-Requested-With": "XMLHttpRequest",
          ...(token ? { "X-CSRFToken": token } : {}),
        },
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setConfirmedResult(data);
        setSubmitState("sent");
        sentTimerRef.current = setTimeout(() => {
          setSubmitState("success");
        }, 550);
      } else {
        setSubmitState("error");
        const firstErr = data?.errors
          ? Object.values(data.errors).flat().find(Boolean)
          : "";
        setErrorMessage(
          firstErr ||
            "Please fill in all required fields with a valid email address."
        );
      }
    } catch {
      setSubmitState("error");
      setErrorMessage("Network error while submitting. Please try again.");
    }
  };

  const handleCopyCode = () => {
    if (!confirmedResult?.tracking_code) return;
    navigator.clipboard?.writeText(confirmedResult.tracking_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="relative overflow-hidden bg-[#050505] text-white">
      {/* A. Hero Header with Faint Architectural Grid Lines */}
      <section className="relative border-b border-white/10">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ duration: 0.7, delay: 0.08 }}
          className="bg-faint-grid pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-14 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CCFF00]"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>[ REQUEST ]</span>
          </motion.div>

          {/* Masked Display Headline */}
          <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.75rem] lg:leading-[1.08]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="block"
              >
                <span className="text-white">Can&apos;t find it? </span>
                <span className="text-[#CCFF00]">Ask for it.</span>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="mt-4 max-w-xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base"
          >
            Tell us the course or internship you need. No account required
            &mdash; you&apos;ll get a tracking code to follow up.
          </motion.p>
        </div>
      </section>

      {/* B. 2-Column Request Workspace (~62% Left / ~38% Right) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Column (7 of 12 cols ~58-62%): Obsidian Request Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 md:p-8 lg:col-span-7"
          >
            <AnimatePresence mode="wait">
              {submitState === "success" && confirmedResult ? (
                <motion.div
                  key="confirmation-view"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35 }}
                  className="py-4 text-center"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#CCFF00]/40 bg-[#101407] text-[#CCFF00]">
                    <Check className="h-6 w-6" />
                  </div>
                  <p className="mt-4 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#CCFF00]">
                    [ REQUEST RECEIVED · PENDING REVIEW ]
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-white">
                    Your tracking code is ready
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
                    Save this code along with your email address to check review
                    status or reply to clarifying questions.
                  </p>

                  {/* Tracking Code Copy Box */}
                  <div className="mx-auto mt-6 flex max-w-xs items-center justify-between rounded-xl border border-[#CCFF00]/40 bg-[#070709] px-4 py-3">
                    <span className="font-mono text-lg font-bold tracking-wider text-[#CCFF00] tabular-nums">
                      {confirmedResult.tracking_code}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E1E24] bg-[#0B0B0E] px-2.5 py-1.5 font-mono text-[11px] text-white transition hover:border-[#CCFF00]/50"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#CCFF00]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={`${urls.track}?code=${encodeURIComponent(
                        confirmedResult.tracking_code
                      )}&email=${encodeURIComponent(confirmedResult.email || email)}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#CCFF00] px-5 py-3 text-xs font-bold text-[#050505] transition hover:brightness-105"
                    >
                      <span>Track this request</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitState("idle");
                        setTitle("");
                        setDetails("");
                      }}
                      className="rounded-xl border border-[#1E1E24] bg-[#070709] px-5 py-3 text-xs font-bold text-white transition hover:border-white/25"
                    >
                      Submit another
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="request-form"
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-5"
                >
                  {/* 1. Segmented Type Toggle: Course | Internship */}
                  <div className="inline-flex rounded-full border border-[#1E1E24] bg-[#070709] p-1">
                    {["Course", "Internship"].map((typeOpt) => {
                      const isActive = requestType === typeOpt;
                      return (
                        <button
                          key={typeOpt}
                          type="button"
                          onClick={() => setRequestType(typeOpt)}
                          className={`relative rounded-full px-5 py-2 text-xs font-bold transition-colors ${
                            isActive
                              ? "text-[#050505]"
                              : "text-[#A1A1AA] hover:text-white"
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="request-type-pill"
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 32,
                              }}
                              className="absolute inset-0 rounded-full bg-[#CCFF00]"
                            />
                          )}
                          <span className="relative z-10">{typeOpt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* 2. 2-Column Row: FULL NAME | EMAIL ADDRESS */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="req-full-name" className={LABEL_CLASS}>
                        FULL NAME
                      </label>
                      <input
                        id="req-full-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="req-email" className={LABEL_CLASS}>
                        EMAIL ADDRESS
                      </label>
                      <input
                        id="req-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  {/* 3. Full-Width Input: WHAT ARE YOU LOOKING FOR? */}
                  <div>
                    <label htmlFor="req-title" className={LABEL_CLASS}>
                      WHAT ARE YOU LOOKING FOR?
                    </label>
                    <input
                      id="req-title"
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={
                        requestType === "Internship"
                          ? "e.g. Frontend Engineering Summer Internship"
                          : "e.g. Advanced React & Next.js Bootcamp"
                      }
                      className={INPUT_CLASS}
                    />
                  </div>

                  {/* 4. 2-Column Row: CATEGORY | SKILL LEVEL */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="req-category" className={LABEL_CLASS}>
                        CATEGORY
                      </label>
                      <select
                        id="req-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className={`${INPUT_CLASS} [color-scheme:dark]`}
                      >
                        <option value="">Choose category</option>
                        {CATEGORY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="req-level" className={LABEL_CLASS}>
                        SKILL LEVEL
                      </label>
                      <select
                        id="req-level"
                        value={skillLevel}
                        onChange={(e) => setSkillLevel(e.target.value)}
                        className={`${INPUT_CLASS} [color-scheme:dark]`}
                      >
                        <option value="">Choose level</option>
                        {SKILL_LEVEL_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* 5. 2-Column Row: PREFERRED MODE | PREFERRED DURATION */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="req-mode" className={LABEL_CLASS}>
                        PREFERRED MODE
                      </label>
                      <select
                        id="req-mode"
                        value={learningMode}
                        onChange={(e) => setLearningMode(e.target.value)}
                        className={`${INPUT_CLASS} [color-scheme:dark]`}
                      >
                        <option value="">Choose mode</option>
                        {MODE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="req-duration" className={LABEL_CLASS}>
                        PREFERRED DURATION
                      </label>
                      <input
                        id="req-duration"
                        type="text"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        placeholder="e.g. 6 weeks, 3 months"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  {/* 6. Textarea: DETAILS & REQUIREMENTS */}
                  <div>
                    <label htmlFor="req-details" className={LABEL_CLASS}>
                      DETAILS &amp; REQUIREMENTS
                    </label>
                    <textarea
                      id="req-details"
                      rows={4}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Exact topics, tools, skills or the kind of company you're hoping for..."
                      className={INPUT_CLASS}
                    />
                  </div>

                  {/* 7. Date Field: TARGET DATE (OPTIONAL) */}
                  <div>
                    <label htmlFor="req-target-date" className={LABEL_CLASS}>
                      TARGET DATE (OPTIONAL)
                    </label>
                    <div className="relative">
                      <input
                        ref={dateInputRef}
                        id="req-target-date"
                        type={dateInputActive || targetDate ? "date" : "text"}
                        value={targetDate}
                        placeholder="Pick a date"
                        onFocus={() => setDateInputActive(true)}
                        onBlur={() => setDateInputActive(false)}
                        onChange={(e) => setTargetDate(e.target.value)}
                        aria-label="Target Date"
                        className={`${INPUT_CLASS} pr-10 [color-scheme:dark] [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer`}
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label="Open date picker"
                        onClick={() => {
                          setDateInputActive(true);
                          requestAnimationFrame(() => {
                            if (dateInputRef.current) {
                              dateInputRef.current.focus();
                              if (typeof dateInputRef.current.showPicker === "function") {
                                try {
                                  dateInputRef.current.showPicker();
                                } catch {
                                  // Browser blocked programmatic picker; focus handles input
                                }
                              }
                            }
                          });
                        }}
                        className="absolute right-3.5 top-3.5 text-[#71717A] transition-colors hover:text-[#CCFF00]"
                      >
                        <Calendar className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {errorMessage && (
                    <p className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-300">
                      {errorMessage}
                    </p>
                  )}

                  {/* 8. Full-Width Solid Electric Lime Submit Button */}
                  <motion.button
                    type="submit"
                    disabled={submitState === "submitting" || submitState === "sent"}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="group lime-shimmer flex w-full items-center justify-center gap-2 rounded-xl bg-[#CCFF00] px-6 py-3.5 text-sm font-bold text-[#050505] shadow-[0_0_24px_rgba(204,255,0,0.18)] transition-shadow hover:shadow-[0_0_34px_rgba(204,255,0,0.36)] disabled:opacity-90"
                  >
                    {submitState === "submitting" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : submitState === "sent" ? (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Check className="h-4 w-4" />
                        <span>Request Sent &check;</span>
                      </motion.span>
                    ) : (
                      <>
                        <Send className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
                        <span>Submit request</span>
                      </>
                    )}
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Right Column (5 of 12 cols ~38-42%): 3 Stacked Step Cards + Track Request Callout */}
          <motion.div
            variants={STEP_CONTAINER}
            initial="hidden"
            animate="visible"
            className="space-y-4 lg:col-span-5"
          >
            {STEPS_CARDS.map((step) => (
              <motion.div
                key={step.num}
                variants={STEP_ITEM}
                className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-5 transition-colors hover:border-white/20"
              >
                <div className="flex items-start gap-4">
                  <span className="font-mono text-xs font-bold text-[#CCFF00] tabular-nums pt-0.5">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                      {step.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Olive-Tinted Action Callout Card */}
            <motion.a
              variants={STEP_ITEM}
              href={urls.track}
              className="group flex items-center justify-between rounded-2xl border border-[#CCFF00]/30 bg-[#101407] p-5 transition-all hover:border-[#CCFF00]/70 hover:shadow-[0_0_28px_rgba(204,255,0,0.12)]"
            >
              <div>
                <p className="text-xs font-bold text-[#CCFF00]">
                  Already have a code? Track your request
                </p>
                <p className="mt-1 text-[11px] text-[#A1A1AA]">
                  Check review status or reply to team questions.
                </p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#CCFF00] transition-transform duration-200 group-hover:translate-x-[5px]" />
            </motion.a>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
