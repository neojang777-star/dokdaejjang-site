/* =========================================================
   강사 개별 소개 페이지 — 통일 템플릿
   블록 순서: 프로필 → 수업 특징 → 개설 수업 → 주요 안내 → 경력 → 한마디 → 상담 CTA
   값이 비어 있는 블록은 자동으로 숨겨집니다.
   ========================================================= */
(function () {
  const S = window.SITE;
  const esc = window.esc;
  const main = document.getElementById("main");
  const id = new URLSearchParams(location.search).get("id");
  const t = S.teachers.find((x) => x.id === id && x.published);

  if (!t) {
    main.innerHTML = `
      <section class="t-hero"><div class="container">
        <h1 class="t-hero__name">강사 정보를 찾을 수 없습니다</h1>
        <p class="t-hero__line">주소가 바뀌었거나 비공개된 페이지입니다.</p>
        <div style="margin-top:2rem"><a class="btn btn--primary" href="index.html#teachers">강사 목록으로</a></div>
      </div></section>`;
    return;
  }

  document.title = `${t.name} 강사 | ${S.brand.full}`;

  const block = (title, html, cond) => cond ? `
    <section class="t-section"><div class="container">
      <h2 class="t-section__title">${title}</h2>${html}
    </div></section>` : "";

  main.innerHTML = `
    <section class="t-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="현재 위치"><a href="index.html">홈</a> / ${t.branch && window.BRANCHES[t.branch] ? `<a href="${t.branch}.html">${esc(window.BRANCHES[t.branch].name)}</a> / ` : ""}<a href="index.html#teachers">강사 소개</a> / ${esc(t.name)}</nav>
        <div class="t-hero__grid">
          ${window.UI.slotImg(t.photo, t.name + " 사진", "", "사진 · 강사 " + t.name)}
          <div>
            <div class="t-hero__role">${esc(t.role)}</div>
            <h1 class="t-hero__name">${esc(t.name)}</h1>
            <p class="t-hero__line">${esc(t.oneLine)}</p>
            <div class="tags">${(t.subjects || []).map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</div>
          </div>
        </div>
      </div>
    </section>

    ${block("수업 특징", `<div class="t-features">${(t.features || []).map((f) => `
      <div class="t-feature reveal"><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join("")}</div>`, t.features?.length)}

    ${block("개설 수업", `<table class="t-table">
      <thead><tr><th>수업</th><th>대상</th><th>시간</th></tr></thead>
      <tbody>${(t.classes || []).map((c) => `<tr><td><strong>${esc(c.name)}</strong></td><td>${esc(c.target)}</td><td>${esc(c.time)}</td></tr>`).join("")}</tbody>
    </table>`, t.classes?.length)}

    ${block("주요 안내", `<p class="t-notice">${esc(t.notice)}</p>`, t.notice)}

    ${block("경력", `<ul class="t-career">${(t.career || []).map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`, t.career?.length)}

    ${block("강사 한마디", `<p class="t-quote">${esc(t.message)}</p>`, t.message)}

    <div class="container">
      <div class="t-cta">
        <div><strong>${esc(t.name)} 강사 수업이 궁금하신가요?</strong><br><small>진단 평가와 함께 상담을 받아 보세요.</small></div>
        <a class="btn" href="${t.branch ? t.branch + ".html" : "index.html"}#consult">상담 신청</a>
      </div>
    </div>`;

  window.addEventListener("DOMContentLoaded", () => window.observeReveal && window.observeReveal());
  setTimeout(() => window.observeReveal && window.observeReveal(), 0);
})();
