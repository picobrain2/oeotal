import { catalogStats } from "./catalog-stats";
import { posterURL } from "./poster";
import { COLORY_CATALOGUE, ZAMFIT_HOME, coloryThemeURL } from "./scores";
import { addReview, deleteReview, reviewsForTheme, themeStats } from "./reviews";
import { brandHits, cafeHits, featuredHits, hitForThemeID, hotHits, recommendHits, searchHits } from "./search";
import {
  FILTERS,
  GENRES,
  REGIONS,
  genreName,
  playerText,
  regionName,
  scoreText,
  type GenreID,
  type RegionID,
  type Review,
  type SearchFilter,
  type ThemeHit,
} from "./types";

const app = document.querySelector<HTMLDivElement>("#app")!;

type Page =
  | { name: "home" }
  | { name: "search"; q: string }
  | { name: "theme"; id: string }
  | { name: "recommend" }
  | { name: "stats" };

let page: Page = { name: "home" };
let filter: SearchFilter = "all";
let selectedRegion: RegionID | "all" = "all";
let selectedGenre: GenreID | "all" = "all";
let reviewError = "";
let debounce: number | undefined;

function escapeHTML(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function kakaoMapURL(queryText: string): string {
  return `https://map.kakao.com/?q=${encodeURIComponent(queryText)}`;
}

function parseHash(): Page {
  const raw = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  const [head, ...rest] = raw.split("/").filter(Boolean);
  if (!head) return { name: "home" };
  if (head === "recommend") return { name: "recommend" };
  if (head === "stats") return { name: "stats" };
  if (head === "search") return { name: "search", q: rest.join("/") };
  if (head === "t" && rest[0]) return { name: "theme", id: rest[0] };
  return { name: "home" };
}

function hrefFor(next: Page): string {
  if (next.name === "home") return "#/";
  if (next.name === "recommend") return "#/recommend";
  if (next.name === "stats") return "#/stats";
  if (next.name === "search") return `#/search/${encodeURIComponent(next.q)}`;
  return `#/t/${encodeURIComponent(next.id)}`;
}

function go(next: Page): void {
  const href = hrefFor(next);
  if (location.hash !== href) location.hash = href;
  else {
    page = next;
    render();
  }
}

function currentQuery(): string {
  return page.name === "search" ? page.q : "";
}

function headerHTML(query: string): string {
  return `
    <header class="site-header">
      <div class="shell header-row">
        <a class="logo" href="#/">오어탈</a>
        <nav class="nav">
          <a href="#/" class="${page.name === "home" ? "on" : ""}">홈</a>
          <a href="#/recommend" class="${page.name === "recommend" ? "on" : ""}">오늘 어디 탈출할까</a>
          <a href="#/stats" class="${page.name === "stats" ? "on" : ""}">현황</a>
        </nav>
        <form class="header-search" id="header-search">
          <input id="q" name="q" value="${escapeHTML(query)}" placeholder="ALIVE, 오시리스, 홍대, 제로월드" />
          <button class="primary" type="submit">검색</button>
        </form>
      </div>
    </header>`;
}

function footerHTML(): string {
  return `
    <footer class="site-footer">
      <div class="shell">
        <p>오어탈은 방탈출 테마를 검색하고 평점·리뷰를 남기는 웹사이트입니다.</p>
        <p>공개 별점은 <a href="${COLORY_CATALOGUE}" target="_blank" rel="noreferrer">컬러리</a> 목록의 점수만 출처와 함께 적었습니다. 후기 본문은 가져오지 않습니다. 예약은 각 매장 공식 페이지에서 확인하세요.</p>
      </div>
    </footer>`;
}

function cardHTML(hit: ThemeHit): string {
  const { theme, cafe, rating, coloryScore, coloryReviews } = hit;
  const poster = posterURL(theme, cafe);
  const source = coloryScore != null ? "컬러리" : "편집";
  return `
    <a class="card" href="${hrefFor({ name: "theme", id: theme.id })}">
      <img alt="${escapeHTML(theme.title)}" src="${poster}" />
      <div class="card-body">
        <h3>${escapeHTML(theme.title)}${theme.newTheme ? `<span class="pill new">신규</span>` : ""}</h3>
        <p class="card-place">${escapeHTML(cafe.brand)} · ${escapeHTML(regionName(cafe.region))}</p>
        <div class="card-meta">
          ${rating ? `<span class="score">★ ${scoreText(rating)}</span>` : `<span>평점 없음</span>`}
          <span class="card-reviews">${source}${coloryReviews ? ` ${coloryReviews}` : ""}</span>
          <span class="card-genre">${theme.genres.map(genreName).join(" · ")}</span>
        </div>
      </div>
    </a>`;
}

function cardGrid(hits: ThemeHit[], empty: string): string {
  if (!hits.length) return `<p class="empty-line">${escapeHTML(empty)}</p>`;
  return `<div class="grid">${hits.map(cardHTML).join("")}</div>`;
}

function homeHTML(): string {
  const hot = hotHits(8);
  const featured = featuredHits();
  const stats = catalogStats();
  return `
    <section class="hero">
      <div class="shell">
        <p class="eyebrow">방탈출 검색 · 평점 · 리뷰</p>
        <h1>오늘 어디 탈출할까</h1>
        <p class="lede">제로월드, 키이스케이프, 서울이스케이프룸, 넥스트에디션, 지구별까지 테마를 검색하세요.</p>
        <p class="catalog-summary"><a href="${hrefFor({ name: "stats" })}">오어탈 카탈로그 ${stats.themes}테마 · ${stats.cafes}매장 · ${stats.brands}브랜드</a></p>
        <form class="hero-search" id="hero-search">
          <input name="q" placeholder="예: 오시리스, 삐릿-뽀, 후레쉬망고, 홍대" />
          <button class="primary" type="submit">테마 찾기</button>
        </form>
        <div class="chip-row">
          ${REGIONS.map((region) => `<a class="chip" href="${hrefFor({ name: "search", q: region.name })}">${escapeHTML(region.name)}</a>`).join("")}
          ${GENRES.map((genre) => `<button type="button" class="chip" data-genre="${genre.id}">${escapeHTML(genre.name)}</button>`).join("")}
        </div>
      </div>
    </section>
    <section class="section">
      <div class="shell">
        <div class="section-head">
          <h2>지금 많이 찾는 테마</h2>
          <a href="#/recommend">전체 보기</a>
        </div>
        ${cardGrid(hot, "아직 추천할 테마가 없습니다.")}
      </div>
    </section>
    <section class="section">
      <div class="shell">
        <div class="section-head">
          <h2>에디터 픽</h2>
        </div>
        ${cardGrid(featured, "아직 고른 테마가 없습니다.")}
      </div>
    </section>`;
}

function searchHTML(q: string): string {
  const hits = q.trim() ? searchHits(q, filter) : [];
  return `
    <section class="page-head">
      <div class="shell">
        <p class="eyebrow">검색</p>
        <h1>${q.trim() ? `‘${escapeHTML(q)}’ 결과` : "테마 검색"}</h1>
        <p class="lede">${q.trim() ? `${hits.length}개 테마` : "테마, 매장, 브랜드를 입력해 보세요."}</p>
        <div class="filters">
          ${FILTERS.map((item) => (
            `<button type="button" class="${item.id === filter ? "active" : ""}" data-filter="${item.id}">${item.name}</button>`
          )).join("")}
        </div>
      </div>
    </section>
    <section class="section">
      <div class="shell">
        ${cardGrid(hits, q.trim() ? "일치하는 테마가 없습니다. 테마명, 매장, 브랜드로 다시 검색해 보세요." : "검색어를 입력하면 결과가 여기에 나타납니다.")}
      </div>
    </section>`;
}

function meterHTML(label: string, value: number, klass: string): string {
  const filled = Math.max(0, Math.min(10, Math.round(value)));
  return `
    <div class="meter ${klass}">
      <div class="meter-label"><span>${escapeHTML(label)}</span><b>${filled}/10</b></div>
      <div class="meter-bar">${Array.from({ length: 10 }, (_, index) => `<i class="${index < filled ? "on" : ""}"></i>`).join("")}</div>
    </div>`;
}

function reviewCardHTML(review: Review): string {
  const date = new Date(review.createdAt).toLocaleDateString("ko-KR");
  return `
    <article class="review-card">
      <div class="review-head">
        <div>
          <b>${escapeHTML(review.author)}</b>
          <span class="tag">${review.local ? "나의 리뷰" : "시드 리뷰"}</span>
        </div>
        <div class="review-meta">
          ${review.escaped != null ? `<span>${review.escaped ? "탈출 성공" : "탈출 실패"}</span>` : ""}
          <span class="score">★ ${review.rating}/10</span>
        </div>
      </div>
      <p>${escapeHTML(review.content)}</p>
      <div class="review-foot">
        <small>${date}${review.feltDifficulty != null ? ` · 체감 난이도 ${review.feltDifficulty}/10` : ""}</small>
        ${review.local ? `<button type="button" class="linkish" data-delete-review="${review.id}">삭제</button>` : ""}
      </div>
    </article>`;
}

function themeHTML(id: string): string {
  const hit = hitForThemeID(id);
  if (!hit) {
    return `
      <section class="page-head">
        <div class="shell">
          <h1>테마를 찾지 못했습니다</h1>
          <p class="lede">주소가 잘못되었거나 카탈로그에 없는 테마입니다.</p>
          <a class="primary" href="#/">홈으로</a>
        </div>
      </section>`;
  }
  const { theme, cafe } = hit;
  const stats = themeStats(theme.id);
  const coloryHref = coloryThemeURL(theme.id);
  const reviews = reviewsForTheme(theme.id);
  const localAvg = reviews.length ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length : 0;
  const sameCafe = cafeHits(cafe.id).filter((item) => item.theme.id !== theme.id);
  const sameBrand = brandHits(cafe.brand).filter((item) => item.theme.id !== theme.id).slice(0, 6);
  const meta = [
    regionName(cafe.region),
    cafe.brand,
    playerText(theme),
    `${theme.durationMin}분`,
    theme.year,
    ...theme.genres.map(genreName),
  ].filter(Boolean);
  return `
    <section class="detail-hero">
      <div class="shell detail-grid">
        <img class="poster" alt="${escapeHTML(theme.title)}" src="${posterURL(theme, cafe)}" />
        <div>
          <p class="eyebrow">${escapeHTML(cafe.name)}</p>
          <h1>${escapeHTML(theme.title)}</h1>
          <div class="pills">
            ${theme.newTheme ? `<span class="pill new">신규</span>` : ""}
            ${meta.map((item) => `<span class="pill">${escapeHTML(String(item))}</span>`).join("")}
          </div>
          <div class="ratings">
            ${stats.coloryScore != null ? (coloryHref ? `<a class="badge" href="${coloryHref}" target="_blank" rel="noreferrer"><small>컬러리</small><b>${scoreText(stats.coloryScore)}</b><small>${stats.coloryReviews ?? 0}개 리뷰</small></a>` : `<div class="badge"><small>컬러리</small><b>${scoreText(stats.coloryScore)}</b><small>${stats.coloryReviews ?? 0}개 리뷰</small></div>`) : ""}
            <div class="badge"><small>편집 평점</small><b>${scoreText(stats.editorScore)}</b><small>오어탈</small></div>
            ${stats.reviewCount ? `<div class="badge"><small>오어탈 리뷰</small><b>${scoreText(localAvg)}</b><small>${stats.reviewCount}개</small></div>` : `<div class="badge"><small>오어탈 리뷰</small><b>-</b><small>아직 없음</small></div>`}
            <div class="badge"><small>난이도</small><b>${theme.difficulty}/10</b><small>카탈로그</small></div>
            <div class="badge"><small>공포도</small><b>${theme.horror}/10</b></div>
          </div>
          ${meterHTML("난이도", theme.difficulty, "diff")}
          ${meterHTML("공포도", theme.horror, "horror")}
          ${meterHTML("활동성", theme.activity, "activity")}
          <p class="links-inline">
            <a href="${hrefFor({ name: "search", q: cafe.brand })}">${escapeHTML(cafe.brand)} 더 보기</a>
            <a href="${hrefFor({ name: "search", q: cafe.name })}">${escapeHTML(cafe.name)}</a>
            ${coloryHref ? `<a href="${coloryHref}" target="_blank" rel="noreferrer">컬러리에서 보기</a>` : `<a href="${COLORY_CATALOGUE}" target="_blank" rel="noreferrer">컬러리 목록</a>`}
            <a href="${ZAMFIT_HOME}" target="_blank" rel="noreferrer">잼핏에서 찾기</a>
          </p>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="shell split">
        <div>
          <h2>줄거리</h2>
          <p>${escapeHTML(theme.synopsis)}</p>
          <h2>어디서 탈출하나요</h2>
          <p>${escapeHTML(cafe.address)} · ${escapeHTML(regionName(cafe.region))}</p>
          <div class="actions">
            <a class="ghost" href="${cafe.homepage}" target="_blank" rel="noreferrer">공식 사이트</a>
            <a class="ghost" href="${cafe.booking ?? cafe.homepage}" target="_blank" rel="noreferrer">공식 예약</a>
            <a class="ghost" href="${kakaoMapURL(cafe.mapQuery)}" target="_blank" rel="noreferrer">카카오맵</a>
          </div>
        </div>
        <div>
          <h2>리뷰 ${reviews.length ? `<small>${reviews.length}</small>` : ""}</h2>
          ${reviews.length ? reviews.map(reviewCardHTML).join("") : `<p class="empty-line">아직 리뷰가 없습니다. 첫 평가를 남겨 보세요.</p>`}
          <form class="review-form" id="review-form">
            <h3>평가 남기기</h3>
            <p class="hint">이 브라우저에만 저장됩니다.</p>
            ${reviewError ? `<p class="hint warn">${escapeHTML(reviewError)}</p>` : ""}
            <div class="row">
              <input name="author" maxlength="20" placeholder="닉네임" required />
              <select name="rating" required>
                ${Array.from({ length: 10 }, (_, index) => {
                  const value = 10 - index;
                  return `<option value="${value}" ${value === 8 ? "selected" : ""}>${value}점</option>`;
                }).join("")}
              </select>
              <select name="escaped">
                <option value="yes">탈출 성공</option>
                <option value="no">탈출 실패</option>
                <option value="">성공 여부 생략</option>
              </select>
            </div>
            <textarea name="content" rows="4" maxlength="500" placeholder="스포일러는 살짝만, 체감과 추천 포인트를 적어 주세요." required></textarea>
            <button class="primary" type="submit">리뷰 등록</button>
          </form>
        </div>
      </div>
    </section>
    ${sameCafe.length ? `
    <section class="section">
      <div class="shell">
        <div class="section-head"><h2>같은 매장</h2></div>
        ${cardGrid(sameCafe, "")}
      </div>
    </section>` : ""}
    ${sameBrand.length ? `
    <section class="section">
      <div class="shell">
        <div class="section-head"><h2>같은 브랜드</h2></div>
        ${cardGrid(sameBrand, "")}
      </div>
    </section>` : ""}`;
}

function statsHTML(): string {
  const stats = catalogStats();
  return `
    <section class="page-head">
      <div class="shell">
        <p class="eyebrow">카탈로그</p>
        <h1>오어탈 현황</h1>
        <p class="lede">지금 검색·평점을 볼 수 있는 테마와 매장 수입니다. 전국 전체 목록은 <a href="${COLORY_CATALOGUE}" target="_blank" rel="noreferrer">컬러리</a>에서 확인하세요.</p>
        <div class="stat-grid">
          <div class="stat-card"><small>테마</small><b>${stats.themes}</b></div>
          <div class="stat-card"><small>매장</small><b>${stats.cafes}</b></div>
          <div class="stat-card"><small>브랜드</small><b>${stats.brands}</b></div>
          <div class="stat-card"><small>컬러리 점수</small><b>${stats.coloryScores}</b></div>
          <div class="stat-card"><small>에디터 픽</small><b>${stats.featured}</b></div>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="shell split">
        <div>
          <h2>지역별</h2>
          <table class="stats-table">
            <thead><tr><th>지역</th><th>테마</th><th>매장</th></tr></thead>
            <tbody>
              ${stats.regions.map((item) => `
                <tr>
                  <td><a href="${hrefFor({ name: "search", q: item.name })}">${escapeHTML(item.name)}</a></td>
                  <td>${item.themes}</td>
                  <td>${item.cafes}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
        <div>
          <h2>장르별</h2>
          <table class="stats-table">
            <thead><tr><th>장르</th><th>테마</th></tr></thead>
            <tbody>
              ${stats.genres.map((item) => `
                <tr>
                  <td>${escapeHTML(item.name)}</td>
                  <td>${item.themes}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="shell">
        <div class="section-head"><h2>브랜드별</h2></div>
        <table class="stats-table wide">
          <thead><tr><th>브랜드</th><th>테마</th><th>매장</th></tr></thead>
          <tbody>
            ${stats.topBrands.map((item) => `
              <tr>
                <td><a href="${hrefFor({ name: "search", q: item.brand })}">${escapeHTML(item.brand)}</a></td>
                <td>${item.themes}</td>
                <td>${item.cafes}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </section>`;
}

function recommendHTML(): string {
  const list = recommendHits(selectedRegion, selectedGenre);
  const regionLabel = selectedRegion === "all" ? "전체 지역" : regionName(selectedRegion);
  const genreLabel = selectedGenre === "all" ? "모든 장르" : genreName(selectedGenre);
  return `
    <section class="page-head">
      <div class="shell">
        <p class="eyebrow">추천</p>
        <h1>오늘 어디 탈출할까</h1>
        <p class="lede">${escapeHTML(regionLabel)} · ${escapeHTML(genreLabel)} · 평점과 리뷰 수 순</p>
        <div class="filters">
          <button type="button" class="${selectedRegion === "all" ? "active" : ""}" data-region="all">전체</button>
          ${REGIONS.map((region) => (
            `<button type="button" class="${selectedRegion === region.id ? "active" : ""}" data-region="${region.id}">${escapeHTML(region.name)}</button>`
          )).join("")}
        </div>
        <div class="filters">
          <button type="button" class="${selectedGenre === "all" ? "active" : ""}" data-genre="all">전체</button>
          ${GENRES.map((genre) => (
            `<button type="button" class="${selectedGenre === genre.id ? "active" : ""}" data-genre="${genre.id}">${escapeHTML(genre.name)}</button>`
          )).join("")}
        </div>
      </div>
    </section>
    <section class="section">
      <div class="shell">
        ${cardGrid(list, "이 조건에 맞는 테마가 없습니다.")}
      </div>
    </section>`;
}

function pageHTML(): string {
  if (page.name === "search") return searchHTML(page.q);
  if (page.name === "theme") return themeHTML(page.id);
  if (page.name === "recommend") return recommendHTML();
  if (page.name === "stats") return statsHTML();
  return homeHTML();
}

function bindSearchForm(form: HTMLFormElement | null): void {
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const q = String(data.get("q") ?? "").trim();
    if (!q) {
      go({ name: "home" });
      return;
    }
    go({ name: "search", q });
  });
}

function bind(): void {
  bindSearchForm(app.querySelector("#header-search"));
  bindSearchForm(app.querySelector("#hero-search"));

  const headerInput = app.querySelector<HTMLInputElement>("#q");
  headerInput?.addEventListener("input", () => {
    window.clearTimeout(debounce);
    const value = headerInput.value.trim();
    debounce = window.setTimeout(() => {
      if (!value) return;
      if (page.name === "search") go({ name: "search", q: value });
    }, 220);
  });

  app.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach((button) => {
    button.onclick = () => {
      filter = (button.dataset.filter as SearchFilter) ?? "all";
      render();
    };
  });
  app.querySelectorAll<HTMLButtonElement>("[data-region]").forEach((button) => {
    button.onclick = () => {
      selectedRegion = (button.dataset.region as RegionID | "all") ?? "all";
      if (page.name !== "recommend") go({ name: "recommend" });
      else render();
    };
  });
  app.querySelectorAll<HTMLButtonElement>("[data-genre]").forEach((button) => {
    button.onclick = () => {
      selectedGenre = (button.dataset.genre as GenreID | "all") ?? "all";
      if (page.name !== "recommend") go({ name: "recommend" });
      else render();
    };
  });
  app.querySelectorAll<HTMLButtonElement>("[data-delete-review]").forEach((button) => {
    button.onclick = () => {
      deleteReview(button.dataset.deleteReview ?? "");
      render();
    };
  });

  const form = app.querySelector<HTMLFormElement>("#review-form");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (page.name !== "theme") return;
    const data = new FormData(form);
    const author = String(data.get("author") ?? "").trim();
    const content = String(data.get("content") ?? "").trim();
    const rating = Number(data.get("rating"));
    const escapedRaw = String(data.get("escaped") ?? "");
    if (author.length < 1 || content.length < 8) {
      reviewError = "닉네임과 8자 이상의 리뷰를 입력해 주세요.";
      render();
      return;
    }
    addReview({
      themeID: page.id,
      author,
      content,
      rating: Number.isFinite(rating) ? rating : 8,
      escaped: escapedRaw === "yes" ? true : escapedRaw === "no" ? false : undefined,
    });
    reviewError = "";
    render();
  });
}

export function render(): void {
  page = parseHash();
  const query = currentQuery();
  document.title = page.name === "theme"
    ? `${hitForThemeID(page.id)?.theme.title ?? "테마"} · 오어탈`
    : page.name === "search"
      ? `${page.q || "검색"} · 오어탈`
      : page.name === "recommend"
        ? "오늘 어디 탈출할까 · 오어탈"
        : "오어탈";
  app.innerHTML = `
    ${headerHTML(query)}
    <main>${pageHTML()}</main>
    ${footerHTML()}
  `;
  bind();
}

window.addEventListener("hashchange", () => {
  reviewError = "";
  render();
});
