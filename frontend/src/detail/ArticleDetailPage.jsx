import React, { useState } from "react";
import { ArrowLeft, Check, Clock, Share2 } from "lucide-react";

export default function ArticleDetailPage({
  article,
  relatedArticles = [],
  urls,
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(article.absolute_url || window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <a
          href={urls.resources}
          className="group inline-flex items-center gap-2 font-mono text-xs font-semibold text-zinc-400 transition-colors hover:text-[#CCFF00]"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
          <span>Back to resources</span>
        </a>
        <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
          {article.category}
        </span>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <article className="space-y-6 lg:col-span-8">
          <header className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-zinc-400">
              <span className="rounded-full border border-[#CCFF00]/40 bg-[#CCFF00]/10 px-3 py-0.5 font-bold uppercase tracking-wider text-[#CCFF00]">
                {article.resource_type}
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="h-3.5 w-3.5 text-zinc-500" />
                {article.reading_time}
              </span>
              <span>&bull;</span>
              <span>Updated {article.updated_at}</span>
            </div>

            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              {article.title}
            </h1>

            {article.summary && (
              <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {article.summary}
              </p>
            )}

            <div className="mt-6 flex items-center gap-3 border-t border-white/5 pt-4">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#27272F] bg-[#141418] px-3.5 py-2 text-xs font-bold text-white transition hover:border-[#CCFF00]/50 hover:text-[#CCFF00]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#CCFF00]" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Share Link</span>
                  </>
                )}
              </button>
            </div>
          </header>

          <section className="rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6 sm:p-10">
            <div className="whitespace-pre-line text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
              {article.content}
            </div>
          </section>
        </article>

        <aside className="space-y-6 lg:col-span-4">
          <div className="sticky top-28 rounded-2xl border border-[#1F1F26] bg-[#0B0B0E] p-6">
            <h2 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
              RESOURCE INSIGHTS
            </h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <dt className="text-zinc-500">Pillar</dt>
                <dd className="font-bold text-[#CCFF00]">{article.resource_type}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Read Time</dt>
                <dd className="font-bold text-white">{article.reading_time}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Topic</dt>
                <dd className="font-bold text-white">{article.category}</dd>
              </div>
            </dl>

            {relatedArticles.length > 0 && (
              <div className="mt-6 border-t border-[#1F1F26] pt-5">
                <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  MORE IN THIS PILLAR
                </h3>
                <div className="mt-3.5 space-y-3">
                  {relatedArticles.map((rel) => (
                    <a
                      key={rel.id}
                      href={rel.url}
                      className="group block border-b border-white/5 pb-3 last:border-0 last:pb-0"
                    >
                      <p className="text-xs font-bold text-white group-hover:text-[#CCFF00]">
                        {rel.title}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-zinc-500">
                        {rel.reading_time}
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
