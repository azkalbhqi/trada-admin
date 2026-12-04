"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  DEFAULT_INFO_IMAGE,
  getInfoDetail,
  Information,
} from "@/services/information";
import {
  ChevronLeft,
  Clock,
  User,
  Zap,
  Lightbulb,
  Compass,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";

export default function InformationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [info, setInfo] = useState<Information | null>(null);
  const [loading, setLoading] = useState(true);

  const parsedContent = useMemo(() => {
    if (!info?.body) return { alpha: "", possibility: "", suggestion: "" };
    const sections = info.body.split(/\n\n(?:Possibility|Suggestion): /);
    return {
      alpha: sections[0].replace(/^Global Alpha: /, "").trim(),
      possibility: sections[1]?.trim() || "",
      suggestion: sections[2]?.trim() || "",
    };
  }, [info]);

  useEffect(() => {
    const fetchDetail = async () => {
      const slug = params?.slug;
      if (!slug) return;

      try {
        setLoading(true);
        const numericId = Number(Array.isArray(slug) ? slug[0] : slug);
        if (isNaN(numericId)) {
          setLoading(false);
          return;
        }
        const data = await getInfoDetail(numericId);
        setInfo(data);
      } catch (err) {
        console.error("Failed to fetch briefing detail:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [params?.slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090B] flex flex-col items-center justify-center gap-3">
        <RefreshCw className="animate-spin text-[#2563EB]" size={28} />
        <span className="text-xs font-medium text-[#71717A]">
          Loading briefing...
        </span>
      </div>
    );
  }

  if (!info) {
    return (
      <div className="min-h-screen bg-[#09090B] flex flex-col items-center justify-center text-[#FAFAFA] p-6 text-center">
        <h1 className="font-display text-xl font-bold text-[#EF4444] mb-2">
          Briefing Not Found
        </h1>
        <p className="text-[13px] text-[#A1A1AA] mb-6">
          The requested briefing does not exist or has been removed.
        </p>
        <Link
          href="/information"
          className="h-9 px-4 inline-flex items-center gap-2 rounded-[8px] bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] text-[13px] font-medium text-[#FAFAFA] transition-colors"
        >
          <ChevronLeft size={16} />
          Back to Briefings
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-[8px] bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] text-[13px] font-medium text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
          >
            <ChevronLeft size={15} />
            Back
          </button>

          <span className="font-numeric text-xs text-[#71717A]">
            Briefing #{info.id}
          </span>
        </div>

        {/* Main Card */}
        <article className="bg-[#18181B] border border-[#27272A] rounded-[12px] overflow-hidden">
          <div className="w-full bg-[#09090B] border-b border-[#27272A]">
            <img
              src={info.image_url || DEFAULT_INFO_IMAGE}
              alt={info.title}
              className="w-full max-h-[380px] object-cover"
            />
          </div>

          <div className="p-6 md:p-8 space-y-6">
            <header className="space-y-3 pb-5 border-b border-[#27272A]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-[4px] bg-[#2563EB]/15 border border-[#2563EB]/30 text-[#3B82F6] text-[11px] font-semibold">
                  {info.sender || "System"}
                </span>
                <span className="inline-flex items-center gap-1.5 font-numeric text-xs text-[#71717A]">
                  <Clock size={12} />
                  {info.created_at
                    ? new Date(info.created_at).toLocaleDateString()
                    : "N/A"}
                </span>
                {info.sender && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#A1A1AA]">
                    <User size={12} className="text-[#71717A]" />
                    {info.sender}
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl md:text-3xl font-bold tracking-[0.01em] text-[#FAFAFA] leading-snug">
                {info.title}
              </h1>
            </header>

            {/* Primary Analysis */}
            <section className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Zap size={15} className="text-[#2563EB]" />
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
                  Analysis
                </h2>
              </div>
              <p className="text-sm md:text-[15px] leading-relaxed text-[#FAFAFA]/90 whitespace-pre-wrap">
                {parsedContent.alpha}
              </p>
            </section>

            {/* Possibility & Suggestion (when present) */}
            {(parsedContent.possibility || parsedContent.suggestion) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-[8px] bg-[#09090B] border border-[#27272A] space-y-2">
                  <div className="flex items-center gap-2">
                    <Compass size={15} className="text-[#F59E0B]" />
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F59E0B]">
                      Possibility
                    </h3>
                  </div>
                  <p className="text-[13px] leading-relaxed text-[#A1A1AA]">
                    {parsedContent.possibility || "No projection provided."}
                  </p>
                </div>

                <div className="p-4 rounded-[8px] bg-[#09090B] border border-[#27272A] space-y-2">
                  <div className="flex items-center gap-2">
                    <Lightbulb size={15} className="text-[#22C55E]" />
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#22C55E]">
                      Suggestion
                    </h3>
                  </div>
                  <p className="text-[13px] leading-relaxed text-[#A1A1AA]">
                    {parsedContent.suggestion || "No suggestion provided."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
