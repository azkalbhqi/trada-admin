"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MarketSymbolItem, MarketSymbolPayload } from "@/services/market";
import { X, Loader2, Save } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: MarketSymbolPayload) => Promise<void>;
  initialData?: MarketSymbolItem | null;
}

const CATEGORIES = [
  { key: "index-commodity", label: "Index & Gold" },
  { key: "us-stocks", label: "US Stocks" },
  { key: "indo-stocks", label: "Indo Stocks" },
  { key: "us-treasury", label: "US Treasury" },
  { key: "crypto", label: "Crypto" },
];

export default function MarketSymbolModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    ticker: "",
    name: "",
    category: "us-stocks",
    icon: "",
    yahoo_symbol: "",
    fallback_yahoo_symbols: "",
    cnbc_symbol: "",
    prefer_cnbc_for_yield: false,
    currency: "USD",
    sort_order: "0",
    is_active: true,
  });

  useEffect(() => {
    if (initialData && isOpen) {
      setForm({
        ticker: initialData.ticker || "",
        name: initialData.name || "",
        category: initialData.category || "us-stocks",
        icon: initialData.icon || "",
        yahoo_symbol: initialData.yahoo_symbol || "",
        fallback_yahoo_symbols: (initialData.fallback_yahoo_symbols || []).join(
          ", "
        ),
        cnbc_symbol: initialData.cnbc_symbol || "",
        prefer_cnbc_for_yield: Boolean(initialData.prefer_cnbc_for_yield),
        currency: initialData.currency || "USD",
        sort_order: String(initialData.sort_order ?? 0),
        is_active: initialData.is_active !== false,
      });
    } else if (!initialData && isOpen) {
      setForm({
        ticker: "",
        name: "",
        category: "us-stocks",
        icon: "",
        yahoo_symbol: "",
        fallback_yahoo_symbols: "",
        cnbc_symbol: "",
        prefer_cnbc_for_yield: false,
        currency: "USD",
        sort_order: "0",
        is_active: true,
      });
    }
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.ticker.trim()) return;

    const fallbacks = form.fallback_yahoo_symbols
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      setLoading(true);
      await onSubmit({
        ticker: form.ticker.trim().toUpperCase(),
        name: form.name.trim() || null,
        category: form.category,
        icon: form.icon.trim() || null,
        yahoo_symbol: form.yahoo_symbol.trim() || null,
        fallback_yahoo_symbols: fallbacks,
        cnbc_symbol: form.cnbc_symbol.trim() || null,
        prefer_cnbc_for_yield: form.prefer_cnbc_for_yield,
        currency: form.currency,
        sort_order: Number(form.sort_order) || 0,
        is_active: form.is_active,
      });
      onClose();
    } catch (err) {
      console.error("Failed to save symbol:", err);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full h-9 px-3 rounded-[8px] bg-[#09090B] border border-[#3F3F46] hover:border-[#52525B] focus:border-[#2563EB] focus:shadow-[0_0_8px_rgba(37,99,235,0.25)] outline-none transition-all text-[#FAFAFA] placeholder:text-[#71717A] text-[13px]";
  const monoInputClass = `${inputClass} font-numeric`;
  const labelClass = "block text-xs font-medium text-[#A1A1AA] mb-1";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 12 }}
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#18181B] border border-[#3F3F46] rounded-[12px] shadow-[0_0_40px_rgba(0,0,0,0.6)]"
          >
            <div className="h-1 w-full bg-[#2563EB]" />

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="flex justify-between items-start pb-3 border-b border-[#27272A]">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
                    {initialData ? "Edit Market Symbol" : "New Market Symbol"}
                  </h2>
                  <p className="text-xs text-[#71717A] mt-0.5">
                    Configure ticker mapping for Yahoo Finance & CNBC
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 hover:bg-[#27272A] rounded-[8px] text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Canonical Ticker</label>
                  <input
                    required
                    placeholder="MSFT:US"
                    className={monoInputClass}
                    value={form.ticker}
                    onChange={(e) =>
                      setForm({ ...form, ticker: e.target.value.toUpperCase() })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Category</label>
                  <select
                    className={inputClass}
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Display Name</label>
                <input
                  placeholder="Microsoft Corporation"
                  className={inputClass}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div>
                <label className={labelClass}>Icon URL (PNG / WebP)</label>
                <div className="flex items-center gap-2.5">
                  {form.icon && (
                    <img
                      src={form.icon}
                      alt={form.ticker || "Icon"}
                      className="w-8 h-8 rounded-full object-cover shrink-0"
                    />
                  )}
                  <input
                    type="url"
                    placeholder="https://..."
                    className={inputClass}
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Yahoo Symbol</label>
                  <input
                    placeholder="MSFT / ^GSPC / BBCA.JK"
                    className={monoInputClass}
                    value={form.yahoo_symbol}
                    onChange={(e) =>
                      setForm({ ...form, yahoo_symbol: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>CNBC Fallback Symbol</label>
                  <input
                    placeholder="MSFT / .SPX / US10Y"
                    className={monoInputClass}
                    value={form.cnbc_symbol}
                    onChange={(e) =>
                      setForm({ ...form, cnbc_symbol: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Fallback Yahoo Symbols (comma-separated)
                </label>
                <input
                  placeholder="ES=F, ZN=F"
                  className={monoInputClass}
                  value={form.fallback_yahoo_symbols}
                  onChange={(e) =>
                    setForm({ ...form, fallback_yahoo_symbols: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Currency</label>
                  <select
                    className={inputClass}
                    value={form.currency}
                    onChange={(e) =>
                      setForm({ ...form, currency: e.target.value })
                    }
                  >
                    <option value="USD">USD</option>
                    <option value="IDR">IDR</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Sort Order</label>
                  <input
                    type="number"
                    className={monoInputClass}
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({ ...form, sort_order: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-[13px] text-[#FAFAFA] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm({ ...form, is_active: e.target.checked })
                    }
                    className="w-4 h-4 rounded-[4px] accent-[#2563EB]"
                  />
                  Active in Market API
                </label>

                <label className="inline-flex items-center gap-2 text-[13px] text-[#A1A1AA] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.prefer_cnbc_for_yield}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        prefer_cnbc_for_yield: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded-[4px] accent-[#2563EB]"
                  />
                  Prefer CNBC for Yield
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#27272A]">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 px-4 rounded-[8px] text-[13px] font-medium text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#27272A] transition-colors cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="h-9 px-5 rounded-[8px] bg-[#2563EB] hover:bg-[#3B82F6] hover:shadow-[0_0_12px_rgba(37,99,235,0.35)] disabled:opacity-40 text-[13px] font-medium text-[#FAFAFA] flex items-center gap-2 transition-all cursor-pointer"
                >
                  {loading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  {initialData ? "Save Changes" : "Create Symbol"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

