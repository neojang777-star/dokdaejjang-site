/* =========================================================
   첫 화면 슬라이드 (메인 · 지점 공용)
   - 1장: 페이지에 미리 들어 있는 브랜드 화면 / 2장부터: 넘겨받은 소식 목록(news)
   - 손가락으로 밀기 / ← → 버튼 / 점 / 키보드 ← →
   - 넘김 간격: 검토 패널(또는 site.js review.slideSeconds). 0 이면 자동 넘김 없음
   - 키보드 포커스 · 멈춤 버튼 · 다른 탭이면 정지 (마우스를 올려도, 동작 줄이기 설정이어도 자동 넘김)
   사용: HeroSlider.init(소식목록)
   ========================================================= */
window.HeroSlider = { init(promos) {
  const esc = window.esc;
  const hero = document.getElementById("top");
  const track = document.getElementById("hero-track");
  if (!hero || !track) return;

  /* ---------- 홍보물 슬라이드 그리기 ---------- */
  const won = (x) => `${(x / 10000).toLocaleString("ko-KR")}만 원`;
  const visual = (v, p) => {
    if (!v) return "";
    /* 수강료 안내: 공지 카드뉴스(notice.html)와 같은 카드 2장(월 수강료 · 선납 혜택)을 겹쳐 보여 줌 */
    if (v.type === "tuition" && p.tuition) {
      const T = p.tuition, P = T.prepay || {}, u = P.until || "";
      return `
      <div class="pv-tc" data-tc>
        <div class="tc tc--pre pv-tc__back">
          <span class="tc__tag">재원생 선납 혜택</span>
          <p class="tc__date">~${Number(u.slice(5, 7))}월 ${Number(u.slice(8))}일</p>
          <h3 class="tc__title">2개월 이상 미리 내면<br><em>인상 전 회비 그대로</em></h3>
          <p class="pv-tc__note">1월분 포함 연속 선납 · 재원생 1회</p>
          <span class="tc__brand">장독대국어논술학원</span>
        </div>
        <div class="tc tc--fee pv-tc__front">
          <span class="tc__tag">${esc(T.from)}</span>
          <h3 class="tc__title">월 수강료</h3>
          <ul class="tc__fees">${T.rows.map((r) => `<li><span class="tc__k">${esc(r.k)}</span><span class="tc__old">${won(r.before)}</span><span class="tc__new">${won(r.after)}</span>${r.note ? `<small>${esc(r.note)}</small>` : ""}</li>`).join("")}</ul>
          <span class="tc__brand">장독대국어논술학원</span>
        </div>
        <div class="pv-tc__dots" aria-hidden="true"><i></i><i></i></div>
      </div>`;
    }
    if (v.type === "emblem") return `
      <div class="pv-emblem"><span class="pv-emblem__ring"></span>
        <span class="pv-emblem__seal">${window.ICONS.logo}</span>
        ${v.caption ? `<span class="pv-emblem__cap">${esc(v.caption)}</span>` : ""}</div>`;
    if (v.type === "number") return `
      <div class="pv-number">
        <div class="pv-number__big" aria-label="${esc(v.big)}${esc(v.unit)}">${esc(v.big)}<b aria-hidden="true">${esc(v.big)}</b><small>${esc(v.unit)}</small></div>
        <ol class="pv-number__steps">${(v.steps || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      </div>`;
    if (v.type === "photo") return `
      <figure class="pv-photo"><img src="${esc(v.img)}" alt="" onerror="this.remove()">
        ${v.sig ? `<img class="pv-photo__sig" src="${esc(v.sig)}" alt="">` : ""}</figure>`;
    if (v.type === "ticket") return `
      <div class="pv-ticket">
        <span class="pv-ticket__seal">${window.ICONS.logo}</span>
        <div class="pv-ticket__label">초대장</div>
        <div class="pv-ticket__date">${esc(v.date)}</div>
        <div class="pv-ticket__day">${esc(v.day)}</div>
        <div class="pv-ticket__cut"></div>
        <div class="pv-ticket__time">${esc(v.time)}</div>
      </div>`;
    return "";
  };
  (promos || []).forEach((p) => {
    const el = document.createElement("div");
    el.className = `hero__slide hero__slide--${p.theme || "dark"}`;
    el.dataset.theme = p.theme === "paper" ? "light" : "dark";
    el.setAttribute("role", "group");
    el.setAttribute("aria-roledescription", "slide");
    el.innerHTML = `
      <div class="container promo"><div class="promo__grid">
        <div class="promo__copy">
          <span class="promo__badge">${esc(p.badge)}</span>
          <h2 class="promo__title">${p.title.map((t) => `<span>${esc(t)}</span>`).join("")}</h2>
          <p class="promo__sub">${esc(p.sub)}</p>
          ${p.chips ? `<div class="promo__chips">${p.chips.map((c) => `<span>${esc(c)}</span>`).join("")}</div>` : ""}
          <dl class="promo__facts">${(p.facts || []).map((f) => `<div class="promo__fact"><dt>${esc(f.k)}</dt><dd>${window.exTag(esc(f.v))}</dd></div>`).join("")}</dl>
          <div class="promo__cta">
            ${p.cta ? `<a class="btn btn--primary" href="${esc(p.cta.href)}">${esc(p.cta.label)}</a>` : ""}
            ${p.more ? `<a class="btn btn--ghost" href="${esc(p.more.href)}">${esc(p.more.label)}</a>` : ""}
            ${p.note ? `<span class="promo__note">${esc(p.note)}</span>` : ""}
          </div>
        </div>
        <div class="promo__visual" aria-hidden="true">${visual(p.visual, p)}</div>
      </div></div>`;
    track.appendChild(el);
  });

  /* 휴대폰: 수강료 카드 2장은 한 장씩 자동으로 바꿔 보여 줌 (PC 는 2장 나란히) */
  track.querySelectorAll("[data-tc]").forEach((box) => {
    const cards = [box.querySelector(".pv-tc__front"), box.querySelector(".pv-tc__back")], dots = [...box.querySelectorAll(".pv-tc__dots i")];
    let k = 0;
    const show = () => { cards.forEach((c, i) => c.classList.toggle("is-on", i === k)); dots.forEach((d, i) => d.classList.toggle("is-on", i === k)); };
    show();
    setInterval(() => { if (window.matchMedia("(max-width: 600px)").matches && !document.hidden) { k = 1 - k; show(); } }, 3500);
  });

  const slides = [...track.children];
  const N = slides.length;
  slides.forEach((s, i) => s.setAttribute("aria-label", `${i + 1} / ${N}`));
  hero.classList.toggle("is-single", N <= 1);   /* 한 장뿐이면 01/01 · 멈춤 · 화살표 숨김 */

  /* ---------- 점 · 숫자 ---------- */
  const dots = document.getElementById("hero-dots");
  dots.innerHTML = slides.map((_, i) => `<button class="hero-ctrl__dot" type="button" role="tab" aria-label="${i + 1}번 슬라이드" aria-selected="${i === 0}"></button>`).join("");
  const dotEls = [...dots.children];
  const count = document.getElementById("hero-count");
  const header = document.querySelector(".header");
  const bar = document.getElementById("hero-progress");

  let cur = 0;
  function setActive(i) {
    cur = i;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === i));
    dotEls.forEach((d, k) => d.setAttribute("aria-selected", k === i));
    count.innerHTML = `<b>${String(i + 1).padStart(2, "0")}</b> / ${String(N).padStart(2, "0")}`;
    applyTone();
    restartBar();
    fitHeight();
  }
  /* 휴대폰: 슬라이드마다 내용 높이가 달라 짧은 슬라이드 아래가 비어 보이므로, 보이는 슬라이드 높이에 맞춤 */
  const phone = window.matchMedia("(max-width: 600px)");
  function fitHeight() {
    track.style.height = phone.matches && N > 1 ? slides[cur].offsetHeight + "px" : "";
  }
  phone.addEventListener("change", fitHeight);
  window.addEventListener("load", fitHeight);
  /* 슬라이드 밝기에 맞춰 헤더 · 조작부 글씨색 (브랜드 화면은 테마를 따름) */
  function applyTone() {
    const t = slides[cur].dataset.theme;
    const light = t === "light" || (t === "auto" && document.documentElement.dataset.theme !== "black");
    hero.classList.toggle("on-light", light);
    if (header) { header.classList.toggle("on-light", light); header.classList.toggle("on-dark", !light); }
  }
  const go = (i) => {
    const k = (i + N) % N;
    track.scrollTo({ left: slides[k].offsetLeft, behavior: reduced ? "auto" : "smooth" });
  };

  /* 지금 보이는 슬라이드 = 스크롤 위치로 계산 */
  let raf = 0;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== cur && i >= 0 && i < N) setActive(i);
    });
  }, { passive: true });

  document.getElementById("hero-prev").addEventListener("click", () => go(cur - 1));
  document.getElementById("hero-next").addEventListener("click", () => go(cur + 1));
  dotEls.forEach((d, i) => d.addEventListener("click", () => go(i)));
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
  });
  window.addEventListener("resize", () => { track.scrollTo({ left: slides[cur].offsetLeft, behavior: "auto" }); fitHeight(); });

  /* ---------- 자동 넘김 ---------- */
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const secs = () => Number(window.REVIEW ? window.REVIEW.get().slideSeconds : 3);
  let MS = secs() * 1000;
  let paused = MS <= 0, hover = false, started = false, barAnim = null, timer = 0;
  const pauseBtn = document.getElementById("hero-pause");
  function restartBar() {
    clearTimeout(timer);
    if (barAnim) barAnim.cancel();
    if (!started || paused || hover || N < 2) { bar.style.transform = "scaleX(0)"; return; }
    barAnim = bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: MS, easing: "linear", fill: "forwards" });
    timer = setTimeout(() => go(cur + 1), MS);
  }
  function setPaused(p) {
    paused = p;
    pauseBtn.textContent = p ? "▶" : "❚❚";
    pauseBtn.setAttribute("aria-label", p ? "자동 넘김 시작" : "자동 넘김 멈춤");
    restartBar();
  }
  pauseBtn.addEventListener("click", () => { if (MS > 0) setPaused(!paused); });
  /* 검토 패널에서 속도 · 테마가 바뀌면 바로 반영 */
  document.addEventListener("review:change", (e) => {
    if (e.detail.key === "slideSeconds") { MS = secs() * 1000; setPaused(MS <= 0); }
    if (e.detail.key === "theme") applyTone();
  });
  hero.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) { hover = true; restartBar(); } });
  hero.addEventListener("focusout", () => { hover = false; restartBar(); });
  document.addEventListener("visibilitychange", () => { hover = document.hidden; restartBar(); });

  /* 시작 화면이 끝난 뒤부터 자동 넘김 */
  const start = () => { started = true; setPaused(paused); };
  if (document.body.classList.contains("is-intro")) document.addEventListener("intro:done", () => setTimeout(start, 1200), { once: true });
  else setTimeout(start, 1200);

  setActive(0);
  setPaused(paused);
} };
