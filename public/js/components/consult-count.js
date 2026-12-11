/* 상담 칸 왼쪽, 운영 시간 아래: "상담 신청 현황 · 지금까지 N명 · 오늘 N명"
   - 지금까지 = site.js consult.count.base(학원 실제 상담 수) + 홈페이지 신청 수, 오늘 = 홈페이지 신청 수
   - 홈페이지 신청 수는 /api/consult-count (관리프로그램 DB). 못 받아 오면 '지금까지'만 base 로 보이고 '오늘'은 숨김
   - 화면에 보이면 0에서 숫자가 올라가고, 이 화면에서 신청이 접수되면 바로 +1 (consult.js 가 'consult:sent' 신호를 보냄)
   - 시안 확인용: 주소에 ?countDemo=1284,3 */
(function () {
  const fmt = (n) => Number(n).toLocaleString("ko-KR");
  const calm = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let data = null;
  const C = () => (window.SITE && window.SITE.consult && window.SITE.consult.count) || {};

  function roll(el, to, from = 0) {
    const id = (el._roll = (el._roll || 0) + 1);   /* 새로 올리면 이전 올라가기는 멈춤 */
    if (calm() || to === from) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = Math.min(1600, 500 + Math.abs(to - from) * 2);
    const step = (t) => {
      if (el._roll !== id) return;
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(from + (to - from) * e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function show(card) {
    if (!data) return;
    card.hidden = false;
    const go = () => card.querySelectorAll("[data-n]").forEach((el) => { if (data[el.dataset.n] != null) roll(el, data[el.dataset.n]); });
    if (!("IntersectionObserver" in window)) return go();
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); go(); } }, { threshold: 0.4 });
    io.observe(card);
  }
  function mount() {
    document.querySelectorAll(".section--band .consult > div:first-child").forEach((col) => {
      if (col.querySelector(".consult-count")) return;
      const card = document.createElement("div");
      card.className = "consult-count"; card.hidden = true; card.setAttribute("role", "status");
      const note = (C().note || "");
      card.innerHTML = `<p class="consult-count__head"><i class="live-dot" aria-hidden="true"></i>상담 신청 현황</p>
        <div class="consult-count__nums">
          <div class="consult-count__item"><small>지금까지</small><p><strong data-n="total">0</strong><em>명</em></p></div>
          <div class="consult-count__item consult-count__item--today"><small>오늘</small><p><strong data-n="today">0</strong><em>명</em></p></div>
        </div>${note ? `<p class="consult-count__note">${note}</p>` : ""}`;
      col.appendChild(card);
    });
  }
  async function load() {
    const demo = new URLSearchParams(location.search).get("countDemo");
    if (demo) { const [t, d] = demo.split(",").map(Number); data = { total: t || 0, today: d || 0 }; }
    else if (window.PROD) {
      try {
        const r = await fetch("/api/consult-count", { headers: { Accept: "application/json" } });
        const j = r.ok ? await r.json() : null;
        if (j && j.ok) data = { total: j.total, today: j.today };
      } catch (e) { /* 카드만 숨김 */ }
    }
    const base = Number(C().base) || 0;
    if (data) data.total += base;
    else if (base) data = { total: base, today: null };   /* DB 숫자를 못 받으면 '지금까지'만 */
    if (data) document.querySelectorAll(".consult-count").forEach((card) => {
      const t = card.querySelector(".consult-count__item--today"); if (t) t.hidden = data.today == null;
      show(card);
    });
  }
  document.addEventListener("consult:sent", () => {
    if (!data) return;
    data.total++; if (data.today != null) data.today++;
    document.querySelectorAll(".consult-count").forEach((card) => card.querySelectorAll("[data-n]").forEach((el) => {
      if (data[el.dataset.n] == null) return;
      roll(el, data[el.dataset.n], data[el.dataset.n] - 1);
      el.closest(".consult-count__item").classList.remove("is-bump"); void el.offsetWidth; el.closest(".consult-count__item").classList.add("is-bump");
    }));
  });
  document.addEventListener("DOMContentLoaded", () => setTimeout(() => { mount(); load(); }, 140));
})();
