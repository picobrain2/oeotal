import { genreName } from "./types";
import type { Theme, Cafe } from "./types";

const GENRE_HUE: Record<string, number> = {
  horror: 350,
  mystery: 222,
  drama: 18,
  action: 28,
  comic: 72,
  sf: 188,
  fantasy: 268,
};

function hash(value: string): number {
  let total = 0;
  for (const char of value) total = (total * 33 + char.charCodeAt(0)) >>> 0;
  return total;
}

function escapeXML(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function wrapTitle(title: string): string[] {
  if (title.length <= 7) return [title];
  const mid = Math.ceil(title.length / 2);
  return [title.slice(0, mid), title.slice(mid)];
}

export function posterURL(theme: Theme, cafe: Cafe): string {
  const hue = GENRE_HUE[theme.genres[0] ?? "mystery"] ?? 210;
  const shift = hash(theme.id) % 18;
  const from = `hsl(${hue + shift} 42% 22%)`;
  const to = `hsl(${(hue + 40 + shift) % 360} 48% 12%)`;
  const accent = `hsl(${(hue + 12) % 360} 70% 62%)`;
  const lines = wrapTitle(theme.title);
  const genre = theme.genres[0] ? genreName(theme.genres[0]) : "";
  const titleSize = theme.title.length > 8 ? 36 : 44;
  const titleY = lines.length === 1 ? 318 : 298;

  const titleSVG = lines.map((line, index) => (
    `<text x="32" y="${titleY + index * 48}" fill="#f4f1ea" font-size="${titleSize}" font-weight="700" font-family="Pretendard, Apple SD Gothic Neo, sans-serif">${escapeXML(line)}</text>`
  )).join("");

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${from}"/>
          <stop offset="1" stop-color="${to}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="600" fill="url(#g)"/>
      <circle cx="320" cy="90" r="56" fill="none" stroke="${accent}" stroke-width="10"/>
      <rect x="338" y="128" width="22" height="10" rx="3" fill="${accent}" transform="rotate(38 349 133)"/>
      <text x="32" y="72" fill="${accent}" font-size="18" font-weight="700" font-family="Pretendard, Apple SD Gothic Neo, sans-serif">${escapeXML(genre)}</text>
      ${titleSVG}
      <text x="32" y="548" fill="#c8c2b6" font-size="18" font-family="Pretendard, Apple SD Gothic Neo, sans-serif">${escapeXML(cafe.brand)}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
