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

export const getFinanceNews = async (
  topicOrOptions:
    | string
    | { topic?: string; in_title?: string; offset?: number; refresh?: boolean } = "finance"
) => {
  const opts =
    typeof topicOrOptions === "string"
      ? { topic: topicOrOptions }
      : topicOrOptions;

  const res = await apiFetch<{ success: boolean; data: NewsArticle[]; meta?: any }>(
    "/news",
    {
      params: {
        topic: opts.topic || "finance",
        ...(opts.in_title ? { in_title: opts.in_title } : {}),
        ...(opts.offset !== undefined ? { offset: opts.offset } : {}),
        ...(opts.refresh ? { refresh: "true" } : {}),
      },
    }
  );
  return res.data || [];
};

export const getNewsDetail = async (uuid: string): Promise<NewsArticle> => {
  const res = await apiFetch<{ success: boolean; data: NewsArticle }>(
    `/news/${encodeURIComponent(uuid)}`
  );
  return res.data;
};
