import { apiFetch } from "./api";
import { Role } from "./auth";

export interface AdminSignalStats {
  admin: {
    id: number;
    username: string;
    email: string;
    role: Role;
  };
  infoCount: number;
  totalSignals: number;
  activeSignals: number;
  runningSignals: number;
  profitSignals: number;
  lossSignals: number;
  cancelledSignals: number;
  winrate: number;
  meanRR: number;
}

export interface ManagedUser {
  id: number;
  username: string;
  email: string;
  role: Role;
  created_at: string;
  signalCount: number;
  infoCount: number;
  logCount: number;
  stats: {
    totalSignals: number;
    activeSignals: number;
    runningSignals: number;
    profitSignals: number;
    lossSignals: number;
    cancelledSignals: number;
    winrate: number;
    meanRR: number;
  };
}

export interface AdminLogEntry {
  id: number;
  admin_id: number;
  action: string;
  target_type: string;
  target_id: number | null;
  details: string | null;
  created_at: string;
  admin: {
    id: number;
    username: string;
    email: string;
    role: Role;
  };
}

export const getMyAdminStats = async () => {
  const res = await apiFetch<{ success: boolean; data: AdminSignalStats }>(
    "/admin/stats/me"
  );
  return res.data;
};

export const getAllAdminsStats = async () => {
  const res = await apiFetch<{ success: boolean; data: AdminSignalStats[] }>(
    "/admin/stats"
  );
  return res.data;
};

export const getAllUsers = async () => {
  const res = await apiFetch<{ success: boolean; data: ManagedUser[] }>(
    "/admin/users"
  );
  return res.data;
};

export const createUserAccount = async (payload: {
  username: string;
  email: string;
  password: string;
  role: Role;
}) => {
  const res = await apiFetch<{ success: boolean; data: ManagedUser }>(
    "/admin/users",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
  return res.data;
};

export const updateUserRole = async (id: number, role: Role) => {
  const res = await apiFetch<{ success: boolean; data: ManagedUser }>(
    `/admin/users/${id}/role`,
    {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }
  );
  return res.data;
};

export const deleteUser = async (id: number) => {
  const res = await apiFetch<{ success: boolean; data: ManagedUser }>(
    `/admin/users/${id}`,
    { method: "DELETE" }
  );
  return res.data;
};

export const getAdminLogs = async (params?: {
  admin_id?: number;
  action?: string;
  limit?: number;
}) => {
  const res = await apiFetch<{ success: boolean; data: AdminLogEntry[] }>(
    "/admin/logs",
    { params: params as Record<string, string | number> }
  );
  return res.data;
};
