import { THEMES, cafeById } from "./catalog";
import { themeStats } from "./reviews";
import type { GenreID, RegionID, SearchFilter, ThemeHit } from "./types";

function compact(value: string): string {
  return value.toLowerCase().replace(/\s+/g, "");
}

function includesQuery(haystack: string, query: string): boolean {
  const h = compact(haystack);
  const q = compact(query);
  return Boolean(q) && h.includes(q);
}

export function hitForThemeID(id: string): ThemeHit | undefined {
  const theme = THEMES.find((item) => item.id === id);
  if (!theme) return undefined;
  const cafe = cafeById(theme.cafeID);
  if (!cafe) return undefined;
  return { theme, cafe, ...themeStats(theme.id) };
}

export function allHits(): ThemeHit[] {
  return THEMES.map((theme) => {
    const cafe = cafeById(theme.cafeID);
    if (!cafe) return undefined;
    return { theme, cafe, ...themeStats(theme.id) };
  }).filter((item): item is ThemeHit => Boolean(item));
}

export function searchHits(raw: string, filter: SearchFilter): ThemeHit[] {
  const query = raw.trim();
  const hits = allHits();
  if (!query) return [];

  return hits.filter(({ theme, cafe }) => {
    const title = includesQuery(theme.title, query);
    const cafeName = includesQuery(cafe.name, query);
    const brand = includesQuery(cafe.brand, query);
    const area = includesQuery(cafe.address, query) || includesQuery(cafe.region, query);
    if (filter === "theme") return title;
    if (filter === "cafe") return cafeName || area;
    if (filter === "brand") return brand;
    return title || cafeName || brand || area;
  }).sort(compareHits);
}

export function recommendHits(region: RegionID | "all", genre: GenreID | "all"): ThemeHit[] {
  return allHits()
    .filter(({ theme, cafe }) => {
      if (region !== "all" && cafe.region !== region) return false;
      if (genre !== "all" && !theme.genres.includes(genre)) return false;
      return true;
    })
    .sort(compareHits);
}

export function featuredHits(): ThemeHit[] {
  return allHits()
    .filter((item) => item.theme.featured)
    .sort(compareHits);
}

export function brandHits(brand: string): ThemeHit[] {
  return allHits().filter((item) => item.cafe.brand === brand).sort(compareHits);
}

export function cafeHits(cafeID: string): ThemeHit[] {
  return allHits().filter((item) => item.cafe.id === cafeID).sort(compareHits);
}

export function compareHits(a: ThemeHit, b: ThemeHit): number {
  if (b.rating !== a.rating) return b.rating - a.rating;
  if (b.reviewCount !== a.reviewCount) return b.reviewCount - a.reviewCount;
  return a.theme.title.localeCompare(b.theme.title, "ko");
}

export function hotHits(limit = 8): ThemeHit[] {
  return allHits()
    .slice()
    .sort((a, b) => {
      const aScore = a.rating * 2 + a.reviewCount + (a.theme.featured ? 2 : 0);
      const bScore = b.rating * 2 + b.reviewCount + (b.theme.featured ? 2 : 0);
      return bScore - aScore;
    })
    .slice(0, limit);
}

