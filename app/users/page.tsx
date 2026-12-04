"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createUserAccount,
  deleteUser,
  getAllUsers,
  ManagedUser,
  updateUserRole,
} from "@/services/admin";
import { Role } from "@/services/auth";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";

const PAGE_SIZE = 5;

export default function UsersManagementPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [detailUser, setDetailUser] = useState<ManagedUser | null>(null);

  const [adminPage, setAdminPage] = useState(1);
  const [userPage, setUserPage] = useState(1);

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "admin" as Role,
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAllUsers();
      setUsers(data);
    } catch (err: any) {
      setError(err?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const superadmins = useMemo(
    () => users.filter((u) => u.role === "superadmin"),
    [users]
  );
  const admins = useMemo(
    () => users.filter((u) => u.role === "admin"),
    [users]
  );
  const regularUsers = useMemo(
    () => users.filter((u) => u.role === "user"),
    [users]
  );

  const adminTotalPages = Math.max(1, Math.ceil(admins.length / PAGE_SIZE));
  const userTotalPages = Math.max(1, Math.ceil(regularUsers.length / PAGE_SIZE));

  const paginatedAdmins = admins.slice(
    (adminPage - 1) * PAGE_SIZE,
    adminPage * PAGE_SIZE
  );
  const paginatedUsers = regularUsers.slice(
    (userPage - 1) * PAGE_SIZE,
    userPage * PAGE_SIZE
  );

  useEffect(() => {
    if (adminPage > adminTotalPages) setAdminPage(adminTotalPages);
  }, [adminPage, adminTotalPages]);

  useEffect(() => {
    if (userPage > userTotalPages) setUserPage(userTotalPages);
  }, [userPage, userTotalPages]);

  const handleRoleChange = async (userId: number, newRole: Role) => {
    try {
      setBusyId(userId);
      const updated = await updateUserRole(userId, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: updated.role } : u))
      );
      if (detailUser?.id === userId) {
        setDetailUser((prev) => (prev ? { ...prev, role: updated.role } : null));
      }
    } catch (err: any) {
      setError(err?.message || "Failed to update role");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (userId: number, username: string) => {
    if (!confirm(`Delete user "${username}"? This cannot be undone.`)) return;
    try {
      setBusyId(userId);
      await deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      if (detailUser?.id === userId) setDetailUser(null);
    } catch (err: any) {
      setError(err?.message || "Failed to delete user");
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreating(true);
      setError("");
      await createUserAccount(form);
      setShowCreate(false);
      setForm({ username: "", email: "", password: "", role: "admin" });
      await loadUsers();
    } catch (err: any) {
      setError(err?.message || "Failed to create account");
    } finally {
      setCreating(false);
    }
  };

  const selectClass =
    "h-8 px-2.5 rounded-[8px] bg-[#09090B] border border-[#3F3F46] hover:border-[#52525B] focus:border-[#2563EB] focus:shadow-[0_0_8px_rgba(37,99,235,0.25)] text-xs font-medium text-[#FAFAFA] outline-none transition-all";
  const inputClass =
    "w-full h-9 px-3 rounded-[8px] bg-[#09090B] border border-[#3F3F46] hover:border-[#52525B] focus:border-[#2563EB] focus:shadow-[0_0_8px_rgba(37,99,235,0.25)] text-[13px] text-[#FAFAFA] placeholder:text-[#71717A] outline-none transition-all";

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#27272A]">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[0.01em] text-[#FAFAFA]">
              Users & Roles
            </h1>
            <p className="text-[13px] text-[#A1A1AA] mt-0.5">
              Manage superadmins, analysts, and trader accounts ({users.length} total)
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={loadUsers}
              aria-label="Refresh users"
              className="h-9 w-9 inline-flex items-center justify-center rounded-[8px] bg-[#18181B] border border-[#27272A] hover:border-[#3F3F46] text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
            >
              <RefreshCw size={15} className={loading ? "animate-spin text-[#2563EB]" : ""} />
            </button>
            <button
              onClick={() => setShowCreate(true)}
              className="h-9 px-4 inline-flex items-center gap-2 rounded-[8px] bg-[#2563EB] hover:bg-[#3B82F6] hover:shadow-[0_0_12px_rgba(37,99,235,0.35)] text-[#FAFAFA] text-[13px] font-medium transition-all cursor-pointer"
            >
              <UserPlus size={15} /> Create Account
            </button>
          </div>
        </header>

        {error && (
          <div className="p-3.5 rounded-[8px] bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] text-[13px] flex items-center gap-2">
            <ShieldAlert size={16} />
            {error}
          </div>
        )}

        {/* 1. SUPERADMINS */}
        <section className="bg-[#18181B] border border-[#27272A] rounded-[12px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#27272A] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-[#2563EB]" />
              <h2 className="text-sm font-semibold text-[#FAFAFA]">
                Superadmins ({superadmins.length})
              </h2>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#27272A] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
                  <th className="py-3 px-5">User</th>
                  <th className="py-3 px-5">Role</th>
                  <th className="py-3 px-5">Signals</th>
                  <th className="py-3 px-5">Win Rate</th>
                  <th className="py-3 px-5">Mean RR</th>
                  <th className="py-3 px-5">Briefings</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A] text-[13px]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#71717A]">
                      Loading...
                    </td>
                  </tr>
                ) : superadmins.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#71717A]">
                      No superadmins found.
                    </td>
                  </tr>
                ) : (
                  superadmins.map((u) => (
                    <tr key={u.id} className="hover:bg-[#27272A]/40 transition-colors">
                      <td className="py-3 px-5">
                        <p className="font-medium text-[#FAFAFA]">{u.username}</p>
                        <p className="text-xs text-[#71717A]">{u.email}</p>
                      </td>
                      <td className="py-3 px-5">
                        <select
                          disabled={busyId === u.id}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                          className={selectClass}
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                          <option value="superadmin">superadmin</option>
                        </select>
                      </td>
                      <td className="py-3 px-5 font-numeric">{u.signalCount}</td>
                      <td className="py-3 px-5 font-numeric text-[#22C55E] font-semibold">
                        {u.stats.winrate}%
                      </td>
                      <td className="py-3 px-5 font-numeric text-[#3B82F6] font-semibold">
                        1:{u.stats.meanRR}
                      </td>
                      <td className="py-3 px-5 font-numeric">{u.infoCount}</td>
                      <td className="py-3 px-5 text-right space-x-1.5">
                        <button
                          onClick={() => setDetailUser(u)}
                          className="p-2 rounded-[8px] text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#27272A] transition-colors cursor-pointer"
                          title="View detail"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          disabled={busyId === u.id}
                          onClick={() => handleDelete(u.id, u.username)}
                          className="p-2 rounded-[8px] text-[#A1A1AA] hover:text-[#EF4444] hover:bg-[#EF4444]/10 disabled:opacity-40 transition-colors cursor-pointer"
                          title="Delete user"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* 2. ADMINS */}
        <section className="bg-[#18181B] border border-[#27272A] rounded-[12px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#27272A] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-[#3B82F6]" />
              <h2 className="text-sm font-semibold text-[#FAFAFA]">
                Admins ({admins.length})
              </h2>
            </div>
            <span className="text-xs text-[#71717A]">
              Click Detail for Win Rate & Mean RR
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#27272A] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
                  <th className="py-3 px-5">Admin</th>
                  <th className="py-3 px-5">Role</th>
                  <th className="py-3 px-5">Joined</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A] text-[13px]">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#71717A]">
                      Loading...
                    </td>
                  </tr>
                ) : paginatedAdmins.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#71717A]">
                      No admins found.
                    </td>
                  </tr>
                ) : (
                  paginatedAdmins.map((u) => (
                    <tr key={u.id} className="hover:bg-[#27272A]/40 transition-colors">
                      <td className="py-3 px-5">
                        <p className="font-medium text-[#FAFAFA]">{u.username}</p>
                        <p className="text-xs text-[#71717A]">{u.email}</p>
                      </td>
                      <td className="py-3 px-5">
                        <select
                          disabled={busyId === u.id}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                          className={selectClass}
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                          <option value="superadmin">superadmin</option>
                        </select>
                      </td>
                      <td className="py-3 px-5 font-numeric text-xs text-[#A1A1AA]">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-5 text-right space-x-1.5">
                        <button
                          onClick={() => setDetailUser(u)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] bg-[#2563EB]/10 border border-[#2563EB]/30 text-[#3B82F6] hover:bg-[#2563EB]/20 text-xs font-medium cursor-pointer transition-colors"
                        >
                          <Eye size={13} />
                          Detail
                        </button>
                        <button
                          disabled={busyId === u.id}
                          onClick={() => handleDelete(u.id, u.username)}
                          className="p-2 rounded-[8px] text-[#A1A1AA] hover:text-[#EF4444] hover:bg-[#EF4444]/10 disabled:opacity-40 transition-colors cursor-pointer"
                          title="Delete admin"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={adminPage}
            totalPages={adminTotalPages}
            onPageChange={setAdminPage}
          />
        </section>

        {/* 3. TRADERS / USERS */}
        <section className="bg-[#18181B] border border-[#27272A] rounded-[12px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#27272A] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-[#22C55E]" />
              <h2 className="text-sm font-semibold text-[#FAFAFA]">
                Traders ({regularUsers.length})
              </h2>
            </div>
            <span className="text-xs text-[#71717A]">Portal consumers</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#27272A] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A]">
                  <th className="py-3 px-5">User</th>
                  <th className="py-3 px-5">Role</th>
                  <th className="py-3 px-5">Joined</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A] text-[13px]">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#71717A]">
                      Loading...
                    </td>
                  </tr>
                ) : paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#71717A]">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[#27272A]/40 transition-colors">
                      <td className="py-3 px-5">
                        <p className="font-medium text-[#FAFAFA]">{u.username}</p>
                        <p className="text-xs text-[#71717A]">{u.email}</p>
                      </td>
                      <td className="py-3 px-5">
                        <select
                          disabled={busyId === u.id}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                          className={selectClass}
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                          <option value="superadmin">superadmin</option>
                        </select>
                      </td>
                      <td className="py-3 px-5 font-numeric text-xs text-[#A1A1AA]">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <button
                          disabled={busyId === u.id}
                          onClick={() => handleDelete(u.id, u.username)}
                          className="p-2 rounded-[8px] text-[#A1A1AA] hover:text-[#EF4444] hover:bg-[#EF4444]/10 disabled:opacity-40 transition-colors cursor-pointer"
                          title="Delete user"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={userPage}
            totalPages={userTotalPages}
            onPageChange={setUserPage}
          />
        </section>
      </div>

      {/* DETAIL STATS MODAL */}
      {detailUser && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#18181B] border border-[#3F3F46] rounded-[12px] p-6 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#27272A]">
              <div>
                <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
                  {detailUser.username}
                </h2>
                <p className="text-xs text-[#A1A1AA]">
                  {detailUser.email} • {detailUser.role.toUpperCase()}
                </p>
              </div>
              <button
                onClick={() => setDetailUser(null)}
                className="p-1.5 rounded-[8px] text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#27272A]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
              <DetailStat label="Win Rate" value={`${detailUser.stats.winrate}%`} accent="text-[#22C55E]" />
              <DetailStat label="Mean RR" value={`1:${detailUser.stats.meanRR}`} accent="text-[#3B82F6]" />
              <DetailStat label="Total Signals" value={detailUser.stats.totalSignals} />
              <DetailStat label="Active" value={detailUser.stats.activeSignals} />
              <DetailStat label="Running" value={detailUser.stats.runningSignals} />
              <DetailStat label="Profit / Loss" value={`${detailUser.stats.profitSignals} / ${detailUser.stats.lossSignals}`} />
              <DetailStat label="Cancelled" value={detailUser.stats.cancelledSignals} />
              <DetailStat label="Briefings" value={detailUser.infoCount} />
              <DetailStat label="Admin Logs" value={detailUser.logCount} />
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setDetailUser(null)}
                className="h-9 px-4 rounded-[8px] bg-[#27272A] hover:bg-[#3F3F46] text-[13px] font-medium text-[#FAFAFA] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE ACCOUNT MODAL */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#18181B] border border-[#3F3F46] rounded-[12px] p-6 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#27272A]">
              <h2 className="font-display text-lg font-bold text-[#FAFAFA]">
                Create Account
              </h2>
              <button
                onClick={() => setShowCreate(false)}
                className="p-1.5 rounded-[8px] text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#27272A]"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className={inputClass}
                  placeholder="analyst_01"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={inputClass}
                  placeholder="analyst@trada.local"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className={inputClass}
                  placeholder="Min 6 characters"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1">
                  Role
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
                  className={inputClass}
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                  <option value="superadmin">superadmin</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={creating}
                className="w-full h-10 rounded-[8px] bg-[#2563EB] hover:bg-[#3B82F6] disabled:opacity-40 text-[13px] font-medium text-[#FAFAFA] transition-all cursor-pointer"
              >
                {creating ? "Creating..." : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function PaginationBar({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
}) {
  return (
    <div className="px-5 py-3 border-t border-[#27272A] flex items-center justify-between text-xs font-numeric text-[#71717A]">
      <span>
        Page <strong className="text-[#FAFAFA]">{page}</strong> of {totalPages}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="p-1.5 rounded-[8px] bg-[#09090B] border border-[#27272A] hover:border-[#3F3F46] text-[#FAFAFA] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft size={14} />
        </button>
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="p-1.5 rounded-[8px] bg-[#09090B] border border-[#27272A] hover:border-[#3F3F46] text-[#FAFAFA] disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

function DetailStat({
  label,
  value,
  accent = "text-[#FAFAFA]",
}: {
  label: string;
  value: string | number;
  accent?: string;
}) {
  return (
    <div className="p-3 rounded-[8px] bg-[#09090B] border border-[#27272A]">
      <p className="text-[11px] font-medium text-[#71717A] mb-1">{label}</p>
      <p className={`text-base font-bold font-numeric ${accent}`}>{value}</p>
    </div>
  );
}
