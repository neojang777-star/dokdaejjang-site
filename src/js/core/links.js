/* 주소 · 링크 처리: 공개 주소 변환, 주소 값 읽기, 같은 페이지 칸 이동, 기출 분석 진입 지점 기억 */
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
    case "privacy": return "/privacy/" + hash;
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
  /* 미리보기 창이 주소의 ?부분을 떼어 버려도 #s=코드 · #id=코드 로 찾음 */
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

/* '#칸이름' 주소로 들어오면(예: 원장 인사말 보기 → about#greeting) 화면이 다 그려진 뒤 그 칸 시작으로 다시 맞춤.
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

/* 오류 5·7: 같은 페이지 칸 이동(#…) 버튼 정리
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

/* 기출 분석 링크를 누른 곳 기억 (본원 메인 → 본원 모양 / 지점 페이지 → 그 지점 모양) */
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
