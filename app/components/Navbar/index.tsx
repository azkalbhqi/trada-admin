"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { NAV_LINKS } from "./navlinks";
import { AuthUser, logout } from "@/services/auth";
import { Menu, X, Cpu, Activity, LogOut, Shield } from "lucide-react";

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
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      <div
        onClick={(e) => e.stopPropagation()}
        className={`
          fixed top-0 left-0 h-screen w-72 bg-[#0d0d0f] border-r border-white/5 
          text-white p-6 flex flex-col z-50
          transform transition-all duration-500 ease-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        <div className="flex justify-between items-center mb-10">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Cpu size={22} className="text-blue-500 animate-pulse" />
              <span className="text-2xl font-black italic tracking-tighter">
                TRADA
              </span>
            </div>
            <span className="text-[9px] font-mono text-gray-600 uppercase tracking-[0.3em] mt-1 ml-1">
              Mainframe_Access
            </span>
          </div>

          <button
            className="md:hidden p-2 hover:bg-white/5 rounded-full transition-colors"
            onClick={() => setIsOpen(false)}
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {user && (
          <div className="mb-8 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {user.username}
              </p>
              <p className="text-[10px] font-mono text-gray-500 truncate">
                {user.email}
              </p>
            </div>
            <span
              className={`ml-2 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border ${
                user.role === "superadmin"
                  ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                  : "bg-blue-500/15 text-blue-300 border-blue-500/30"
              }`}
            >
              {user.role}
            </span>
          </div>
        )}

        <nav className="flex flex-col gap-2">
          <p className="text-[10px] font-black text-gray-700 uppercase tracking-widest mb-2 ml-4">
            Navigation_Menu
          </p>

          {visibleLinks.map((link) => {
            const isActive = pathname === link.path;

            return (
              <Link
                key={link.path}
                href={link.path}
                onClick={() => setIsOpen(false)}
                className="relative group outline-none"
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute inset-0 bg-blue-600/10 border border-blue-500/30 rounded-2xl"
                  />
                )}

                <div
                  className={`
                    relative z-10 px-5 py-3 rounded-2xl flex items-center justify-between
                    transition-all duration-300
                    ${
                      isActive
                        ? "text-blue-400"
                        : "text-gray-500 hover:text-white hover:bg-white/[0.02]"
                    }
                  `}
                >
                  <span
                    className={`text-xs font-black uppercase tracking-widest ${
                      isActive ? "opacity-100" : "opacity-60"
                    }`}
                  >
                    {link.name}
                  </span>

                  {isActive && (
                    <Activity size={14} className="text-blue-500" />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition-all text-[10px] font-black uppercase tracking-widest"
          >
            <LogOut size={14} />
            Disconnect
          </button>

          <div className="px-4 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-white tracking-widest flex items-center gap-1">
                <Shield size={10} className="text-blue-500" /> TRADA OS
              </span>
              <span className="text-[8px] font-mono text-gray-700 uppercase">
                Ver_2.5.0_RBAC
              </span>
            </div>
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          </div>
        </div>
      </div>

      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`md:hidden fixed top-4 left-4 z-50 transition ${
          isOpen ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center justify-center w-12 h-12 bg-[#0d0d0f] border border-white/10 rounded-xl shadow-2xl shadow-blue-500/20 active:scale-95 transition-all"
        >
          <div className="relative flex items-center gap-1">
            <span className="text-blue-500 font-mono text-xs font-bold">
              {">_"}
            </span>
            <Menu size={20} className="text-white" />
          </div>
        </button>
      </motion.div>
    </>
  );
}
