"use client";

import { useEffect, useMemo, useState } from "react";
import { getSignalBySender, getSignals, Signal } from "@/services/signal";
import Pagination from "@/app/components/Pagination";
import { useDebouncedValue } from "@/app/hooks/useDebouncedValue";
import {
  RefreshCw,
  Search,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";

interface AdminSummary {
  key: string;
  senderId: string | null;
  name: string;
  total: number;
  active: number;
  profit: number;
}

const calcRR = (s: Signal) => {
  const entry = Number(s.entry_price);
  const sl = Number(s.sl_price);
  const tp = Number(s.tp_price);
  if (!entry || !sl || !tp) return null;
  const risk = Math.abs(entry - sl);
  const reward = Math.abs(tp - entry);
  if (risk <= 0) return null;
  return (reward / risk).toFixed(2);
};

const statusChipClass = (status: string) => {
  switch (status?.toLowerCase()) {
    case "profit":
      return "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30";
    case "loss":
    case "cancelled":
      return "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30";
    case "running":
      return "bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30";
    default:
      return "bg-[#2563EB]/10 text-[#3B82F6] border-[#2563EB]/30";
  }
};

const isLiveStatus = (status?: string) => {
  const st = status?.toLowerCase();
  return st === "active" || st === "running";
};

export default function PortalSignalPage() {
  const [allSignals, setAllSignals] = useState<Signal[]>([]);
  const [displayedSignals, setDisplayedSignals] = useState<Signal[]>([]);
  const [selectedAdminKey, setSelectedAdminKey] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"live" | "history">("live");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery, 350);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadAllSignals = async () => {
    setLoading(true);
    try {
      const data = await getSignals();
      setAllSignals(data);
      if (selectedAdminKey === "all") {
        setDisplayedSignals(data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllSignals();
  }, []);

  // Build admin directory from all signals
  const admins = useMemo<AdminSummary[]>(() => {
    const map = new Map<string, AdminSummary>();
    for (const s of allSignals) {
      const senderName = (s as any).sender || "System";
      const senderId = s.sender_id != null ? String(s.sender_id) : null;
      const key = senderId ? `id:${senderId}` : `name:${senderName}`;

      if (!map.has(key)) {
        map.set(key, {
          key,
          senderId,
          name: senderName,
          total: 0,
          active: 0,
          profit: 0,
        });
      }
      const entry = map.get(key)!;
      entry.total += 1;
      if (s.status === "active" || s.status === "running") entry.active += 1;
      if (s.status === "profit") entry.profit += 1;
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [allSignals]);

  const handleSelectAdmin = async (admin: AdminSummary | "all") => {
    if (admin === "all") {
      setSelectedAdminKey("all");
      setDisplayedSignals(allSignals);
      return;
    }

    setSelectedAdminKey(admin.key);
    if (admin.senderId) {
      setLoading(true);
      try {
        const res = await getSignalBySender(admin.senderId);
        setDisplayedSignals(res);
      } catch {
        setDisplayedSignals(
          allSignals.filter((s) => String(s.sender_id) === admin.senderId)
        );
      } finally {
        setLoading(false);
      }
    } else {
      setDisplayedSignals(
        allSignals.filter((s) => ((s as any).sender || "System") === admin.name)
      );
    }
  };

  const filteredSignals = useMemo(() => {
    return displayedSignals.filter((s) => {
      const live = isLiveStatus(s.status);
      if (viewMode === "live" ? !live : live) {
        return false;
      }
      if (statusFilter !== "all" && s.status?.toLowerCase() !== statusFilter) {
        return false;
      }
      if (typeFilter !== "all" && s.type?.toLowerCase() !== typeFilter) {
        return false;
      }
      if (debouncedQuery.trim()) {
        const q = debouncedQuery.trim().toLowerCase();
        const matchSymbol = s.symbol?.toLowerCase().includes(q);
        const matchSender = ((s as any).sender || "System").toLowerCase().includes(q);
        if (!matchSymbol && !matchSender) return false;
      }
      return true;
    });
  }, [displayedSignals, viewMode, statusFilter, typeFilter, debouncedQuery]);

  const SIGNAL_PAGE_SIZE = 9;

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedAdminKey, viewMode, statusFilter, typeFilter, debouncedQuery]);

  const paginatedSignals = useMemo(() => {
    const start = (currentPage - 1) * SIGNAL_PAGE_SIZE;
    return filteredSignals.slice(start, start + SIGNAL_PAGE_SIZE);
  }, [filteredSignals, currentPage]);

  const activeAdminName =
    selectedAdminKey === "all"
      ? "All Analysts"
      : admins.find((a) => a.key === selectedAdminKey)?.name || "Analyst";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#FAFAFA]">
            Trading Signals
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Latest setups from TRADA analysts. Select an admin below to inspect their signal track record.
          </p>
        </div>

        <button
          onClick={loadAllSignals}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-[#FAFAFA] text-xs font-medium shadow-[0_0_16px_rgba(37,99,235,0.25)] transition-all self-start md:self-auto"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh Signals
        </button>
      </div>

      {/* Admin / Analyst Directory */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Users size={16} className="text-[#2563EB]" />
          <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#A1A1AA]">
            Signal Analysts ({admins.length})
          </h2>
        </div>

        <div className="flex overflow-x-auto gap-3 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible snap-x">
          {/* All Analysts Card */}
          <button
            onClick={() => handleSelectAdmin("all")}
            className={`min-w-[200px] sm:min-w-0 shrink-0 snap-start text-left p-4 rounded-lg border transition-all ${
              selectedAdminKey === "all"
                ? "bg-[#2563EB]/15 border-[#2563EB] shadow-[0_0_16px_rgba(37,99,235,0.2)]"
                : "bg-[#18181B] border-[#27272A] hover:border-[#3F3F46]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#FAFAFA]">All Analysts</span>
              <Users size={15} className="text-[#3B82F6]" />
            </div>
            <p className="font-numeric text-xs text-[#A1A1AA] mt-2">
              Total: <span className="text-[#FAFAFA] font-bold">{allSignals.length}</span> signals
            </p>
          </button>

          {/* Per-Admin Cards */}
          {admins.map((admin) => {
            const isSelected = selectedAdminKey === admin.key;
            return (
              <button
                key={admin.key}
                onClick={() => handleSelectAdmin(admin)}
                className={`min-w-[210px] sm:min-w-0 shrink-0 snap-start text-left p-4 rounded-lg border transition-all ${
                  isSelected
                    ? "bg-[#2563EB]/15 border-[#2563EB] shadow-[0_0_16px_rgba(37,99,235,0.2)]"
                    : "bg-[#18181B] border-[#27272A] hover:border-[#3F3F46]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#FAFAFA] truncate">
                    {admin.name}
                  </span>
                  <UserCheck
                    size={15}
                    className={isSelected ? "text-[#3B82F6]" : "text-[#71717A]"}
                  />
                </div>
                <div className="mt-2 flex items-center gap-3 font-numeric text-[11px] text-[#A1A1AA]">
                  <span>
                    Total: <strong className="text-[#FAFAFA]">{admin.total}</strong>
                  </span>
                  <span className="text-[#F59E0B]">Active: {admin.active}</span>
                  <span className="text-[#22C55E]">Profit: {admin.profit}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Signals / Trade History Tabs */}
      <div className="inline-flex p-1 rounded-lg bg-[#18181B] border border-[#27272A]">
        <button
          type="button"
          onClick={() => {
            setViewMode("live");
            setStatusFilter("all");
          }}
          className={`px-4 py-2 rounded-md text-xs font-semibold transition-all ${
            viewMode === "live"
              ? "bg-[#2563EB]/20 text-[#3B82F6] border border-[#2563EB]/40"
              : "text-[#A1A1AA] hover:text-[#FAFAFA]"
          }`}
        >
          Live Signals ({displayedSignals.filter((s) => isLiveStatus(s.status)).length})
        </button>
        <button
          type="button"
          onClick={() => {
            setViewMode("history");
            setStatusFilter("all");
          }}
          className={`px-4 py-2 rounded-md text-xs font-semibold transition-all ${
            viewMode === "history"
              ? "bg-[#2563EB]/20 text-[#3B82F6] border border-[#2563EB]/40"
              : "text-[#A1A1AA] hover:text-[#FAFAFA]"
          }`}
        >
          Trade History ({displayedSignals.filter((s) => !isLiveStatus(s.status)).length})
        </button>
      </div>

      {/* Filter Bar */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#18181B] border border-[#27272A] rounded-lg p-3.5 sm:p-4">
        <div className="flex flex-nowrap overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap items-center gap-2">
          {(viewMode === "live"
            ? ["all", "active", "running"]
            : ["all", "profit", "loss", "cancelled"]
          ).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`shrink-0 px-2.5 py-1.5 sm:py-1 rounded text-xs font-medium capitalize border transition-all ${
                statusFilter === st
                  ? "bg-[#2563EB]/15 border-[#2563EB] text-[#3B82F6]"
                  : "bg-[#27272A] border-[#3F3F46] text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              {st}
            </button>
          ))}

          <span className="w-px h-5 bg-[#27272A] mx-1 shrink-0" />

          {["all", "long", "short"].map((tp) => (
            <button
              key={tp}
              onClick={() => setTypeFilter(tp)}
              className={`shrink-0 px-2.5 py-1.5 sm:py-1 rounded text-xs font-medium capitalize border transition-all ${
                typeFilter === tp
                  ? "bg-[#2563EB]/15 border-[#2563EB] text-[#3B82F6]"
                  : "bg-[#27272A] border-[#3F3F46] text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              {tp === "all" ? "All Types" : tp}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search symbol (e.g. BTC)..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#09090B] border border-[#3F3F46] text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:border-[#2563EB] focus:shadow-[0_0_8px_rgba(37,99,235,0.25)] transition-all"
          />
        </div>
      </section>

      {/* Signals Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
            Showing: {activeAdminName} ({filteredSignals.length})
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-44 rounded-lg bg-[#18181B] border border-[#27272A] animate-pulse"
              />
            ))}
          </div>
        ) : filteredSignals.length === 0 ? (
          <div className="bg-[#18181B] border border-[#27272A] rounded-lg p-12 text-center text-sm text-[#71717A]">
            No signals match your selected analyst or filters.
          </div>
        ) : (
          <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedSignals.map((s) => {
              const isLong = s.type?.toLowerCase() === "long";
              const rr = calcRR(s);
              return (
                <div
                  key={s.id}
                  className="bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] rounded-lg p-5 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-bold text-[#FAFAFA]">
                        {s.symbol}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${
                          isLong
                            ? "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30"
                            : "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30"
                        }`}
                      >
                        {isLong ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                        {s.type}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {rr && (
                        <span className="font-numeric px-2 py-0.5 rounded bg-[#27272A] text-[#A1A1AA] text-[11px]">
                          1:{rr}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-medium uppercase border ${statusChipClass(
                          s.status
                        )}`}
                      >
                        {s.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 bg-[#09090B] border border-[#27272A] rounded-lg p-3">
                    <div>
                      <p className="text-[11px] text-[#71717A]">Entry</p>
                      <p className="font-numeric text-xs font-bold text-[#FAFAFA] mt-0.5">
                        {s.entry_price}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#71717A]">Take Profit</p>
                      <p className="font-numeric text-xs font-bold text-[#22C55E] mt-0.5">
                        {s.tp_price ?? "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#71717A]">Stop Loss</p>
                      <p className="font-numeric text-xs font-bold text-[#EF4444] mt-0.5">
                        {s.sl_price ?? "-"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-[#71717A]">
                    <span>
                      Analyst:{" "}
                      <span className="text-[#FAFAFA] font-medium">
                        {(s as any).sender || "System"}
                      </span>
                    </span>
                    <span className="font-numeric text-[11px]">
                      {s.created_at ? new Date(s.created_at).toLocaleString() : ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredSignals.length}
            pageSize={SIGNAL_PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
          </>
        )}
      </section>
    </div>
  );
}

