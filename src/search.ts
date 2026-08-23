import { THEMES, cafeById } from "./catalog";
import { themeStats } from "./reviews";
import { regionName, type GenreID, type RegionID, type SearchFilter, type ThemeHit } from "./types";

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

const BRAND_ALIASES: Record<string, string[]> = {
  제로월드: ["제로 월드", "ZERO WORLD", "zeroworld"],
  키이스케이프: ["KEY ESCAPE", "keyescape"],
  서울이스케이프룸: ["seoul-escape", "서울 이스케이프"],
  넥스트에디션: ["nextedition", "넥다"],
  지구별방탈출: ["지구별"],
  비밀의화원: ["secretgarden", "비화"],
  비트포비아: ["던전101", "xdungeon", "비트 포비아"],
  마스터키: ["master-key", "masterkey", "MASTER KEY"],
  포인트나인: ["point-nine", "pointnine"],
  더메이즈: ["themaze", "THE MAZE"],
  코드케이: ["CODE-K", "codek", "Code_K"],
  솔버: ["SOLVER"],
  "룸즈에이": ["Rooms A", "roomsa", "RoomSA"],
  이스케이프시티: ["escapecity", "Escape City"],
};

function brandAliases(brand: string): string[] {
  return BRAND_ALIASES[brand] ?? [];
}

function searchFields(theme: ThemeHit["theme"], cafe: ThemeHit["cafe"], filter: SearchFilter): string[] {
  const names = [theme.title, ...(theme.aliases ?? [])];
  const cafeFields = [cafe.name, regionName(cafe.region), cafe.address, cafe.region, "zerohongdae", "zerogangnam"];
  const brandFields = [cafe.brand, ...brandAliases(cafe.brand)];
  if (filter === "theme") return names;
  if (filter === "cafe") return cafeFields;
  if (filter === "brand") return brandFields;
  return [...names, ...cafeFields, ...brandFields];
}

export function searchHits(raw: string, filter: SearchFilter): ThemeHit[] {
  const query = raw.trim();
  const hits = allHits();
  if (!query) return [];
  const tokens = query.split(/[\s,/]+/).map((item) => item.trim()).filter(Boolean);

  return hits.filter(({ theme, cafe }) => {
    const fields = searchFields(theme, cafe, filter);
    return tokens.every((token) => fields.some((field) => includesQuery(field, token)));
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
  const aCrowd = a.coloryReviews ?? a.reviewCount;
  const bCrowd = b.coloryReviews ?? b.reviewCount;
  if (bCrowd !== aCrowd) return bCrowd - aCrowd;
  return a.theme.title.localeCompare(b.theme.title, "ko");
}

export function hotHits(limit = 8): ThemeHit[] {
  return allHits()
    .slice()
    .sort((a, b) => {
      const aScore = a.rating * 2 + Math.min((a.coloryReviews ?? 0) / 400, 8) + (a.theme.featured ? 2 : 0);
      const bScore = b.rating * 2 + Math.min((b.coloryReviews ?? 0) / 400, 8) + (b.theme.featured ? 2 : 0);
      return bScore - aScore;
    })
    .slice(0, limit);
}

