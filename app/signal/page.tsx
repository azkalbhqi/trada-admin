"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getMySignals,
  getSignals,
  createSignal,
  updateSignal,
  deleteSignal,
  Signal,
} from "@/services/signal";
import { AuthUser, getStoredUser } from "@/services/auth";
import SignalModal from "@/app/components/SignalModal";
import Pagination from "@/app/components/Pagination";
import { Plus, Edit2, Trash2, RefreshCw, Clock, Users } from "lucide-react";
import Swal from "sweetalert2";

const PAGE_SIZE = 10;

export default function SignalPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [selectedAdmin, setSelectedAdmin] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);

  const fetchSignals = async (currentUser?: AuthUser | null) => {
    const activeUser = currentUser ?? user ?? getStoredUser();
    try {
      setLoading(true);
      const data =
        activeUser?.role === "admin" ? await getMySignals() : await getSignals();
      setSignals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    fetchSignals(stored);
  }, []);

  const isSuperadmin = user?.role === "superadmin";

  const adminTabs = useMemo(() => {
    if (!isSuperadmin) return [];
    const map = new Map<string, number>();
    for (const s of signals) {
      const name = s.sender || "System";
      map.set(name, (map.get(name) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [signals, isSuperadmin]);

  const filteredSignals = useMemo(() => {
    if (!isSuperadmin || selectedAdmin === "all") return signals;
    return signals.filter((s) => (s.sender || "System") === selectedAdmin);
  }, [signals, isSuperadmin, selectedAdmin]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedAdmin, signals.length]);

  const paginatedSignals = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredSignals.slice(start, start + PAGE_SIZE);
  }, [filteredSignals, currentPage]);

  const handleSubmit = async (data: any) => {
    try {
      if (selectedSignal) {
        await updateSignal(selectedSignal.id, data);
        Swal.fire({
          title: "Signal updated",
          icon: "success",
          timer: 1000,
          showConfirmButton: false,
          background: "#18181B",
          color: "#FAFAFA",
        });
      } else {
        await createSignal(data);
        Swal.fire({
          title: "Signal published",
          icon: "success",
          timer: 1000,
          showConfirmButton: false,
          background: "#18181B",
          color: "#FAFAFA",
        });
      }

      setIsOpen(false);
      setSelectedSignal(null);
      fetchSignals();
    } catch (err) {
      console.error(err);
      Swal.fire({
        title: "Error",
        text: "Failed to save signal",
        icon: "error",
        background: "#18181B",
        color: "#FAFAFA",
      });
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "Delete Signal?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#27272A",
      confirmButtonText: "Delete",
      background: "#18181B",
      color: "#FAFAFA",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteSignal(id);
      await Swal.fire({
        title: "Deleted",
        icon: "success",
        timer: 1200,
        showConfirmButton: false,
        background: "#18181B",
        color: "#FAFAFA",
      });
      fetchSignals();
    } catch {
      Swal.fire({
        title: "Error",
        text: "Failed to delete signal",
        icon: "error",
        background: "#18181B",
        color: "#FAFAFA",
      });
    }
  };

  const getStatusStyle = (status: Signal["status"]) => {
    switch (status) {
      case "profit":
        return "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30";
      case "loss":
        return "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30";
      case "cancelled":
        return "bg-[#71717A]/15 text-[#A1A1AA] border-[#3F3F46]";
      case "running":
        return "bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30";
      default:
        return "bg-[#2563EB]/15 text-[#3B82F6] border-[#2563EB]/30";
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#27272A]">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[0.01em] text-[#FAFAFA]">
              Trading Signals
            </h1>
            <p className="text-[13px] text-[#A1A1AA] mt-0.5">
              {user?.role === "admin"
                ? `Signals published by ${user.username}`
                : "Manage and monitor all trading signals"}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => fetchSignals()}
              aria-label="Refresh signals"
              className="h-9 w-9 inline-flex items-center justify-center rounded-[8px] bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
            >
              <RefreshCw size={15} className={loading ? "animate-spin text-[#2563EB]" : ""} />
            </button>
            <button
              onClick={() => {
                setSelectedSignal(null);
                setIsOpen(true);
              }}
              className="h-9 px-4 inline-flex items-center gap-2 rounded-[8px] bg-[#2563EB] hover:bg-[#3B82F6] hover:shadow-[0_0_12px_rgba(37,99,235,0.35)] text-[#FAFAFA] text-[13px] font-medium transition-all cursor-pointer"
            >
              <Plus size={16} /> New Signal
            </button>
          </div>
        </header>

        {/* Per-Analyst Filter Chips for Superadmin */}
        {isSuperadmin && adminTabs.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A] mr-1">
              <Users size={13} className="text-[#2563EB]" /> Analyst:
            </span>
            <button
              onClick={() => setSelectedAdmin("all")}
              className={`px-2.5 py-1 rounded-[4px] text-xs font-medium border transition-all cursor-pointer ${
                selectedAdmin === "all"
                  ? "bg-[#2563EB]/15 border-[#2563EB] text-[#3B82F6]"
                  : "bg-[#27272A] border-[#3F3F46] text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              All ({signals.length})
            </button>
            {adminTabs.map((tab) => (
              <button
                key={tab.name}
                onClick={() => setSelectedAdmin(tab.name)}
                className={`px-2.5 py-1 rounded-[4px] text-xs font-medium border transition-all cursor-pointer ${
                  selectedAdmin === tab.name
                    ? "bg-[#2563EB]/15 border-[#2563EB] text-[#3B82F6]"
                    : "bg-[#27272A] border-[#3F3F46] text-[#A1A1AA] hover:text-[#FAFAFA]"
                }`}
              >
                {tab.name} ({tab.count})
              </button>
            ))}
          </div>
        )}

        {/* Signals Table */}
        <div className="bg-[#18181B] border border-[#27272A] rounded-[12px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#27272A] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
                  <th className="px-5 py-3.5">Analyst & Date</th>
                  <th className="px-5 py-3.5">Asset & Side</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Levels (Entry / SL / TP)</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A] text-[13px]">
                {loading && signals.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center text-[#71717A]">
                      Loading signals...
                    </td>
                  </tr>
                ) : paginatedSignals.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center text-[#71717A]">
                      No signals found.
                    </td>
                  </tr>
                ) : (
                  paginatedSignals.map((s) => (
                    <tr
                      key={s.id}
                      className="group hover:bg-[#27272A]/40 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[13px] font-medium text-[#FAFAFA]">
                            {s.sender || "System"}
                          </span>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#71717A] font-numeric">
                            <Clock size={11} />
                            <span>#{s.id}</span>
                            <span>•</span>
                            <span>
                              {s.created_at
                                ? new Date(s.created_at).toLocaleDateString()
                                : "---"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-numeric font-bold text-sm text-[#FAFAFA]">
                            {s.symbol}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-[4px] text-[10px] font-semibold uppercase border ${
                              s.type === "long"
                                ? "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30"
                                : "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/30"
                            }`}
                          >
                            {s.type === "long" ? "Long" : "Short"}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-[4px] text-[11px] font-semibold uppercase border ${getStatusStyle(
                            s.status
                          )}`}
                        >
                          {s.status}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 font-numeric">
                        <div className="flex items-center gap-5 text-xs">
                          <div>
                            <span className="block text-[10px] text-[#71717A]">
                              ENTRY
                            </span>
                            <span className="text-[#FAFAFA] font-semibold">
                              {s.entry_price}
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
                          <div>
                            <span className="block text-[10px] text-[#71717A]">
                              TP
                            </span>
                            <span className="text-[#22C55E] font-semibold">
                              {s.tp_price || "---"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => {
                              setSelectedSignal(s);
                              setIsOpen(true);
                            }}
                            title="Edit signal"
                            className="p-2 rounded-[8px] text-[#A1A1AA] hover:text-[#3B82F6] hover:bg-[#2563EB]/10 transition-colors cursor-pointer"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(s.id)}
                            title="Delete signal"
                            className="p-2 rounded-[8px] text-[#A1A1AA] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="px-5 pb-4">
            <Pagination
              currentPage={currentPage}
              totalItems={filteredSignals.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      </div>

      <SignalModal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setSelectedSignal(null);
        }}
        onSubmit={handleSubmit}
        initialData={selectedSignal}
      />
    </div>
  );
}
