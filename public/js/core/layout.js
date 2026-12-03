/* 모든 페이지 공통 틀: 브랜드 문구 채우기, 헤더 · 메뉴 · 지점 드롭다운, 하단 상담 바, 등장 효과 */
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
  const bar = document.querySelector(".mobile-bar");
  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-solid", y > 40);
    if (bar) bar.classList.toggle("is-visible", y > window.innerHeight * 0.5);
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

  /* 본원 메뉴 통일: 어느 페이지든 '지점 안내' 펼침 목록을 채우고, 상담 칸이 있는 페이지는 그 칸으로 */
  const nb = document.getElementById("nav-branches");
  if (nb && !nb.children.length && window.BRANCHES) nb.innerHTML = Object.keys(window.BRANCHES).map((id) => `<a href="${id}.html"><strong>${window.esc(window.BRANCHES[id].name)} 홈페이지 →</strong><small>${window.esc(window.BRANCHES[id].address)}</small></a>`).join("");
  const navCta = document.querySelector('.nav > a.btn[href$="#consult"]');
  if (navCta) setTimeout(() => { if (document.getElementById("consult")) navCta.setAttribute("href", "#consult"); }, 300);

  /* 지금 보고 있는 섹션 메뉴 강조 (맨 위 첫 화면에서는 아무것도 켜지 않음 — '수업 과정'이 켜져 보이던 문제) */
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
})();
