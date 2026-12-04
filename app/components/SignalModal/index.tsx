"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Signal } from "@/services/signal";
import {
  X,
  TrendingUp,
  TrendingDown,
  Target,
  ShieldAlert,
  Loader2,
} from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  initialData?: Signal | null;
}

export default function SignalModal({ isOpen, onClose, onSubmit, initialData }: Props) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    symbol: "",
    type: "long" as "long" | "short",
    status: "active" as "active" | "running" | "cancelled" | "profit" | "loss",
    entry_price: "",
    sl_price: "",
    tp_price: "",
    sender_id: "",
  });

  const rrRatio = useMemo(() => {
    const entry = parseFloat(form.entry_price);
    const sl = parseFloat(form.sl_price);
    const tp = parseFloat(form.tp_price);
    if (!entry || !sl || !tp) return null;
    const risk = Math.abs(entry - sl);
    const reward = Math.abs(tp - entry);
    if (risk <= 0) return null;
    return (reward / risk).toFixed(2);
  }, [form.entry_price, form.sl_price, form.tp_price]);

  useEffect(() => {
    if (initialData && isOpen) {
      setForm({
        symbol: initialData.symbol || "",
        type: initialData.type || "long",
        status: initialData.status || "active",
        entry_price: initialData.entry_price?.toString() || "",
        sl_price: initialData.sl_price?.toString() || "",
        tp_price: initialData.tp_price?.toString() || "",
        sender_id: initialData.sender_id || "",
      });
    } else if (!initialData && isOpen) {
      setForm({
        symbol: "",
        type: "long",
        status: "active",
        entry_price: "",
        sl_price: "",
        tp_price: "",
        sender_id: "",
      });
    }
  }, [initialData, isOpen]);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await onSubmit(form);
      onClose();
    } catch (err) {
      console.error("Submission Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const inputStyles =
    "w-full h-9 px-3 rounded-[8px] bg-[#09090B] border border-[#3F3F46] hover:border-[#52525B] focus:border-[#2563EB] focus:shadow-[0_0_8px_rgba(37,99,235,0.25)] outline-none transition-all text-[#FAFAFA] placeholder:text-[#71717A] font-numeric text-[13px]";
  const labelStyles = "block text-xs font-medium text-[#A1A1AA] mb-1";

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
            className="relative w-full max-w-lg bg-[#18181B] border border-[#3F3F46] rounded-[12px] overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.6)]"
          >
            <div
              className={`h-1 w-full ${
                form.type === "long" ? "bg-[#22C55E]" : "bg-[#EF4444]"
              }`}
            />

            <div className="p-6">
              <div className="flex justify-between items-start mb-5 pb-3 border-b border-[#27272A]">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
                    {initialData ? "Edit Signal" : "New Signal"}
                  </h2>
                  {initialData && (
                    <p className="font-numeric text-xs text-[#71717A] mt-0.5">
                      Signal #{initialData.id}
                    </p>
                  )}
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 hover:bg-[#27272A] rounded-[8px] text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelStyles}>Asset Symbol</label>
                    <input
                      className={inputStyles}
                      placeholder="BTCUSDT"
                      value={form.symbol}
                      onChange={(e) =>
                        setForm({ ...form, symbol: e.target.value.toUpperCase() })
                      }
                    />
                  </div>

                  <div>
                    <label className={labelStyles}>Side</label>
                    <div className="flex p-0.5 bg-[#09090B] rounded-[8px] border border-[#3F3F46] h-9">
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, type: "long" })}
                        className={`flex-1 flex items-center justify-center gap-1.5 rounded-[6px] text-xs font-semibold transition-all cursor-pointer ${
                          form.type === "long"
                            ? "bg-[#22C55E] text-[#09090B]"
                            : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                        }`}
                      >
                        <TrendingUp size={13} /> Long
                      </button>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, type: "short" })}
                        className={`flex-1 flex items-center justify-center gap-1.5 rounded-[6px] text-xs font-semibold transition-all cursor-pointer ${
                          form.type === "short"
                            ? "bg-[#EF4444] text-[#FAFAFA]"
                            : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                        }`}
                      >
                        <TrendingDown size={13} /> Short
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className={labelStyles}>Status</label>
                  <div className="grid grid-cols-4 gap-2">
                    {["active", "cancelled", "profit", "loss"].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setForm({ ...form, status: s as any })}
                        className={`h-8 text-xs font-medium uppercase rounded-[4px] border transition-all cursor-pointer ${
                          form.status === s
                            ? "bg-[#2563EB]/15 border-[#2563EB] text-[#3B82F6]"
                            : "bg-[#27272A] border-[#3F3F46] text-[#A1A1AA] hover:text-[#FAFAFA]"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className={labelStyles}>Entry Price</label>
                  <input
                    type="number"
                    className={inputStyles}
                    placeholder="0.00"
                    value={form.entry_price}
                    onChange={(e) =>
                      setForm({ ...form, entry_price: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelStyles}>
                      <ShieldAlert size={11} className="inline mr-1 text-[#EF4444]" />
                      Stop Loss
                    </label>
                    <input
                      type="number"
                      placeholder="SL"
                      className={inputStyles}
                      value={form.sl_price}
                      onChange={(e) =>
                        setForm({ ...form, sl_price: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelStyles}>
                      <Target size={11} className="inline mr-1 text-[#22C55E]" />
                      Take Profit
                    </label>
                    <input
                      type="number"
                      placeholder="TP"
                      className={inputStyles}
                      value={form.tp_price}
                      onChange={(e) =>
                        setForm({ ...form, tp_price: e.target.value })
                      }
                    />
                  </div>
                </div>

                {rrRatio && (
                  <div className="bg-[#2563EB]/10 border border-[#2563EB]/30 rounded-[8px] px-3 py-2 flex justify-between items-center">
                    <span className="text-xs font-medium text-[#3B82F6]">
                      Risk / Reward Ratio
                    </span>
                    <span className="font-numeric text-sm font-bold text-[#FAFAFA]">
                      1:{rrRatio}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#27272A]">
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-9 px-4 rounded-[8px] text-[13px] font-medium text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#27272A] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading}
                    className="h-9 px-5 rounded-[8px] bg-[#2563EB] hover:bg-[#3B82F6] hover:shadow-[0_0_12px_rgba(37,99,235,0.35)] disabled:opacity-40 text-[13px] font-medium text-[#FAFAFA] flex items-center gap-2 transition-all cursor-pointer"
                  >
                    {loading && <Loader2 size={14} className="animate-spin" />}
                    {initialData ? "Save Changes" : "Publish Signal"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
