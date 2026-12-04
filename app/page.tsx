"use client";

import { useEffect, useState } from "react";
import { getDashboardStats, DashboardStats } from "@/services/dashboard";
import {
  AdminSignalStats,
  getAllAdminsStats,
  getMyAdminStats,
} from "@/services/admin";
import { AuthUser, getStoredUser } from "@/services/auth";
import {
  BarChart3,
  Zap,
  TrendingUp,
  RefreshCw,
  ChevronRight,
  Scale,
  Award,
  FileText,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [myStats, setMyStats] = useState<AdminSignalStats | null>(null);
  const [allAdminStats, setAllAdminStats] = useState<AdminSignalStats[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const currentUser = getStoredUser();
      setUser(currentUser);

      const [res, mine, allAdmins] = await Promise.all([
        getDashboardStats(),
        getMyAdminStats().catch(() => null),
        currentUser?.role === "superadmin"
          ? getAllAdminsStats().catch(() => [])
          : Promise.resolve([]),
      ]);

      setData(res);
      setMyStats(mine);
      setAllAdminStats(allAdmins);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] p-4 md:p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="h-12 w-48 rounded-[8px] bg-[#18181B] animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 rounded-[8px] bg-[#18181B] border border-[#27272A] animate-pulse"
              />
            ))}
          </div>
          <div className="h-72 rounded-[12px] bg-[#18181B] border border-[#27272A] animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#27272A]">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[0.01em] text-[#FAFAFA]">
              Admin Dashboard
            </h1>
            <p className="text-[13px] text-[#A1A1AA] mt-0.5">
              Signal performance, active trades, and published briefings
            </p>
          </div>

          <button
            onClick={fetchDashboard}
            className="h-9 px-3.5 inline-flex items-center gap-2 rounded-[8px] bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] text-[13px] font-medium text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw size={14} className={loading ? "animate-spin text-[#2563EB]" : ""} />
            Refresh
          </button>
        </header>

        {/* Top KPI Bento */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="My Win Rate"
            value={`${myStats?.winrate ?? data.profitRate}%`}
            icon={<TrendingUp size={18} />}
            tone="success"
          />
          <StatCard
            title="My Mean RR"
            value={`1:${myStats?.meanRR ?? 0}`}
            icon={<Scale size={18} />}
            tone="primary"
          />
          <StatCard
            title="My Signals"
            value={String(myStats?.totalSignals ?? data.totalSignals)}
            icon={<BarChart3 size={18} />}
            tone="primary"
          />
          <StatCard
            title="Active / Running"
            value={`${data.activeSignals} / ${data.runningSignals}`}
            icon={<Zap size={18} />}
            tone="warning"
          />
        </div>

        {/* Superadmin: Analyst Performance Table */}
        {user?.role === "superadmin" && allAdminStats.length > 0 && (
          <section className="bg-[#18181B] border border-[#27272A] rounded-[12px] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#27272A] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award size={16} className="text-[#2563EB]" />
                <h2 className="text-sm font-semibold text-[#FAFAFA]">
                  Analyst Performance
                </h2>
              </div>
              <span className="font-numeric text-xs text-[#71717A]">
                {allAdminStats.length} analysts
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#27272A] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
                    <th className="py-3 px-5">Analyst</th>
                    <th className="py-3 px-5">Role</th>
                    <th className="py-3 px-5">Signals</th>
                    <th className="py-3 px-5">Win / Loss</th>
                    <th className="py-3 px-5">Win Rate</th>
                    <th className="py-3 px-5">Mean RR</th>
                    <th className="py-3 px-5">Briefings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#27272A] text-[13px]">
                  {allAdminStats.map((item) => (
                    <tr
                      key={item.admin.id}
                      className="hover:bg-[#27272A]/50 transition-colors"
                    >
                      <td className="py-3 px-5 font-medium text-[#FAFAFA]">
                        {item.admin.username}
                      </td>
                      <td className="py-3 px-5">
                        <span className="px-2 py-0.5 rounded-[4px] text-[11px] font-medium uppercase bg-[#27272A] text-[#A1A1AA] border border-[#3F3F46]">
                          {item.admin.role}
                        </span>
                      </td>
                      <td className="py-3 px-5 font-numeric text-[#FAFAFA]">
                        {item.totalSignals}
                      </td>
                      <td className="py-3 px-5 font-numeric">
                        <span className="text-[#22C55E]">{item.profitSignals}W</span>
                        <span className="text-[#71717A] mx-1">/</span>
                        <span className="text-[#EF4444]">{item.lossSignals}L</span>
                      </td>
                      <td className="py-3 px-5 font-numeric font-bold text-[#22C55E]">
                        {item.winrate}%
                      </td>
                      <td className="py-3 px-5 font-numeric font-bold text-[#3B82F6]">
                        1:{item.meanRR}
                      </td>
                      <td className="py-3 px-5 font-numeric text-[#A1A1AA]">
                        {item.infoCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Information */}
          <section className="lg:col-span-2 bg-[#18181B] border border-[#27272A] rounded-[12px] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#27272A] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-[#2563EB]" />
                <h2 className="text-sm font-semibold text-[#FAFAFA]">
                  Latest Information
                </h2>
              </div>
              <Link
                href="/information"
                className="text-xs font-medium text-[#3B82F6] hover:text-[#60A5FA] transition-colors"
              >
                Manage all
              </Link>
            </div>

            {data.newInfos.length === 0 ? (
              <div className="p-12 text-center text-[13px] text-[#71717A]">
                No briefings published yet.
              </div>
            ) : (
              <div className="divide-y divide-[#27272A]">
                {data.newInfos.map((info) => (
                  <Link
                    href={`/information/${info.id}`}
                    key={info.id}
                    className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-[#27272A]/50 transition-colors group"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded-[4px] bg-[#2563EB]/15 text-[#3B82F6] text-[10px] font-semibold">
                          {info.sender || "System"}
                        </span>
                        <h3 className="text-sm font-medium text-[#FAFAFA] group-hover:text-[#3B82F6] transition-colors truncate">
                          {info.title}
                        </h3>
                      </div>
                      <p className="text-[13px] text-[#A1A1AA] line-clamp-1">
                        {info.body}
                      </p>
                    </div>
                    <ChevronRight
                      size={16}
                      className="text-[#71717A] group-hover:text-[#3B82F6] shrink-0 transition-colors"
                    />
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Active Trades */}
          <section className="bg-[#18181B] border border-[#27272A] rounded-[12px] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#27272A] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-[#F59E0B]" />
                <h2 className="text-sm font-semibold text-[#FAFAFA]">
                  Active Signals
                </h2>
              </div>
              <Link
                href="/signal"
                className="text-xs font-medium text-[#3B82F6] hover:text-[#60A5FA] transition-colors"
              >
                View all
              </Link>
            </div>

            {data.activeSignalsList?.length === 0 ? (
              <div className="p-10 text-center text-[13px] text-[#71717A]">
                No active signals right now.
              </div>
            ) : (
              <div className="p-3 space-y-2.5">
                {data.activeSignalsList?.map((s) => {
                  const isLong = s.type?.toLowerCase() === "long";
                  return (
                    <div
                      key={s.id}
                      className="p-3.5 rounded-[8px] bg-[#09090B] border border-[#27272A] hover:border-[#3F3F46] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-numeric font-bold text-sm text-[#FAFAFA] truncate">
                            {s.symbol}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-[4px] text-[10px] font-semibold uppercase border ${
                              isLong
                                ? "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30"
                                : "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30"
                            }`}
                          >
                            {isLong ? "Long" : "Short"}
                          </span>
                        </div>

                        <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-semibold uppercase bg-[#2563EB]/15 text-[#3B82F6] border border-[#2563EB]/30">
                          {s.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-xs font-numeric pt-2 border-t border-[#27272A]">
                        <div>
                          <span className="block text-[10px] text-[#71717A]">
                            Entry
                          </span>
                          <span className="text-[#FAFAFA] font-semibold">
                            {s.entry_price}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] text-[#71717A]">
                            TP
                          </span>
                          <span className="text-[#22C55E] font-semibold">
                            {s.tp_price}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] text-[#71717A]">
                            SL
                          </span>
                          <span className="text-[#EF4444] font-semibold">
                            {s.sl_price}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  tone,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  tone: "primary" | "success" | "warning";
}) {
  const badgeClasses = {
    primary: "text-[#3B82F6] bg-[#2563EB]/15 border-[#2563EB]/30",
    success: "text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/30",
    warning: "text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/30",
  }[tone];

  return (
    <div className="p-4 bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] hover:shadow-[0_0_16px_rgba(37,99,235,0.12)] rounded-[8px] transition-all">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
          {title}
        </span>
        <div className={`p-2 rounded-[8px] border ${badgeClasses}`}>
          {icon}
        </div>
      </div>
      <p className="font-numeric text-2xl font-bold text-[#FAFAFA]">{value}</p>
    </div>
  );
}
