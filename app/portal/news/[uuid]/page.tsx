"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getNewsDetail, NewsArticle } from "@/services/news";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Newspaper,
  RefreshCw,
  User,
} from "lucide-react";

export default function PortalNewsDetailPage() {
  const params = useParams();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const rawUuid = params?.uuid;
    const uuid = Array.isArray(rawUuid) ? rawUuid[0] : rawUuid;
    if (!uuid) {
      setError("Invalid news article UUID.");
      setLoading(false);
      return;
    }

    let active = true;
    const fetchArticle = async () => {
      try {
        setLoading(true);
        const data = await getNewsDetail(decodeURIComponent(uuid));
        if (active) setArticle(data);
      } catch (err: any) {
        if (active) setError(err?.message || "Failed to load news article.");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchArticle();
    return () => {
      active = false;
    };
  }, [params?.uuid]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <RefreshCw className="animate-spin text-[#2563EB]" size={32} />
        <span className="font-numeric text-xs uppercase tracking-widest text-[#71717A]">
          Loading news article...
        </span>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-3xl mx-auto bg-[#18181B] border border-[#27272A] rounded-2xl p-10 text-center space-y-4">
        <h1 className="font-display text-xl font-bold text-[#EF4444]">
          Article Not Found
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          {error || "The requested news article could not be loaded."}
        </p>
        <Link
          href="/portal"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-[#FAFAFA] text-xs font-medium shadow-[0_0_16px_rgba(37,99,235,0.25)] transition-all"
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const coverImage = article.thumbnail || article.image_url;
  const publisherName = article.publisher || article.source || "Finance Wire";
  const originalUrl = article.original_url || article.url;
  const fullBody =
    article.body ||
    article.content ||
    article.full_text ||
    article.description ||
    article.snippet ||
    "No full article content available.";

  const authorText =
    Array.isArray(article.authors) && article.authors.length > 0
      ? article.authors.join(", ")
      : article.author || null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/portal"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] px-3.5 py-2 rounded-lg transition-all"
        >
          <ArrowLeft size={14} />
          Back to Dashboard
        </Link>

        {Array.isArray(article.topics) && article.topics.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {article.topics.map((topic) => (
              <span
                key={topic}
                className="text-[11px] font-medium uppercase tracking-wider px-2.5 py-1 rounded bg-[#27272A] text-[#A1A1AA] border border-[#3F3F46]"
              >
                {topic}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Article Container */}
      <article className="bg-[#18181B] border border-[#27272A] rounded-2xl overflow-hidden shadow-[0_0_24px_rgba(37,99,235,0.1)]">
        {coverImage && (
          <div className="w-full max-h-[420px] bg-[#09090B] border-b border-[#27272A] overflow-hidden">
            <img
              src={coverImage}
              alt={article.title}
              className="w-full max-h-[420px] object-cover"
            />
          </div>
        )}

        <div className="p-5 sm:p-6 md:p-10 space-y-6">
          <header className="space-y-4 border-b border-[#27272A] pb-6">
            {/* Publisher first, then Author(s), then Date */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#71717A]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#2563EB]/15 text-[#3B82F6] border border-[#2563EB]/30 font-semibold">
                <Newspaper size={12} />
                {publisherName}
              </span>

              {authorText && (
                <span className="inline-flex items-center gap-1.5 text-[#FAFAFA]/80 font-medium">
                  <User size={12} className="text-[#71717A]" />
                  {authorText}
                </span>
              )}

              {article.published_at && (
                <span className="font-numeric inline-flex items-center gap-1.5">
                  <Calendar size={12} />
                  {new Date(article.published_at).toLocaleString()}
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl md:text-4xl font-bold text-[#FAFAFA] leading-tight">
              {article.title}
            </h1>

            {/* Incipit / Lead */}
            {(article.incipit || article.description) && (
              <p className="text-sm md:text-base text-[#A1A1AA] leading-relaxed text-left sm:text-justify border-l-2 border-[#2563EB] pl-4 bg-[#09090B]/60 py-2.5 pr-3 rounded-r-lg">
                {article.incipit || article.description}
              </p>
            )}
          </header>

          {/* Justified Body */}
          <div className="text-sm md:text-base text-[#FAFAFA]/90 leading-relaxed whitespace-pre-wrap text-left sm:text-justify">
            {fullBody}
          </div>

          {/* Original Link Footer */}
          {originalUrl && (
            <footer className="pt-6 border-t border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-[#71717A] font-semibold">
                  Original Source
                </p>
                <a
                  href={originalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-numeric text-[#3B82F6] hover:underline break-all"
                >
                  {originalUrl}
                </a>
              </div>
              <a
                href={originalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-[#FAFAFA] text-xs font-medium shadow-[0_0_16px_rgba(37,99,235,0.25)] transition-all shrink-0 self-start sm:self-auto"
              >
                Read at {publisherName} <ExternalLink size={13} />
              </a>
            </footer>
          )}
        </div>
      </article>
    </div>
  );
}
