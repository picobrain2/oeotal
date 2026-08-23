export type RegionID = "gangnam" | "hongdae" | "kondae" | "sinchon" | "seongsu";
export type GenreID = "horror" | "mystery" | "drama" | "action" | "comic" | "sf" | "fantasy";
export type SearchFilter = "all" | "theme" | "cafe" | "brand";

export interface Region {
  id: RegionID;
  name: string;
}

export interface Genre {
  id: GenreID;
  name: string;
}

export interface Cafe {
  id: string;
  name: string;
  brand: string;
  region: RegionID;
  address: string;
  mapQuery: string;
}

export interface Theme {
  id: string;
  cafeID: string;
  title: string;
  genres: GenreID[];
  difficulty: number;
  horror: number;
  activity: number;
  minPlayers: number;
  maxPlayers: number;
  durationMin: number;
  year?: number;
  synopsis: string;
  featured?: boolean;
  newTheme?: boolean;
}

export interface Review {
  id: string;
  themeID: string;
  author: string;
  rating: number;
  escaped?: boolean;
  feltDifficulty?: number;
  content: string;
  createdAt: number;
  likes: number;
  local: boolean;
}

export interface ThemeHit {
  theme: Theme;
  cafe: Cafe;
  rating: number;
  reviewCount: number;
}

export const REGIONS: Region[] = [
  { id: "gangnam", name: "강남" },
  { id: "hongdae", name: "홍대" },
  { id: "kondae", name: "건대" },
  { id: "sinchon", name: "신촌" },
  { id: "seongsu", name: "성수" },
];

export const GENRES: Genre[] = [
  { id: "horror", name: "공포" },
  { id: "mystery", name: "추리" },
  { id: "drama", name: "감성" },
  { id: "action", name: "액션" },
  { id: "comic", name: "코믹" },
  { id: "sf", name: "SF" },
  { id: "fantasy", name: "판타지" },
];

export const FILTERS: { id: SearchFilter; name: string }[] = [
  { id: "all", name: "전체" },
  { id: "theme", name: "테마" },
  { id: "cafe", name: "매장" },
  { id: "brand", name: "브랜드" },
];

export function regionName(id: RegionID): string {
  return REGIONS.find((item) => item.id === id)?.name ?? id;
}

export function genreName(id: GenreID): string {
  return GENRES.find((item) => item.id === id)?.name ?? id;
}

export function playerText(theme: Theme): string {
  if (theme.minPlayers === theme.maxPlayers) return `${theme.minPlayers}인`;
  return `${theme.minPlayers}–${theme.maxPlayers}인`;
}

export function scoreText(value: number): string {
  return value.toFixed(1);
}
