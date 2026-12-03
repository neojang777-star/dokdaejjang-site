/* =========================================================
   공통 동작 (모든 페이지): 헤더 · 메뉴 · 지점 드롭다운 · 하단 상담 바 · 등장 효과
   ========================================================= */
window.esc = function (s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
};
window.telHref = (n) => "tel:" + String(n || "").replace(/[^0-9+]/g, "");
/* 원본 로고 이미지 (assets/img). variant: "auto"(테마 따라) | "dark"(어두운 배경용) */
window.logoImg = (variant = "auto") => {
  const R = window.ROOT || "";
  const light = `<img class="logo__img logo__img--light" src="${R}assets/img/logo-wide.png" alt="장쌤이랑 독하게 공부해 대학가자 장독대국어논술학원" width="659" height="160">`;
  const dark = `<img class="logo__img logo__img--dark" src="${R}assets/img/logo-wide-dark.png" alt="${variant === "dark" ? "장쌤이랑 독하게 공부해 대학가자 장독대국어논술학원" : ""}" width="659" height="160">`;
  return variant === "dark" ? dark.replace("logo__img--dark", "logo__img--only") : light + dark;
};
/* 사진 불러오기 표시: 도착한 사진에 is-loaded (모양은 css/components/image-load.css) */
(function () {
  const done = (e) => { if (e.target.tagName === "IMG") e.target.classList.add("is-loaded"); };
  document.addEventListener("load", done, true);
  document.addEventListener("error", done, true);
  for (const img of document.images) if (img.complete) img.classList.add("is-loaded");
  document.documentElement.classList.add("img-fx");
})();

/* 이미 HTML 로 바뀐 글 안의 "[예시]" 를 작은 '예시' 표시로 */
window.exTag = (html) => String(html ?? "").replace(/\[예시\]\s?/g, '<span class="ex-tag">예시</span>');

/* 글 안의 **굵게** 를 <b> 로 (esc 한 뒤에 사용) */
window.boldMd = (html) => String(html ?? "").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

/* ---------------------------------------------------------
   주소 체계: 개발·시안(파일 이름)  ↔  공개(현재 홈페이지와 같은 주소)
   공개용 빌드(tools/build-site.py)가 head 에 window.PRETTY = true 를 넣으면
   sajik.html → /sajik/, school.html?s=진여고코드 → /school/코드/, notice.html?id=… → /news/…/ 로 바뀝니다.
   --------------------------------------------------------- */
window.prettyHref = function (h) {
  if (!h || /^(#|https?:|tel:|mailto:|\/)/.test(h)) return h;
  const m = /^([\w-]+)\.html(\?[^#]*)?(#.*)?$/.exec(h);
  if (!m) return h;
  const [, page, q = "", hash = ""] = m, p = new URLSearchParams(q);
  /* 지점 하위 페이지: sajik-schools.html → /sajik/schools/ */
  const sp = /^([a-z]+)-([a-z]+)$/.exec(page);
  if (sp && window.BRANCHES && window.BRANCHES[sp[1]] && (window.BRANCH_PAGES || []).some((x) => x.id === sp[2])) return `/${sp[1]}/${sp[2]}/${hash}`;
  switch (page) {
    case "index": return "/" + hash;
    case "sajik": case "myeongji": return `/${page}/${hash}`;
    case "about": return "/about/" + hash;
    case "news": return "/news/" + hash;
    case "school": return p.get("s") ? `/school/${p.get("s")}/${hash}` : "/#schools";
    case "notice": return p.get("id") ? `/news/${p.get("id")}/` : "/notice/" + (p.get("b") ? "?b=" + p.get("b") : "") + hash;
    case "teacher": return "/teacher/" + q + hash;
    case "admin": return "/jdd-admin/" + hash;
    default: return h;
  }
};
/* 지금 페이지의 주소 값: ?s= 또는 /school/코드/ 처럼 둘 다 읽기 */
window.pageParam = function (key, pathRe) {
  const v = new URLSearchParams(location.search).get(key);
  if (v) return v;
  /* 미리보기 창이 주소의 ?부분을 떼어 버려도 #s=코드 · #id=코드 로 찾음 (2026-11-29) */
  const hv = new URLSearchParams(location.hash.replace(/^#/, "")).get(key);
  if (hv) return hv;
  const m = pathRe && pathRe.exec(location.pathname);
  return m ? decodeURIComponent(m[1]) : null;
};
/* 미리보기(공개용 빌드 아님): school.html?s=코드 같은 링크에 #s=코드 를 같이 붙여 둠 */
document.addEventListener("click", (e) => {
  if (window.PROD) return;
  const a = e.target.closest && e.target.closest("a[href]");
  if (!a) return;
  const m = /^((?:school|notice|teacher)\.html)\?(s|id|b)=([^#&]+)$/.exec(a.getAttribute("href") || "");
  if (m) a.setAttribute("href", `${m[1]}?${m[2]}=${m[3]}#${m[2]}=${m[3]}`);
}, true);
/* 본원 → 지점 홈페이지는 새 창으로 열어 '지점만의 홈페이지'로 보이게 (data/site.js branchNewTab) */
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("a[href]");
  if (!a || !window.SITE || !window.SITE.branchNewTab || !window.BRANCHES) return;
  const here = document.documentElement.dataset.branch;            // 지점 페이지 안에서는 같은 창
  const m = /^(?:\/([a-z]+)\/|([a-z]+)(?:-[a-z]+)?\.html)(?:[?#].*|[a-z]+\/)?$/.exec(a.getAttribute("href"));
  const target = m && (m[1] || m[2]);
  if (target && window.BRANCHES[target] && target !== here) { a.target = "_blank"; a.rel = "noopener"; }
}, true);
if (window.PRETTY) {
  window.prettyLinks = (root = document) => root.querySelectorAll("a[href]").forEach((a) => {
    const h = a.getAttribute("href"), n = window.prettyHref(h);
    if (n !== h) a.setAttribute("href", n);
  });
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[href]"); if (a) a.setAttribute("href", window.prettyHref(a.getAttribute("href"))); }, true);
  window.addEventListener("load", () => window.prettyLinks());
}

(function () {
  const S = window.SITE;

  /* 브랜드 정보 채우기: data-bind="brand.full" */
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const val = el.dataset.bind.split(".").reduce((o, k) => (o ? o[k] : ""), S);
    if (val != null) el.textContent = val;
  });
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  document.querySelectorAll("[data-logo]").forEach((el) => (el.innerHTML = window.ICONS.logo));
  window.fillIcons();

  /* 헤더: 스크롤하면 배경 · 하단 상담 바 표시 */
  const header = document.querySelector(".header");
  const fab = document.querySelector(".fab");
  const bar = document.querySelector(".mobile-bar");
  const consultEl = document.getElementById("consult");
  let consultVisible = false;
  function onScroll() {
    const y = window.scrollY;
    header && header.classList.toggle("is-solid", y > 40);
    const show = y > window.innerHeight * 0.5;
    fab && fab.classList.toggle("is-visible", show && !consultVisible);
    bar && bar.classList.toggle("is-visible", show);
  }
  if (consultEl && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { consultVisible = e.isIntersecting; onScroll(); }, { threshold: 0.15 }).observe(consultEl);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 모바일 메뉴 */
  const toggle = document.querySelector(".nav-toggle");
  const close = () => { document.body.classList.remove("nav-open"); toggle && toggle.setAttribute("aria-expanded", "false"); };
  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", close));
  }

  /* 지점 드롭다운 (클릭 · 키보드) */
  document.querySelectorAll(".nav__drop").forEach((d) => {
    const btn = d.querySelector("button");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = d.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", () => document.querySelectorAll(".nav__drop.is-open").forEach((d) => { d.classList.remove("is-open"); d.querySelector("button").setAttribute("aria-expanded", "false"); }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); document.querySelectorAll(".nav__drop.is-open").forEach((d) => d.classList.remove("is-open")); } });

  /* 2026-11-29 본원 메뉴 통일: 어느 페이지든 '지점 안내' 펼침 목록을 채우고, 상담 칸이 있는 페이지는 그 칸으로 */
  const nb = document.getElementById("nav-branches");
  if (nb && !nb.children.length && window.BRANCHES) nb.innerHTML = Object.keys(window.BRANCHES).map((id) => `<a href="${id}.html"><strong>${window.esc(window.BRANCHES[id].name)} 홈페이지 →</strong><small>${window.esc(window.BRANCHES[id].address)}</small></a>`).join("");
  const navCta = document.querySelector('.nav > a.btn[href$="#consult"]');
  if (navCta) setTimeout(() => { if (document.getElementById("consult")) navCta.setAttribute("href", "#consult"); }, 300);

  /* 지금 보고 있는 섹션 메뉴 강조 (맨 위 첫 화면에서는 아무것도 켜지 않음 — 2026-11-29 '수업 과정'이 켜져 보이던 문제) */
  document.querySelectorAll(".nav > a.is-active").forEach((a) => a.classList.remove("is-active"));
  const links = [...document.querySelectorAll('.nav > a[href^="#"]')];
  window.addEventListener("scroll", () => { if (window.scrollY < 300) links.forEach((l) => l.classList.remove("is-active")); }, { passive: true });
  if (links.length && "IntersectionObserver" in window) {
    const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { links.forEach((l) => l.classList.remove("is-active")); map.get(e.target.id)?.classList.add("is-active"); }
    }), { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); s && io.observe(s); });
  }

  /* 스크롤 등장 효과 */
  window.observeReveal = function (root = document) {
    const els = root.querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("is-visible")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  };

  /* 화면에 들어오면 한 번 실행 */
  window.onView = (els, fn, threshold = 0.4) => {
    if (!("IntersectionObserver" in window)) { els.forEach(fn); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { fn(en.target); io.unobserve(en.target); }
    }), { threshold });
    els.forEach((el) => io.observe(el));
  };

  /* ---------- 오른쪽 퀵메뉴 (2026-11-29, 이투스247 방식) ----------
     PC 화면(961px 이상)에서만 오른쪽 가운데에 떠 있습니다. 휴대폰은 아래 고정 바(mobile-bar)를 씁니다.
     지점 페이지에서는 그 지점 전화 · 상담 · 오시는 길로 연결합니다. */
  (function quickMenu() {
    const page = (location.pathname.split("/").pop() || "index.html");
    if (/^(admin|content|intro-gallery)/.test(page) || !window.ICONS || !window.SITE) return;
    const I = window.ICONS, B = window.BRANCHES || {}, S = window.SITE;
    const bid = document.documentElement.dataset.branch;
    const b = bid && B[bid];
    const home = b ? bid + ".html" : "index.html";
    const sameHome = b ? (page === bid + ".html") : (page === "index.html" || page === "");
    const at = (hash) => (sameHome ? "" : home) + hash;
    const kakaoRaw = (b && b.kakao) || (S.brand && S.brand.kakao) || "";
    const kakao = kakaoRaw.replace(/\[예시\]\s?/, "");
    const items = [
      { cls: "qm__item--main", href: at("#consult"), icon: I.pen, label: "상담 신청" },
      b && b.phones && b.phones[0]
        ? { href: window.telHref(b.phones[0].number), icon: I.phone, label: "전화 상담" }
        : { href: at("#consult"), icon: I.phone, label: "전화 상담" },
      kakao ? { href: kakao, icon: I.kakao, label: "카톡 상담", ext: true } : null,
      { href: b ? at("#location") : "index.html#branches", icon: I.map, label: b ? "오시는 길" : "지점 안내" },
    ].filter(Boolean);
    const nav = document.createElement("nav");
    nav.className = "qm"; nav.setAttribute("aria-label", "빠른 메뉴");
    const charBase = window.PROD ? "/" : "";
    nav.innerHTML = items.map((it) => `<a class="qm__item ${it.cls || ""}" href="${window.esc(it.href)}"${it.ext ? ' target="_blank" rel="noopener"' : ""}>${it.icon}<span>${it.label}</span></a>`).join("")
      + `<button class="qm__top" type="button" aria-label="맨 위로">${I.arrow}</button>`;
    document.body.appendChild(nav);
    nav.querySelector(".qm__top").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  })();


  /* ---------- 대표원장 붓글씨 서명 '장' (2026-11-29) ----------
     획 순서(ㅈ → ㅏ → ㅇ → 붓 획)대로 붓으로 쓰듯 나타납니다. 글씨 모양은 assets/img/signature-jang.svg 와 같습니다. */
  let sigN = 0;
  window.sigSVG = (label = "대표원장 장양우 서명") => {
    const id = "sigm" + (++sigN);
    return `<svg class="sig sig-svg" viewBox="-18.0 -18.0 396.0 360.0" role="img" aria-label="${window.esc(label)}"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="460" height="420"><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path class="st" d="M2 98 C 35 80, 70 62, 112 56" stroke-width="44" pathLength="1" style="transition-duration:0.28s;transition-delay:0.05s"/><path class="st" d="M98 58 C 84 120, 66 175, 48 262" stroke-width="48" pathLength="1" style="transition-duration:0.34s;transition-delay:0.36s"/><path class="st" d="M92 136 C 112 146, 130 156, 152 166" stroke-width="34" pathLength="1" style="transition-duration:0.2s;transition-delay:0.74s"/><path class="st" d="M214 -4 C 210 70, 202 140, 196 205" stroke-width="44" pathLength="1" style="transition-duration:0.34s;transition-delay:1.0s"/><path class="st" d="M200 118 C 230 108, 260 98, 296 92" stroke-width="30" pathLength="1" style="transition-duration:0.2s;transition-delay:1.38s"/><path class="st" d="M168 208 C 120 222, 104 292, 150 302 C 196 310, 222 276, 214 246 C 207 220, 186 212, 164 222" stroke-width="34" pathLength="1" style="transition-duration:0.5s;transition-delay:1.62s"/><path class="st" d="M-6 306 C 120 298, 250 294, 384 297" stroke-width="30" pathLength="1" style="transition-duration:0.42s;transition-delay:2.18s"/></g></mask></defs><g mask="url(#${id})"><g transform="rotate(-6 150.0 150.0)"><g transform="translate(-8.908507223113984 239.80738362760837) scale(0.48154093097913325 -0.48154093097913325)" fill="#1d1512"><path transform="translate(0 0)" d="M67 47Q66 47 66 48Q66 49 70 55Q70 60 73.0 69.0Q76 78 79.0 87.5Q82 97 85.0 105.5Q88 114 88 119Q88 127 89 134Q91 148 98 154Q98 155 97.5 158.5Q97 162 95 164Q106 185 107.5 190.0Q109 195 109.0 197.5Q109 200 110.5 205.5Q112 211 124 233L135 259L151 307V311Q149 309 135.0 306.0Q121 303 111 288Q107 283 107.5 280.0Q108 277 100 277Q95 277 93.0 278.5Q91 280 89 283Q83 283 82 280H79Q73 286 65.0 292.5Q57 299 50.0 306.0Q43 313 38.0 319.5Q33 326 33 331Q33 334 37.5 336.0Q42 338 51.5 341.0Q61 344 76.0 349.5Q91 355 111 365Q139 379 151.0 387.5Q163 396 169.0 400.5Q175 405 180.0 406.5Q185 408 199 408Q202 408 205.5 407.5Q209 407 209 404V402Q210 402 210.5 402.5Q211 403 212 403Q226 403 241.5 395.0Q257 387 262 376Q254 361 249.5 343.5Q245 326 245 323Q245 320 249 317Q248 304 244.0 296.0Q240 288 235.5 281.0Q231 274 227.5 266.5Q224 259 224 248Q224 246 231.5 241.5Q239 237 251.5 230.5Q264 224 279.5 215.0Q295 206 310 195Q321 187 324.5 183.0Q328 179 328 177V176V174Q328 172 325.0 170.0Q322 168 322 166H323H325Q322 157 313.5 153.5Q305 150 300 150Q286 150 274.0 156.0Q262 162 257 162Q254 162 249.5 165.5Q245 169 240.0 173.0Q235 177 230.5 180.5Q226 184 223 184H222H217L194 151H191Q188 151 187.5 148.5Q187 146 186.0 140.5Q185 135 181.5 126.5Q178 118 170 106V101L160 90Q163 85 163 79L152 68V66Q152 65 152.5 64.5Q153 64 153 63Q153 61 151.0 60.0Q149 59 149 55Q153 52 153 52Q153 50 150.0 49.0Q147 48 147 42L141 26L144 23Q144 18 139.5 18.5Q135 19 128 13L125 15Q120 14 116.0 13.5Q112 13 108 13H104V18Q101 16 99 10Q100 7 100.5 7.0Q101 7 108 7Q107 6 105.0 4.0Q103 2 99 2Q100 2 95.0 5.5Q90 9 83.5 15.0Q77 21 71.5 28.0Q66 35 66 43Q66 46 67 47ZM370 102Q370 104 371.5 107.5Q373 111 373 113Q371 116 370.5 121.0Q370 126 369.5 130.5Q369 135 367.0 138.5Q365 142 359 142Q363 147 364.0 152.5Q365 158 367 163Q370 164 372.0 175.5Q374 187 376.0 202.5Q378 218 381.5 234.5Q385 251 391 262Q391 273 389.0 275.0Q387 277 387 279Q387 280 388 281H391Q392 291 393.5 297.0Q395 303 396.0 308.5Q397 314 398.0 320.0Q399 326 399 336Q399 345 401.5 355.0Q404 365 407.5 375.5Q411 386 413.5 395.5Q416 405 416 411Q416 413 415.5 413.5Q415 414 415 416Q415 416 417.5 422.5Q420 429 423.0 437.5Q426 446 428.5 454.0Q431 462 431 464Q431 476 432.0 486.0Q433 496 444 498Q445 497 451.0 496.5Q457 496 457 493H505Q514 488 514 482Q514 477 513.0 468.5Q512 460 510.5 450.0Q509 440 506.0 431.0Q503 422 500 416H502Q495 395 491.0 384.0Q487 373 485.5 368.5Q484 364 483.0 363.0Q482 362 481 360V339Q476 339 475.5 336.0Q475 333 473 331L476 328Q472 322 470.0 318.0Q468 314 465 312Q471 311 473 307Q472 301 469.5 299.0Q467 297 467 294Q467 292 468 291H473Q469 289 468.5 286.0Q468 283 468 281Q479 281 492.0 284.0Q505 287 516.5 290.0Q528 293 537.0 296.0Q546 299 550 299V300Q550 302 558.0 302.0Q566 302 574 307Q597 297 612.0 291.5Q627 286 627 278Q627 276 623.0 272.5Q619 269 614.0 264.5Q609 260 605.0 255.0Q601 250 601 246Q595 246 592.0 246.5Q589 247 585 249Q581 245 572.5 244.5Q564 244 555 244H537Q531 244 523.0 242.0Q515 240 507.0 237.0Q499 234 492.0 231.5Q485 229 482 228L476 222L474 225Q474 224 471.0 215.5Q468 207 464.0 196.0Q460 185 457.0 173.5Q454 162 454 156Q454 153 455 152H458Q458 139 450 134L435 88Q427 90 424.0 91.0Q421 92 419 92Q417 92 415 91V99Q410 97 409.5 92.5Q409 88 407 83Q405 86 403 86Q402 86 402.0 85.5Q402 85 401 85Q399 85 391.5 93.5Q384 102 370 102ZM234 -57Q233 -55 233 -52Q233 -41 240.0 -31.0Q247 -21 247 -10Q246 -10 246 -9Q246 -8 250.0 -2.0Q254 4 258.5 11.0Q263 18 267.0 24.5Q271 31 271 34Q270 35 270 36Q270 40 275.0 45.5Q280 51 285.5 56.5Q291 62 296.0 67.5Q301 73 301 78V85Q301 88 302.5 90.0Q304 92 312 92Q315 87 320.5 86.0Q326 85 341 85Q343 83 345.5 80.0Q348 77 350 77Q351 77 351 78Q354 78 360.0 75.0Q366 72 372.5 68.5Q379 65 384.0 61.0Q389 57 389 55Q389 48 382 38H386Q388 38 395.5 31.0Q403 24 406 24Q413 17 419.5 15.0Q426 13 431.0 8.5Q436 4 439.5 -5.5Q443 -15 443 -37Q443 -39 439.5 -47.0Q436 -55 433 -57H437V-60V-61Q437 -63 431.5 -67.5Q426 -72 417.5 -77.0Q409 -82 400.5 -86.0Q392 -90 386 -91Q383 -91 379.5 -95.0Q376 -99 371.0 -103.5Q366 -108 359.5 -111.5Q353 -115 345 -115Q339 -118 329.5 -120.0Q320 -122 312 -125Q307 -125 299.0 -124.0Q291 -123 282.5 -121.5Q274 -120 268.0 -118.5Q262 -117 261 -115Q262 -116 257.5 -111.0Q253 -106 248.0 -98.0Q243 -90 238.5 -79.0Q234 -68 234 -57ZM351 18Q330 1 317.5 -21.5Q305 -44 305 -64Q307 -64 308.5 -64.5Q310 -65 312 -65Q326 -65 346.0 -59.0Q366 -53 375 -44L379 -40Q379 -23 370.0 -6.5Q361 10 353 18ZM167 114Q172 114 174.0 119.5Q176 125 178 130V132Q178 133 177.0 134.5Q176 136 175 138Q168 131 170.0 126.0Q172 121 165 116ZM212 187Q211 187 211.0 187.5Q211 188 210 188Q207 188 204.0 185.0Q201 182 201 179H204Q204 178 206 178Q208 178 211.0 181.0Q214 184 214 187ZM115 21 128 26 125 31ZM123 7Q123 3 117 -1V2ZM502 429Q500 429 500 426Q500 424 502 424Q504 424 504 426Q504 429 502 429ZM162 111Q158 109 158 107L159 106H162ZM428 96 429 95Q431 95 433 99H428ZM469 225Q469 226 468 226Q465 226 465 222H466Q469 222 469 225ZM67 71Q67 68 64 68H63Q63 72 66 72ZM396 323Q396 320 394 320Q393 320 393 321Q394 321 394 322Q394 324 395 324ZM201 187H204V190ZM186 151H188V154ZM388 267H386L388 270Z"/></g></g><path fill="#1d1512" d="M 0.0 306.0 C 90.0 288.0, 240.0 285.0, 375.0 297.0 C 240.0 309.0, 105.0 318.0, 0.0 306.0 Z"/></g></svg>`;
  };

  /* ---------- '장쌤 빨간 펜' 효과 (2026-11-29) ----------
     제목 핵심 단어에는 빨간 펜 밑줄, 큰 숫자에는 펜 동그라미가 화면에 들어올 때 그려집니다. */
  document.addEventListener("DOMContentLoaded", () => setTimeout(function redPen() {
    const U = document.querySelectorAll(".section-title em, .lp-title em, .b-hero__title em");
    const O = [];   /* 숫자 동그라미는 2026-11-29 삭제 (밑줄만 사용) */
    U.forEach((el) => el.classList.add("pen-u"));
    O.forEach((el) => {
      el.classList.add("pen-o");
      if (!el.querySelector(".pen-o__svg")) el.insertAdjacentHTML("beforeend", '<svg class="pen-o__svg" viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M47 55 C 22 56, 3 48, 4 31 C 5 14, 30 3, 63 4 C 96 5, 117 17, 113 37 C 110 51, 98 61, 85 71"/></svg>');
    });
    const all = [...U, ...O, ...document.querySelectorAll(".sig-line")];
    all.forEach((el) => el.classList.remove("pen-on"));   /* 공개용 빌드는 그려진 상태로 저장되므로 처음 상태로 되돌린 뒤 다시 그림 */
    if (!("IntersectionObserver" in window)) { all.forEach((el) => el.classList.add("pen-on")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("pen-on"); io.unobserve(e.target); } }), { threshold: 0.6 });
    requestAnimationFrame(() => requestAnimationFrame(() => all.forEach((el) => io.observe(el))));
  }, 60));

  /* ---------- 상세 페이지 공통 형식 (2026-11-29, 모집 페이지와 같은 틀) ----------
     ① 큰 굵은 제목(둘째 줄 주황)  ② 위에 붙어 따라오는 탭  ③ '한눈에 보기' 표 → 카드  ④ 맨 아래 상담 */
  document.addEventListener("DOMContentLoaded", () => setTimeout(function detailPages() {
    const hero = document.querySelector("main > .p-hero");
    if (!hero || document.querySelector(".lp-tabs")) return;
    const esc = window.esc, B = window.BRANCHES || {}, S = window.SITE || {};
    document.body.classList.add("is-detail");
    /* ① 제목 */
    const h1 = hero.querySelector(".p-hero__title");
    if (h1 && !h1.classList.contains("p-hero__title--long") && !h1.querySelector("em")) {
      const txt = h1.textContent.trim(), names = Object.values(B).map((b) => b.name);
      const first = txt.split(" ")[0];
      if (names.includes(first) && txt.length > first.length) h1.innerHTML = `${esc(first)}<br><em>${esc(txt.slice(first.length).trim())}</em>`;
      else if (/ · /.test(txt) || txt.split(" ").length < 3) h1.innerHTML = `<em>${esc(txt)}</em>`;
      else { const w = txt.split(" "), k = Math.ceil(w.length / 2); h1.innerHTML = `${esc(w.slice(0, k).join(" "))}<br><em>${esc(w.slice(k).join(" "))}</em>`; }
    }
    /* ③ 한눈에 보기 표 → 카드 */
    document.querySelectorAll(".doc-sec").forEach((sec) => {
      const h2 = sec.querySelector("h2"), tbl = sec.querySelector("table");
      if (!h2 || !tbl || !/한눈에/.test(h2.textContent) || sec.querySelector(".lp-key__grid")) return;
      const rows = [...tbl.querySelectorAll("tr")].map((tr) => [tr.querySelector("th"), tr.querySelector("td")]).filter(([a, b]) => a && b);
      if (!rows.length) return;
      const ul = document.createElement("ul"); ul.className = "lp-key__grid lp-key__grid--doc";
      ul.innerHTML = rows.map(([k, v], i) => `<li><span class="lp-key__no">${String(i + 1).padStart(2, "0")}</span><span class="lp-key__k">${k.innerHTML}</span><strong>${v.innerHTML}</strong></li>`).join("");
      (tbl.closest(".tbl-wrap, .scroll") || tbl).replaceWith(ul);
    });
    /* ② 탭: 제목(h2)이 있는 칸 */
    const targets = [];
    document.querySelectorAll("main .doc-sec, main > section[id]:not(#top):not(#info):not(#consult), main > section.section:not(.section--band)").forEach((el) => {
      const h = el.querySelector("h2"); if (!h || targets.some((t) => t.el === el)) return;
      if (!el.id) el.id = "sec-" + (targets.length + 1);
      targets.push({ el, label: h.textContent.replace(/\s+/g, " ").trim() });
    });
    /* ④ 맨 아래 상담 (없으면 만듦) */
    let consult = document.getElementById("consult") || document.querySelector("main > .section--band");
    const bid = document.documentElement.dataset.branch;
    if (!consult) {
      const list = bid && B[bid] ? [B[bid]] : Object.values(B);
      consult = document.createElement("section");
      consult.className = "section section--band"; consult.id = "consult";
      const UIx = window.UI;
      consult.innerHTML = `<div class="container consult"><div>
          <span class="eyebrow">상담 신청</span><h2 class="section-title">${bid && B[bid] ? esc(B[bid].name) + " <em>상담 신청</em>" : "고민만 들고 <em>오세요</em>"}</h2>
          <p class="section-lead">연락처만 남기시면 ${bid && B[bid] ? "" : "지점에서 "}바로 연락드립니다.</p>
          <div class="consult__calls">${UIx ? list.map((b) => UIx.calls(b.phones, b.name, bid ? b : undefined)).join("") + (bid && B[bid] ? "" : UIx.kakao(null, "call")) + UIx.replyNote() : ""}</div>
          <p class="consult__note">${bid && B[bid] ? esc(B[bid].address) + " · " : ""}운영 시간 · 평일 15:00부터, 주말 10:00부터</p></div>
        <div class="consult-form-slot"></div></div>`;
      document.getElementById("main").appendChild(consult);
      if (window.Consult) window.Consult.init(consult.querySelector(".consult-form-slot"), { branch: bid && B[bid] ? bid : null });
    } else if (!consult.id) consult.id = "consult";
    if (targets.length >= 2) {
      /* 탭 이름: '…' 로 자르지 않고 앞 두 낱말(최대 10자)로 짧게 */
      const short = (t) => { t = t.replace(/[.,!?]$/, ""); if (t.length <= 10) return t; const w = t.split(" "); let o = w[0]; for (let i = 1; i < w.length && (o + " " + w[i]).length <= 10; i++) o += " " + w[i]; return o; };
      const nav = document.createElement("nav"); nav.className = "lp-tabs"; nav.setAttribute("aria-label", "이 페이지 바로가기");
      nav.innerHTML = `<div class="container lp-tabs__inner">${targets.slice(0, 5).map((t) => `<a href="#${t.el.id}">${esc(short(t.label))}</a>`).join("")}<a class="is-cta" href="#consult">상담 신청</a></div>`;
      hero.after(nav);
      const tabs = [...nav.querySelectorAll("a")];
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) tabs.forEach((a) => a.classList.toggle("is-on", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
        targets.forEach((t) => io.observe(t.el)); io.observe(consult);
      }
    }
  }, 30));

  /* ---------- 장쌤 캐릭터 (2026-11-29): '고민만 들고 오세요' 상담 칸에 생각하는 장쌤 ---------- */
  document.addEventListener("DOMContentLoaded", () => setTimeout(function jangssam() {
    const base = window.PROD ? "/" : "";
    document.querySelectorAll(".section--band .consult > div:first-child").forEach((col) => {
      if (col.querySelector(".consult__char")) return;
      const h2 = col.querySelector("h2"); if (!h2) return;
      /* 제목 묶음(머리글 · 제목 · 설명)을 한 칸으로 모으고, 그 왼쪽에 생각하는 장쌤 */
      const head = document.createElement("div"); head.className = "consult__head";
      const txt = document.createElement("div");
      [...col.children].filter((el) => el === h2 || el.classList.contains("eyebrow") || (el.classList.contains("section-lead") && el.previousElementSibling === h2)).forEach((el) => txt.appendChild(el));
      head.innerHTML = `<figure class="consult__char"><img src="${base}assets/img/char/jangssam-think.webp" alt="생각하는 장쌤 캐릭터" width="600" height="791"></figure>`;
      head.appendChild(txt);
      col.prepend(head);
    });
  }, 80));

  /* ---------- 자주 묻는 질문: 처음엔 6개만, 나머지는 '질문 더 보기' (2026-11-29 UX) ---------- */
  document.addEventListener("DOMContentLoaded", () => setTimeout(function faqMore() {
    document.querySelectorAll(".faq-list").forEach((list) => {
      const run = () => {
        const items = [...list.children].filter((li) => li.classList.contains("faq-item"));
        const old = list.parentNode.querySelector(".faq-more"); if (old) old.remove();
        if (items.length <= 6 || list.dataset.open === "1") { items.forEach((li) => (li.hidden = false)); return; }
        items.forEach((li, i) => (li.hidden = i >= 6));
        const btn = document.createElement("button"); btn.type = "button"; btn.className = "btn btn--ghost faq-more";
        btn.textContent = `질문 ${items.length - 6}개 더 보기`;
        btn.addEventListener("click", () => { list.dataset.open = "1"; run(); });
        list.after(btn);
      };
      run();
      new MutationObserver(run).observe(list, { childList: true });   /* 검색하면 다시 계산 */
    });
  }, 120));

  /* 공개 사이트에서 신청서(접수 주소) 연결 전: '연락처만 남기시면' 문구를 전화 안내로 */
  document.addEventListener("DOMContentLoaded", () => setTimeout(() => {
    if (true || !window.PROD || (window.SITE && window.SITE.consultEndpoint)) return;
    document.querySelectorAll(".section--band .section-lead").forEach((p) => {
      if (/연락처만 남기시면/.test(p.textContent)) p.textContent = "전화 주시면 학년과 학교에 맞는 반과 시간을 바로 안내해 드립니다.";
    });
  }, 150));
})();

/* 2026-11-29 '#칸이름' 주소로 들어오면(예: 원장 인사말 보기 → about#greeting) 화면이 다 그려진 뒤 그 칸 시작으로 다시 맞춤.
   원인: 브라우저가 내용이 덜 그려졌을 때 위치를 계산해 부드럽게 내려가다가, 위쪽 내용이 늘어나 중간(편지 4번째 단락)에 멈췄음. */
(function () {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h || h.includes("=")) return;
  let user = false;
  ["wheel", "touchstart", "keydown"].forEach((e) => window.addEventListener(e, () => { user = true; }, { once: true, passive: true }));
  const go = () => { if (user) return; const el = document.getElementById(h); if (el) el.scrollIntoView({ behavior: "instant", block: "start" }); };
  const run = () => { go(); setTimeout(go, 350); setTimeout(go, 1200); };
  if (document.readyState === "complete") run(); else window.addEventListener("load", run);
})();

/* 2026-12-02 오류 5·7: 같은 페이지 칸 이동(#…) 버튼 정리
   - 이동할 칸이 이 페이지에 없으면: 상담 칸은 지점 홈(또는 본원)의 상담 칸으로 이동 (공지 상세 퀵메뉴 등)
   - 칸이 멀면(화면 3장 이상) 천천히 미끄러지지 않고 바로 이동 → 누르자마자 반응 */
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  const id = decodeURIComponent(a.getAttribute("href").slice(1));
  if (!id || id.includes("=")) return;
  const el = document.getElementById(id);
  if (!el) {
    if (id === "consult") {
      e.preventDefault();
      const bid = document.documentElement.dataset.branch;
      location.href = (window.PRETTY ? (bid ? "/" + bid + "/" : "/") : (bid ? bid + ".html" : "index.html")) + "#consult";
    }
    return;
  }
  const dist = Math.abs(el.getBoundingClientRect().top);
  if (dist > window.innerHeight * 3) {
    e.preventDefault();
    el.scrollIntoView({ behavior: "instant", block: "start" });
    try { history.pushState(null, "", "#" + id); } catch (err) {}
  }
}, true);

/* 2026-12-02 기출 분석 링크를 누른 곳 기억 (본원 메인 → 본원 모양 / 지점 페이지 → 그 지점 모양) */
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("a[href]");
  if (!a) return;
  const m = /(?:^|\/)school(?:\.html\?s=|\/)([a-z0-9-]+)/.exec(a.getAttribute("href") || "");
  if (!m) return;
  try {
    const o = JSON.parse(sessionStorage.getItem("jdd_school_from") || "{}");
    o[m[1]] = document.documentElement.dataset.branch || "main";
    sessionStorage.setItem("jdd_school_from", JSON.stringify(o));
  } catch (err) {}
}, true);
