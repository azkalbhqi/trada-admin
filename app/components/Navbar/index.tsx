"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { NAV_LINKS } from "./navlinks";
import { AuthUser, logout } from "@/services/auth";
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  TrendingUp,
  CandlestickChart,
  FileText,
  Users,
  ScrollText,
  Globe,
} from "lucide-react";

const ICON_MAP: Record<string, React.ReactNode> = {
  "/": <LayoutDashboard size={16} />,
  "/signal": <TrendingUp size={16} />,
  "/market": <CandlestickChart size={16} />,
  "/information": <FileText size={16} />,
  "/users": <Users size={16} />,
  "/logs": <ScrollText size={16} />,
  "/portal": <Globe size={16} />,
};

export default function Navbar({ user }: { user: AuthUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto";
  }, [isOpen]);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const visibleLinks = NAV_LINKS.filter((link) =>
    user ? link.roles.includes(user.role) : false
  );

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        onClick={(e) => e.stopPropagation()}
        className={`
          fixed top-0 left-0 h-screen w-64 bg-[#09090B] border-r border-[#27272A]
          text-[#FAFAFA] p-5 flex flex-col z-50
          transform transition-transform duration-300 ease-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        <div className="flex justify-between items-center mb-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/trada-logo.png"
              alt="TRADA"
              className="h-9 w-auto object-contain object-left"
            />
          </Link>

          <button
            className="md:hidden p-1.5 text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#27272A] rounded-[8px] transition-colors"
            onClick={() => setIsOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        {user && (
          <div className="mb-6 p-3 rounded-[8px] bg-[#18181B] border border-[#27272A] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-[#FAFAFA] truncate">
                {user.username}
              </p>
              <p className="text-[11px] text-[#71717A] truncate">
                {user.email}
              </p>
            </div>
            <span
              className={`shrink-0 px-2 py-0.5 rounded-[4px] text-[10px] font-semibold uppercase tracking-wider border ${
                user.role === "superadmin"
                  ? "bg-[#2563EB]/15 text-[#3B82F6] border-[#2563EB]/35"
                  : "bg-[#84CC16]/10 text-[#84CC16] border-[#84CC16]/30"
              }`}
            >
              {user.role}
            </span>
          </div>
        )}

        <nav className="flex flex-col gap-1">
          <p className="text-[11px] font-semibold text-[#71717A] uppercase tracking-[0.08em] mb-2 px-2">
            Admin Console
          </p>

          {visibleLinks.map((link) => {
            const isActive =
              link.path === "/"
                ? pathname === "/"
                : pathname === link.path || pathname.startsWith(`${link.path}/`);

            return (
              <Link
                key={link.path}
                href={link.path}
                onClick={() => setIsOpen(false)}
                className={`relative px-3 py-2.5 rounded-[8px] flex items-center gap-3 text-[13px] font-medium transition-all ${
                  isActive
                    ? "bg-[#2563EB]/15 text-[#FAFAFA] border border-[#2563EB]/50 shadow-[0_0_12px_rgba(37,99,235,0.18)]"
                    : "text-[#A1A1AA] border border-transparent hover:text-[#FAFAFA] hover:bg-[#18181B] hover:border-[#27272A]"
                }`}
              >
                <span className={isActive ? "text-[#3B82F6]" : "text-[#71717A]"}>
                  {ICON_MAP[link.path] ?? <LayoutDashboard size={16} />}
                </span>
                <span className="flex-1 truncate">{link.name}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 border-t border-[#27272A] space-y-3">
          <button
            onClick={handleLogout}
            className="w-full h-9 flex items-center justify-center gap-2 px-3 rounded-[8px] bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444] hover:text-[#FAFAFA] transition-all text-xs font-medium cursor-pointer"
          >
            <LogOut size={14} />
            Sign Out
          </button>

          <div className="px-1 flex items-center justify-between text-[11px] text-[#71717A]">
            <span className="font-display font-bold text-[#A1A1AA]">TRADA</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
              Live
            </span>
          </div>
        </div>
      </aside>

      <div
        className={`md:hidden fixed top-3 left-3 z-50 transition-opacity ${
          isOpen ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open navigation"
          className="flex items-center justify-center w-10 h-10 bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] rounded-[8px] shadow-[0_0_12px_rgba(37,99,235,0.2)] active:scale-95 transition-all text-[#FAFAFA]"
        >
          <Menu size={18} />
        </button>
      </div>
    </>
  );
}
