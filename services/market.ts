import { apiFetch } from "./api";

export interface MarketQuote {
  symbol: string;
  name?: string;
  price?: number;
  changePercent?: number;
  currency?: string;
}

export const getMarketOverview = async (module = "crypto,us-stocks") => {
  const res = await apiFetch<{ success: boolean; data: any }>("/market", {
    params: { module, limit: 8 },
  });
  return res.data;
};

export const getFearAndGreed = async () => {
  const res = await apiFetch<{ success: boolean; data: any }>(
    "/market/crypto/fear-and-greed"
  );
  return res.data;
};
