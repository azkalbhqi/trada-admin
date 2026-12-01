"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSignals, Signal } from "@/services/signal";
import { DEFAULT_INFO_IMAGE, getAllInfos, Information } from "@/services/information";
import { getFearAndGreed, getMarketOverview, MarketQuote } from "@/services/market";
import { getFinanceNews, NewsArticle } from "@/services/news";
import { AuthUser, getStoredUser } from "@/services/auth";
import FearGreedGauge from "@/app/components/FearGreedGauge";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Gauge,
  Newspaper,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

const calcRR = (s: Signal) => {
  const entry = Number(s.entry_price);
  const sl = Number(s.sl_price);
  const tp = Number(s.tp_price);
  if (!entry || !sl || !tp) return null;
  const risk = Math.abs(entry - sl);
  const reward = Math.abs(tp - entry);
  if (risk <= 0) return null;
  return (reward / risk).toFixed(2);
};

const statusChipClass = (status: string) => {
  switch (status?.toLowerCase()) {
    case "profit":
      return "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/25";
    case "loss":
    case "cancelled":
      return "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/25";
    case "running":
      return "bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/25";
    default:
      return "bg-[#2563EB]/10 text-[#3B82F6] border-[#2563EB]/25";
  }
};

export default function UserPortalDashboard() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [infos, setInfos] = useState<Information[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [fearGreed, setFearGreed] = useState<any>(null);
  const [marketHighlights, setMarketHighlights] = useState<MarketQuote[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [sigRes, infoRes, newsRes, fgRes, mktRes] = await Promise.allSettled([
        getSignals(),
        getAllInfos(),
        getFinanceNews("finance"),
        getFearAndGreed(),
        getMarketOverview("crypto,us-stocks"),
      ]);

      if (sigRes.status === "fulfilled") setSignals(sigRes.value);
      if (infoRes.status === "fulfilled") setInfos(infoRes.value);
      if (newsRes.status === "fulfilled") setNews(newsRes.value.slice(0, 6));
      if (fgRes.status === "fulfilled") setFearGreed(fgRes.value);
      if (mktRes.status === "fulfilled") {
        const modulesObj = mktRes.value?.modules || mktRes.value || {};
        const quotes: MarketQuote[] = [];
        Object.values(modulesObj).forEach((mod: any) => {
          if (Array.isArray(mod?.prices)) {
            quotes.push(...mod.prices);
          }
        });
        setMarketHighlights(quotes.slice(0, 6));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setUser(getStoredUser());
    loadDashboard();
  }, []);

  const fgValue = Number(fearGreed?.value);
  const fgColor =
    !isNaN(fgValue) && fgValue >= 60
      ? "text-[#22C55E]"
      : !isNaN(fgValue) && fgValue <= 40
      ? "text-[#EF4444]"
      : "text-[#F59E0B]";

  return (
    <div className="space-y-8">
      {/* HERO & SENTIMENT */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#18181B] border border-[#27272A] rounded-2xl p-6 md:p-8 shadow-[0_0_24px_rgba(37,99,235,0.12)] relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#2563EB]/10 blur-3xl pointer-events-none" />
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#3B82F6] bg-[#2563EB]/10 border border-[#2563EB]/30 px-2.5 py-1 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16] animate-pulse" />
                Live Market Intelligence
              </span>
              <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#FAFAFA] mt-4">
                Welcome back{user ? `, ${user.username}` : ""}
              </h1>
              <p className="text-sm text-[#A1A1AA] mt-2 max-w-xl leading-relaxed">
                Real-time trading signals from verified analysts, multi-market price feeds, and curated intelligence briefings in one high-contrast terminal.
              </p>
            </div>
            <button
              onClick={loadDashboard}
              title="Refresh dashboard"
              className="p-2.5 rounded-lg bg-[#27272A] border border-[#3F3F46] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#2563EB] transition-all shrink-0"
            >
              <RefreshCw size={16} className={loading ? "animate-spin text-[#2563EB]" : ""} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3 mt-6">
            <Link
              href="/portal/market"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-[#FAFAFA] text-xs font-medium shadow-[0_0_16px_rgba(37,99,235,0.3)] transition-all"
            >
              <BarChart3 size={14} /> Explore Markets
            </Link>
            <Link
              href="/portal/signal"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-lg border border-[#2563EB] text-[#2563EB] hover:bg-[#2563EB]/10 text-xs font-medium transition-all"
            >
              <TrendingUp size={14} /> View Signals by Analyst
            </Link>
            <Link
              href="/portal/information"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-lg bg-[#27272A] hover:bg-[#3F3F46] text-[#FAFAFA] text-xs font-medium transition-all"
            >
              <BookOpen size={14} /> Read Briefings
            </Link>
          </div>
        </div>

        {/* Crypto Fear & Greed Card */}
        <div className="bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] rounded-2xl p-6 flex flex-col justify-between transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
              Crypto Fear & Greed
            </span>
            <Gauge size={18} className="text-[#2563EB]" />
          </div>

          <FearGreedGauge
            value={fearGreed?.value}
            classification={fearGreed?.value_classification}
          />

          <div className="pt-3 border-t border-[#27272A] flex items-center justify-between text-xs text-[#71717A]">
            <span>Active Signals: <strong className="font-numeric text-[#FAFAFA]">{signals.filter(s => s.status === "active" || s.status === "running").length}</strong></span>
            <span>Briefings: <strong className="font-numeric text-[#FAFAFA]">{infos.length}</strong></span>
          </div>
        </div>
      </section>

      {/* MARKET HIGHLIGHTS */}
      {marketHighlights.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
              Market Pulse
            </h2>
            <Link
              href="/portal/market"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:text-[#3B82F6]"
            >
              All categories <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {marketHighlights.map((q) => {
              const pct = Number(q.percent_change ?? 0);
              const isPos = pct >= 0;
              return (
                <div
                  key={q.ticker}
                  className="bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] rounded-lg p-3.5 transition-all"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-numeric text-xs font-bold text-[#FAFAFA] truncate">
                      {q.ticker}
                    </span>
                    <span
                      className={`font-numeric text-[11px] font-bold ${
                        isPos ? "text-[#22C55E]" : "text-[#EF4444]"
                      }`}
                    >
                      {isPos ? "+" : ""}{pct}%
                    </span>
                  </div>
                  <p className="text-[11px] text-[#71717A] truncate mt-0.5">
                    {q.name || q.yahoo_symbol}
                  </p>
                  <p className="font-numeric text-sm font-bold text-[#FAFAFA] mt-2">
                    {q.price != null ? `${q.currency === "IDR" ? "Rp" : "$"}${q.price}` : "--"}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* LATEST SIGNALS & BRIEFINGS */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Latest Signals */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
              Latest Trading Signals
            </h2>
            <Link
              href="/portal/signal"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:text-[#3B82F6]"
            >
              Filter by analyst <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loading && signals.length === 0 ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 rounded-lg bg-[#18181B] border border-[#27272A] animate-pulse"
                />
              ))
            ) : signals.length === 0 ? (
              <div className="col-span-2 bg-[#18181B] border border-[#27272A] rounded-lg p-8 text-center text-sm text-[#71717A]">
                No trading signals published yet.
              </div>
            ) : (
              signals.slice(0, 4).map((s) => {
                const isLong = s.type?.toLowerCase() === "long";
                const rr = calcRR(s);
                return (
                  <div
                    key={s.id}
                    className="bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] rounded-lg p-4 transition-all"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-bold text-[#FAFAFA]">
                          {s.symbol}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${
                            isLong
                              ? "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30"
                              : "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30"
                          }`}
                        >
                          {isLong ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                          {s.type}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {rr && (
                          <span className="font-numeric px-2 py-0.5 rounded bg-[#27272A] text-[#A1A1AA] text-[11px]">
                            1:{rr}
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-medium uppercase border ${statusChipClass(
                            s.status
                          )}`}
                        >
                          {s.status}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-[#09090B] border border-[#27272A] rounded-lg p-3">
                      <div>
                        <p className="text-[11px] text-[#71717A]">Entry</p>
                        <p className="font-numeric text-xs font-bold text-[#FAFAFA] mt-0.5">
                          {s.entry_price}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#71717A]">TP</p>
                        <p className="font-numeric text-xs font-bold text-[#22C55E] mt-0.5">
                          {s.tp_price ?? "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#71717A]">SL</p>
                        <p className="font-numeric text-xs font-bold text-[#EF4444] mt-0.5">
                          {s.sl_price ?? "-"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs text-[#71717A]">
                      <span>
                        Analyst: <span className="text-[#FAFAFA] font-medium">{s.sender || "System"}</span>
                      </span>
                      <span className="font-numeric text-[11px]">
                        {s.created_at ? new Date(s.created_at).toLocaleDateString() : ""}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Latest Information */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
              Latest Briefings
            </h2>
            <Link
              href="/portal/information"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:text-[#3B82F6]"
            >
              All <ArrowRight size={14} />
            </Link>
          </div>

          <div className="space-y-3">
            {infos.slice(0, 3).map((info) => (
              <Link
                key={info.id}
                href={`/portal/information/${info.id}`}
                className="block bg-[#18181B] border border-[#27272A] hover:border-[#2563EB]/50 rounded-lg p-4 transition-all group"
              >
                <div className="flex gap-3">
                  <img
                    src={info.image_url || DEFAULT_INFO_IMAGE}
                    alt={info.title}
                    className="w-16 h-16 rounded-lg object-cover border border-[#27272A] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#3B82F6]">
                      {info.sender || "System"}
                    </p>
                    <h3 className="text-sm font-semibold text-[#FAFAFA] group-hover:text-[#3B82F6] transition-colors line-clamp-1 mt-0.5">
                      {info.title}
                    </h3>
                    <p className="text-xs text-[#A1A1AA] line-clamp-2 mt-1 leading-relaxed">
                      {info.body}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* GLOBAL FINANCE NEWS */}
      {news.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Newspaper size={18} className="text-[#2563EB]" />
              <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
                Global Finance News
              </h2>
            </div>
            <Link
              href="/portal/news"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:text-[#3B82F6]"
            >
              All news & search <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {news.map((item, idx) => {
              const cardContent = (
                <>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                      {item.publisher || item.source || "Finance Wire"}
                    </p>
                    <h3 className="text-sm font-semibold text-[#FAFAFA] group-hover:text-[#3B82F6] line-clamp-2 mt-1.5">
                      {item.title}
                    </h3>
                    {(item.description || item.snippet) && (
                      <p className="mt-2 text-xs text-[#A1A1AA] line-clamp-2">
                        {item.description || item.snippet}
                      </p>
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-xs font-medium text-[#2563EB]">
                    Read article <ArrowUpRight size={14} />
                  </div>
                </>
              );

              if (item.uuid) {
                return (
                  <Link
                    key={item.uuid}
                    href={`/portal/news/${encodeURIComponent(item.uuid)}`}
                    className="group bg-[#18181B] border border-[#27272A] hover:border-[#2563EB]/50 rounded-lg p-4 transition-all flex flex-col justify-between"
                  >
                    {cardContent}
                  </Link>
                );
              }

              return (
                <a
                  key={item.id || idx}
                  href={item.url || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="group bg-[#18181B] border border-[#27272A] hover:border-[#2563EB]/50 rounded-lg p-4 transition-all flex flex-col justify-between"
                >
                  {cardContent}
                </a>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
