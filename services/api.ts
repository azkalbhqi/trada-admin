const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

if (!BASE_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not defined");
}

type RequestOptions = RequestInit & {
  params?: Record<string, string | number>;
  cacheTtlMs?: number;
};

const GET_CACHE_TTL_MS = 15_000;
const getCache = new Map<string, { data: unknown; expiresAt: number }>();
const inFlightGets = new Map<string, Promise<unknown>>();

export function clearApiCache(prefix?: string) {
  if (!prefix) {
    getCache.clear();
    return;
  }
  for (const key of getCache.keys()) {
    if (key.includes(prefix)) {
      getCache.delete(key);
    }
  }
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, cacheTtlMs = GET_CACHE_TTL_MS, ...fetchOptions } = options;
  const method = (fetchOptions.method || "GET").toUpperCase();

  let url = `${BASE_URL}${endpoint}`;

  if (params) {
    const query = new URLSearchParams(
      Object.entries(params).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          acc[key] = String(value);
        }
        return acc;
      }, {} as Record<string, string>)
    ).toString();

    if (query) {
      url += `?${query}`;
    }
  }

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("trada_access_token")
      : null;

  const isGet = method === "GET";
  const forceRefresh = params?.refresh === "true" || fetchOptions.cache === "no-store";
  const cacheKey = `${url}::${token ? token.slice(-12) : "anon"}`;

  if (isGet && !forceRefresh && cacheTtlMs > 0) {
    const cached = getCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
    if (inFlightGets.has(cacheKey)) {
      return inFlightGets.get(cacheKey) as Promise<T>;
    }
  }

  // Invalidate client cache on any write mutation
  if (!isGet) {
    getCache.clear();
  }

  const executeFetch = async (): Promise<T> => {
    const res = await fetch(url, {
      ...fetchOptions,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(fetchOptions.headers || {}),
      },
    });

    if (res.status === 401 && typeof window !== "undefined") {
      const isAuthEndpoint =
        endpoint.startsWith("/auth/login") || endpoint.startsWith("/auth/register");
      if (!isAuthEndpoint) {
        localStorage.removeItem("trada_access_token");
        localStorage.removeItem("trada_refresh_token");
        localStorage.removeItem("trada_user");
        getCache.clear();
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
    }

    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.message || `API Error (${res.status} ${res.statusText})`);
    }

    const json = (await res.json()) as T;
    if (isGet && cacheTtlMs > 0) {
      getCache.set(cacheKey, { data: json, expiresAt: Date.now() + cacheTtlMs });
    }
    return json;
  };

  if (isGet && !forceRefresh && cacheTtlMs > 0) {
    const promise = executeFetch().finally(() => {
      inFlightGets.delete(cacheKey);
    });
    inFlightGets.set(cacheKey, promise);
    return promise;
  }

  return executeFetch();
}
