"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  CryptoListing,
  getMarketByModule,
  getMarketQuote,
  MarketModuleData,
  MarketQuote,
  MarketSearchResult,
  searchMarket,
} from "@/services/market";
import FearGreedGauge from "@/app/components/FearGreedGauge";
import MarketCategoryBar from "@/app/components/MarketCategoryBar";
import MarketQuoteList from "@/app/components/MarketQuoteList";
import Pagination from "@/app/components/Pagination";
import { useDebouncedValue } from "@/app/hooks/useDebouncedValue";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Coins,
  Gauge,
  Landmark,
  RefreshCw,
  Search,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";

const CATEGORY_META: Record<
  string,
  { title: string; subtitle: string; badge: string }
> = {
  crypto: {
    title: "Crypto Terminal",
    subtitle: "Spot benchmarks, Fear & Greed sentiment, top movers, and CoinMarketCap listings.",
    badge: "Digital Assets",
  },
  "us-stocks": {
    title: "US Equities",
    subtitle: "Major US tech & growth equities with intraday range, volume, and session breadth.",
    badge: "NYSE / NASDAQ",
  },
  "indo-stocks": {
    title: "Indonesia Equities (IDX)",
    subtitle: "Blue-chip IDX instruments in IDR with intraday range and volume tracking.",
    badge: "Bursa Efek Indonesia",
  },
  "index-commodity": {
    title: "Indices & Commodities",
    subtitle: "Global equity benchmarks and safe-haven gold futures for macro risk-on/off context.",
    badge: "Macro Benchmarks",
  },
  "us-treasury": {
    title: "US Treasury & Sovereign Yields",
    subtitle: "Sovereign bond yields, 2s10s curve spread analysis, and US vs ID 10Y differential.",
    badge: "Fixed Income",
  },
};

function IntradayRangeBar({ quote }: { quote: MarketQuote }) {
  const low = Number(quote.low);
  const high = Number(quote.high);
  const price = Number(quote.price);
  if (!Number.isFinite(low) || !Number.isFinite(high) || !Number.isFinite(price) || high <= low) {
    return null;
  }
  const pct = Math.max(0, Math.min(100, ((price - low) / (high - low)) * 100));

  return (
    <div className="mt-3 pt-3 border-t border-[#27272A] space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-numeric text-[#71717A]">
        <span>L: {low}</span>
        <span className="text-[#A1A1AA]">Intraday Range</span>
        <span>H: {high}</span>
      </div>
      <div className="relative h-1.5 bg-[#27272A] rounded-full overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-[#2563EB]/60 rounded-full"
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#FAFAFA] border-2 border-[#2563EB]"
          style={{ left: `calc(${pct}% - 5px)` }}
        />
      </div>
    </div>
  );
}

export default function MarketCategoryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawCat = params?.category;
  const category = decodeURIComponent(String(Array.isArray(rawCat) ? rawCat[0] : rawCat || ""));
  const meta = CATEGORY_META[category];

  const [data, setData] = useState<MarketModuleData | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery, 350);
  const [cryptoPage, setCryptoPage] = useState(1);
  const [selectedQuote, setSelectedQuote] = useState<MarketQuote | null>(null);
  const [remoteResults, setRemoteResults] = useState<MarketSearchResult[]>([]);
  const [remoteSearching, setRemoteSearching] = useState(false);
  const [fetchingSymbol, setFetchingSymbol] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCategory = async (refresh = false) => {
    if (!category) return;
    setLoading(true);
    setError("");
    try {
      const res = await getMarketByModule(category, { limit: 30, refresh });
      setData(res);
    } catch (err: any) {
      setError(err?.message || `Failed to load ${category} market data.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategory();
  }, [category]);

  useEffect(() => {
    const q = debouncedQuery.trim();
    if (!q || category === "crypto") {
      setRemoteResults([]);
      setRemoteSearching(false);
      return;
    }

    let cancelled = false;
    setRemoteSearching(true);
    const categoryFilter =
      category === "us-stocks" || category === "indo-stocks" ? category : undefined;

    searchMarket(q, { category: categoryFilter, limit: 15 })
      .then((results) => {
        if (!cancelled) setRemoteResults(results);
      })
      .catch(() => {
        if (!cancelled) setRemoteResults([]);
      })
      .finally(() => {
        if (!cancelled) setRemoteSearching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, category]);

  const handleOpenSearchResult = async (item: MarketSearchResult) => {
    if (fetchingSymbol) return;
    setFetchingSymbol(item.yahoo_symbol);
    try {
      const quote = await getMarketQuote(item.yahoo_symbol, {
        ticker: item.ticker,
        name: item.name,
        icon: item.icon,
      });
      setSelectedQuote(quote);
    } catch (err: any) {
      setError(err?.message || `Failed to load quote for ${item.ticker}.`);
    } finally {
      setFetchingSymbol(null);
    }
  };

  const quotes = data?.prices || [];

  const filteredQuotes = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return quotes;
    return quotes.filter(
      (item) =>
        item.ticker?.toLowerCase().includes(q) ||
        item.name?.toLowerCase().includes(q) ||
        item.yahoo_symbol?.toLowerCase().includes(q)
    );
  }, [quotes, debouncedQuery]);

  const treasurySpread = useMemo(() => {
    if (category !== "us-treasury") return null;
    const us10 = quotes.find((q) => q.ticker === "USGG10YR:GOV")?.price;
    const us2 = quotes.find((q) => q.ticker === "USGG2YR:GOV")?.price;
    const id10 = quotes.find((q) => q.ticker === "GIDN10YR:GOV")?.price;
    const spread2s10s =
      us10 != null && us2 != null ? Number((us10 - us2).toFixed(3)) : null;
    const idUsSpread =
      id10 != null && us10 != null ? Number((id10 - us10).toFixed(3)) : null;
    return { us10, us2, id10, spread2s10s, idUsSpread };
  }, [category, quotes]);

  const filteredListings = useMemo(() => {
    const listings = data?.market?.listings || [];
    if (!debouncedQuery.trim()) return listings;
    const q = debouncedQuery.trim().toLowerCase();
    return listings.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.symbol?.toLowerCase().includes(q) ||
        c.slug?.toLowerCase().includes(q)
    );
  }, [data, debouncedQuery]);

  const CRYPTO_PAGE_SIZE = 15;

  useEffect(() => {
    setCryptoPage(1);
  }, [debouncedQuery, category]);

  const paginatedListings = useMemo(() => {
    const start = (cryptoPage - 1) * CRYPTO_PAGE_SIZE;
    return filteredListings.slice(start, start + CRYPTO_PAGE_SIZE);
  }, [filteredListings, cryptoPage]);

  const topCryptoMovers = useMemo(() => {
    const listings = data?.market?.listings || [];
    if (!listings.length) return { gainer: null, loser: null };
    const sorted = [...listings].sort(
      (a, b) => Number(b.percent_change_24h ?? 0) - Number(a.percent_change_24h ?? 0)
    );
    return {
      gainer: sorted[0] || null,
      loser: sorted[sorted.length - 1] || null,
    };
  }, [data]);

  const isYieldCategory = category === "us-treasury";

  return (
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          href="/portal/market"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] px-3.5 py-2 rounded-lg transition-all self-start"
        >
          <ArrowLeft size={14} />
          All Market Categories
        </Link>

        <button
          onClick={() => loadCategory(true)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-[#FAFAFA] text-xs font-medium shadow-[0_0_16px_rgba(37,99,235,0.25)] transition-all disabled:opacity-40 self-start sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh {meta?.title || data?.label || category}
        </button>
      </div>

      {/* Category Navigation Bar */}
      <MarketCategoryBar />

      {/* Category Header */}
      <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 sm:p-6 shadow-[0_0_24px_rgba(37,99,235,0.1)]">
        <span className="inline-block text-[10px] font-semibold uppercase tracking-widest px-2.5 py-0.5 rounded bg-[#2563EB]/15 text-[#3B82F6] border border-[#2563EB]/30">
          {meta?.badge || "Market Module"}
        </span>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#FAFAFA] mt-3">
          {meta?.title || data?.label || category}
        </h1>
        <p className="text-sm text-[#A1A1AA] mt-1">
          {meta?.subtitle || "Real-time market data feed."}
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-40 rounded-lg bg-[#18181B] border border-[#27272A] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <>
          {/* NICHE PANEL 1: CRYPTO (Fear & Greed + Top Gainer/Loser) */}
          {category === "crypto" && data?.market && (
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Crypto Fear & Greed
                  </span>
                  <Gauge size={16} className="text-[#2563EB]" />
                </div>
                <FearGreedGauge
                  value={data.market.fear_and_greed?.value}
                  classification={data.market.fear_and_greed?.value_classification}
                />
              </div>

              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {topCryptoMovers.gainer && (
                  <div
                    onClick={() =>
                      router.push(
                        `/portal/market/crypto/${encodeURIComponent(
                          topCryptoMovers.gainer!.slug || topCryptoMovers.gainer!.symbol
                        )}`
                      )
                    }
                    className="cursor-pointer bg-[#18181B] border border-[#22C55E]/30 hover:border-[#22C55E] rounded-xl p-5 flex flex-col justify-between transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#22C55E]">
                        24h Top Gainer
                      </span>
                      <TrendingUp size={16} className="text-[#22C55E]" />
                    </div>
                    <div className="mt-4">
                      <p className="font-display text-xl font-bold text-[#FAFAFA]">
                        {topCryptoMovers.gainer.name}{" "}
                        <span className="font-numeric text-sm text-[#71717A]">
                          {topCryptoMovers.gainer.symbol}
                        </span>
                      </p>
                      <div className="mt-2 flex items-baseline gap-3">
                        <span className="font-numeric text-lg font-bold text-[#FAFAFA]">
                          ${Number(topCryptoMovers.gainer.price ?? 0).toLocaleString(undefined, { maximumFractionDigits: 6 })}
                        </span>
                        <span className="font-numeric text-sm font-bold text-[#22C55E]">
                          +{Number(topCryptoMovers.gainer.percent_change_24h ?? 0).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {topCryptoMovers.loser && (
                  <div
                    onClick={() =>
                      router.push(
                        `/portal/market/crypto/${encodeURIComponent(
                          topCryptoMovers.loser!.slug || topCryptoMovers.loser!.symbol
                        )}`
                      )
                    }
                    className="cursor-pointer bg-[#18181B] border border-[#EF4444]/30 hover:border-[#EF4444] rounded-xl p-5 flex flex-col justify-between transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#EF4444]">
                        24h Top Loser
                      </span>
                      <TrendingDown size={16} className="text-[#EF4444]" />
                    </div>
                    <div className="mt-4">
                      <p className="font-display text-xl font-bold text-[#FAFAFA]">
                        {topCryptoMovers.loser.name}{" "}
                        <span className="font-numeric text-sm text-[#71717A]">
                          {topCryptoMovers.loser.symbol}
                        </span>
                      </p>
                      <div className="mt-2 flex items-baseline gap-3">
                        <span className="font-numeric text-lg font-bold text-[#FAFAFA]">
                          ${Number(topCryptoMovers.loser.price ?? 0).toLocaleString(undefined, { maximumFractionDigits: 6 })}
                        </span>
                        <span className="font-numeric text-sm font-bold text-[#EF4444]">
                          {Number(topCryptoMovers.loser.percent_change_24h ?? 0).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* NICHE PANEL 2: US TREASURY (Yield Curve 2s10s Spread & US vs ID Spread) */}
          {category === "us-treasury" && treasurySpread && (
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5">
                <div className="flex items-center justify-between text-xs text-[#71717A]">
                  <span className="uppercase tracking-wider font-semibold">US 2s10s Curve Spread</span>
                  <Landmark size={15} className="text-[#2563EB]" />
                </div>
                <p
                  className={`font-numeric text-2xl font-bold mt-3 ${
                    (treasurySpread.spread2s10s ?? 0) >= 0 ? "text-[#22C55E]" : "text-[#EF4444]"
                  }`}
                >
                  {treasurySpread.spread2s10s != null
                    ? `${treasurySpread.spread2s10s >= 0 ? "+" : ""}${Math.round(
                        treasurySpread.spread2s10s * 100
                      )} bps`
                    : "--"}
                </p>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  {treasurySpread.spread2s10s == null
                    ? "Yield curve spread unavailable"
                    : treasurySpread.spread2s10s >= 0
                    ? "Normal upward-sloping yield curve"
                    : "Inverted yield curve (recession watch)"}
                </p>
              </div>

              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5">
                <div className="flex items-center justify-between text-xs text-[#71717A]">
                  <span className="uppercase tracking-wider font-semibold">ID10Y − US10Y Spread</span>
                  <Activity size={15} className="text-[#84CC16]" />
                </div>
                <p className="font-numeric text-2xl font-bold text-[#FAFAFA] mt-3">
                  {treasurySpread.idUsSpread != null
                    ? `${treasurySpread.idUsSpread >= 0 ? "+" : ""}${Math.round(
                        treasurySpread.idUsSpread * 100
                      )} bps`
                    : "--"}
                </p>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Emerging vs US sovereign yield premium
                </p>
              </div>

              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5">
                <div className="flex items-center justify-between text-xs text-[#71717A]">
                  <span className="uppercase tracking-wider font-semibold">Benchmark 10Y Yield</span>
                  <BarChart3 size={15} className="text-[#F59E0B]" />
                </div>
                <p className="font-numeric text-2xl font-bold text-[#FAFAFA] mt-3">
                  {treasurySpread.us10 != null ? `${treasurySpread.us10}%` : "--"}
                </p>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Global risk-free rate reference
                </p>
              </div>
            </section>
          )}

          {/* INSTRUMENTS GRID (Non-crypto categories) */}
          {category !== "crypto" && (
            <section className="space-y-4">
              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${meta?.title || category} or any ticker (e.g. AAPL, BBCA, ^GSPC)...`}
                  className="w-full bg-[#18181B] border border-[#27272A] focus:border-[#2563EB] rounded-xl pl-10 pr-9 py-2.5 text-sm text-[#FAFAFA] placeholder:text-[#71717A] outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#FAFAFA]"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <MarketQuoteList
                quotes={filteredQuotes}
                isYieldCategory={isYieldCategory}
                onSelect={(q) => setSelectedQuote(q)}
              />

              {debouncedQuery.trim() && (
                <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                      On-Demand Search (Yahoo Finance)
                    </span>
                    {remoteSearching && (
                      <span className="text-xs text-[#A1A1AA]">Searching...</span>
                    )}
                  </div>

                  {!remoteSearching && remoteResults.length === 0 ? (
                    <p className="text-xs text-[#71717A]">
                      No extra symbols found for &ldquo;{debouncedQuery.trim()}&rdquo;.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#27272A]">
                      {remoteResults.map((item) => (
                        <button
                          key={item.yahoo_symbol}
                          type="button"
                          onClick={() => handleOpenSearchResult(item)}
                          disabled={fetchingSymbol === item.yahoo_symbol}
                          className="w-full py-2.5 px-2 flex items-center justify-between gap-3 text-left hover:bg-[#27272A]/40 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {item.icon ? (
                              <img
                                src={item.icon}
                                alt={item.ticker}
                                className="w-6 h-6 rounded-full object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-6 h-6 rounded-full bg-[#2563EB]/15 border border-[#2563EB]/30 flex items-center justify-center text-[10px] font-bold text-[#3B82F6] shrink-0">
                                {item.ticker.slice(0, 2)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-display text-sm font-bold text-[#FAFAFA]">
                                  {item.ticker}
                                </span>
                                {item.exchange && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#27272A] text-[#A1A1AA]">
                                    {item.exchange}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#A1A1AA] truncate">
                                {item.name}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-medium text-[#3B82F6] shrink-0">
                            {fetchingSymbol === item.yahoo_symbol ? "Loading..." : "View Quote"}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* CRYPTO LISTINGS TABLE (Only on /portal/market/crypto) */}
          {category === "crypto" && data?.market?.listings && (
            <section className="bg-[#18181B] border border-[#27272A] rounded-xl overflow-hidden">
              <div className="p-4 border-b border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Coins size={16} className="text-[#2563EB]" />
                  <h2 className="font-display text-base font-bold text-[#FAFAFA]">
                    CoinMarketCap Listings ({filteredListings.length})
                  </h2>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter coin (e.g. BTC, SOL)..."
                    className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#09090B] border border-[#3F3F46] text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:border-[#2563EB] transition-all"
                  />
                </div>
              </div>

              {/* Mobile Card List */}
              <div className="md:hidden divide-y divide-[#27272A]">
                {paginatedListings.map((coin: CryptoListing, i: number) => {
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
                    {paginatedListings.map((coin: CryptoListing, i: number) => {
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
              <div className="px-4 pb-4">
                <Pagination
                  currentPage={cryptoPage}
                  totalItems={filteredListings.length}
                  pageSize={CRYPTO_PAGE_SIZE}
                  onPageChange={setCryptoPage}
                />
              </div>
            </section>
          )}
        </>
      )}

      {selectedQuote && (
        <div
          onClick={() => setSelectedQuote(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#18181B] border border-[#3F3F46] rounded-[12px] p-6 shadow-[0_0_40px_rgba(0,0,0,0.6)] space-y-5"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#27272A]">
              <div className="flex items-center gap-3 min-w-0">
                {selectedQuote.icon && (
                  <img
                    src={selectedQuote.icon}
                    alt={selectedQuote.ticker}
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold text-[#FAFAFA]">
                    {selectedQuote.ticker}
                  </h3>
                  <p className="text-xs text-[#A1A1AA] truncate">
                    {selectedQuote.name || selectedQuote.yahoo_symbol}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedQuote(null)}
                className="p-1.5 rounded-[8px] text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#27272A]"
              >
                <X size={18} />
              </button>
            </div>

            <div>
              <p className="font-numeric text-2xl font-bold text-[#FAFAFA]">
                {selectedQuote.price != null
                  ? isYieldCategory
                    ? `${selectedQuote.price}%`
                    : `${selectedQuote.currency === "IDR" ? "Rp " : "$"}${selectedQuote.price}`
                  : "--"}
              </p>
              {selectedQuote.percent_change != null && (
                <p
                  className={`font-numeric text-xs font-bold mt-1 ${
                    Number(selectedQuote.percent_change) >= 0
                      ? "text-[#22C55E]"
                      : "text-[#EF4444]"
                  }`}
                >
                  {Number(selectedQuote.percent_change) >= 0 ? "+" : ""}
                  {selectedQuote.change ?? 0} (
                  {Number(selectedQuote.percent_change) >= 0 ? "+" : ""}
                  {selectedQuote.percent_change}%)
                </p>
              )}
              <IntradayRangeBar quote={selectedQuote} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-numeric">
              <div className="p-3 rounded-[8px] bg-[#09090B] border border-[#27272A]">
                <span className="block text-[10px] text-[#71717A] mb-0.5">OPEN</span>
                <span className="text-[#FAFAFA] font-semibold">{selectedQuote.open ?? "--"}</span>
              </div>
              <div className="p-3 rounded-[8px] bg-[#09090B] border border-[#27272A]">
                <span className="block text-[10px] text-[#71717A] mb-0.5">PREV CLOSE</span>
                <span className="text-[#FAFAFA] font-semibold">{selectedQuote.previous_close ?? "--"}</span>
              </div>
              <div className="p-3 rounded-[8px] bg-[#09090B] border border-[#27272A]">
                <span className="block text-[10px] text-[#71717A] mb-0.5">DAY HIGH</span>
                <span className="text-[#22C55E] font-semibold">{selectedQuote.high ?? "--"}</span>
              </div>
              <div className="p-3 rounded-[8px] bg-[#09090B] border border-[#27272A]">
                <span className="block text-[10px] text-[#71717A] mb-0.5">DAY LOW</span>
                <span className="text-[#EF4444] font-semibold">{selectedQuote.low ?? "--"}</span>
              </div>
              <div className="p-3 rounded-[8px] bg-[#09090B] border border-[#27272A]">
                <span className="block text-[10px] text-[#71717A] mb-0.5">VOLUME</span>
                <span className="text-[#FAFAFA] font-semibold">
                  {selectedQuote.volume != null
                    ? Number(selectedQuote.volume).toLocaleString(undefined, { notation: "compact" })
                    : "--"}
                </span>
              </div>
              <div className="p-3 rounded-[8px] bg-[#09090B] border border-[#27272A]">
                <span className="block text-[10px] text-[#71717A] mb-0.5">YAHOO SYMBOL</span>
                <span className="text-[#3B82F6] font-semibold">{selectedQuote.yahoo_symbol ?? "--"}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

