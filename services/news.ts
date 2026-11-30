import { apiFetch } from "./api";

export interface NewsArticle {
  uuid?: string;
  id?: string;
  title: string;
  description?: string;
  snippet?: string;
  url?: string;
  source?: string;
  published_at?: string;
  image_url?: string;
}

export const getFinanceNews = async (topic = "finance") => {
  const res = await apiFetch<{ success: boolean; data: NewsArticle[] }>(
    "/news",
    { params: { topic } }
  );
  return res.data || [];
};
