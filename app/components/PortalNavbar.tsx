"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AuthUser, getStoredUser, logout } from "@/services/auth";
import {
  BarChart3,
  BookOpen,
  Compass,
  LayoutDashboard,
  LogOut,
  Newspaper,
  TrendingUp,
} from "lucide-react";

const PORTAL_TABS = [
  { name: "Dashboard", shortName: "Home", href: "/portal", icon: Compass },
  { name: "Market", shortName: "Market", href: "/portal/market", icon: BarChart3 },
  { name: "Signal", shortName: "Signal", href: "/portal/signal", icon: TrendingUp },
  { name: "Information", shortName: "Info", href: "/portal/information", icon: BookOpen },
  { name: "News", shortName: "News", href: "/portal/news", icon: Newspaper },
];

export default function PortalNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const isStaff = user?.role === "admin" || user?.role === "superadmin";

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#09090B]/90 backdrop-blur-md border-b border-[#27272A]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
          {/* Brand */}
          <Link href="/portal" className="flex items-center gap-2 shrink-0 group">
            <img
              src="/trada-logo.png"
              alt="TRADA Market Analyst"
              className="h-9 sm:h-11 w-auto object-contain"
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 bg-[#18181B] p-1 rounded-lg border border-[#27272A]">
            {PORTAL_TABS.map((tab) => {
              const active =
                tab.href === "/portal"
                  ? pathname === "/portal"
                  : pathname.startsWith(tab.href);
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                    active
                      ? "bg-[#2563EB] text-[#FAFAFA] shadow-[0_0_12px_rgba(37,99,235,0.35)]"
                      : "text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#27272A]"
                  }`}
                >
                  <Icon size={14} />
                  {tab.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#18181B] border border-[#27272A] text-xs">
                <span className="w-2 h-2 rounded-full bg-[#22C55E] shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                <span className="text-[#FAFAFA] font-medium">{user.username}</span>
              </div>
            )}

            {isStaff && (
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#2563EB] text-[#2563EB] hover:bg-[#2563EB]/10 text-xs font-medium transition-colors"
              >
                <LayoutDashboard size={14} />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            )}

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#18181B] border border-[#27272A] hover:border-[#EF4444]/50 hover:bg-[#EF4444]/10 hover:text-[#EF4444] text-xs font-medium text-[#A1A1AA] transition-all"
              title="Sign out"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#09090B]/95 backdrop-blur-md border-t border-[#27272A] px-2 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1">
          {PORTAL_TABS.map((tab) => {
            const active =
              tab.href === "/portal"
                ? pathname === "/portal"
                : pathname.startsWith(tab.href);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center gap-1 py-2 rounded-lg text-[11px] font-medium transition-all ${
                  active
                    ? "bg-[#2563EB]/15 text-[#3B82F6]"
                    : "text-[#71717A] hover:text-[#FAFAFA]"
                }`}
              >
                <Icon size={17} />
                <span>{tab.shortName}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
