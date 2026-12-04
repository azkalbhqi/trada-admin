"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Information, uploadInfoImage } from "@/services/information";
import { X, Send, Image as ImageIcon, Link2, Upload, Loader2, Trash2 } from "lucide-react";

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

  const inputStyles =
    "w-full px-3 py-2 rounded-[8px] bg-[#09090B] border border-[#3F3F46] hover:border-[#52525B] focus:border-[#2563EB] focus:shadow-[0_0_8px_rgba(37,99,235,0.25)] outline-none transition-all text-[#FAFAFA] placeholder:text-[#71717A] text-[13px]";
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
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#18181B] border border-[#3F3F46] rounded-[12px] shadow-[0_0_40px_rgba(0,0,0,0.6)]"
          >
            <div className="h-1 w-full bg-[#2563EB]" />

            <div className="p-6">
              <div className="flex justify-between items-start mb-5 pb-3 border-b border-[#27272A]">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
                    {initialData ? "Edit Briefing" : "New Briefing"}
                  </h2>
                  <p className="text-xs text-[#71717A] mt-0.5">
                    Publishes directly to TRADA portal and sends a push alert
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 hover:bg-[#27272A] rounded-[8px] text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={labelStyles}>Title</label>
                  <input
                    placeholder="Enter briefing title..."
                    className={`${inputStyles} h-9`}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-[#A1A1AA]">
                      Content
                    </label>
                    <span className="font-numeric text-[11px] text-[#71717A]">
                      {form.body.length} chars
                    </span>
                  </div>
                  <textarea
                    placeholder="Write market analysis or briefing..."
                    className={`${inputStyles} h-36 resize-none leading-relaxed`}
                    value={form.body}
                    onChange={(e) => setForm({ ...form, body: e.target.value })}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-[#A1A1AA] flex items-center gap-1.5">
                      <ImageIcon size={13} className="text-[#2563EB]" /> Cover Image (Optional)
                    </label>
                    <div className="flex bg-[#09090B] border border-[#27272A] rounded-[6px] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setImageMode("url")}
                        className={`px-2 py-1 rounded-[4px] flex items-center gap-1 transition-all cursor-pointer ${
                          imageMode === "url"
                            ? "bg-[#2563EB] text-[#FAFAFA]"
                            : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                        }`}
                      >
                        <Link2 size={11} /> URL
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageMode("upload")}
                        className={`px-2 py-1 rounded-[4px] flex items-center gap-1 transition-all cursor-pointer ${
                          imageMode === "upload"
                            ? "bg-[#2563EB] text-[#FAFAFA]"
                            : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                        }`}
                      >
                        <Upload size={11} /> Upload
                      </button>
                    </div>
                  </div>

                  {imageMode === "url" ? (
                    <input
                      type="url"
                      placeholder="https://example.com/chart.png"
                      className={`${inputStyles} h-9`}
                      value={form.image_url}
                      onChange={(e) =>
                        setForm({ ...form, image_url: e.target.value })
                      }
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
                        className="w-full flex items-center justify-center gap-2 bg-[#09090B] hover:bg-[#27272A]/40 border border-dashed border-[#3F3F46] rounded-[8px] py-3.5 text-xs text-[#A1A1AA] transition-all disabled:opacity-40 cursor-pointer"
                      >
                        {uploading ? (
                          <>
                            <Loader2 size={15} className="animate-spin text-[#2563EB]" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload size={15} className="text-[#2563EB]" />
                            Choose Image (JPG, PNG, WEBP, GIF — max 5MB)
                          </>
                        )}
                      </button>
                      {uploadError && (
                        <p className="text-xs text-[#EF4444]">{uploadError}</p>
                      )}
                    </div>
                  )}

                  {form.image_url && (
                    <div className="mt-2.5 relative rounded-[8px] overflow-hidden border border-[#27272A] bg-[#09090B]">
                      <img
                        src={form.image_url}
                        alt="Information preview"
                        className="w-full max-h-40 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, image_url: "" })}
                        title="Remove image"
                        className="absolute top-2 right-2 p-1.5 bg-black/75 hover:bg-[#EF4444] text-[#FAFAFA] rounded-[6px] border border-[#3F3F46] transition-colors cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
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
                    type="button"
                    onClick={() => onSubmit(form)}
                    className="h-9 px-5 flex items-center gap-2 bg-[#2563EB] hover:bg-[#3B82F6] hover:shadow-[0_0_12px_rgba(37,99,235,0.35)] text-[#FAFAFA] rounded-[8px] text-[13px] font-medium transition-all cursor-pointer"
                  >
                    <Send size={14} />
                    {initialData ? "Save Changes" : "Publish Briefing"}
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
