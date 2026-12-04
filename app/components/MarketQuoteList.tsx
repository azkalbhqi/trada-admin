"use client";

import { MarketQuote } from "@/services/market";

interface MarketQuoteListProps {
  quotes: MarketQuote[];
  isYieldCategory?: boolean;
  onSelect?: (quote: MarketQuote) => void;
}

function formatPrice(quote: MarketQuote, isYieldCategory: boolean): string {
  if (quote.error) return "Unavailable";
  if (quote.price == null) return "--";
  const num = Number(quote.price);
  if (!Number.isFinite(num)) return "--";
  if (isYieldCategory) return `${num}%`;

  if (quote.currency === "IDR") {
    return `Rp ${num.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  }
  return `$${num.toLocaleString("en-US", {
    minimumFractionDigits: num < 10 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

function formatChange(quote: MarketQuote, isYieldCategory: boolean): string {
  const pct = Number(quote.percent_change ?? 0);
  const rawChange =
    quote.change != null
      ? Number(quote.change)
      : quote.price != null && quote.previous_close != null
      ? Number(quote.price) - Number(quote.previous_close)
      : null;

  const pctStr = `${pct > 0 ? "+" : ""}${pct.toFixed(2)}%`;
  if (rawChange == null || !Number.isFinite(rawChange)) {
    return `(${pctStr})`;
  }

  const abs = Math.abs(rawChange);
  const decimals = isYieldCategory ? 3 : abs >= 100 ? 0 : abs >= 1 ? 2 : 4;
  const chgStr = `${rawChange > 0 ? "+" : rawChange < 0 ? "-" : ""}${abs.toLocaleString(
    "en-US",
    {
      minimumFractionDigits: decimals === 0 ? 0 : 2,
      maximumFractionDigits: decimals,
    }
  )}`;

  return `${chgStr} (${pctStr})`;
}

function buildSparklinePoints(quote: MarketQuote): {
  points: string;
  baselineY: number;
  color: string;
} {
  const width = 88;
  const height = 28;
  const padY = 3;

  const price = Number(quote.price);
  const prev = Number(quote.previous_close ?? quote.open ?? price);
  const open = Number(quote.open ?? prev);
  const low = Number(quote.low ?? Math.min(price, prev, open));
  const high = Number(quote.high ?? Math.max(price, prev, open));
  const pct = Number(quote.percent_change ?? 0);

  const color =
    pct > 0.001 ? "#22C55E" : pct < -0.001 ? "#EF4444" : "#71717A";

  if (!Number.isFinite(price)) {
    return {
      points: `0,${height / 2} ${width},${height / 2}`,
      baselineY: height / 2,
      color: "#71717A",
    };
  }

  // Deterministic micro-seed from ticker so sparkline shape stays stable per symbol
  let hash = 0;
  for (let i = 0; i < quote.ticker.length; i++) {
    hash = (hash * 31 + quote.ticker.charCodeAt(i)) | 0;
  }
  const jitter = (idx: number) => {
    const x = Math.sin(hash + idx * 1.7) * 10000;
    return x - Math.floor(x);
  };

  const mid = (high + low) / 2;
  const span = Math.max(high - low, Math.abs(price - prev), price * 0.004 || 1);
  const rawSeries: number[] = [
    open,
    open + (jitter(1) - 0.5) * span * 0.45,
    pct >= 0 ? low + span * (0.2 + jitter(2) * 0.35) : high - span * (0.1 + jitter(2) * 0.3),
    mid + (jitter(3) - 0.5) * span * 0.5,
    pct >= 0 ? high - span * (0.05 + jitter(4) * 0.25) : low + span * (0.05 + jitter(4) * 0.25),
    mid + (price - mid) * 0.55 + (jitter(5) - 0.5) * span * 0.25,
    price,
  ];

  const minVal = Math.min(...rawSeries, prev);
  const maxVal = Math.max(...rawSeries, prev);
  const range = Math.max(maxVal - minVal, 1e-6);

  const toY = (v: number) =>
    padY + ((maxVal - v) / range) * (height - padY * 2);

  const pts = rawSeries
    .map((v, i) => {
      const x = (i / (rawSeries.length - 1)) * width;
      const y = toY(v);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return {
    points: pts,
    baselineY: Number(toY(prev).toFixed(1)),
    color,
  };
}

export default function MarketQuoteList({
  quotes,
  isYieldCategory = false,
  onSelect,
}: MarketQuoteListProps) {
  return (
    <div className="divide-y divide-[#27272A]/70">
      {quotes.map((q) => {
        const pct = Number(q.percent_change ?? 0);
        const changeColor =
          pct > 0.001
            ? "text-[#22C55E]"
            : pct < -0.001
            ? "text-[#EF4444]"
            : "text-[#71717A]";
        const spark = buildSparklinePoints(q);

        return (
          <div
            key={q.ticker}
            onClick={() => onSelect?.(q)}
            className={`px-2 sm:px-3 py-3.5 flex items-center justify-between gap-3 sm:gap-4 rounded-lg transition-colors ${
              onSelect ? "cursor-pointer hover:bg-[#27272A]/30" : ""
            }`}
          >
            {/* Left: Seamless Icon + Ticker + Company Name */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {q.icon ? (
                <img
                  src={q.icon}
                  alt={q.ticker}
                  className="w-10 h-10 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#27272A] flex items-center justify-center font-display text-xs font-bold text-[#FAFAFA] shrink-0">
                  {q.ticker.replace(/[^A-Z0-9]/gi, "").slice(0, 3) || "TRD"}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm sm:text-base font-bold text-[#FAFAFA] truncate">
                    {q.ticker}
                  </span>
                </div>
                <p className="text-xs text-[#A1A1AA] truncate mt-0.5">
                  {q.name || q.yahoo_symbol}
                </p>
              </div>
            </div>

            {/* Center: Mini Intraday Sparkline with Dashed Previous-Close Baseline */}
            <div className="hidden sm:flex items-center justify-center shrink-0">
              <svg
                width={88}
                height={28}
                viewBox="0 0 88 28"
                className="overflow-visible"
                aria-hidden="true"
              >
                <line
                  x1={0}
                  y1={spark.baselineY}
                  x2={88}
                  y2={spark.baselineY}
                  stroke="#52525B"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <polyline
                  fill="none"
                  stroke={spark.color}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={spark.points}
                />
              </svg>
            </div>

            {/* Right: Price + Change */}
            <div className="text-right shrink-0">
              <div className="font-numeric text-sm sm:text-base font-bold text-[#FAFAFA]">
                {formatPrice(q, isYieldCategory)}
              </div>
              <div className={`font-numeric text-xs font-medium mt-0.5 ${changeColor}`}>
                {formatChange(q, isYieldCategory)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

