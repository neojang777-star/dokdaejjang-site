/* 학교별 기출 분석 페이지 (school.html?s=학교코드)
   내용: data/schools.js · 지점/전화/교습비: data/branches.js, data/site.js */
(function () {
  const S = window.SITE, B = window.BRANCHES, SC = window.SCHOOLS || {}, esc = window.esc;
  const slug = window.pageParam("s", /\/school\/([^/]+)\/?$/) || Object.keys(SC)[0];
  const d = SC[slug];
  const main = document.getElementById("main");
  if (!d) {
    main.innerHTML = `<section class="p-hero"><div class="container"><h1 class="p-hero__title">학교 분석을 찾을 수 없습니다</h1><p class="p-hero__lead"><a class="more-link" href="index.html#schools">학교 목록으로</a></p></div></section>`;
    return;
  }
  const b = B[d.branch];
  /* 2026-11-29: 이 학교가 속한 지점 페이지처럼 (지점 색 · 그 지점 전화만) */
  if (b) { document.documentElement.dataset.branch = b.id; ["--bg-alt", "--band", "--hero-bg"].forEach((k) => document.documentElement.style.removeProperty(k)); }
  const lvName = { high: "고등부", mid: "중등부", elem: "초등부" }[d.level];
  const phones = b.phones.filter((p) => !p.for || p.for.includes(d.level));
  const fee = S.fees.filter((f) => (d.level === "high" ? f.k.startsWith("고등") : f.k === (d.level === "mid" ? "중등" : "초등")));
  document.title = `${d.title} | 장독대국어논술학원`;

  const others = [...(b.schools.high || []), ...(b.schools.mid || [])].filter((s) => s.url && window.UI.schoolSlug(s.url) !== slug);

  main.innerHTML = `
    <section class="p-hero">
      <div class="container">
        <p class="crumb"><a href="index.html">홈</a> › <a href="${b.id}.html">${esc(b.name)}</a> › <a href="${b.id}-schools.html">학교별 내신반</a> › ${esc(d.name)}</p>
        <span class="eyebrow">${esc(b.name)} · ${lvName} 내신반</span>
        <h1 class="p-hero__title">${esc(d.h1)}</h1>
        <p class="p-hero__lead">${window.boldMd(esc(d.lead))}</p>
        <div class="p-hero__cta">
          ${phones.map((p) => `<a class="btn btn--primary" href="${window.telHref(p.number)}">${esc(p.label)} ${esc(p.number)}</a>`).join("")}
          <a class="btn btn--ghost" href="${b.id}.html#consult">${esc(b.name)} 상담 신청</a>
        </div>
      </div>
    </section>
    <div class="container doc-layout">
      <article class="doc">
        ${window.UI.docSections(d.sec)}
      </article>
      <aside class="doc-side">
        <div class="doc-card">
          <h3>장독대 ${esc(d.name)} 내신반</h3>
          <dl>
            <div><dt>지점</dt><dd><a href="${b.id}.html">${esc(b.full)}</a></dd></div>
            <div><dt>주소</dt><dd>${esc(b.address)}</dd></div>
            <div><dt>상담 전화</dt><dd>${phones.map((p) => esc(p.number)).join(" · ")}</dd></div>
            <div><dt>교습비(월)</dt><dd>${fee.map((f) => `${esc(f.k)} ${esc(f.v.replace("월 ", ""))}`).join(" · ")}</dd></div>
            <div><dt>학원 등록번호</dt><dd>${esc(b.regNo)}</dd></div>
          </dl>
          <a class="btn btn--primary" href="${b.id}.html#consult">상담 신청</a>
          <a class="btn btn--ghost" href="${esc(b.place)}" target="_blank" rel="noopener">네이버 플레이스</a>
        </div>
        ${others.length ? `<div class="doc-card"><h3>${esc(b.name)} 다른 학교 분석</h3><div class="chips">${others.map((s) => { const h = window.UI.schoolHref(s); return `<a class="chip" href="${esc(h.href)}"${h.ext ? ' target="_blank" rel="noopener"' : ""}>${esc(s.name)}</a>`; }).join("")}</div></div>` : ""}
      </aside>
    </div>`;
  if (window.observeReveal) window.observeReveal(main);
})();
