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

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20">
                <Users className="text-purple-400" size={22} />
              </div>
              <h1 className="text-2xl font-black italic uppercase tracking-tight">
                Users & Role Control
              </h1>
            </div>
            <p className="text-xs font-mono text-gray-500 uppercase tracking-[0.2em]">
              Superadmin_Clearance // Separated Role Tables
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-white text-[10px] font-black uppercase tracking-widest transition-all"
            >
              <UserPlus size={14} />
              Create Account
            </button>
            <button
              onClick={loadUsers}
              className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-gray-300 text-[10px] font-black uppercase tracking-widest"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </header>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <ShieldAlert size={16} />
            {error}
          </div>
        )}

        {/* 1. SUPERADMIN TABLE (Direct display) */}
        <section className="bg-[#121214] border border-purple-500/20 rounded-[2rem] overflow-hidden shadow-2xl">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-purple-400" />
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-purple-300">
                Superadmins ({superadmins.length})
              </h2>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[10px] font-black uppercase tracking-widest text-gray-500">
                  <th className="py-3.5 px-6">User</th>
                  <th className="py-3.5 px-6">Role</th>
                  <th className="py-3.5 px-6">Signals</th>
                  <th className="py-3.5 px-6">Winrate</th>
                  <th className="py-3.5 px-6">Mean RR</th>
                  <th className="py-3.5 px-6">Infos</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500 font-mono text-xs">
                      Loading...
                    </td>
                  </tr>
                ) : superadmins.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500 font-mono text-xs">
                      No superadmins found.
                    </td>
                  </tr>
                ) : (
                  superadmins.map((u) => (
                    <tr key={u.id} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 px-6">
                        <p className="font-bold text-white">{u.username}</p>
                        <p className="text-xs font-mono text-gray-500">{u.email}</p>
                      </td>
                      <td className="py-3.5 px-6">
                        <select
                          disabled={busyId === u.id}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                          className="bg-[#1a1a1f] border border-white/10 rounded-lg px-3 py-1.5 text-xs font-bold uppercase text-white focus:outline-none focus:border-purple-500"
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                          <option value="superadmin">superadmin</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-6 font-mono">{u.signalCount}</td>
                      <td className="py-3.5 px-6 font-mono text-emerald-400">{u.stats.winrate}%</td>
                      <td className="py-3.5 px-6 font-mono text-blue-400">{u.stats.meanRR}R</td>
                      <td className="py-3.5 px-6 font-mono">{u.infoCount}</td>
                      <td className="py-3.5 px-6 text-right space-x-2">
                        <button
                          onClick={() => setDetailUser(u)}
                          className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10"
                          title="View detail"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          disabled={busyId === u.id}
                          onClick={() => handleDelete(u.id, u.username)}
                          className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 disabled:opacity-40"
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

        {/* 2. ADMIN TABLE (Pagination + Click Detail for stats) */}
        <section className="bg-[#121214] border border-blue-500/20 rounded-[2rem] overflow-hidden shadow-2xl">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield size={18} className="text-blue-400" />
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-blue-300">
                Admins ({admins.length})
              </h2>
            </div>
            <span className="text-[10px] font-mono text-gray-500">
              Click Detail to view Winrate & Mean RR
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[10px] font-black uppercase tracking-widest text-gray-500">
                  <th className="py-3.5 px-6">Admin</th>
                  <th className="py-3.5 px-6">Role</th>
                  <th className="py-3.5 px-6">Joined</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-500 font-mono text-xs">
                      Loading...
                    </td>
                  </tr>
                ) : paginatedAdmins.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-500 font-mono text-xs">
                      No admins found.
                    </td>
                  </tr>
                ) : (
                  paginatedAdmins.map((u) => (
                    <tr key={u.id} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 px-6">
                        <p className="font-bold text-white">{u.username}</p>
                        <p className="text-xs font-mono text-gray-500">{u.email}</p>
                      </td>
                      <td className="py-3.5 px-6">
                        <select
                          disabled={busyId === u.id}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                          className="bg-[#1a1a1f] border border-white/10 rounded-lg px-3 py-1.5 text-xs font-bold uppercase text-white focus:outline-none focus:border-blue-500"
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                          <option value="superadmin">superadmin</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-6 font-mono text-xs text-gray-400">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-6 text-right space-x-2">
                        <button
                          onClick={() => setDetailUser(u)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300 hover:bg-blue-500/20 text-xs font-bold"
                        >
                          <Eye size={14} />
                          Detail
                        </button>
                        <button
                          disabled={busyId === u.id}
                          onClick={() => handleDelete(u.id, u.username)}
                          className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 disabled:opacity-40"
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

        {/* 3. USER TABLE (Pagination + Click Detail for stats) */}
        <section className="bg-[#121214] border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-emerald-400" />
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-emerald-300">
                Users / Traders ({regularUsers.length})
              </h2>
            </div>
            <span className="text-[10px] font-mono text-gray-500">
              Read-only consumer accounts
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[10px] font-black uppercase tracking-widest text-gray-500">
                  <th className="py-3.5 px-6">User</th>
                  <th className="py-3.5 px-6">Role</th>
                  <th className="py-3.5 px-6">Joined</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-500 font-mono text-xs">
                      Loading...
                    </td>
                  </tr>
                ) : paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-500 font-mono text-xs">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 px-6">
                        <p className="font-bold text-white">{u.username}</p>
                        <p className="text-xs font-mono text-gray-500">{u.email}</p>
                      </td>
                      <td className="py-3.5 px-6">
                        <select
                          disabled={busyId === u.id}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                          className="bg-[#1a1a1f] border border-white/10 rounded-lg px-3 py-1.5 text-xs font-bold uppercase text-white focus:outline-none focus:border-emerald-500"
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                          <option value="superadmin">superadmin</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-6 font-mono text-xs text-gray-400">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          disabled={busyId === u.id}
                          onClick={() => handleDelete(u.id, u.username)}
                          className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 disabled:opacity-40"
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
          <div className="w-full max-w-lg bg-[#121214] border border-white/10 rounded-[2rem] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-black uppercase tracking-tight">
                  {detailUser.username}
                </h2>
                <p className="text-xs font-mono text-gray-400">
                  {detailUser.email} • {detailUser.role.toUpperCase()}
                </p>
              </div>
              <button
                onClick={() => setDetailUser(null)}
                className="p-2 rounded-full hover:bg-white/5 text-gray-400"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              <DetailStat label="Winrate" value={`${detailUser.stats.winrate}%`} accent="text-emerald-400" />
              <DetailStat label="Mean RR" value={`${detailUser.stats.meanRR}R`} accent="text-blue-400" />
              <DetailStat label="Total Signals" value={detailUser.stats.totalSignals} />
              <DetailStat label="Active" value={detailUser.stats.activeSignals} />
              <DetailStat label="Running" value={detailUser.stats.runningSignals} />
              <DetailStat label="Profit / Loss" value={`${detailUser.stats.profitSignals} / ${detailUser.stats.lossSignals}`} />
              <DetailStat label="Cancelled" value={detailUser.stats.cancelledSignals} />
              <DetailStat label="Infos Posted" value={detailUser.infoCount} />
              <DetailStat label="Admin Logs" value={detailUser.logCount} />
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setDetailUser(null)}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-black uppercase tracking-widest"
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
          <div className="w-full max-w-md bg-[#121214] border border-white/10 rounded-[2rem] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-black uppercase tracking-tight">
                Create New Account
              </h2>
              <button
                onClick={() => setShowCreate(false)}
                className="p-2 rounded-full hover:bg-white/5 text-gray-400"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                  placeholder="analyst_01"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                  placeholder="analyst@trada.local"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                  placeholder="Min 6 characters"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1.5">
                  Role
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
                  className="w-full px-4 py-2.5 bg-[#1a1a1f] border border-white/10 rounded-xl text-sm font-bold uppercase focus:outline-none focus:border-blue-500"
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                  <option value="superadmin">superadmin</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={creating}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 font-black text-xs uppercase tracking-widest"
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
    <div className="px-6 py-3.5 border-t border-white/10 flex items-center justify-between text-xs font-mono text-gray-400">
      <span>
        Page {page} of {totalPages}
      </span>
      <div className="flex items-center gap-2">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="p-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-30"
        >
          <ChevronLeft size={15} />
        </button>
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="p-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-30"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

function DetailStat({
  label,
  value,
  accent = "text-white",
}: {
  label: string;
  value: string | number;
  accent?: string;
}) {
  return (
    <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10">
      <p className="text-[10px] font-black uppercase tracking-wider text-gray-500 mb-1">
        {label}
      </p>
      <p className={`text-lg font-black font-mono ${accent}`}>{value}</p>
    </div>
  );
}
