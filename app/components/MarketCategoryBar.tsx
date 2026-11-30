"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Coins, Globe, Landmark, TrendingUp } from "lucide-react";

const MARKET_NAV_ITEMS = [
  { key: "all", label: "All Summary", href: "/portal/market", icon: Globe },
  { key: "crypto", label: "Crypto", href: "/portal/market/crypto", icon: Coins },
  { key: "us-stocks", label: "US Stocks", href: "/portal/market/us-stocks", icon: BarChart3 },
  { key: "indo-stocks", label: "Indo Stocks", href: "/portal/market/indo-stocks", icon: BarChart3 },
  { key: "index-commodity", label: "Index & Commodity", href: "/portal/market/index-commodity", icon: TrendingUp },
  { key: "us-treasury", label: "US Treasury", href: "/portal/market/us-treasury", icon: Landmark },
];

export default function MarketCategoryBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Market Categories"
      className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-2"
    >
      {MARKET_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.key === "all"
            ? pathname === "/portal/market"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.key}
            href={item.href}
            className={`inline-flex items-center justify-center sm:justify-start gap-2 px-3.5 py-3 sm:py-2 rounded-xl sm:rounded-lg text-xs font-medium border transition-all ${
              isActive
                ? "bg-[#2563EB] border-[#2563EB] text-[#FAFAFA] shadow-[0_0_12px_rgba(37,99,235,0.3)]"
                : "bg-[#18181B] border-[#27272A] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#3F3F46]"
            }`}
          >
            <Icon size={15} className="shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
