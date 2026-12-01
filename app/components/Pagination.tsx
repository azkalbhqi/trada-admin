"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#27272A]">
      <p className="font-numeric text-xs text-[#71717A]">
        Showing <span className="text-[#FAFAFA] font-semibold">{startItem}</span>–
        <span className="text-[#FAFAFA] font-semibold">{endItem}</span> of{" "}
        <span className="text-[#FAFAFA] font-semibold">{totalItems}</span>
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] text-xs font-medium text-[#FAFAFA] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft size={14} />
          Prev
        </button>

        <span className="font-numeric text-xs px-3 py-1.5 rounded-lg bg-[#18181B] border border-[#27272A] text-[#A1A1AA]">
          Page <strong className="text-[#FAFAFA]">{currentPage}</strong> / {totalPages}
        </span>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] text-xs font-medium text-[#FAFAFA] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          Next
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

