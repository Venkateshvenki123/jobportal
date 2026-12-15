import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Briefcase,
  Download,
  GraduationCap,
  Inbox,
} from "lucide-react";
import { CARD_CLASS } from "./adminApi";

function AnimatedNumber({ target }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const num = Number(target || 0);
    if (num === 0) {
      setVal(0);
      return;
    }
    const start = performance.now();
    const duration = 550;
    let raf;
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(num * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return <span className="tabular-nums">{val.toLocaleString()}</span>;
}

export default function AdminOverviewView({ overview, onNavigate }) {
  const kpis = overview?.kpis || {
    total_jobs: 0,
    active_courses: 0,
    internships: 0,
    downloads: 0,
    pending_requests: 0,
  };

  const kpiCards = [
    {
      label: "TOTAL JOBS",
      value: kpis.total_jobs,
      icon: Briefcase,
      target: "jobs",
    },
    {
      label: "ACTIVE COURSES",
      value: kpis.active_courses,
      icon: BookOpen,
      target: "courses",
    },
    {
      label: "INTERNSHIPS",
      value: kpis.internships,
      icon: GraduationCap,
      target: "internships",
    },
    {
      label: "DOWNLOADS",
      value: kpis.downloads,
      icon: Download,
      target: "resources",
    },
    {
      label: "PENDING REQUESTS",
      value: kpis.pending_requests,
      icon: Inbox,
      target: "requests",
    },
  ];

  const monthly = overview?.monthly_requests || [];
  const maxMonth = Math.max(1, ...monthly.map((m) => m.count));
  const approvalRate = Number(overview?.approval_rate || 0);
  const popCategories = overview?.popular_requested_categories || [];
  const maxPop = Math.max(1, ...popCategories.map((c) => c.count));
  const jobsByCategory = overview?.jobs_by_category || [];
  const maxJobCat = Math.max(1, ...jobsByCategory.map((c) => c.count));

  // SVG Smooth Area Path coordinates (width 420, height 130)
  const svgW = 420;
  const svgH = 120;
  const pts = monthly.map((m, idx) => {
    const x =
      monthly.length > 1 ? 20 + (idx * (svgW - 40)) / (monthly.length - 1) : svgW / 2;
    const y = svgH - 18 - (m.count / maxMonth) * (svgH - 36);
    return { x, y, ...m };
  });
  const linePath =
    pts.length > 0
      ? pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")
      : "";
  const areaPath =
    pts.length > 0
      ? `${linePath} L ${pts[pts.length - 1].x} ${svgH - 12} L ${pts[0].x} ${svgH - 12} Z`
      : "";

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#CCFF00]">
          [ OPERATIONS SNAPSHOT ]
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white">Overview</h1>
      </div>

      {/* 1. 5 KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className={`${CARD_CLASS} group p-5 text-left transition-colors hover:border-[#CCFF00]/45`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#71717A]">
                  {card.label}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#CCFF00]/30 bg-[#101407] text-[#CCFF00]">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold text-white">
                <AnimatedNumber target={card.value} />
              </p>
            </motion.button>
          );
        })}
      </div>

      {/* 2. Middle Split: Monthly Request Submissions + Approval Rate */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className={`${CARD_CLASS} p-6 lg:col-span-8`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">
                Monthly request submissions
              </h2>
              <p className="mt-0.5 text-xs text-[#71717A]">
                Course &amp; internship requests received over the past 6 months
              </p>
            </div>
            <span className="font-mono text-xs text-[#CCFF00] tabular-nums">
              {overview?.total_requests || 0} total
            </span>
          </div>

          <div className="mt-5">
            {pts.length > 0 ? (
              <svg
                viewBox={`0 0 ${svgW} ${svgH + 22}`}
                className="h-44 w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="limeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#CCFF00" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#CCFF00" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d={areaPath} fill="url(#limeAreaGrad)" />
                <motion.path
                  d={linePath}
                  fill="none"
                  stroke="#CCFF00"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                />
                {pts.map((p) => (
                  <g key={p.key}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="4"
                      fill="#0B0B0E"
                      stroke="#CCFF00"
                      strokeWidth="2"
                    />
                    <text
                      x={p.x}
                      y={svgH + 14}
                      textAnchor="middle"
                      fill="#71717A"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {p.label}
                    </text>
                  </g>
                ))}
              </svg>
            ) : (
              <div className="py-12 text-center text-xs text-[#71717A]">
                No request history yet.
              </div>
            )}
          </div>
        </div>

        <div
          className={`${CARD_CLASS} flex flex-col justify-between p-6 lg:col-span-4`}
        >
          <div>
            <h2 className="text-sm font-bold text-white">Approval rate</h2>
            <p className="mt-0.5 text-xs text-[#71717A]">
              Share of reviewed community requests approved or published
            </p>
          </div>

          <div className="my-6">
            <p className="text-5xl font-bold text-[#CCFF00] tabular-nums">
              {approvalRate}%
            </p>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#141418]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${approvalRate}%` }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-[#CCFF00]"
              />
            </div>
          </div>

          <p className="font-mono text-[11px] text-[#71717A] tabular-nums">
            {overview?.approved_requests || 0} of {overview?.total_requests || 0}{" "}
            requests approved
          </p>
        </div>
      </div>

      {/* 3. Bottom Split: Popular Requested Categories + Jobs by Category (#A78BFA bars) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className={`${CARD_CLASS} p-6 lg:col-span-6`}>
          <h2 className="text-sm font-bold text-white">
            Popular requested categories
          </h2>
          <p className="mt-0.5 text-xs text-[#71717A]">
            Top tracks requested by learners
          </p>

          <div className="mt-5 space-y-3.5">
            {popCategories.length === 0 ? (
              <p className="py-6 text-xs text-[#71717A]">
                No requests submitted yet.
              </p>
            ) : (
              popCategories.map((cat) => (
                <div key={cat.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#D4D4D8]">{cat.name}</span>
                    <span className="font-mono text-[#A1A1AA] tabular-nums">
                      {cat.count}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#141418]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(cat.count / maxPop) * 100}%` }}
                      transition={{ duration: 0.6 }}
                      className="h-full rounded-full bg-[#A78BFA]"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div
          className={`${CARD_CLASS} flex flex-col justify-between p-6 lg:col-span-6`}
        >
          <div>
            <h2 className="text-sm font-bold text-white">Jobs by category</h2>
            <p className="mt-0.5 text-xs text-[#71717A]">
              Live job distribution across hiring pillars
            </p>

            <div className="mt-5 space-y-3.5">
              {jobsByCategory.length === 0 ? (
                <p className="py-6 text-xs text-[#71717A]">
                  No jobs created yet.
                </p>
              ) : (
                jobsByCategory.map((cat) => (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#D4D4D8]">{cat.name}</span>
                      <span className="font-mono text-[#A1A1AA] tabular-nums">
                        {cat.count}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#141418]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${(cat.count / maxJobCat) * 100}%`,
                        }}
                        transition={{ duration: 0.6 }}
                        className="h-full rounded-full bg-[#A78BFA]"
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-6 border-t border-[#1F1F26] pt-4 font-mono text-[11px] text-[#71717A] tabular-nums">
            {overview?.applications_received || 0} applications received &middot;{" "}
            {overview?.newsletter_subscribers || 0} newsletter subscribers
          </div>
        </div>
      </div>
    </div>
  );
}
