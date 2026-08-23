import { SEED_REVIEWS, THEMES } from "./catalog";
import type { Review } from "./types";

const STORAGE_KEY = "oeotal.reviews.v1";

function loadLocal(): Review[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Review[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item.themeID === "string" && typeof item.content === "string");
  } catch {
    return [];
  }
}

function saveLocal(reviews: Review[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
}

export function reviewsForTheme(themeID: string): Review[] {
  const local = loadLocal().filter((item) => item.themeID === themeID);
  const seed = SEED_REVIEWS.filter((item) => item.themeID === themeID);
  return [...local, ...seed].sort((a, b) => b.createdAt - a.createdAt);
}

export function allReviews(): Review[] {
  return [...loadLocal(), ...SEED_REVIEWS];
}

export function addReview(input: Omit<Review, "id" | "createdAt" | "likes" | "local">): Review {
  const review: Review = {
    ...input,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
    likes: 0,
    local: true,
  };
  saveLocal([review, ...loadLocal()]);
  return review;
}

export function deleteReview(id: string): void {
  saveLocal(loadLocal().filter((item) => item.id !== id));
}

export function themeStats(themeID: string): { rating: number; reviewCount: number; editorScore: number } {
  const editorScore = THEMES.find((item) => item.id === themeID)?.editorScore ?? 0;
  const reviews = reviewsForTheme(themeID);
  if (!reviews.length) return { rating: editorScore, reviewCount: 0, editorScore };
  const rating = reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length;
  return { rating, reviewCount: reviews.length, editorScore };
}
