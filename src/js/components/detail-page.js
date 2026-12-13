/* 상세 페이지 공통 형식: 큰 제목, 따라오는 탭, '한눈에 보기' 표 → 카드, 맨 아래 상담 칸 */
document.addEventListener("DOMContentLoaded", () => setTimeout(function detailPages() {
  const hero = document.querySelector("main > .p-hero");
  if (!hero || hero.dataset.detail === "off" || document.querySelector(".lp-tabs")) return;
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
  /* ② 탭: 제목(h2)이 있는 칸 (시험별로 나눠 보기에서 숨긴 칸은 빼고, 시험을 바꾸면 다시 만듦) */
  let n = 0;
  document.querySelectorAll("main .doc-sec").forEach((el) => { if (!el.id) el.id = "sec-" + (++n); });
  const findTargets = () => {
    const targets = [];
    document.querySelectorAll("main .doc-sec, main > section[id]:not(#top):not(#info):not(#consult), main > section.section:not(.section--band)").forEach((el) => {
      const h = el.querySelector("h2"); if (!h || el.closest("[hidden]") || targets.some((t) => t.el === el)) return;
      if (!el.id) el.id = "sec-" + (++n);
      targets.push({ el, label: h.textContent.replace(/\s+/g, " ").trim() });
    });
    return targets;
  };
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
        <p class="consult__note">${bid && B[bid] ? esc(B[bid].address) + " · " : ""}운영 시간 · 수~금 15:00부터, 토 · 일 10:00부터 (월 · 화 휴무)</p></div>
      <div class="consult-form-slot"></div></div>`;
    document.getElementById("main").appendChild(consult);
    if (window.Consult) window.Consult.init(consult.querySelector(".consult-form-slot"), { branch: bid && B[bid] ? bid : null });
  } else if (!consult.id) consult.id = "consult";
  let io;
  function buildTabs() {
    const targets = findTargets();
    document.querySelector(".lp-tabs")?.remove(); if (io) io.disconnect();
    if (targets.length < 2) return;
    /* 탭 이름: '…' 로 자르지 않고 앞 두 낱말(최대 10자)로 짧게 */
    const short = (t) => { t = t.replace(/[.,!?]$/, ""); if (t.length <= 10) return t; const w = t.split(" "); let o = w[0]; for (let i = 1; i < w.length && (o + " " + w[i]).length <= 10; i++) o += " " + w[i]; return o; };
    const nav = document.createElement("nav"); nav.className = "lp-tabs"; nav.setAttribute("aria-label", "이 페이지 바로가기");
    nav.innerHTML = `<div class="container lp-tabs__inner">${targets.slice(0, 5).map((t) => `<a href="#${t.el.id}">${esc(short(t.label))}</a>`).join("")}<a class="is-cta" href="#consult">상담 신청</a></div>`;
    hero.after(nav);
    const tabs = [...nav.querySelectorAll("a")];
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) tabs.forEach((a) => a.classList.toggle("is-on", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
      targets.forEach((t) => io.observe(t.el)); io.observe(consult);
    }
  }
  buildTabs();
  window.detailTabs = buildTabs;
}, 30));
