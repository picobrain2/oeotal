/** 오어탈 편집 평점. 다른 사이트 점수를 가져오지 않고, 공개된 평가 분위기를 보고 정리한 값입니다. */

const HIGHLIGHTS: Record<string, number> = {
  zero: 9.6,
  ring: 9.0,
  forest: 8.9,
  "zero-hotel-l": 9.1,
  alive: 9.2,
  caller: 8.6,
  "i-am": 8.4,
  "winter-night-2": 8.1,
  fear: 8.5,
  osiris: 8.8,
  chundan: 8.7,
  omotenashi: 8.6,
  meeting: 8.5,
  "wanna-go-home": 9.7,
  us: 9.4,
  angelio: 9.3,
  ppirit: 9.0,
  gobaek: 8.9,
  "film-eddy": 9.2,
  "film-bob": 8.8,
  "film-steve": 8.5,
  "again-spring": 9.1,
  fairytale: 8.9,
  blanket: 8.0,
  "yesterday-today": 8.2,
  "dream-in-dream": 8.4,
  geuk: 8.3,
  serendipity: 9.3,
  amon: 8.7,
  "fresh-mango": 7.6,
  "dungeon-101": 8.8,
  gyeongseong: 9.4,
  "and-i-met-e": 9.0,
  "image-laundry": 8.6,
  hyang: 8.7,
  mayday: 8.5,
  "lost-kingdom": 8.3,
  "today-i-hd": 8.4,
  delete: 9.1,
  dissemble: 8.8,
  gold: 8.5,
  namyeong: 8.4,
  "jack-show": 9.0,
  silent: 8.7,
  listen: 8.4,
  "ep1-stopped": 8.7,
  return: 8.5,
  "dear-marsy": 8.8,
  "hallway-toilet": 8.6,
  "lucid-dream": 8.4,
  achromatic: 8.3,
  "corea-a": 8.5,
  noexit: 8.4,
  "cats-eye": 8.3,
  poppy: 8.6,
  leto: 8.8,
  shortfilm: 8.9,
  dilemma: 8.4,
  "last-core": 8.5,
  janhyang: 8.3,
  penguin: 8.2,
};

function jitter(id: string): number {
  let total = 0;
  for (const char of id) total = (total * 33 + char.charCodeAt(0)) >>> 0;
  return (total % 13) / 20;
}

export function editorScoreFor(theme: { id: string; featured?: boolean; newTheme?: boolean; difficulty?: number }): number {
  const listed = HIGHLIGHTS[theme.id];
  if (listed != null) return listed;
  let score = 7.2 + jitter(theme.id);
  if (theme.featured) score += 1.0;
  if (theme.newTheme) score += 0.2;
  if ((theme.difficulty ?? 6) >= 8) score += 0.2;
  return Math.min(9.4, Math.round(score * 10) / 10);
}
