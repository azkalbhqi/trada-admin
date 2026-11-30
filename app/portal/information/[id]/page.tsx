"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DEFAULT_INFO_IMAGE, getInfoDetail, Information } from "@/services/information";
import {
  ArrowLeft,
  Calendar,
  Cpu,
  Lightbulb,
  RefreshCw,
  User,
  Zap,
} from "lucide-react";

export default function PortalInformationDetailPage() {
  const params = useParams();
  const [info, setInfo] = useState<Information | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const rawId = params?.id;
    const numericId = Number(Array.isArray(rawId) ? rawId[0] : rawId);
    if (!numericId || isNaN(numericId)) {
      setError("Invalid briefing ID.");
      setLoading(false);
      return;
    }

    let active = true;
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const data = await getInfoDetail(numericId);
        if (active) setInfo(data);
      } catch (err: any) {
        if (active) setError(err?.message || "Briefing not found.");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDetail();
    return () => {
      active = false;
    };
  }, [params?.id]);

  const parsedContent = useMemo(() => {
    if (!info?.body) return { isStructured: false, alpha: "", possibility: "", suggestion: "" };
    const hasSections = /\n\n(?:Possibility|Suggestion): /.test(info.body);
    if (!hasSections) {
      return { isStructured: false, alpha: info.body, possibility: "", suggestion: "" };
    }
    const sections = info.body.split(/\n\n(?:Possibility|Suggestion): /);
    return {
      isStructured: true,
      alpha: sections[0].replace(/^Global Alpha: /, "").trim(),
      possibility: sections[1]?.trim() || "",
      suggestion: sections[2]?.trim() || "",
    };
  }, [info]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <RefreshCw className="animate-spin text-[#2563EB]" size={32} />
        <span className="font-numeric text-xs uppercase tracking-widest text-[#71717A]">
          Loading briefing...
        </span>
      </div>
    );
  }

  if (error || !info) {
    return (
      <div className="max-w-3xl mx-auto bg-[#18181B] border border-[#27272A] rounded-2xl p-10 text-center space-y-4">
        <h1 className="font-display text-xl font-bold text-[#EF4444]">
          Briefing Not Found
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          {error || "The requested market briefing could not be found."}
        </p>
        <Link
          href="/portal/information"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-[#FAFAFA] text-xs font-medium shadow-[0_0_16px_rgba(37,99,235,0.25)] transition-all"
        >
          <ArrowLeft size={14} /> Back to Market Information
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Back Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/portal/information"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] px-3.5 py-2 rounded-lg transition-all"
        >
          <ArrowLeft size={14} />
          Back to Market Information
        </Link>

        <span className="font-numeric text-[11px] px-2.5 py-1 rounded bg-[#2563EB]/10 text-[#3B82F6] border border-[#2563EB]/30">
          INTEL #{info.id}
        </span>
      </div>

      {/* Main Article Card */}
      <article className="bg-[#18181B] border border-[#27272A] rounded-2xl overflow-hidden shadow-[0_0_24px_rgba(37,99,235,0.1)]">
        {/* Cover Image */}
        <div className="w-full max-h-[420px] bg-[#09090B] border-b border-[#27272A] overflow-hidden">
          <img
            src={info.image_url || DEFAULT_INFO_IMAGE}
            alt={info.title}
            className="w-full max-h-[420px] object-cover"
          />
        </div>

        {/* Header & Body */}
        <div className="p-5 sm:p-6 md:p-10 space-y-6 sm:space-y-8">
          <header className="space-y-4 border-b border-[#27272A] pb-6">
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#71717A]">
              <span className="inline-flex items-center gap-1.5 text-[#3B82F6] font-medium">
                <User size={13} />
                {info.sender || "System"}
              </span>
              <span className="font-numeric inline-flex items-center gap-1.5">
                <Calendar size={13} />
                {info.created_at
                  ? new Date(info.created_at).toLocaleString()
                  : "N/A"}
              </span>
            </div>

            <h1 className="font-display text-2xl md:text-4xl font-bold text-[#FAFAFA] leading-tight">
              {info.title}
            </h1>
          </header>

          {parsedContent.isStructured ? (
            <div className="space-y-6">
              <section className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3B82F6]">
                  <Zap size={15} />
                  Global Alpha Analysis
                </div>
                <p className="text-sm md:text-base text-[#FAFAFA]/90 leading-relaxed whitespace-pre-wrap">
                  {parsedContent.alpha}
                </p>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {parsedContent.possibility && (
                  <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-5 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
                      <Cpu size={14} />
                      Possibility
                    </div>
                    <p className="text-sm text-[#A1A1AA] leading-relaxed whitespace-pre-wrap">
                      {parsedContent.possibility}
                    </p>
                  </div>
                )}

                {parsedContent.suggestion && (
                  <div className="bg-[#09090B] border border-[#2563EB]/30 rounded-xl p-5 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#22C55E]">
                      <Lightbulb size={14} />
                      Suggestion
                    </div>
                    <p className="text-sm text-[#A1A1AA] leading-relaxed whitespace-pre-wrap">
                      {parsedContent.suggestion}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-sm md:text-base text-[#FAFAFA]/90 leading-relaxed whitespace-pre-wrap">
              {parsedContent.alpha}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

