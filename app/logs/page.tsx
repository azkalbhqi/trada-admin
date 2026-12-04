"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminLogEntry, getAdminLogs } from "@/services/admin";
import Pagination from "@/app/components/Pagination";
import { RefreshCw } from "lucide-react";

const LOGS_PAGE_SIZE = 15;

const ACTIONS = [
  "",
  "CREATE_SIGNAL",
  "UPDATE_SIGNAL",
  "DELETE_SIGNAL",
  "CREATE_INFO",
  "UPDATE_INFO",
  "DELETE_INFO",
  "UPDATE_USER_ROLE",
  "DELETE_USER",
];

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<AdminLogEntry[]>([]);
  const [actionFilter, setActionFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * LOGS_PAGE_SIZE;
    return logs.slice(start, start + LOGS_PAGE_SIZE);
  }, [logs, currentPage]);

  const loadLogs = async (action = actionFilter) => {
    try {
      setLoading(true);
      const data = await getAdminLogs(action ? { action } : undefined);
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    loadLogs(actionFilter);
  }, [actionFilter]);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#27272A]">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[0.01em] text-[#FAFAFA]">
              Admin Activity Logs
            </h1>
            <p className="text-[13px] text-[#A1A1AA] mt-0.5">
              Audit trail for all signal, briefing, and role mutations
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="h-9 px-3 rounded-[8px] bg-[#18181B] border border-[#3F3F46] hover:border-[#52525B] focus:border-[#2563EB] text-xs font-medium text-[#FAFAFA] outline-none transition-all"
            >
              {ACTIONS.map((a) => (
                <option key={a || "ALL"} value={a}>
                  {a || "All Actions"}
                </option>
              ))}
            </select>

            <button
              onClick={() => loadLogs(actionFilter)}
              aria-label="Refresh logs"
              className="h-9 w-9 inline-flex items-center justify-center rounded-[8px] bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
            >
              <RefreshCw size={15} className={loading ? "animate-spin text-[#2563EB]" : ""} />
            </button>
          </div>
        </header>

        <div className="bg-[#18181B] border border-[#27272A] rounded-[12px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#27272A] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
                  <th className="py-3.5 px-5">Timestamp</th>
                  <th className="py-3.5 px-5">Admin</th>
                  <th className="py-3.5 px-5">Action</th>
                  <th className="py-3.5 px-5">Target</th>
                  <th className="py-3.5 px-5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A] text-[13px]">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-[#71717A]">
                      Loading audit logs...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-[#71717A]">
                      No admin activity logged yet.
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#27272A]/40 transition-colors">
                      <td className="py-3.5 px-5 font-numeric text-xs text-[#A1A1AA] whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="font-medium text-[#FAFAFA]">
                          {log.admin.username}
                        </span>{" "}
                        <span className="text-xs text-[#71717A]">
                          ({log.admin.role})
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="px-2 py-0.5 rounded-[4px] bg-[#2563EB]/15 border border-[#2563EB]/30 text-[#3B82F6] font-numeric text-[11px] font-semibold">
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-numeric text-xs text-[#FAFAFA]">
                        {log.target_type}
                        {log.target_id ? ` #${log.target_id}` : ""}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-[#A1A1AA] max-w-md truncate">
                        {log.details || "-"}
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
              totalItems={logs.length}
              pageSize={LOGS_PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
