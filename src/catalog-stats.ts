import { CAFES, THEMES } from "./catalog";
import { coloryFor } from "./scores";
import { GENRES, REGIONS, genreName, type GenreID, type RegionID } from "./types";

export interface CatalogStats {
  themes: number;
  cafes: number;
  brands: number;
  coloryScores: number;
  featured: number;
  regions: { id: RegionID; name: string; themes: number; cafes: number }[];
  genres: { id: GenreID; name: string; themes: number }[];
  topBrands: { brand: string; themes: number; cafes: number }[];
}

export function catalogStats(): CatalogStats {
  const brandSet = new Set(CAFES.map((cafe) => cafe.brand));
  const cafeIDs = new Set(CAFES.map((cafe) => cafe.id));
  const regionTheme = new Map<RegionID, number>();
  const regionCafe = new Map<RegionID, number>();
  const genreCount = new Map<GenreID, number>();
  const brandThemes = new Map<string, number>();
  const brandCafes = new Map<string, Set<string>>();

  for (const cafe of CAFES) {
    regionCafe.set(cafe.region, (regionCafe.get(cafe.region) ?? 0) + 1);
    if (!brandCafes.has(cafe.brand)) brandCafes.set(cafe.brand, new Set());
    brandCafes.get(cafe.brand)!.add(cafe.id);
  }

  let coloryScores = 0;
  let featured = 0;
  for (const theme of THEMES) {
    if (!cafeIDs.has(theme.cafeID)) continue;
    const cafe = CAFES.find((item) => item.id === theme.cafeID);
    if (!cafe) continue;
    regionTheme.set(cafe.region, (regionTheme.get(cafe.region) ?? 0) + 1);
    brandThemes.set(cafe.brand, (brandThemes.get(cafe.brand) ?? 0) + 1);
    for (const genre of theme.genres) {
      genreCount.set(genre, (genreCount.get(genre) ?? 0) + 1);
    }
    if (coloryFor(theme.id)) coloryScores += 1;
    if (theme.featured) featured += 1;
  }

  const regions = REGIONS
    .map((region) => ({
      id: region.id,
      name: region.name,
      themes: regionTheme.get(region.id) ?? 0,
      cafes: regionCafe.get(region.id) ?? 0,
    }))
    .filter((item) => item.themes > 0 || item.cafes > 0)
    .sort((a, b) => b.themes - a.themes);

  const genres = GENRES
    .map((genre) => ({
      id: genre.id,
      name: genreName(genre.id),
      themes: genreCount.get(genre.id) ?? 0,
    }))
    .filter((item) => item.themes > 0)
    .sort((a, b) => b.themes - a.themes);

  const topBrands = [...brandThemes.entries()]
    .map(([brand, themes]) => ({
      brand,
      themes,
      cafes: brandCafes.get(brand)?.size ?? 0,
    }))
    .sort((a, b) => b.themes - a.themes);

  return {
    themes: THEMES.length,
    cafes: CAFES.length,
    brands: brandSet.size,
    coloryScores,
    featured,
    regions,
    genres,
    topBrands,
  };
}
