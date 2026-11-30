"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSignals, Signal } from "@/services/signal";
import { getAllInfos, Information } from "@/services/information";
import { getFearAndGreed, getMarketOverview } from "@/services/market";
import { getFinanceNews, NewsArticle } from "@/services/news";
import { AuthUser, getStoredUser, logout } from "@/services/auth";
import {
  ArrowUpRight,
  Compass,
  LogOut,
  Newspaper,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  LayoutDashboard,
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

export default function UserPortalPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [infos, setInfos] = useState<Information[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [fearGreed, setFearGreed] = useState<any>(null);
  const [marketData, setMarketData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadPortal = async () => {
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
      if (mktRes.status === "fulfilled") setMarketData(mktRes.value);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setUser(getStoredUser());
    loadPortal();
  }, []);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const isStaff = user?.role === "admin" || user?.role === "superadmin";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Consumer Website Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <Compass size={20} />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                TRADA Pulse
              </span>
              <span className="ml-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                Trader Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isStaff && (
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
              >
                <LayoutDashboard size={14} />
                Admin Console
              </Link>
            )}
            <button
              onClick={loadPortal}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600"
              title="Refresh feed"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-semibold text-slate-700 transition-colors"
            >
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-10">
        {/* Hero / Sentiment Strip */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-7 shadow-lg">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300 mb-2">
              Live Trading Signals & Market Intelligence
            </p>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2">
              Welcome back{user ? `, ${user.username}` : ""}
            </h1>
            <p className="text-sm text-slate-300 max-w-xl">
              Follow curated trade setups with entry, stop-loss, take-profit, and
              risk-to-reward ratios alongside real-time market briefings and global news.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Crypto Fear & Greed
              </p>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-4xl font-black text-slate-900">
                  {fearGreed?.value ?? "--"}
                </span>
                <span className="text-sm font-semibold text-emerald-600">
                  {fearGreed?.value_classification || "Market Sentiment"}
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-4">
              {marketData
                ? "Live market modules connected"
                : "Synced with TradaBackend Market API"}
            </p>
          </div>
        </section>

        {/* Signals & Briefings */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Analyst Signals ({signals.length})
              </h2>
              <span className="text-xs text-slate-500">Read-only feed</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {signals.map((s) => {
                const isLong = s.type?.toLowerCase() === "long";
                const rr = calcRR(s);
                return (
                  <div
                    key={s.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-black text-slate-900">
                          {s.symbol}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                            isLong
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {isLong ? (
                            <TrendingUp size={12} />
                          ) : (
                            <TrendingDown size={12} />
                          )}
                          {s.type}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {rr && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-mono font-bold">
                            1:{rr} RR
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold uppercase">
                          {s.status}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs bg-slate-50 rounded-xl p-3">
                      <div>
                        <p className="text-slate-400">Entry</p>
                        <p className="font-mono font-bold text-slate-900">
                          ${s.entry_price}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Take Profit</p>
                        <p className="font-mono font-bold text-emerald-600">
                          ${s.tp_price ?? "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Stop Loss</p>
                        <p className="font-mono font-bold text-rose-600">
                          ${s.sl_price ?? "-"}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                      Analyst: <span className="font-semibold text-slate-700">{(s as any).sender || "System"}</span>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Market Briefings */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Analyst Briefings
            </h2>
            <div className="space-y-3">
              {infos.map((info) => (
                <div
                  key={info.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"
                >
                  <p className="text-xs font-semibold text-emerald-700 mb-1">
                    By {info.sender || "System"}
                  </p>
                  <h3 className="font-bold text-slate-900 text-sm mb-1.5">
                    {info.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {info.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Global Financial News */}
        {news.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Newspaper size={18} className="text-slate-700" />
              <h2 className="text-lg font-bold text-slate-900">
                Global Finance News
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {news.map((item, idx) => (
                <a
                  key={item.uuid || item.id || idx}
                  href={item.url || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="group bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-emerald-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400 uppercase mb-1">
                      {item.source || "Finance Wire"}
                    </p>
                    <h3 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700 line-clamp-2">
                      {item.title}
                    </h3>
                    {(item.description || item.snippet) && (
                      <p className="mt-2 text-xs text-slate-500 line-clamp-2">
                        {item.description || item.snippet}
                      </p>
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    Read article <ArrowUpRight size={14} />
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
