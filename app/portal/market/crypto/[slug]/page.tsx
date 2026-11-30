"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CryptoListing, getCryptoListings } from "@/services/market";
import {
  Activity,
  ArrowLeft,
  Clock,
  Coins,
  Layers,
  PieChart,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

const formatUsd = (val?: number | null, maxDecimals = 2) => {
  if (val === null || val === undefined || isNaN(Number(val))) return "--";
  return `$${Number(val).toLocaleString(undefined, { maximumFractionDigits: maxDecimals })}`;
};

const formatNumber = (val?: number | null, maxDecimals = 0) => {
  if (val === null || val === undefined || isNaN(Number(val))) return "--";
  return Number(val).toLocaleString(undefined, { maximumFractionDigits: maxDecimals });
};

const DeltaBadge = ({ label, value }: { label: string; value?: number | null }) => {
  const hasVal = value !== null && value !== undefined && !isNaN(Number(value));
  const num = Number(value ?? 0);
  const isPos = num >= 0;

  return (
    <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-3.5">
      <p className="text-[11px] text-[#71717A] uppercase tracking-wider">{label}</p>
      <div className="mt-1.5 flex items-center gap-1.5">
        {hasVal ? (
          <>
            {isPos ? (
              <TrendingUp size={14} className="text-[#22C55E]" />
            ) : (
              <TrendingDown size={14} className="text-[#EF4444]" />
            )}
            <span
              className={`font-numeric text-sm font-bold ${
                isPos ? "text-[#22C55E]" : "text-[#EF4444]"
              }`}
            >
              {isPos ? "+" : ""}
              {num.toFixed(2)}%
            </span>
          </>
        ) : (
          <span className="font-numeric text-sm text-[#71717A]">--</span>
        )}
      </div>
    </div>
  );
};

export default function CryptoDetailPage() {
  const params = useParams();
  const [coin, setCoin] = useState<CryptoListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCoin = async (refresh = false) => {
    const rawSlug = params?.slug;
    const key = decodeURIComponent(String(Array.isArray(rawSlug) ? rawSlug[0] : rawSlug || "")).toLowerCase();
    if (!key) {
      setError("Invalid asset identifier.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const listings = await getCryptoListings({ limit: 100, refresh });
      const found = listings.find(
        (c) =>
          c.slug?.toLowerCase() === key ||
          c.symbol?.toLowerCase() === key ||
          String(c.id) === key
      );
      if (!found) {
        setError(`Asset "${key}" not found in CoinMarketCap listings.`);
      } else {
        setCoin(found);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load asset details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoin();
  }, [params?.slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <RefreshCw className="animate-spin text-[#2563EB]" size={32} />
        <span className="font-numeric text-xs uppercase tracking-widest text-[#71717A]">
          Loading market data...
        </span>
      </div>
    );
  }

  if (error || !coin) {
    return (
      <div className="max-w-3xl mx-auto bg-[#18181B] border border-[#27272A] rounded-2xl p-10 text-center space-y-4">
        <h1 className="font-display text-xl font-bold text-[#EF4444]">
          Asset Not Found
        </h1>
        <p className="text-sm text-[#A1A1AA]">{error}</p>
        <Link
          href="/portal/market"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-[#FAFAFA] text-xs font-medium shadow-[0_0_16px_rgba(37,99,235,0.25)] transition-all"
        >
          <ArrowLeft size={14} /> Back to Market Terminal
        </Link>
      </div>
    );
  }

  const supplyPct =
    coin.max_supply && coin.circulating_supply
      ? Math.min(100, (coin.circulating_supply / coin.max_supply) * 100)
      : null;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Nav */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/portal/market"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] px-3.5 py-2 rounded-lg transition-all"
        >
          <ArrowLeft size={14} />
          Back to Market Terminal
        </Link>

        <button
          onClick={() => fetchCoin(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-[#FAFAFA] text-xs font-medium shadow-[0_0_12px_rgba(37,99,235,0.25)] transition-all"
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* Hero Price Card */}
      <section className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 sm:p-6 md:p-8 shadow-[0_0_24px_rgba(37,99,235,0.12)] space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#2563EB]/15 border border-[#2563EB]/30 flex items-center justify-center shrink-0">
              <Coins size={22} className="text-[#3B82F6]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="font-numeric text-xs px-2 py-0.5 rounded bg-[#27272A] text-[#A1A1AA] border border-[#3F3F46]">
                  Rank #{coin.cmc_rank}
                </span>
                <span className="font-numeric text-xs text-[#71717A] truncate">
                  {coin.slug}
                </span>
              </div>
              <h1 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-[#FAFAFA] mt-1">
                {coin.name}{" "}
                <span className="font-numeric text-base sm:text-lg text-[#71717A] font-normal">
                  ({coin.symbol})
                </span>
              </h1>
            </div>
          </div>

          <div className="md:text-right">
            <p className="text-[11px] uppercase tracking-wider text-[#71717A]">
              Live Price ({coin.convert || "USD"})
            </p>
            <p className="font-numeric text-2xl sm:text-3xl md:text-4xl font-bold text-[#FAFAFA] mt-1 break-all">
              {formatUsd(coin.price, 8)}
            </p>
            {coin.last_updated && (
              <p className="font-numeric text-[11px] text-[#71717A] mt-1 inline-flex items-center gap-1">
                <Clock size={11} />
                Updated: {new Date(coin.last_updated).toLocaleString()}
              </p>
            )}
          </div>
        </div>

        {/* Performance Deltas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-[#27272A]">
          <DeltaBadge label="1h Change" value={coin.percent_change_1h} />
          <DeltaBadge label="24h Change" value={coin.percent_change_24h} />
          <DeltaBadge label="7d Change" value={coin.percent_change_7d} />
          <DeltaBadge label="30d Change" value={coin.percent_change_30d} />
        </div>
      </section>

      {/* Valuation & Volume Metrics */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3B82F6]">
            <PieChart size={15} />
            Market Cap & Volume
          </div>

          <div className="space-y-3 divide-y divide-[#27272A]">
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-[#A1A1AA]">Market Cap</span>
              <span className="font-numeric text-sm font-bold text-[#FAFAFA]">
                {formatUsd(coin.market_cap, 2)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-xs text-[#A1A1AA]">Fully Diluted Market Cap</span>
              <span className="font-numeric text-sm font-bold text-[#FAFAFA]">
                {formatUsd(coin.fully_diluted_market_cap, 2)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-xs text-[#A1A1AA]">Market Cap Dominance</span>
              <span className="font-numeric text-sm font-bold text-[#3B82F6]">
                {coin.market_cap_dominance != null
                  ? `${Number(coin.market_cap_dominance).toFixed(2)}%`
                  : "--"}
              </span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-xs text-[#A1A1AA]">Volume (24h)</span>
              <span className="font-numeric text-sm font-bold text-[#FAFAFA]">
                {formatUsd(coin.volume_24h, 2)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-xs text-[#A1A1AA]">Volume Change (24h)</span>
              <span
                className={`font-numeric text-sm font-bold ${
                  Number(coin.volume_change_24h ?? 0) >= 0
                    ? "text-[#22C55E]"
                    : "text-[#EF4444]"
                }`}
              >
                {coin.volume_change_24h != null
                  ? `${Number(coin.volume_change_24h) >= 0 ? "+" : ""}${Number(
                      coin.volume_change_24h
                    ).toFixed(2)}%`
                  : "--"}
              </span>
            </div>
          </div>
        </div>

        {/* Supply Breakdown */}
        <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#84CC16]">
            <Layers size={15} />
            Supply Breakdown
          </div>

          <div className="space-y-3 divide-y divide-[#27272A]">
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-[#A1A1AA]">Circulating Supply</span>
              <span className="font-numeric text-sm font-bold text-[#FAFAFA]">
                {formatNumber(coin.circulating_supply, 2)} {coin.symbol}
              </span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-xs text-[#A1A1AA]">Total Supply</span>
              <span className="font-numeric text-sm font-bold text-[#FAFAFA]">
                {formatNumber(coin.total_supply, 2)} {coin.symbol}
              </span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-xs text-[#A1A1AA]">Max Supply</span>
              <span className="font-numeric text-sm font-bold text-[#FAFAFA]">
                {coin.max_supply != null
                  ? `${formatNumber(coin.max_supply, 0)} ${coin.symbol}`
                  : "Unlimited"}
              </span>
            </div>
          </div>

          {supplyPct !== null && (
            <div className="pt-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#71717A]">Circulating vs Max Supply</span>
                <span className="font-numeric font-bold text-[#FAFAFA]">
                  {supplyPct.toFixed(2)}%
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#09090B] border border-[#27272A] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2563EB] rounded-full shadow-[0_0_10px_rgba(37,99,235,0.5)]"
                  style={{ width: `${supplyPct}%` }}
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#27272A] flex items-center justify-between text-xs text-[#71717A]">
            <span className="inline-flex items-center gap-1.5">
              <Activity size={13} className="text-[#2563EB]" />
              CMC Asset ID: <strong className="font-numeric text-[#FAFAFA]">{coin.id}</strong>
            </span>
            <span className="font-numeric">Quote: {coin.convert || "USD"}</span>
          </div>
        </div>
      </section>
    </div>
  );
}

