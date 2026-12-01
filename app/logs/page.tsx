"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminLogEntry, getAdminLogs } from "@/services/admin";
import Pagination from "@/app/components/Pagination";
import { RefreshCw, ScrollText } from "lucide-react";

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
    loadLogs(actionFilter);
  }, [actionFilter]);

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-amber-500/10 rounded-lg border border-amber-500/20">
                <ScrollText className="text-amber-400" size={22} />
              </div>
              <h1 className="text-2xl font-black italic uppercase tracking-tight">
                Admin Activity Logs
              </h1>
            </div>
            <p className="text-xs font-mono text-gray-500 uppercase tracking-[0.2em]">
              Superadmin_Audit_Trail // All Admin & Role Mutations
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="bg-[#121214] border border-white/10 rounded-xl px-4 py-2.5 text-xs font-bold text-gray-200 focus:outline-none focus:border-blue-500"
            >
              {ACTIONS.map((a) => (
                <option key={a || "ALL"} value={a}>
                  {a || "All Actions"}
                </option>
              ))}
            </select>

            <button
              onClick={() => loadLogs(actionFilter)}
              className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-gray-300 text-[10px] font-black uppercase tracking-widest"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </header>

        <div className="bg-[#121214] border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[10px] font-black uppercase tracking-widest text-gray-500">
                  <th className="py-4 px-6">Timestamp</th>
                  <th className="py-4 px-6">Admin</th>
                  <th className="py-4 px-6">Action</th>
                  <th className="py-4 px-6">Target</th>
                  <th className="py-4 px-6">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-gray-500 font-mono"
                    >
                      Loading audit logs...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-gray-500 font-mono"
                    >
                      No admin activity logged yet.
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.02]">
                      <td className="py-4 px-6 font-mono text-gray-400 whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-bold text-white">
                          {log.admin.username}
                        </span>{" "}
                        <span className="text-[10px] font-mono text-gray-500">
                          ({log.admin.role})
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-300 font-mono font-bold">
                          {log.action}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-mono text-gray-300">
                        {log.target_type}
                        {log.target_id ? ` #${log.target_id}` : ""}
                      </td>
                      <td className="py-4 px-6 font-mono text-gray-400 max-w-md truncate">
                        {log.details || "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="px-6 pb-4">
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
