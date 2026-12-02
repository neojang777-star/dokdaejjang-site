/* 공지 · 소식 (notice.html) — 목록: notice.html, 지점: ?b=sajik|myeongji, 상세: ?id=소식ID
   내용은 data/site.js 의 news. until(마감일)이 지나면 settings.js 가 자동으로 '마감' 처리합니다. */
(function () {
  const S = window.SITE, B = window.BRANCHES, esc = window.esc, ex = window.exTag;
  const q = new URLSearchParams(location.search);
  const main = document.getElementById("main");
  const bName = (id) => (B[id] ? B[id].name : "전체 지점");
  const title = (n) => n.title.join(" ");
  const badge = (n) => `<span class="news-item__status${n.status === "마감" ? " is-closed" : ""}">${esc(n.status)}</span>`;

  const id = window.pageParam("id", /\/news\/([^/]+)\/?$/);
  if (id) {
    const n = S.news.find((x) => x.id === id);
    if (!n) { main.innerHTML = `<section class="p-hero"><div class="container"><h1 class="p-hero__title">소식을 찾을 수 없습니다</h1><p class="p-hero__lead"><a class="more-link" href="notice.html">목록으로</a></p></div></section>`; return; }
    document.title = `${title(n)} | 장독대국어논술학원`;
    const cta = n.branch && B[n.branch] ? { href: n.branch + ".html#consult", label: bName(n.branch) + " 상담 신청" } : { href: "index.html#consult", label: "상담 신청" };
    landing(n, cta); return;   /* 2026-11-29: 모든 소식 상세를 한 장 페이지 형식으로 */
    main.innerHTML = `
      <section class="p-hero">
        <div class="container">
          <p class="crumb"><a href="index.html">홈</a> › <a href="notice.html">공지 · 소식</a>${B[n.branch] ? ` › <a href="notice.html?b=${n.branch}">${esc(bName(n.branch))}</a>` : ""}</p>
          <div class="notice-badges">${badge(n)}<span class="chip">${esc(n.kind)}</span><span class="chip">${esc(bName(n.branch))}</span></div>
          <h1 class="p-hero__title">${esc(title(n))}</h1>
          <p class="p-hero__lead">${ex(esc(n.date))}${n.until ? ` · 마감 ${esc(n.until.replace(/-/g, "."))}` : ""}</p>
        </div>
      </section>
      <div class="container doc-layout">
        <article class="doc">
          ${n.note ? `<p class="todo">${esc(n.note)}</p>` : ""}
          ${n.status === "마감" ? `<p class="doc-note">마감된 안내입니다. 다음 일정은 상담으로 문의해 주세요.</p>` : ""}
          ${n.facts ? `<div class="tbl-wrap"><table class="tbl"><tbody>${n.facts.map((f) => `<tr><th scope="row">${esc(f.k)}</th><td>${ex(esc(f.v))}</td></tr>`).join("")}</tbody></table></div>` : ""}
          <section class="doc-sec">${(n.body || [n.sub]).map((p) => `<p>${ex(esc(p))}</p>`).join("")}</section>
          ${window.UI.slotImg(n.poster, title(n) + " 포스터", "notice-poster", "포스터 · news." + n.id + ".poster")}
          <p class="notice-actions">${n.form && n.status !== "마감" ? `<a class="btn btn--primary" href="${esc(n.form)}" target="_blank" rel="noopener">네이버 폼으로 신청하기</a>` : ""}${(n.phone ? [n.phone] : []).map((t) => `<a class="btn btn--ghost" href="${window.telHref(t)}">전화 신청 ${esc(t)}</a>`).join("")}<a class="btn ${n.form && n.status !== "마감" ? "btn--ghost" : "btn--primary"}" href="${cta.href}">${esc(cta.label)}</a><a class="btn btn--ghost" href="notice.html">목록으로</a></p>
        </article>
      </div>`;
    return;
  }

  /* ---------- 모집 안내 한 장 페이지 (2026-11-29, 이투스247 윈터스쿨 방식) ----------
     첫 화면(큰 제목) → 붙어 따라오는 탭 → 핵심 3가지 → 모집요강(원문) → 진행 순서 → 맨 아래 신청 */
  function landing(n, cta) {
    if (n.branch && B[n.branch]) {   /* 지점 모집이면 그 지점 색으로 */
      const h = document.documentElement, rv = window.REVIEW && window.REVIEW.get();
      h.dataset.branch = n.branch;
      ["--bg-alt", "--band", "--hero-bg"].forEach((k) => h.style.removeProperty(k));
      const id2 = rv && rv.accent2 && rv.accent2[n.branch];
      const c = window.ACCENT2 && window.ACCENT2.find((x) => x[0] === String(id2));
      if (c) h.style.setProperty("--accent2", c[2]);
    }
    const t = n.title || [];
    const open = n.form && n.status !== "마감";
    const btns = `${open ? `<a class="btn btn--primary btn--lg" href="${esc(n.form)}" target="_blank" rel="noopener">네이버 폼으로 신청</a>` : ""}${n.phone ? `<a class="btn btn--ghost btn--lg" href="${window.telHref(n.phone)}">${window.ICONS.phone}전화 신청 ${esc(n.phone)}</a>` : ""}`;
    main.innerHTML = `
      <section class="lp-hero">
        <div class="container lp-hero__inner">
          <div>
            <p class="crumb"><a href="index.html">홈</a> › <a href="notice.html">공지 · 소식</a> › ${esc(bName(n.branch))}</p>
            <div class="notice-badges">${badge(n)}<span class="chip chip--brand">${esc(bName(n.branch))} · ${esc(n.kind)}</span>${n.until ? `<span class="chip">마감 ${esc(n.until.slice(5).replace("-", "."))}</span>` : ""}</div>
            <h1 class="lp-title">${esc(t[0] || "")}${t[1] ? `<br><em>${esc(t[1])}</em>` : ""}</h1>
            ${n.sub ? `<p class="lp-sub">${esc(n.sub)}</p>` : ""}
            ${n.status === "마감" ? `<p class="doc-note" style="margin-top:1rem;display:inline-block">마감된 안내입니다. 다음 일정은 상담으로 문의해 주세요.</p>` : ""}
            <div class="hero__cta">${btns}</div>
          </div>
          ${n.poster ? `<figure class="lp-poster"><img src="${esc(n.poster)}" alt="${esc(title(n))} 포스터" onerror="this.parentNode.remove()"></figure>` : ""}
        </div>
      </section>
      <nav class="lp-tabs" aria-label="모집 안내 바로가기"><div class="container lp-tabs__inner">
        ${n.facts ? `<a href="#lp-key">한눈에</a>` : ""}<a href="#lp-guide">모집요강</a>${n.steps ? `<a href="#lp-steps">진행 순서</a>` : ""}<a class="is-cta" href="#lp-apply">${open ? "신청하기" : "상담 신청"}</a>
      </div></nav>
      ${n.facts ? `<section class="section lp-key" id="lp-key"><div class="container">
        <div class="section-head reveal"><span class="eyebrow">한눈에 보기</span><h2 class="section-title">꼭 알아야 할 <em>${n.facts.length}가지</em></h2></div>
        <ul class="lp-key__grid">${n.facts.map((f, i) => `<li class="reveal"><span class="lp-key__no">0${i + 1}</span><span class="lp-key__k">${esc(f.k)}</span><strong>${ex(esc(f.v))}</strong></li>`).join("")}</ul>
      </div></section>` : ""}
      <section class="section section--alt" id="lp-guide"><div class="container">
        <div class="section-head reveal"><span class="eyebrow">모집요강</span><h2 class="section-title">${esc(t[0] || "")} <em>자세히</em></h2></div>
        <div class="lp-guide reveal">${(n.body || [n.sub]).map((p) => `<p>${ex(esc(p))}</p>`).join("")}</div>
      </div></section>
      ${n.steps ? `<section class="section" id="lp-steps"><div class="container">
        <div class="section-head reveal"><span class="eyebrow">진행 순서</span><h2 class="section-title">신청부터 <em>개강</em>까지</h2></div>
        <ol class="lp-steps">${n.steps.map((s, i) => `<li class="reveal"><span class="lp-steps__no">STEP ${i + 1}</span><strong>${esc(s.t)}</strong><span>${esc(s.d)}</span></li>`).join("")}</ol>
      </div></section>` : ""}
      <section class="section section--band" id="lp-apply"><div class="container consult">
        <div class="reveal">
          <span class="eyebrow">신청하기</span>
          <h2 class="section-title" style="text-align:left">지금 <em>${open ? "신청" : "상담"}</em>하세요</h2>
          <p class="section-lead">${n.until ? `접수 마감 ${esc(n.until.replace(/-/g, "."))} · ` : ""}네이버 폼 또는 전화로 신청하거나, 연락처를 남기시면 연락드립니다.</p>
          <div class="hero__cta" style="margin-top:1.4rem">${btns}</div>
        </div>
        <div class="reveal" id="lp-form"></div>
      </div></section>`;
    if (window.Consult) window.Consult.init(document.getElementById("lp-form"), { branch: n.branch && B[n.branch] ? n.branch : null });
    if (window.observeReveal) window.observeReveal(main);
    /* 탭: 지금 보고 있는 칸 표시 */
    const tabs = [...main.querySelectorAll(".lp-tabs a")];
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) tabs.forEach((a) => a.classList.toggle("is-on", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
      tabs.forEach((a) => { const el = document.querySelector(a.getAttribute("href")); el && io.observe(el); });
    }
  }

  /* 2026-11-29: 지점 · 상태 · 종류 필터를 주소(?b= &s= &k=)에 남김 → 필터마다 따로 열리고 '뒤로 가기'로 되돌아감 */
  const readQ = () => { const u = new URLSearchParams(location.search); return { b: B[u.get("b")] ? u.get("b") : "all", s: u.get("s") || "all", k: u.get("k") || "all" }; };
  let { b: fb, s: fs, k: fk } = readQ();
  const kinds = [...new Set(S.news.map((n) => n.kind))];
  main.innerHTML = `
    <section class="p-hero">
      <div class="container">
        <p class="crumb"><a href="index.html">홈</a> › 공지 · 소식</p>
        <span class="eyebrow">주요 안내 · 공지</span>
        <h1 class="p-hero__title">공지 · 소식</h1>
        <p class="p-hero__lead">개강, 모집, 특강, 설명회 소식을 지점별로 모았습니다.</p>
      </div>
    </section>
    <section class="section section--tight">
      <div class="container">
        <div class="notice-tools">
          <div class="seg" role="group" aria-label="지점">${["all", ...Object.keys(B)].map((k) => `<button type="button" data-f="b" data-v="${k}" aria-pressed="${k === fb}">${k === "all" ? "전체" : esc(B[k].name)}</button>`).join("")}</div>
          <div class="seg" role="group" aria-label="상태">${[["all", "전체"], ["진행 중", "진행 중"], ["마감", "마감"]].map(([v, l]) => `<button type="button" data-f="s" data-v="${v}" aria-pressed="${v === fs}">${l}</button>`).join("")}</div>
          <div class="pills" role="group" aria-label="종류">${["all", ...kinds].map((k) => `<button class="pill" type="button" data-f="k" data-v="${esc(k)}" aria-pressed="${k === fk}">${k === "all" ? "전체" : esc(k)}</button>`).join("")}</div>
        </div>
        <ul class="notice-list" aria-live="polite"></ul>
      </div>
    </section>`;
  const list = main.querySelector(".notice-list");
  function render() {
    const items = S.news
      .filter((n) => fb === "all" || n.branch === fb || n.branch === "all")
      .filter((n) => fs === "all" || n.status === fs)
      .filter((n) => fk === "all" || n.kind === fk)
      .sort((a, b) => (a.status === "마감") - (b.status === "마감"));
    list.innerHTML = items.length ? items.map((n) => `
      <li><a class="notice-row" href="notice.html?id=${esc(n.id)}">
        ${badge(n)}
        <span class="notice-row__title">${esc(title(n))}${n.sub ? `<small>${esc(n.sub)}</small>` : ""}</span>
        <span class="notice-row__meta">${esc(n.kind)} · ${esc(bName(n.branch))} · ${ex(esc(n.date))}</span>
      </a></li>`).join("") : `<li class="notice-empty">해당하는 소식이 없습니다.</li>`;
  }
  main.querySelectorAll("[data-f]").forEach((btn) => btn.addEventListener("click", () => {
    main.querySelectorAll(`[data-f="${btn.dataset.f}"]`).forEach((x) => x.setAttribute("aria-pressed", x === btn));
    if (btn.dataset.f === "b") fb = btn.dataset.v; else if (btn.dataset.f === "s") fs = btn.dataset.v; else fk = btn.dataset.v;
    const u = new URLSearchParams(); if (fb !== "all") u.set("b", fb); if (fs !== "all") u.set("s", fs); if (fk !== "all") u.set("k", fk);
    history.pushState({ fb, fs, fk }, "", location.pathname + (u.toString() ? "?" + u : ""));
    render();
  }));
  /* 뒤로 · 앞으로 가기: 주소에 맞춰 필터 되돌리기 */
  window.addEventListener("popstate", () => {
    ({ b: fb, s: fs, k: fk } = readQ());
    main.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === { b: fb, s: fs, k: fk }[x.dataset.f])));
    render();
  });
  render();
})();
