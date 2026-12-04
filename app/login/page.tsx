"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login, register } from "@/services/auth";
import { Lock, Mail, User, ArrowRight, RefreshCw } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      if (mode === "login") {
        const data = await login(email, password);
        if (data.user?.role === "user") {
          router.replace("/portal");
        } else {
          router.replace("/");
        }
      } else {
        const res = await register(username, email, password);
        if (res.data.session && res.data.user) {
          if (res.data.user.role === "user") {
            router.replace("/portal");
          } else {
            router.replace("/");
          }
        } else {
          setNotice(
            res.message ||
              "Account created. Please check your email to confirm, then sign in."
          );
          setMode("login");
        }
      }
    } catch (err: any) {
      setError(err?.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full h-10 pl-10 pr-3 rounded-[8px] bg-[#09090B] border border-[#3F3F46] hover:border-[#52525B] focus:border-[#2563EB] focus:shadow-[0_0_8px_rgba(37,99,235,0.25)] text-[13px] text-[#FAFAFA] placeholder:text-[#71717A] outline-none transition-all";

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#18181B] border border-[#27272A] shadow-[0_0_24px_rgba(37,99,235,0.12)] rounded-[12px] p-7">
        <div className="mb-6">
          <img
            src="/trada-logo.png"
            alt="TRADA"
            className="h-11 w-auto object-contain object-left"
          />
        </div>

        <div className="flex gap-1 p-1 bg-[#09090B] rounded-[8px] mb-6 border border-[#27272A]">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`flex-1 py-2 rounded-[6px] text-xs font-semibold transition-all cursor-pointer ${
              mode === "login"
                ? "bg-[#2563EB] text-[#FAFAFA] shadow-[0_0_10px_rgba(37,99,235,0.3)]"
                : "text-[#A1A1AA] hover:text-[#FAFAFA]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`flex-1 py-2 rounded-[6px] text-xs font-semibold transition-all cursor-pointer ${
              mode === "register"
                ? "bg-[#2563EB] text-[#FAFAFA] shadow-[0_0_10px_rgba(37,99,235,0.3)]"
                : "text-[#A1A1AA] hover:text-[#FAFAFA]"
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-[8px] bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-xs">
            {error}
          </div>
        )}
        {notice && (
          <div className="mb-4 p-3 rounded-[8px] bg-[#22C55E]/10 border border-[#22C55E]/30 text-[#22C55E] text-xs">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-[#A1A1AA] mb-1">
                Username
              </label>
              <div className="relative">
                <User
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
                />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="trader_pro"
                  className={inputClass}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">
              Email
            </label>
            <div className="relative">
              <Mail
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">
              Password
            </label>
            <div className="relative">
              <Lock
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 mt-2 rounded-[8px] bg-[#2563EB] hover:bg-[#3B82F6] hover:shadow-[0_0_16px_rgba(37,99,235,0.35)] disabled:opacity-40 text-sm font-medium text-[#FAFAFA] flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {loading ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <>
                {mode === "login" ? "Sign In" : "Create Account"}
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
