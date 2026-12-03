"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getFinanceNews, NewsArticle } from "@/services/news";
import Pagination from "@/app/components/Pagination";
import { useDebouncedValue } from "@/app/hooks/useDebouncedValue";
import {
  ArrowUpRight,
  Calendar,
  Newspaper,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

const NEWS_TOPICS = [
  { key: "finance", label: "Finance" },
  { key: "economy", label: "Economy" },
  { key: "digital currencies", label: "Crypto & Digital" },
  { key: "markets", label: "Markets" },
  { key: "technology", label: "Tech" },
];

const PAGE_SIZE = 9;

export default function PortalNewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [topic, setTopic] = useState("finance");
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNews = async (
    selectedTopic = topic,
    inTitle = submittedSearch || debouncedSearch,
    refresh = false
  ) => {
    setLoading(true);
    setError("");
    try {
      const data = await getFinanceNews({
        topic: selectedTopic,
        ...(inTitle.trim() ? { in_title: inTitle.trim() } : {}),
        refresh,
      });
      setArticles(data);
      setCurrentPage(1);
    } catch (err: any) {
      setError(err?.message || "Failed to load news feed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews(topic, submittedSearch || debouncedSearch);
  }, [topic, submittedSearch, debouncedSearch]);

  const filteredArticles = useMemo(() => {
    if (!debouncedSearch.trim()) return articles;
    const q = debouncedSearch.trim().toLowerCase();
    return articles.filter(
      (a) =>
        a.title?.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.incipit?.toLowerCase().includes(q) ||
        (a.publisher || a.source || "").toLowerCase().includes(q)
    );
  }, [articles, debouncedSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  const paginatedArticles = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredArticles.slice(start, start + PAGE_SIZE);
  }, [filteredArticles, currentPage]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedSearch(searchInput);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSubmittedSearch("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#FAFAFA]">
            Global Market News
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Search financial headlines across global wires and read full articles in-app.
          </p>
        </div>

        <button
          onClick={() => loadNews(topic, submittedSearch, true)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-[#FAFAFA] text-xs font-medium shadow-[0_0_16px_rgba(37,99,235,0.25)] transition-all disabled:opacity-40 self-start md:self-auto"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh News
        </button>
      </div>

      {/* Topics + Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#18181B] border border-[#27272A] rounded-xl p-4">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          {NEWS_TOPICS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTopic(t.key)}
              className={`px-3 py-2 sm:py-1.5 rounded-lg text-xs font-medium border transition-all ${
                topic === t.key
                  ? "bg-[#2563EB] border-[#2563EB] text-[#FAFAFA] shadow-[0_0_12px_rgba(37,99,235,0.25)]"
                  : "bg-[#09090B] border-[#27272A] text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full lg:w-96">
          <div className="relative flex-1">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search news title or publisher..."
              className="w-full h-10 pl-9 pr-8 rounded-lg bg-[#09090B] border border-[#3F3F46] text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:border-[#2563EB] focus:shadow-[0_0_8px_rgba(37,99,235,0.25)] transition-all"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#FAFAFA]"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="h-10 px-4 rounded-lg bg-[#27272A] hover:bg-[#3F3F46] border border-[#3F3F46] text-xs font-medium text-[#FAFAFA] transition-colors shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-sm">
          {error}
        </div>
      )}

      {/* Articles Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-xl bg-[#18181B] border border-[#27272A] animate-pulse"
            />
          ))}
        </div>
      ) : paginatedArticles.length === 0 ? (
        <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-12 text-center text-sm text-[#71717A]">
          No news articles matched your search.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedArticles.map((item, idx) => {
              const cover = item.thumbnail || item.image_url;
              const publisher = item.publisher || item.source || "Finance Wire";
              const summary = item.incipit || item.description || item.snippet;

              const inner = (
                <>
                  {cover ? (
                    <div className="h-40 w-full bg-[#09090B] border-b border-[#27272A] overflow-hidden">
                      <img
                        src={cover}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>
                  ) : (
                    <div className="h-24 w-full bg-[#09090B] border-b border-[#27272A] flex items-center justify-center">
                      <Newspaper size={22} className="text-[#27272A]" />
                    </div>
                  )}

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#71717A] mb-2">
                        <span className="font-semibold text-[#3B82F6] uppercase tracking-wider truncate">
                          {publisher}
                        </span>
                        {item.published_at && (
                          <span className="font-numeric inline-flex items-center gap-1 shrink-0">
                            <Calendar size={11} />
                            {new Date(item.published_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      <h2 className="font-display text-base font-bold text-[#FAFAFA] group-hover:text-[#3B82F6] transition-colors line-clamp-2">
                        {item.title}
                      </h2>

                      {summary && (
                        <p className="mt-2 text-xs text-[#A1A1AA] line-clamp-3 leading-relaxed">
                          {summary}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#27272A] flex items-center gap-1 text-xs font-medium text-[#2563EB]">
                      Read article <ArrowUpRight size={14} />
                    </div>
                  </div>
                </>
              );

              if (item.uuid) {
                return (
                  <Link
                    key={item.uuid}
                    href={`/portal/news/${encodeURIComponent(item.uuid)}`}
                    className="group bg-[#18181B] border border-[#27272A] hover:border-[#2563EB]/60 hover:shadow-[0_0_16px_rgba(37,99,235,0.15)] rounded-xl overflow-hidden flex flex-col transition-all"
                  >
                    {inner}
                  </Link>
                );
              }

              return (
                <a
                  key={item.id || idx}
                  href={item.url || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="group bg-[#18181B] border border-[#27272A] hover:border-[#2563EB]/60 rounded-xl overflow-hidden flex flex-col transition-all"
                >
                  {inner}
                </a>
              );
            })}
          </div>

          <Pagination
            currentPage={currentPage}
            totalItems={filteredArticles.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}

