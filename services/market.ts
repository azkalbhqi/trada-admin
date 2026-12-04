import { apiFetch } from "./api";

export interface MarketQuote {
  ticker: string;
  yahoo_symbol?: string;
  name?: string;
  icon?: string | null;
  price?: number | null;
  previous_close?: number | null;
  change?: number | null;
  percent_change?: number | null;
  high?: number | null;
  low?: number | null;
  open?: number | null;
  volume?: number | null;
  currency?: string | null;
  exchange?: string | null;
  updated_at?: string;
  source?: string;
  error?: string;
}

export interface MarketModuleInfo {
  key: string;
  label: string;
  include_crypto_market?: boolean;
  tickers: {
    ticker: string;
    yahoo_symbol?: string;
    name?: string;
    currency?: string;
  }[];
}

export interface CryptoListing {
  id: number;
  cmc_rank: number;
  name: string;
  symbol: string;
  slug: string;
  circulating_supply?: number | null;
  total_supply?: number | null;
  max_supply?: number | null;
  price?: number | null;
  volume_24h?: number | null;
  volume_change_24h?: number | null;
  percent_change_1h?: number | null;
  percent_change_24h?: number | null;
  percent_change_7d?: number | null;
  percent_change_30d?: number | null;
  market_cap?: number | null;
  market_cap_dominance?: number | null;
  fully_diluted_market_cap?: number | null;
  convert?: string;
  last_updated?: string;
}

export interface MarketModuleData {
  module: string;
  label: string;
  prices: MarketQuote[];
  market?: {
    fear_and_greed?: {
      value: number | null;
      value_classification: string | null;
      update_time?: string | null;
    };
    listings?: CryptoListing[];
  };
}

export const getMarketModules = async (): Promise<MarketModuleInfo[]> => {
  const res = await apiFetch<{ success: boolean; data: MarketModuleInfo[] }>("/market/modules");
  return res.data;
};

export const getMarketOverview = async (module = "crypto,us-stocks", refresh = false) => {
  const res = await apiFetch<{ success: boolean; data: any }>("/market", {
    params: { module, limit: 8, ...(refresh ? { refresh: "true" } : {}) },
  });
  return res.data;
};

export const getMarketByModule = async (
  moduleKey: string,
  options: { limit?: number; convert?: string; refresh?: boolean } = {}
): Promise<MarketModuleData> => {
  const res = await apiFetch<{ success: boolean; data: MarketModuleData }>(`/market/${moduleKey}`, {
    params: {
      limit: options.limit ?? 15,
      convert: options.convert ?? "USD",
      ...(options.refresh ? { refresh: "true" } : {}),
    },
  });
  return res.data;
};

export const getCryptoListings = async (
  options: { start?: number; limit?: number; convert?: string; refresh?: boolean } = {}
): Promise<CryptoListing[]> => {
  const res = await apiFetch<{ success: boolean; data: CryptoListing[] }>(
    "/market/crypto/listings",
    {
      params: {
        start: options.start ?? 1,
        limit: options.limit ?? 50,
        convert: options.convert ?? "USD",
        ...(options.refresh ? { refresh: "true" } : {}),
      },
    }
  );
  return res.data || [];
};

export const getFearAndGreed = async () => {
  const res = await apiFetch<{ success: boolean; data: any }>(
    "/market/crypto/fear-and-greed"
  );
  return res.data;
};

export interface MarketSymbolItem {
  id: number;
  ticker: string;
  name: string | null;
  category: string | null;
  icon: string | null;
  yahoo_symbol: string | null;
  fallback_yahoo_symbols: string[];
  cnbc_symbol: string | null;
  prefer_cnbc_for_yield: boolean;
  currency: string;
  is_active: boolean;
  sort_order: number;
}

export interface MarketSymbolPayload {
  ticker: string;
  name?: string | null;
  category?: string | null;
  icon?: string | null;
  yahoo_symbol?: string | null;
  fallback_yahoo_symbols?: string[];
  cnbc_symbol?: string | null;
  prefer_cnbc_for_yield?: boolean;
  currency?: string;
  is_active?: boolean;
  sort_order?: number;
}

export const getMarketSymbols = async (): Promise<MarketSymbolItem[]> => {
  const res = await apiFetch<{ success: boolean; data: MarketSymbolItem[] }>(
    "/market/symbols",
    { cache: "no-store" }
  );
  return res.data || [];
};

export const createMarketSymbol = async (
  payload: MarketSymbolPayload
): Promise<MarketSymbolItem> => {
  const res = await apiFetch<{ success: boolean; data: MarketSymbolItem }>(
    "/market/symbols",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
  return res.data;
};

export const updateMarketSymbol = async (
  id: number,
  payload: Partial<MarketSymbolPayload>
): Promise<MarketSymbolItem> => {
  const res = await apiFetch<{ success: boolean; data: MarketSymbolItem }>(
    `/market/symbols/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
  return res.data;
};

export const deleteMarketSymbol = async (id: number): Promise<void> => {
  await apiFetch(`/market/symbols/${id}`, {
    method: "DELETE",
  });
};

export interface MarketSearchResult {
  ticker: string;
  yahoo_symbol: string;
  name: string;
  exchange?: string | null;
  quote_type?: string | null;
  currency?: string | null;
  icon?: string | null;
}

export const searchMarket = async (
  query: string,
  options?: { category?: string; limit?: number }
): Promise<MarketSearchResult[]> => {
  const q = query.trim();
  if (!q) return [];
  const res = await apiFetch<{ success: boolean; data: MarketSearchResult[] }>(
    "/market/search",
    {
      params: {
        q,
        ...(options?.category ? { category: options.category } : {}),
        limit: options?.limit ?? 15,
      },
    }
  );
  return res.data || [];
};

export const getMarketQuote = async (
  symbol: string,
  options?: { ticker?: string; name?: string; icon?: string | null; refresh?: boolean }
): Promise<MarketQuote> => {
  const res = await apiFetch<{ success: boolean; data: MarketQuote }>(
    "/market/quote",
    {
      params: {
        symbol,
        ...(options?.ticker ? { ticker: options.ticker } : {}),
        ...(options?.name ? { name: options.name } : {}),
        ...(options?.icon ? { icon: options.icon } : {}),
        ...(options?.refresh ? { refresh: "true" } : {}),
      },
    }
  );
  return res.data;
};
