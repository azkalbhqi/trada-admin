import { apiFetch } from "./api";

export interface MarketQuote {
  ticker: string;
  yahoo_symbol?: string;
  name?: string;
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
