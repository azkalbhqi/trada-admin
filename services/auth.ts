import { apiFetch } from "./api";

export type Role = "superadmin" | "admin" | "user";

export interface AuthUser {
  id: number;
  supabase_id?: string;
  username: string;
  email: string;
  role: Role;
  created_at?: string;
}

interface AuthResponse {
  success: boolean;
  message?: string;
  data: {
    user: AuthUser | null;
    session: {
      access_token: string;
      refresh_token: string;
      expires_at?: number;
    } | null;
  };
}

export const saveSession = (
  session: { access_token: string; refresh_token: string } | null,
  user: AuthUser | null
) => {
  if (typeof window === "undefined") return;
  if (session?.access_token) {
    localStorage.setItem("trada_access_token", session.access_token);
  }
  if (session?.refresh_token) {
    localStorage.setItem("trada_refresh_token", session.refresh_token);
  }
  if (user) {
    localStorage.setItem("trada_user", JSON.stringify(user));
  }
};

export const clearSession = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("trada_access_token");
  localStorage.removeItem("trada_refresh_token");
  localStorage.removeItem("trada_user");
};

export const getStoredUser = (): AuthUser | null => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("trada_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
};

export const getStoredToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("trada_access_token");
};

export const login = async (email: string, password: string) => {
  const res = await apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  saveSession(res.data.session, res.data.user);
  return res.data;
};

export const register = async (
  username: string,
  email: string,
  password: string
) => {
  const res = await apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  });
  if (res.data.session && res.data.user) {
    saveSession(res.data.session, res.data.user);
  }
  return res;
};

export const getMe = async () => {
  const res = await apiFetch<{ success: boolean; data: { user: AuthUser } }>(
    "/auth/me"
  );
  if (res.data.user && typeof window !== "undefined") {
    localStorage.setItem("trada_user", JSON.stringify(res.data.user));
  }
  return res.data.user;
};

export const logout = async () => {
  try {
    await apiFetch("/auth/logout", { method: "POST" });
  } catch {
    // ignore network errors on logout
  } finally {
    clearSession();
  }
};
