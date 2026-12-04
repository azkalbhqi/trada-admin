"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  getAllInfos,
  createInfo,
  updateInfo,
  getInfoDetail,
  deleteInfo,
  Information,
} from "@/services/information";
import InformationModal from "@/app/components/InformationModal";
import Pagination from "@/app/components/Pagination";
import {
  Plus,
  Edit2,
  RefreshCw,
  Calendar,
  Trash2,
  ExternalLink,
} from "lucide-react";
import Swal from "sweetalert2";

const INFO_PAGE_SIZE = 10;

export default function InformationPage() {
  const [infos, setInfos] = useState<Information[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedInfo, setSelectedInfo] = useState<Information | null>(null);

  const paginatedInfos = useMemo(() => {
    const start = (currentPage - 1) * INFO_PAGE_SIZE;
    return infos.slice(start, start + INFO_PAGE_SIZE);
  }, [infos, currentPage]);

  const fetchInfos = async () => {
    try {
      setLoading(true);
      const data = await getAllInfos();
      setInfos(data);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfos();
  }, []);

  const handleCreate = () => {
    setSelectedInfo(null);
    setIsOpen(true);
  };

  const handleEdit = async (id: number) => {
    try {
      const data = await getInfoDetail(id);
      setSelectedInfo(data);
      setIsOpen(true);
    } catch {
      Swal.fire({
        icon: "error",
        title: "Access Denied",
        background: "#18181B",
        color: "#FAFAFA",
      });
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      if (selectedInfo) {
        await updateInfo(selectedInfo.id, data);
        Swal.fire({
          title: "Information updated",
          icon: "success",
          timer: 1000,
          showConfirmButton: false,
          background: "#18181B",
          color: "#FAFAFA",
        });
      } else {
        await createInfo(data);
        Swal.fire({
          title: "Information published",
          icon: "success",
          timer: 1000,
          showConfirmButton: false,
          background: "#18181B",
          color: "#FAFAFA",
        });
      }
      setIsOpen(false);
      setSelectedInfo(null);
      fetchInfos();
    } catch {
      Swal.fire({
        icon: "error",
        title: "Failed to save",
        background: "#18181B",
        color: "#FAFAFA",
      });
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "Delete Briefing?",
      text: "This briefing will be permanently removed.",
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
      await deleteInfo(id);
      await Swal.fire({
        title: "Deleted",
        icon: "success",
        timer: 1000,
        showConfirmButton: false,
        background: "#18181B",
        color: "#FAFAFA",
      });
      fetchInfos();
    } catch {
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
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
              Market Information
            </h1>
            <p className="text-[13px] text-[#A1A1AA] mt-0.5">
              Publish and manage analyst briefings ({infos.length} total)
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={fetchInfos}
              aria-label="Refresh briefings"
              className="h-9 w-9 inline-flex items-center justify-center rounded-[8px] bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
            >
              <RefreshCw size={15} className={loading ? "animate-spin text-[#2563EB]" : ""} />
            </button>
            <button
              onClick={handleCreate}
              className="h-9 px-4 inline-flex items-center gap-2 rounded-[8px] bg-[#2563EB] hover:bg-[#3B82F6] hover:shadow-[0_0_12px_rgba(37,99,235,0.35)] text-[#FAFAFA] text-[13px] font-medium transition-all cursor-pointer"
            >
              <Plus size={16} /> New Briefing
            </button>
          </div>
        </header>

        {/* Info Table */}
        <div className="bg-[#18181B] border border-[#27272A] rounded-[12px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#27272A] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
                  <th className="px-5 py-3.5">Title & Meta</th>
                  <th className="hidden md:table-cell px-5 py-3.5">Preview</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A] text-[13px]">
                {loading ? (
                  <tr>
                    <td colSpan={3} className="py-16 text-center text-[#71717A]">
                      Loading briefings...
                    </td>
                  </tr>
                ) : infos.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-16 text-center text-[#71717A]">
                      No information published yet.
                    </td>
                  </tr>
                ) : (
                  paginatedInfos.map((info) => (
                    <tr
                      key={info.id}
                      className="group hover:bg-[#27272A]/40 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3.5">
                          {info.image_url && (
                            <img
                              src={info.image_url}
                              alt={info.title}
                              className="w-11 h-11 rounded-[8px] object-cover border border-[#27272A] shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-medium text-sm text-[#FAFAFA] group-hover:text-[#3B82F6] transition-colors line-clamp-1">
                              {info.title}
                            </p>
                            <div className="flex items-center gap-2.5 text-[11px] text-[#71717A] font-numeric mt-1">
                              <span>#{info.id}</span>
                              {info.sender && (
                                <span className="text-[#3B82F6]">
                                  {info.sender}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1">
                                <Calendar size={11} />
                                {info.created_at?.substring(0, 10)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="hidden md:table-cell px-5 py-4">
                        <p className="text-[13px] text-[#A1A1AA] line-clamp-2 max-w-lg">
                          {info.body || "No content."}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/information/${info.id}`}
                            title="View detail"
                            className="p-2 rounded-[8px] text-[#A1A1AA] hover:text-[#22C55E] hover:bg-[#22C55E]/10 transition-colors"
                          >
                            <ExternalLink size={15} />
                          </Link>
                          <button
                            onClick={() => handleEdit(info.id)}
                            title="Edit briefing"
                            className="p-2 rounded-[8px] text-[#A1A1AA] hover:text-[#3B82F6] hover:bg-[#2563EB]/10 transition-colors cursor-pointer"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(info.id)}
                            title="Delete briefing"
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
              totalItems={infos.length}
              pageSize={INFO_PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      </div>

      <InformationModal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setSelectedInfo(null);
        }}
        onSubmit={handleSubmit}
        initialData={selectedInfo}
      />
    </div>
  );
}
