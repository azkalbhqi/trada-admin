"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CryptoListing,
  getMarketOverview,
  MarketModuleData,
  MarketQuote,
} from "@/services/market";
import MarketCategoryBar from "@/app/components/MarketCategoryBar";
import { ArrowRight, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";

export default function PortalMarketPage() {
  const router = useRouter();
  const [modules, setModules] = useState<MarketModuleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMarkets = async (refresh = false) => {
    setLoading(true);
    setError("");
    try {
      const res = await getMarketOverview(undefined, refresh);
      const modMap = res?.modules || res || {};
      const list = Object.values(modMap) as MarketModuleData[];
      setModules(list);
    } catch (err: any) {
      setError(err?.message || "Failed to load market data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarkets();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#FAFAFA]">
            Market Summary
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Overview across all asset classes. Select any category below to open its dedicated terminal.
          </p>
        </div>

        <button
          onClick={() => fetchMarkets(true)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-[#FAFAFA] text-xs font-medium shadow-[0_0_16px_rgba(37,99,235,0.25)] transition-all disabled:opacity-40 self-start md:self-auto"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh Live Feed
        </button>
      </div>

      {/* Clickable Category Navigation Bar */}
      <MarketCategoryBar />

      {error && (
        <div className="p-4 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-sm">
          {error}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-36 rounded-lg bg-[#18181B] border border-[#27272A] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {modules.map((mod) => (
            <section key={mod.module} className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#27272A] pb-2">
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
                    {mod.label}
                  </h2>
                  <span className="font-numeric text-xs text-[#71717A] hidden sm:inline">
                    ({mod.prices?.length || 0})
                  </span>
                </div>
                <Link
                  href={`/portal/market/${mod.module}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:text-[#3B82F6] transition-colors"
                >
                  Open {mod.label} <ArrowRight size={13} />
                </Link>
              </div>

              {/* Quote Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(mod.prices || []).map((q: MarketQuote) => {
                  const pct = Number(q.percent_change ?? 0);
                  const isPos = pct >= 0;
                  return (
                    <div
                      key={q.ticker}
                      className="bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] rounded-lg p-4 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-numeric text-sm font-bold text-[#FAFAFA]">
                            {q.ticker}
                          </span>
                          <p className="text-xs text-[#A1A1AA] mt-0.5 line-clamp-1">
                            {q.name || q.yahoo_symbol}
                          </p>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-numeric text-xs font-bold border ${
                            isPos
                              ? "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30"
                              : "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30"
                          }`}
                        >
                          {isPos ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                          {isPos ? "+" : ""}
                          {pct}%
                        </span>
                      </div>

                      <div className="mt-4 flex items-baseline justify-between">
                        <span className="font-numeric text-xl font-bold text-[#FAFAFA]">
                          {q.error
                            ? "Unavailable"
                            : q.price != null
                            ? `${q.currency === "IDR" ? "Rp " : "$"}${q.price}`
                            : "--"}
                        </span>
                        {q.change != null && !q.error && (
                          <span
                            className={`font-numeric text-xs ${
                              isPos ? "text-[#22C55E]" : "text-[#EF4444]"
                            }`}
                          >
                            {isPos ? "+" : ""}
                            {q.change}
                          </span>
                        )}
                      </div>

                      {(q.high != null || q.low != null) && (
                        <div className="mt-3 pt-3 border-t border-[#27272A] flex items-center justify-between text-[11px] text-[#71717A] font-numeric">
                          <span>H: {q.high ?? "-"}</span>
                          <span>L: {q.low ?? "-"}</span>
                          <span>{q.exchange || q.source || ""}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* CMC Crypto Listings Table (when crypto module is active) */}
              {mod.market?.listings && mod.market.listings.length > 0 && (
                <div className="bg-[#18181B] border border-[#27272A] rounded-lg overflow-hidden mt-4">
                  <div className="px-4 py-3 border-b border-[#27272A] flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#FAFAFA]">
                      CoinMarketCap Top Listings
                    </h3>
                    {mod.market.fear_and_greed?.value != null && (
                      <span className="font-numeric text-xs px-2.5 py-1 rounded bg-[#2563EB]/10 text-[#3B82F6] border border-[#2563EB]/30">
                        Fear & Greed: {mod.market.fear_and_greed.value} ({mod.market.fear_and_greed.value_classification})
                      </span>
                    )}
                  </div>
                  {/* Mobile Card List */}
                  <div className="md:hidden divide-y divide-[#27272A]">
                    {mod.market.listings.map((coin: CryptoListing, i: number) => {
                      const ch24h = Number(coin.percent_change_24h ?? 0);
                      const volCh24h = Number(coin.volume_change_24h ?? 0);
                      const targetKey = encodeURIComponent(coin.slug || coin.symbol || String(coin.id));
                      return (
                        <div
                          key={coin.id || coin.symbol || i}
                          onClick={() => router.push(`/portal/market/crypto/${targetKey}`)}
                          className="p-4 active:bg-[#27272A]/70 transition-colors cursor-pointer space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-numeric text-xs text-[#71717A]">
                                #{coin.cmc_rank || i + 1}
                              </span>
                              <span className="font-semibold text-sm text-[#FAFAFA] truncate">
                                {coin.name}
                              </span>
                              <span className="font-numeric text-xs text-[#71717A]">
                                {coin.symbol}
                              </span>
                            </div>
                            <span className="font-numeric text-sm font-bold text-[#FAFAFA] shrink-0">
                              {coin.price != null
                                ? `$${Number(coin.price).toLocaleString(undefined, { maximumFractionDigits: 6 })}`
                                : "--"}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-[11px] font-numeric">
                            <div className="flex items-center gap-3">
                              <span className={ch24h >= 0 ? "text-[#22C55E]" : "text-[#EF4444]"}>
                                24h: {coin.percent_change_24h != null ? `${ch24h >= 0 ? "+" : ""}${ch24h.toFixed(2)}%` : "--"}
                              </span>
                              <span className={volCh24h >= 0 ? "text-[#22C55E]" : "text-[#EF4444]"}>
                                Vol: {coin.volume_change_24h != null ? `${volCh24h >= 0 ? "+" : ""}${volCh24h.toFixed(2)}%` : "--"}
                              </span>
                            </div>
                            <span className="text-[#A1A1AA]">
                              MCap: {coin.market_cap != null ? `$${Number(coin.market_cap).toLocaleString(undefined, { notation: "compact", maximumFractionDigits: 2 })}` : "--"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#27272A] text-[11px] uppercase tracking-wider text-[#71717A]">
                          <th className="px-4 py-3">#</th>
                          <th className="px-4 py-3">Asset</th>
                          <th className="px-4 py-3 text-right">Price</th>
                          <th className="px-4 py-3 text-right">Change 24h</th>
                          <th className="px-4 py-3 text-right">Vol Change 24h</th>
                          <th className="px-4 py-3 text-right">Market Cap</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#27272A] text-xs">
                        {mod.market.listings.map((coin: CryptoListing, i: number) => {
                          const ch24h = Number(coin.percent_change_24h ?? 0);
                          const volCh24h = Number(coin.volume_change_24h ?? 0);
                          const targetKey = encodeURIComponent(coin.slug || coin.symbol || String(coin.id));
                          return (
                            <tr
                              key={coin.id || coin.symbol || i}
                              onClick={() => router.push(`/portal/market/crypto/${targetKey}`)}
                              className="cursor-pointer hover:bg-[#27272A]/70 transition-colors group"
                            >
                              <td className="px-4 py-3 font-numeric text-[#71717A]">
                                {coin.cmc_rank || i + 1}
                              </td>
                              <td className="px-4 py-3">
                                <span className="font-semibold text-[#FAFAFA] group-hover:text-[#3B82F6] transition-colors">
                                  {coin.name}
                                </span>
                                <span className="ml-2 font-numeric text-[#71717A]">{coin.symbol}</span>
                              </td>
                              <td className="px-4 py-3 text-right font-numeric font-bold text-[#FAFAFA]">
                                {coin.price != null
                                  ? `$${Number(coin.price).toLocaleString(undefined, { maximumFractionDigits: 6 })}`
                                  : "--"}
                              </td>
                              <td
                                className={`px-4 py-3 text-right font-numeric font-semibold ${
                                  ch24h >= 0 ? "text-[#22C55E]" : "text-[#EF4444]"
                                }`}
                              >
                                {coin.percent_change_24h != null
                                  ? `${ch24h >= 0 ? "+" : ""}${ch24h.toFixed(2)}%`
                                  : "--"}
                              </td>
                              <td
                                className={`px-4 py-3 text-right font-numeric ${
                                  volCh24h >= 0 ? "text-[#22C55E]" : "text-[#EF4444]"
                                }`}
                              >
                                {coin.volume_change_24h != null
                                  ? `${volCh24h >= 0 ? "+" : ""}${volCh24h.toFixed(2)}%`
                                  : "--"}
                              </td>
                              <td className="px-4 py-3 text-right font-numeric text-[#A1A1AA]">
                                {coin.market_cap != null
                                  ? `$${Number(coin.market_cap).toLocaleString(undefined, { maximumFractionDigits: 0 })}`
                                  : "--"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

