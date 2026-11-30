"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Information, uploadInfoImage } from "@/services/information";
import { X, FileText, Send, Info, Terminal, Image as ImageIcon, Link2, Upload, Loader2, Trash2 } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  initialData?: Information | null;
}

export default function InformationModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: Props) {
  const [form, setForm] = useState({
    title: "",
    body: "",
    image_url: "",
  });
  const [imageMode, setImageMode] = useState<"url" | "upload">("url");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialData && isOpen) {
      setForm({
        title: initialData.title || "",
        body: initialData.body || "",
        image_url: initialData.image_url || "",
      });
      setImageMode("url");
      setUploadError("");
    } else if (!initialData && isOpen) {
      setForm({
        title: "",
        body: "",
        image_url: "",
      });
      setImageMode("url");
      setUploadError("");
    }
  }, [initialData, isOpen]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Max image size is 5MB.");
      return;
    }

    try {
      setUploading(true);
      const uploaded = await uploadInfoImage(file);
      setForm((prev) => ({ ...prev, image_url: uploaded.url }));
    } catch (err: any) {
      setUploadError(err?.message || "Failed to upload image");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const inputStyles = "w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-white placeholder:text-gray-600 font-mono text-sm";
  const labelStyles = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#121214] border border-white/10 rounded-[2.5rem] shadow-2xl"
          >
            {/* Top Accent Line */}
            <div className="h-1.5 w-full bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.4)]" />

            <div className="p-8 md:p-10">
              {/* Header */}
              <div className="flex justify-between items-start mb-10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <Terminal size={20} className="text-blue-500" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black italic tracking-tighter text-white">
                      {initialData ? "EDIT_BRIEFING" : "NEW_INTEL"}
                    </h2>
                    <p className="text-gray-500 text-[10px] font-mono uppercase tracking-widest mt-1">
                      Data Entry Module // Secure_Link
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/5 rounded-xl text-gray-500 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Form Fields */}
              <div className="space-y-6">
                <div>
                  <label className={labelStyles}>Intel Heading</label>
                  <div className="relative">
                    <input
                      placeholder="Enter briefing title..."
                      className={inputStyles}
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                    />
                    <FileText size={14} className="absolute right-4 top-4 text-blue-500/30" />
                  </div>
                </div>

                <div>
                  <label className={labelStyles}>Information Payload</label>
                  <div className="relative">
                    <textarea
                      placeholder="Type Intelligence body here..."
                      className={`${inputStyles} h-36 resize-none leading-relaxed`}
                      value={form.body}
                      onChange={(e) => setForm({ ...form, body: e.target.value })}
                    />
                    <div className="absolute bottom-3 right-4">
                       <span className="text-[9px] font-mono text-gray-600 uppercase tracking-tighter">
                         Chars: {form.body.length}
                       </span>
                    </div>
                  </div>
                </div>

                {/* Image Attachment (URL or Upload) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1 flex items-center gap-1.5">
                      <ImageIcon size={12} className="text-blue-500" /> Visual_Attachment (Optional)
                    </label>
                    <div className="flex bg-white/5 border border-white/10 rounded-lg p-0.5 text-[10px] font-mono">
                      <button
                        type="button"
                        onClick={() => setImageMode("url")}
                        className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-all ${
                          imageMode === "url" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"
                        }`}
                      >
                        <Link2 size={11} /> URL
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageMode("upload")}
                        className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-all ${
                          imageMode === "upload" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"
                        }`}
                      >
                        <Upload size={11} /> Upload
                      </button>
                    </div>
                  </div>

                  {imageMode === "url" ? (
                    <input
                      type="url"
                      placeholder="https://example.com/chart-or-image.png"
                      className={inputStyles}
                      value={form.image_url}
                      onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    />
                  ) : (
                    <div className="flex flex-col gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-dashed border-white/20 rounded-xl py-4 text-xs font-mono text-gray-300 transition-all disabled:opacity-50"
                      >
                        {uploading ? (
                          <>
                            <Loader2 size={16} className="animate-spin text-blue-500" />
                            Uploading_Image...
                          </>
                        ) : (
                          <>
                            <Upload size={16} className="text-blue-500" />
                            Choose Image (JPG, PNG, WEBP, GIF — max 5MB)
                          </>
                        )}
                      </button>
                      {uploadError && (
                        <p className="text-xs font-mono text-red-400">{uploadError}</p>
                      )}
                    </div>
                  )}

                  {form.image_url && (
                    <div className="mt-3 relative rounded-xl overflow-hidden border border-white/10 bg-black/40">
                      <img
                        src={form.image_url}
                        alt="Information preview"
                        className="w-full max-h-44 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, image_url: "" })}
                        title="Remove image"
                        className="absolute top-2 right-2 p-1.5 bg-black/70 hover:bg-red-600 text-white rounded-lg border border-white/10 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Status Note */}
                <div className="flex items-start gap-3 p-4 bg-white/5 border border-white/5 rounded-2xl">
                  <Info size={16} className="text-blue-500 mt-0.5" />
                  <p className="text-[10px] text-gray-500 font-mono leading-tight">
                    By submitting, you are updating the global repository. Ensure all intelligence is verified for active traders.
                  </p>
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center gap-4 pt-4">
                  <button
                    onClick={onClose}
                    className="flex-1 text-xs font-black uppercase text-gray-500 hover:text-white transition-colors tracking-widest"
                  >
                    Discard
                  </button>

                  <button
                    onClick={() => onSubmit(form)}
                    className="flex-[2] flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl py-4 font-black uppercase tracking-[0.2em] text-xs shadow-xl shadow-blue-900/20 transition-all active:scale-95"
                  >
                    <Send size={16} />
                    {initialData ? "Apply_Updates" : "Broadcast_Intel"}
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