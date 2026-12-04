"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createMarketSymbol,
  deleteMarketSymbol,
  getMarketSymbols,
  MarketSymbolItem,
  MarketSymbolPayload,
  updateMarketSymbol,
} from "@/services/market";
import MarketSymbolModal from "@/app/components/MarketSymbolModal";
import Pagination from "@/app/components/Pagination";
import { useDebouncedValue } from "@/app/hooks/useDebouncedValue";
import { Plus, Edit2, Trash2, RefreshCw, Search, X } from "lucide-react";
import Swal from "sweetalert2";

const PAGE_SIZE = 10;

const CATEGORY_LABELS: Record<string, string> = {
  all: "All",
  "index-commodity": "Index & Gold",
  "us-stocks": "US Stocks",
  "indo-stocks": "Indo Stocks",
  "us-treasury": "US Treasury",
  crypto: "Crypto",
};

export default function MarketAdminPage() {
  const [symbols, setSymbols] = useState<MarketSymbolItem[]>([]);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSymbol, setSelectedSymbol] = useState<MarketSymbolItem | null>(
    null
  );

  const loadSymbols = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getMarketSymbols();
      setSymbols(data);
    } catch (err: any) {
      console.error("Failed to fetch market symbols:", err);
      setError(err?.message || "Failed to load market symbols");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSymbols();
  }, []);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return symbols.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const matchTicker = item.ticker.toLowerCase().includes(q);
        const matchName = item.name?.toLowerCase().includes(q) ?? false;
        const matchYahoo = item.yahoo_symbol?.toLowerCase().includes(q) ?? false;
        if (!matchTicker && !matchName && !matchYahoo) return false;
      }
      return true;
    });
  }, [symbols, categoryFilter, debouncedSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter, debouncedSearch]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const handleSubmit = async (payload: MarketSymbolPayload) => {
    try {
      if (selectedSymbol) {
        await updateMarketSymbol(selectedSymbol.id, payload);
        Swal.fire({
          title: "Symbol updated",
          icon: "success",
          timer: 1000,
          showConfirmButton: false,
          background: "#18181B",
          color: "#FAFAFA",
        });
      } else {
        await createMarketSymbol(payload);
        Swal.fire({
          title: "Symbol created",
          icon: "success",
          timer: 1000,
          showConfirmButton: false,
          background: "#18181B",
          color: "#FAFAFA",
        });
      }
      setIsOpen(false);
      setSelectedSymbol(null);
      loadSymbols();
    } catch (err: any) {
      Swal.fire({
        title: "Error",
        text: err?.message || "Failed to save symbol",
        icon: "error",
        background: "#18181B",
        color: "#FAFAFA",
      });
    }
  };

  const handleToggleActive = async (item: MarketSymbolItem) => {
    try {
      const updated = await updateMarketSymbol(item.id, {
        is_active: !item.is_active,
      });
      setSymbols((prev) =>
        prev.map((s) => (s.id === item.id ? updated : s))
      );
    } catch (err: any) {
      Swal.fire({
        title: "Error",
        text: err?.message || "Failed to update symbol status",
        icon: "error",
        background: "#18181B",
        color: "#FAFAFA",
      });
    }
  };

  const handleDelete = async (item: MarketSymbolItem) => {
    const result = await Swal.fire({
      title: `Delete ${item.ticker}?`,
      text: "This symbol will be removed from the market feed.",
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
      await deleteMarketSymbol(item.id);
      await Swal.fire({
        title: "Deleted",
        icon: "success",
        timer: 1000,
        showConfirmButton: false,
        background: "#18181B",
        color: "#FAFAFA",
      });
      loadSymbols();
    } catch {
      Swal.fire({
        title: "Error",
        text: "Failed to delete symbol",
        icon: "error",
        background: "#18181B",
        color: "#FAFAFA",
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#27272A]">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[0.01em] text-[#FAFAFA]">
              Market Symbols
            </h1>
            <p className="text-[13px] text-[#A1A1AA] mt-0.5">
              Manage database-backed instruments for `/market` ({symbols.length} total)
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={loadSymbols}
              aria-label="Refresh symbols"
              className="h-9 w-9 inline-flex items-center justify-center rounded-[8px] bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin text-[#2563EB]" : ""}
              />
            </button>
            <button
              onClick={() => {
                setSelectedSymbol(null);
                setIsOpen(true);
              }}
              className="h-9 px-4 inline-flex items-center gap-2 rounded-[8px] bg-[#2563EB] hover:bg-[#3B82F6] hover:shadow-[0_0_12px_rgba(37,99,235,0.35)] text-[#FAFAFA] text-[13px] font-medium transition-all cursor-pointer"
            >
              <Plus size={16} /> New Symbol
            </button>
          </div>
        </header>

        {/* Search & Category Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setCategoryFilter(key)}
                className={`px-2.5 py-1 rounded-[4px] text-xs font-medium border transition-all cursor-pointer ${
                  categoryFilter === key
                    ? "bg-[#2563EB]/15 border-[#2563EB] text-[#3B82F6]"
                    : "bg-[#27272A] border-[#3F3F46] text-[#A1A1AA] hover:text-[#FAFAFA]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticker, name, Yahoo..."
              className="w-full h-9 pl-9 pr-8 rounded-[8px] bg-[#18181B] border border-[#3F3F46] hover:border-[#52525B] focus:border-[#2563EB] focus:shadow-[0_0_8px_rgba(37,99,235,0.25)] text-[13px] text-[#FAFAFA] placeholder:text-[#71717A] outline-none transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#FAFAFA]"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-[8px] bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-[13px] flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              onClick={loadSymbols}
              className="px-2.5 py-1 rounded-[4px] bg-[#EF4444]/20 hover:bg-[#EF4444]/30 text-xs font-medium cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Symbols Table */}
        <div className="bg-[#18181B] border border-[#27272A] rounded-[12px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#27272A] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
                  <th className="px-5 py-3.5">Ticker & Name</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Source Mapping</th>
                  <th className="px-5 py-3.5">Currency</th>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A] text-[13px]">
                {loading && symbols.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-[#71717A]">
                      Loading symbols...
                    </td>
                  </tr>
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-[#71717A]">
                      No symbols match your filter.
                    </td>
                  </tr>
                ) : (
                  paginated.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#27272A]/40 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {item.icon ? (
                            <img
                              src={item.icon}
                              alt={item.ticker}
                              className="w-7 h-7 rounded-full object-cover shrink-0"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-[#27272A] flex items-center justify-center font-display text-[11px] font-bold text-[#A1A1AA] shrink-0">
                              {item.ticker.slice(0, 2)}
                            </div>
                          )}
                          <div>
                            <p className="font-display font-bold text-sm tracking-[0.01em] text-[#FAFAFA]">
                              {item.ticker}
                            </p>
                            <p className="text-xs text-[#A1A1AA]">
                              {item.name || "---"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded-[4px] bg-[#27272A] border border-[#3F3F46] text-[#A1A1AA] text-[11px] font-medium">
                          {CATEGORY_LABELS[item.category || ""] ||
                            item.category ||
                            "Uncategorized"}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 font-numeric text-xs">
                        <div className="space-y-0.5">
                          <p className="text-[#FAFAFA]">
                            Yahoo:{" "}
                            <span className="text-[#3B82F6]">
                              {item.yahoo_symbol || "—"}
                            </span>
                          </p>
                          {item.cnbc_symbol && (
                            <p className="text-[#71717A]">
                              CNBC: {item.cnbc_symbol}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-3.5 font-numeric text-xs text-[#FAFAFA]">
                        {item.currency}
                      </td>

                      <td className="px-5 py-3.5 font-numeric text-xs text-[#A1A1AA]">
                        {item.sort_order}
                      </td>

                      <td className="px-5 py-3.5">
                        <button
                          onClick={() => handleToggleActive(item)}
                          className={`px-2 py-0.5 rounded-[4px] text-[11px] font-semibold uppercase border transition-colors cursor-pointer ${
                            item.is_active
                              ? "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30 hover:bg-[#22C55E]/20"
                              : "bg-[#71717A]/15 text-[#A1A1AA] border-[#3F3F46] hover:text-[#FAFAFA]"
                          }`}
                        >
                          {item.is_active ? "Active" : "Disabled"}
                        </button>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => {
                              setSelectedSymbol(item);
                              setIsOpen(true);
                            }}
                            title="Edit symbol"
                            className="p-2 rounded-[8px] text-[#A1A1AA] hover:text-[#3B82F6] hover:bg-[#2563EB]/10 transition-colors cursor-pointer"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(item)}
                            title="Delete symbol"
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
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      </div>

      <MarketSymbolModal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setSelectedSymbol(null);
        }}
        onSubmit={handleSubmit}
        initialData={selectedSymbol}
      />
    </div>
  );
}

