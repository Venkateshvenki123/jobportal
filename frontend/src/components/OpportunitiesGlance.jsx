import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Briefcase, MapPin, Sparkles } from "lucide-react";

function RollingCounter({ target, suffix = "" }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const duration = 1100;
    const start = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, target]);

  return (
    <span ref={ref} className="font-mono text-2xl font-bold tracking-tight text-white sm:text-3xl">
      {value.toLocaleString()}
      <span className="text-[#CCFF00]">{suffix}</span>
    </span>
  );
}

function handleSpotlightMove(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
}

export default function OpportunitiesGlance({
  jobs,
  coursesCount = 0,
  internshipsCount = 0,
  resourcesCount = 0,
  urls,
}) {
  const [liveStats, setLiveStats] = useState({
    jobs: jobs.length,
    courses: coursesCount,
    internships: internshipsCount,
    resources: resourcesCount,
    learners: 0,
  });

  useEffect(() => {
    const endpoint = urls.live_stats || "/api/live-stats/";
    let cancelled = false;
    fetch(endpoint, { credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && !cancelled) {
          setLiveStats({
            jobs: Number(data.jobs || 0),
            courses: Number(data.courses || 0),
            internships: Number(data.internships || 0),
            resources: Number(data.resources || 0),
            learners: Number(data.learners || 0),
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [urls.live_stats]);

  const statItems = [
    { label: "Jobs Available", target: liveStats.jobs },
    { label: "Courses Published", target: liveStats.courses },
    { label: "Internships Open", target: liveStats.internships },
    { label: "Resources", target: liveStats.resources },
    { label: "Newsletter Subscribers", target: liveStats.learners },
  ];

  const featuredJob = jobs[0];
  const compactJobs = jobs.slice(1, 5);

  return (
    <section className="py-16 sm:py-20" aria-labelledby="glance-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#CCFF00]">
              [ LIVE MARKET SNAPSHOT ]
            </span>
            <h2
              id="glance-heading"
              className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
            >
              Opportunities, at a glance.
            </h2>
          </div>
          <a
            href={urls.jobs}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A1A1AA] transition hover:text-[#CCFF00]"
          >
            <span>Browse all openings</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </motion.div>

        {/* Top Row: 5 Equal Dark Hairline Stat Tiles */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {statItems.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              onMouseMove={handleSpotlightMove}
              className="spotlight-bento rounded-2xl border border-[#232329] bg-[#0E0E11] p-5"
            >
              <RollingCounter target={stat.target} suffix="" />
              <p className="mt-1.5 text-xs font-medium text-[#71717A]">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Asymmetric Bento Grid OR Carbon Noir Empty State */}
        {!featuredJob ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            className="mt-6 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-10 text-center"
          >
            <p className="font-mono text-xs uppercase tracking-widest text-[#CCFF00]">
              [ 00 ROLES LIVE ]
            </p>
            <h3 className="mt-3 text-xl font-bold text-white">
              No open roles right now.
            </h3>
            <p className="mx-auto mt-2 max-w-md text-xs text-[#A1A1AA]">
              New opportunities will appear here as soon as they&apos;re published.
            </p>
          </motion.div>
        ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left: Tall 2x2 Featured Job Card */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            onMouseMove={handleSpotlightMove}
            className="spotlight-bento bg-faint-grid flex flex-col justify-between rounded-2xl border border-[#232329] bg-[#0E0E11] p-6 sm:p-8 lg:col-span-6"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFF00] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#050505]">
                  <Sparkles className="h-3 w-3" />
                  Featured
                </span>
                <span className="rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#38BDF8]">
                  {featuredJob.work_mode}
                </span>
              </div>

              {/* Company Square + Title */}
              <div className="mt-7 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#232329] bg-[#16161B] font-mono text-xl font-bold text-[#CCFF00]">
                  {featuredJob.company_initial}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    {featuredJob.company}
                  </p>
                  <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
                    <a
                      href={featuredJob.url}
                      className="hover:text-[#CCFF00] transition-colors"
                    >
                      {featuredJob.title}
                    </a>
                  </h3>
                </div>
              </div>

              {/* Metadata Pills */}
              <div className="mt-6 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#232329] bg-[#16161B] px-3 py-1.5 font-mono text-xs text-white">
                  {featuredJob.salary}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#232329] bg-[#16161B] px-3 py-1.5 text-xs text-[#A1A1AA]">
                  <MapPin className="h-3.5 w-3.5 text-[#71717A]" />
                  {featuredJob.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#232329] bg-[#16161B] px-3 py-1.5 text-xs text-[#A1A1AA]">
                  <Briefcase className="h-3.5 w-3.5 text-[#71717A]" />
                  {featuredJob.experience}
                </span>
              </div>

              {/* Skills */}
              {featuredJob.skills?.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {featuredJob.skills.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-[#232329] bg-[#050505]/70 px-2.5 py-1 font-mono text-[11px] text-[#71717A]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Electric Lime Apply Now + Secondary Button */}
            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#232329] pt-6">
              <a
                href={featuredJob.apply_url || featuredJob.url}
                className="group lime-shimmer inline-flex items-center gap-2 rounded-full bg-[#CCFF00] px-6 py-3 text-xs font-bold text-[#050505] transition hover:brightness-105"
              >
                <span>Apply Now</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </a>
              <a
                href={featuredJob.url}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#232329] bg-[#16161B] px-5 py-3 text-xs font-semibold text-white transition hover:border-white/25"
              >
                <span>Role Details</span>
              </a>
            </div>
          </motion.article>

          {/* Right: 2x2 Grid of 4 Compact Job Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            {compactJobs.map((job, idx) => (
              <motion.article
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: 0.08 * idx }}
                onMouseMove={handleSpotlightMove}
                className="spotlight-bento flex flex-col justify-between rounded-2xl border border-[#232329] bg-[#0E0E11] p-5 transition hover:bg-[#16161B]/60"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-medium text-[#A1A1AA]">
                      {job.company}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        job.work_mode === "Remote"
                          ? "border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-[#38BDF8]"
                          : "border border-[#232329] bg-[#16161B] text-[#A1A1AA]"
                      }`}
                    >
                      {job.work_mode}
                    </span>
                  </div>

                  <h3 className="mt-2.5 line-clamp-2 text-base font-bold leading-snug text-white">
                    <a href={job.url} className="hover:text-[#CCFF00] transition-colors">
                      {job.title}
                    </a>
                  </h3>
                </div>

                <div className="mt-6 flex items-end justify-between gap-2 border-t border-[#232329]/70 pt-3.5">
                  <div className="space-y-0.5 text-[11px] text-[#71717A]">
                    <div className="font-mono text-[#A1A1AA]">{job.experience}</div>
                    <div className="line-clamp-1">{job.location}</div>
                  </div>
                  <a
                    href={job.apply_url || job.url}
                    className="group inline-flex shrink-0 items-center gap-1 rounded-full bg-[#CCFF00] px-3.5 py-1.5 text-[11px] font-bold text-[#050505] transition hover:brightness-105"
                  >
                    <span>Apply</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
