export type RegionID =
  | "gangnam"
  | "hongdae"
  | "kondae"
  | "jamsil"
  | "bundang"
  | "sinlim"
  | "bucheon"
  | "gimpo"
  | "lotte"
  | "busan"
  | "daegu"
  | "nowon"
  | "yeongdeungpo"
  | "sinchon"
  | "daehakro"
  | "jeonju"
  | "everland";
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
  homepage: string;
  booking?: string;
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
  aliases?: string[];
  synopsis: string;
  featured?: boolean;
  newTheme?: boolean;
  editorScore: number;
  coloryScore?: number;
  coloryReviews?: number;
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
  editorScore: number;
  coloryScore?: number;
  coloryReviews?: number;
}

export const REGIONS: Region[] = [
  { id: "gangnam", name: "강남" },
  { id: "hongdae", name: "홍대" },
  { id: "kondae", name: "건대" },
  { id: "jamsil", name: "잠실" },
  { id: "bundang", name: "분당" },
  { id: "sinlim", name: "신림" },
  { id: "bucheon", name: "부천" },
  { id: "gimpo", name: "김포" },
  { id: "lotte", name: "롯데월드" },
  { id: "busan", name: "부산" },
  { id: "daegu", name: "대구" },
  { id: "nowon", name: "노원" },
  { id: "yeongdeungpo", name: "영등포" },
  { id: "sinchon", name: "신촌" },
  { id: "daehakro", name: "대학로" },
  { id: "jeonju", name: "전주" },
  { id: "everland", name: "에버랜드" },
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
