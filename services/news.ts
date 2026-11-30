import { apiFetch } from "./api";

export interface NewsArticle {
  uuid?: string;
  id?: string;
  title: string;
  incipit?: string;
  description?: string;
  snippet?: string;
  content?: string;
  body?: string;
  full_text?: string;
  url?: string;
  original_url?: string;
  source?: string;
  publisher?: string;
  author?: string;
  authors?: string[];
  topics?: string[];
  countries?: string[];
  languages?: string[];
  categories?: string[];
  published_at?: string;
  image_url?: string;
  thumbnail?: string;
}

export const getFinanceNews = async (topic = "finance") => {
  const res = await apiFetch<{ success: boolean; data: NewsArticle[] }>(
    "/news",
    { params: { topic } }
  );
  return res.data || [];
};

export const getNewsDetail = async (uuid: string): Promise<NewsArticle> => {
  const res = await apiFetch<{ success: boolean; data: NewsArticle }>(
    `/news/${encodeURIComponent(uuid)}`
  );
  return res.data;
};
