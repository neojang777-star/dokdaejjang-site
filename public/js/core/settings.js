/* =========================================================
   시안 설정 (테마 · 인트로 · 슬라이드 속도 · 움직임 · 실적 표시 · 슬롯 표시)
   - 기본값: data/site.js 의 review
   - 원장님 검토 패널에서 바꾼 값은 이 브라우저에만 저장됩니다 (다른 사람에게는 기본값).
   - <head> 안에서 data/site.js 바로 다음에 불러와야 화면이 깜빡이지 않습니다.
   ========================================================= */
/* =========================================================
   관리 화면(admin.html) 임시저장 적용
   - 관리 화면에서 고친 내용은 이 브라우저(localStorage "jdd_admin_draft")에만 저장되고,
     같은 브라우저로 홈페이지를 열면 고친 내용으로 보입니다(다른 방문자에게는 원래 내용).
   - 데이터 파일이 그 사이 바뀌었으면(내려받아 반영했거나 개발자가 고침) 옛 임시저장은 적용하지 않습니다.
   ========================================================= */
(function () {
  const KEY = "jdd_admin_draft", NAMES = ["SITE", "BRANCHES", "BRANCH_PAGES", "SCHOOLS", "ABOUT"];
  const hash = (o) => { if (o == null) return ""; const s = JSON.stringify(o); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + "-" + s.length.toString(36); };
  const base = {}; NAMES.forEach((n) => { base[n] = hash(window[n]); });
  const original = {}; NAMES.forEach((n) => { if (window[n] != null) original[n] = JSON.parse(JSON.stringify(window[n])); });
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
  const applied = [], skipped = [];
  if (d && d.data) NAMES.forEach((n) => {
    if (d.data[n] == null || window[n] == null) return;
    if (d.base && d.base[n] === base[n]) { window[n] = d.data[n]; applied.push(n); } else skipped.push(n);
  });
  window.DRAFT = {
    NAMES, base, applied, skipped, at: d && d.at, hash,
    original: () => JSON.parse(JSON.stringify(original)),
    save(data) {
      const o = { at: new Date().toISOString(), base, data: {} };
      NAMES.forEach((n) => { if (data[n] != null) o.data[n] = data[n]; });
      try { localStorage.setItem(KEY, JSON.stringify(o)); this.at = o.at; return true; } catch (e) { return false; }
    },
    clear() { try { localStorage.removeItem(KEY); } catch (e) {} },
  };
  /* 링크 · 이미지 주소 안전 검사: http(s) · 전화 · 메일 · 내부 주소만 허용 (javascript: · data: 등은 비움) */
  const SAFE = /^(https?:\/\/|tel:|mailto:|#|\/(?!\/)|\.{0,2}\/?[\w가-힣%.-]+(\/[\w가-힣%.-]*)*(\.html|\.webp|\.png|\.jpe?g|\.svg|\.gif)?([?#][^\s"'<>]*)?$)/i;
  window.safeUrl = (u) => (typeof u !== "string" || !u ? "" : (/^\s*(javascript|data|vbscript|file):/i.test(u) || !SAFE.test(u.trim()) ? "" : u.trim()));
  const URL_KEY = /(url|href|form|place|kakao|blog|instagram|youtube|img|poster|photo|endpoint)$/i;
  const clean = (o) => {
    if (Array.isArray(o)) { o.forEach(clean); return; }
    if (!o || typeof o !== "object") return;
    Object.keys(o).forEach((k) => {
      const v = o[k];
      if (typeof v === "string" && URL_KEY.test(k) && !/^\[예시\]/.test(v)) { const c = window.safeUrl(v); if (c !== v.trim()) o[k] = c; }
      else if (v && typeof v === "object") clean(v);
    });
  };
  NAMES.forEach((n) => clean(window[n]));

  /* 공개용 빌드 설정 (tools/build-site.py 가 window.PROD, window.RSS_BLOG 를 넣음) */
  if (window.PROD && window.SITE) {
    window.SITE.review = Object.assign({}, window.SITE.review, { panel: false });
    window.SITE.news = (window.SITE.news || []).filter((n) => !n.demo);
    /* 공개 화면에는 [예시] · [확인 필요] 임시 내용을 내보내지 않습니다.
       관리 화면에서 실제 내용을 넣으면 그때부터 자동으로 보입니다. */
    const S = window.SITE, BR = window.BRANCHES || {};
    /* 공개 주소는 /sajik/ 처럼 폴더 모양이라, 데이터 속 'assets/…' 사진 경로를 '/assets/…' 로 바꿉니다 */
    const abs = (o) => { if (!o || typeof o !== "object") return; for (const k in o) { const v = o[k]; if (typeof v === "string" && /^assets\//.test(v)) o[k] = "/" + v; else if (v && typeof v === "object") abs(v); } };
    abs(S); abs(BR);
    const isEx = (v) => /\[예시\]|\[확인 필요/.test(typeof v === "string" ? v : JSON.stringify(v || ""));
    const okFaq = (f) => !isEx(f) && !(f.confirm && !f.short);
    S.faq = (S.faq || []).filter(okFaq);
    S.teachers = (S.teachers || []).filter((t) => !isEx(t));
    if (S.brand && isEx(S.brand.kakao)) S.brand.kakao = "";
    if (S.consult && isEx(S.consult.replyTime)) S.consult.replyTime = "";
    Object.values(BR).forEach((b) => {
      if (isEx(b.kakao)) b.kakao = "";
      if (b.timetable && isEx(b.timetable.cells)) b.timetable = null;
      if (b.faq) b.faq = b.faq.filter(okFaq);
      (b.divisions || []).forEach((d) => { if (isEx(d.floor)) d.floor = ""; });
    });
  }
  if (window.RSS_BLOG && window.SITE) window.SITE.blog = window.RSS_BLOG;
})();

/* ---------- 두 번째 포인트 색 후보 20가지 ----------
   1순위 바탕 = 베이지 · 주요 포인트 = 장독 주황 · 두 번째 포인트 = 아래에서 하나 · 나머지 = 검정(먹색)
   두 번째 포인트는 작은 이름표(섹션 머리글 · 과정 이름 · 학교 태그 · '자세히 보기' 링크 · 표 머리)에 쓰입니다.
   확정하면 data/site.js 의 review.accent2 에 번호를 적으세요. */
window.ACCENT2 = [
  ["01", "먹남색", "#1f3a5f"], ["02", "쪽빛", "#2b4c7e"], ["03", "하늘남", "#1d5f8a"], ["04", "청록", "#0e6464"],
  ["05", "비취", "#1f6f61"], ["06", "솔잎", "#2f6b45"], ["07", "짙은 초록", "#2f5236"], ["08", "올리브", "#56622b"],
  ["09", "이끼", "#4a6040"], ["10", "겨자", "#80600c"], ["11", "고동", "#6b3e26"], ["12", "밤색", "#5c3a2e"],
  ["13", "대추", "#8b1e2d"], ["14", "고추장 빨강", "#b1000a"], ["15", "진달래", "#a3304f"], ["16", "자주", "#6d2b54"],
  ["17", "가지", "#4b2e5e"], ["18", "먹청", "#26414b"], ["19", "회청", "#465868"], ["20", "먹회색", "#4a4440"],
  ["21", "연주황 (사직본원)", "#f07f32"]
];
/* ---------- 바탕색 후보 30가지 — 베이지만이 아니라 여러 계열 ----------
   확정하면 data/site.js 의 review.bg 에 번호를 적으세요. 27 = 지금 베이지 (비교용) */
window.BG30 = [
  ["01", "순백", "#ffffff"], ["02", "연회색", "#f2f3f5"], ["03", "은회색", "#e4e7eb"], ["04", "하늘", "#e6f2fb"], ["05", "맑은 하늘", "#d3eaf8"],
  ["06", "연파랑", "#e0e8ff"], ["07", "쪽빛 연하게", "#d9dff2"], ["08", "라벤더", "#eee8fb"], ["09", "연보라", "#e4dbf4"], ["10", "연분홍", "#fde9f0"],
  ["11", "벚꽃", "#fbdce4"], ["12", "산호", "#ffe4dc"], ["13", "연살구", "#ffeadb"], ["14", "연노랑", "#fff7d6"], ["15", "레몬", "#fbf2c2"],
  ["16", "연두", "#eef7dc"], ["17", "연녹", "#dff1de"], ["18", "민트", "#dcf3eb"], ["19", "청록", "#d5ecea"], ["20", "세이지", "#e3eade"],
  ["21", "올리브", "#e9ead3"], ["22", "청자", "#dbe9e5"], ["23", "회청", "#e1e7ed"], ["24", "남색 회", "#d9e0ea"], ["25", "웜그레이", "#ece8e5"],
  ["26", "연자주", "#f0e2eb"], ["27", "베이지 (지금)", "#f8f2e9"], ["28", "카키", "#e7e3d1"], ["29", "연대추", "#f3dedb"], ["30", "겨자", "#f5e8bd"],
  ["31", "순백 + 연살구 칸", "#ffffff"]   /* 기본: 흰 바탕 + 번갈아 칸만 연살구  */
];
(function () {
  const KEY = "jdd_review";
  const base = Object.assign({ theme: "beige", bg: "31", accent2: { main: "11", sajik: "21", myeongji: "01" }, introEffect: 1, introIntensity: "soft", slideSeconds: 3, motion: "normal", showResults: true, showSlots: false, panel: true },
    (window.SITE && window.SITE.review) || {});
  let saved = {};
  if (base.panel) { try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {} }
  /* 색은 확정: 예전에 검토 패널에서 눌러 저장된 바탕색 · 포인트색 · 테마는 쓰지 않음 */
  delete saved.bg; delete saved.accent2; delete saved.theme;
  const s = Object.assign({}, base, saved);
  /* 두 번째 포인트 색은 사이트마다 따로 (본원 main · 사직본원 sajik · 명지분원 myeongji) */
  const A2_DEF = { main: "11", sajik: "21", myeongji: "01" };
  const baseA2 = typeof base.accent2 === "object" ? base.accent2 : {};
  s.accent2 = Object.assign({}, A2_DEF, baseA2, typeof saved.accent2 === "object" ? saved.accent2 : {});
  window.SITE_KEY = document.documentElement.dataset.branch || "main";

  function apply() {
    const h = document.documentElement;
    h.dataset.theme = "beige";   /* 블랙 테마는 의견으로 사용 안 함 */
    const a2 = (window.ACCENT2.find((c) => c[0] === String(s.accent2[window.SITE_KEY])) || window.ACCENT2[0])[2];
    h.style.setProperty("--accent2", a2);
    /* 바탕색: 한 가지 색에서 번갈아 칸 · 띠 · 첫 화면 · 머리 띠 색을 만듭니다 */
    const bg = (window.BG30.find((c) => c[0] === String(s.bg)) || window.BG30[30])[2];
    const peach = String(s.bg) === "31";   /* 31 = 흰 바탕 + 번갈아 칸 연살구 */
    const mix = (pct, other) => `color-mix(in srgb, ${bg} ${100 - pct}%, ${other})`;
    const set = (k, v) => h.style.setProperty(k, v);
    set("--bg", bg); set("--base-alt", peach ? "#fff4ec" : mix(5, "#5a4a40")); set("--base-band", peach ? "#ffe9da" : mix(10, "#5a4a40"));
    const isBranch = !!h.dataset.branch;   /* 지점 페이지는 accent2.css 에서 지점 색을 섞어 만듭니다 */
    if (!isBranch) { set("--bg-alt", "var(--base-alt)"); set("--band", "var(--base-band)"); }
    set("--surface", mix(65, "#ffffff")); set("--surface-2", peach ? "#fff6f0" : mix(3, "#5a4a40"));
    if (!isBranch) set("--hero-bg", `radial-gradient(70% 60% at 82% 28%, rgba(233, 85, 3, 0.13), transparent 70%), linear-gradient(180deg, ${mix(50, "#ffffff")} 0%, ${peach ? "#fff0e4" : mix(6, "#5a4a40")} 100%)`);
    set("--header-solid", `color-mix(in srgb, ${bg} 94%, transparent)`);
    h.dataset.motion = s.motion;
    h.classList.toggle("hide-results", !s.showResults);
    h.classList.toggle("show-slots", !!s.showSlots);
  }
  apply();

  /* ---------- 소식: 마감일(없으면 마지막 일정 날짜)이 지나면 자동으로 '마감' — js/core/news-status.js ---------- */
  /* 공개 대기(hold: true) 소식 · 교습비 변경은 화면에 내보내지 않음 */
  if (window.SITE) {
    /* show: { from, to } 가 있으면 그 기간(한국 날짜)에만 보임 — 예: 휴무 안내는 첫날 나오고 끝난 다음 날 사라짐 */
    const kst = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
    window.SITE.news = (window.SITE.news || []).filter((n) => !n.hold && (!n.show || ((!n.show.from || kst >= n.show.from) && (!n.show.to || kst <= n.show.to))));
    if (window.SITE.feesNext && window.SITE.feesNext.hold) window.SITE.feesNext = null;
  }
  if (window.SITE && window.SITE.news && window.NewsStatus) {
    window.NewsStatus.apply(window.SITE.news, window.NewsStatus.ymd(new Date()));
  }

  /* ---------- 교습비: feesNext.from(한국 날짜)부터 새 금액으로 ---------- */
  const F = window.SITE && window.SITE.feesNext;
  if (F && F.from && F.rows) {
    const kst = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
    if (kst >= F.from) { window.SITE.fees = F.rows; window.SITE.feesNext = null; }
  }

  /* ---------- 내용 입력 화면(content.html)에서 고친 내용 덮어쓰기 ---------- */
  const CK = "jdd_content";
  const S = window.SITE, B = window.BRANCHES || {};
  const confirmFaq = S ? S.faq.filter((f) => f.id && f.confirm) : [];
  const defaults = S ? {
    replyTime: S.consult.replyTime, kakao: S.brand.kakao,
    faq: Object.fromEntries(confirmFaq.map((f) => [f.id, { short: f.short || "", long: f.long || "" }])),
    branches: Object.fromEntries(Object.keys(B).map((id) => [id, { kakao: B[id].kakao || "", cells: Object.assign({}, B[id].timetable && B[id].timetable.cells) }])),
  } : {};
  let content = {};
  if (base.panel) { try { content = JSON.parse(localStorage.getItem(CK) || "{}"); } catch (e) {} }
  function applyContent(c) {
    if (!S) return;
    if (c.replyTime != null) S.consult.replyTime = c.replyTime;
    if (c.kakao != null) S.brand.kakao = c.kakao;
    if (c.faq) S.faq.forEach((f) => { const o = f.id && c.faq[f.id]; if (o) { if (o.short != null) f.short = o.short; if (o.long != null) f.long = o.long; } });
    if (c.branches) Object.keys(c.branches).forEach((id) => {
      const o = c.branches[id]; if (!B[id]) return;
      if (o.kakao != null) B[id].kakao = o.kakao;
      if (o.cells && B[id].timetable) B[id].timetable.cells = Object.assign({}, B[id].timetable.cells, o.cells);
    });
  }
  applyContent(content);
  window.CONTENT = {
    defaults: () => JSON.parse(JSON.stringify(defaults)),
    get: () => content,
    save(c) { content = c; try { localStorage.setItem(CK, JSON.stringify(c)); return true; } catch (e) { return false; } },
    clear() { content = {}; try { localStorage.removeItem(CK); } catch (e) {} },
  };

  window.REVIEW = {
    get: () => s,
    defaults: () => Object.assign({}, base),
    set(k, v) {
      s[k] = v;
      try { const o = JSON.parse(localStorage.getItem(KEY) || "{}"); o[k] = v; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
      apply();
      document.dispatchEvent(new CustomEvent("review:change", { detail: { key: k, value: v } }));
    },
    reset() { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); },
  };
})();
