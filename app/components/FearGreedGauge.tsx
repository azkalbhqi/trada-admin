"use client";

interface FearGreedGaugeProps {
  value: number | null | undefined;
  classification?: string | null;
}

const getZoneColor = (val: number) => {
  if (val <= 24) return { stroke: "#EF4444", text: "text-[#EF4444]", glow: "rgba(239,68,68,0.45)" };
  if (val <= 44) return { stroke: "#F97316", text: "text-[#F97316]", glow: "rgba(249,115,22,0.45)" };
  if (val <= 55) return { stroke: "#F59E0B", text: "text-[#F59E0B]", glow: "rgba(245,158,11,0.45)" };
  if (val <= 75) return { stroke: "#84CC16", text: "text-[#84CC16]", glow: "rgba(132,204,22,0.45)" };
  return { stroke: "#22C55E", text: "text-[#22C55E]", glow: "rgba(34,197,94,0.45)" };
};

export default function FearGreedGauge({ value, classification }: FearGreedGaugeProps) {
  const hasValue = value !== null && value !== undefined && !isNaN(Number(value));
  const clamped = hasValue ? Math.max(0, Math.min(100, Number(value))) : 0;
  const zone = getZoneColor(clamped);

  // Semi-circle geometry: center (110, 105), radius 82
  const cx = 110;
  const cy = 105;
  const r = 82;
  const arcLength = Math.PI * r;
  const dashOffset = arcLength * (1 - clamped / 100);

  // Indicator dot position along the top semi-circle (180deg = 0, 0deg = 100)
  const angleRad = Math.PI * (1 - clamped / 100);
  const dotX = cx + r * Math.cos(angleRad);
  const dotY = cy - r * Math.sin(angleRad);

  return (
    <div className="flex flex-col items-center justify-center my-2">
      <svg
        viewBox="0 0 220 128"
        className="w-full max-w-[230px] overflow-visible"
        aria-label={`Fear and Greed Index: ${hasValue ? clamped : "unavailable"}`}
      >
        <defs>
          <linearGradient id="fgScaleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="28%" stopColor="#F97316" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="75%" stopColor="#84CC16" />
            <stop offset="100%" stopColor="#22C55E" />
          </linearGradient>
        </defs>

        {/* Subtle outer gradient reference arc */}
        <path
          d={`M ${cx - (r + 10)} ${cy} A ${r + 10} ${r + 10} 0 0 1 ${cx + (r + 10)} ${cy}`}
          fill="none"
          stroke="url(#fgScaleGrad)"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.35"
        />

        {/* Track arc */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#27272A"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {/* Active value arc */}
        {hasValue && (
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke={zone.stroke}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={arcLength}
            strokeDashoffset={dashOffset}
            style={{
              filter: `drop-shadow(0 0 8px ${zone.glow})`,
              transition: "stroke-dashoffset 700ms ease-out",
            }}
          />
        )}

        {/* Indicator dot */}
        {hasValue && (
          <circle
            cx={dotX}
            cy={dotY}
            r="6"
            fill="#FAFAFA"
            stroke={zone.stroke}
            strokeWidth="3"
          />
        )}

        {/* Scale labels */}
        <text x="16" y="122" fill="#71717A" fontSize="10" className="font-numeric">
          0
        </text>
        <text x="190" y="122" fill="#71717A" fontSize="10" className="font-numeric">
          100
        </text>

        {/* Center score */}
        <text
          x={cx}
          y={cy - 18}
          textAnchor="middle"
          fill={hasValue ? zone.stroke : "#71717A"}
          fontSize="34"
          fontWeight="700"
          className="font-numeric"
        >
          {hasValue ? clamped : "--"}
        </text>
        <text
          x={cx}
          y={cy + 3}
          textAnchor="middle"
          fill="#FAFAFA"
          fontSize="12"
          fontWeight="600"
        >
          {classification || "Market Sentiment"}
        </text>
      </svg>
    </div>
  );
}

