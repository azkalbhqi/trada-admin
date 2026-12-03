"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DEFAULT_INFO_IMAGE, getAllInfos, Information } from "@/services/information";
import Pagination from "@/app/components/Pagination";
import { useDebouncedValue } from "@/app/hooks/useDebouncedValue";
import { Calendar, RefreshCw, Search, User } from "lucide-react";

const PORTAL_INFO_PAGE_SIZE = 9;

export default function PortalInformationPage() {
  const [infos, setInfos] = useState<Information[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery, 350);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadInfos = async () => {
    setLoading(true);
    try {
      const data = await getAllInfos();
      setInfos(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInfos();
  }, []);

  const filteredInfos = useMemo(() => {
    if (!debouncedQuery.trim()) return infos;
    const q = debouncedQuery.trim().toLowerCase();
    return infos.filter(
      (i) =>
        i.title?.toLowerCase().includes(q) ||
        i.body?.toLowerCase().includes(q) ||
        (i.sender || "System").toLowerCase().includes(q)
    );
  }, [infos, debouncedQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedQuery]);

  const paginatedInfos = useMemo(() => {
    const start = (currentPage - 1) * PORTAL_INFO_PAGE_SIZE;
    return filteredInfos.slice(start, start + PORTAL_INFO_PAGE_SIZE);
  }, [filteredInfos, currentPage]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#FAFAFA]">
            Market Information
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Curated analyst briefings, macro updates, and trading intelligence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full md:w-72">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search briefings..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#18181B] border border-[#3F3F46] text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none focus:border-[#2563EB] focus:shadow-[0_0_8px_rgba(37,99,235,0.25)] transition-all"
            />
          </div>
          <button
            onClick={loadInfos}
            disabled={loading}
            className="p-2 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-[#FAFAFA] shadow-[0_0_12px_rgba(37,99,235,0.25)] transition-all shrink-0"
            title="Refresh briefings"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-lg bg-[#18181B] border border-[#27272A] animate-pulse"
            />
          ))}
        </div>
      ) : filteredInfos.length === 0 ? (
        <div className="bg-[#18181B] border border-[#27272A] rounded-lg p-12 text-center text-sm text-[#71717A]">
          No market briefings found.
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {paginatedInfos.map((info) => (
            <Link
              key={info.id}
              href={`/portal/information/${info.id}`}
              className="group bg-[#18181B] border border-[#27272A] hover:border-[#2563EB]/60 hover:shadow-[0_0_16px_rgba(37,99,235,0.15)] rounded-lg overflow-hidden flex flex-col transition-all"
            >
              <div className="h-44 w-full bg-[#09090B] overflow-hidden border-b border-[#27272A]">
                <img
                  src={info.image_url || DEFAULT_INFO_IMAGE}
                  alt={info.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#71717A] mb-2">
                    <span className="inline-flex items-center gap-1 text-[#3B82F6] font-medium">
                      <User size={11} />
                      {info.sender || "System"}
                    </span>
                    <span className="font-numeric inline-flex items-center gap-1">
                      <Calendar size={11} />
                      {info.created_at
                        ? new Date(info.created_at).toLocaleDateString()
                        : ""}
                    </span>
                  </div>

                  <h2 className="font-display text-base font-bold text-[#FAFAFA] group-hover:text-[#3B82F6] transition-colors line-clamp-2">
                    {info.title}
                  </h2>

                  <p className="mt-2 text-xs text-[#A1A1AA] line-clamp-3 leading-relaxed">
                    {info.body}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#27272A] text-xs font-medium text-[#2563EB]">
                  Read full briefing →
                </div>
              </div>
            </Link>
          ))}
        </div>
        <Pagination
          currentPage={currentPage}
          totalItems={filteredInfos.length}
          pageSize={PORTAL_INFO_PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
        </>
      )}
    </div>
  );
}

