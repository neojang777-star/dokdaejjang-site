/* 학교별 기출 분석 페이지 (school.html?s=학교코드)
   내용: data/schools.js · 지점/전화/교습비: data/branches.js, data/site.js
   branch 가 "all" 인 항목(수능 분석 등 지점 공통)은 두 지점 안내를 함께 보여 줍니다. */
(function () {
  const S = window.SITE, B = window.BRANCHES, SC = window.SCHOOLS || {}, esc = window.esc;
  const slug = window.pageParam("s", /\/school\/([^/]+)\/?$/) || Object.keys(SC)[0];
  const d = SC[slug];
  const main = document.getElementById("main");
  if (!d) {
    /* 시험별로 나눠 보기: d.exams = [{ k, y, t, d, g }], 각 칸(sec)의 ex = 시험 k. ex 가 없는 칸(자주 묻는 질문)은 항상 아래에 보임 */
  const EX = d.exams || [], exKeys = EX.map((e) => e.k);
  const asked = new URLSearchParams(location.search).get("exam");
  let cur = exKeys.includes(asked) ? asked : exKeys[0];
  function examHtml() {
    if (EX.length < 2) return window.UI.docSections(d.sec);
    return `<div class="exam-switch" role="tablist" aria-label="시험 선택">
        <p class="exam-switch__head">시험을 골라 보세요</p>
        <div class="exam-switch__list">${EX.map((e, i) => `<button type="button" role="tab" class="exam-switch__btn" data-ex="${esc(e.k)}" aria-selected="${e.k === cur}">
          <span class="exam-switch__year">${esc(e.y)}${i === 0 ? ' <em>최신</em>' : ""}</span>
          <strong>${esc(e.t)}</strong>
          <span class="exam-switch__meta">${esc(e.d)} · ${esc(e.g)}</span></button>`).join("")}</div>
      </div>
      ${EX.map((e) => `<div class="exam-panel" role="tabpanel" data-ex="${esc(e.k)}"${e.k === cur ? "" : " hidden"}>${window.UI.docSections(d.sec.filter((x) => x.ex === e.k))}</div>`).join("")}
      ${window.UI.docSections(d.sec.filter((x) => !exKeys.includes(x.ex)))}`;
  }

  main.innerHTML = `<section class="p-hero"><div class="container"><h1 class="p-hero__title">학교 분석을 찾을 수 없습니다</h1><p class="p-hero__lead"><a class="more-link" href="index.html#schools">학교 목록으로</a></p></div></section>`;
    return;
  }
  const b = B[d.branch];   // 지점 공통 분석이면 없음
  /* 본원 메인에서 누르면 본원 모양, 지점 페이지에서 누르면 그 지점 모양
     (누른 곳은 js/core/links.js 가 sessionStorage 'jdd_school_from' 에 학교별로 남김 · 새로고침/뒤로가기도 유지) */
  let from = "main";
  try { from = (JSON.parse(sessionStorage.getItem("jdd_school_from") || "{}")[slug]) || "main"; } catch (e) {}
  const inBranch = b && from === b.id;
  if (inBranch) { document.documentElement.dataset.branch = b.id; ["--bg-alt", "--band", "--hero-bg"].forEach((k) => document.documentElement.style.removeProperty(k)); }
  else { delete document.documentElement.dataset.branch; }
  /* 지점에서 들어왔으면 머리글도 그 지점 메뉴로 (학교별 내신반에 불 켜짐) */
  if (inBranch) {
    const logo = document.querySelector(".header .logo"), nav = document.getElementById("nav");
    if (logo) {
      logo.setAttribute("href", b.id + ".html"); logo.setAttribute("aria-label", `장독대국어논술학원 ${b.name} 지점 홈`);
      if (!logo.querySelector(".logo__branch")) logo.insertAdjacentHTML("beforeend", `<span class="logo__branch" id="logo-branch">${esc(b.name)}</span>`);
    }
    if (nav) {
      nav.setAttribute("aria-label", "지점 메뉴");
      nav.innerHTML = `<a href="index.html" class="nav__main">본원 홈</a>
        <a href="${b.id}-courses.html" data-sub="courses">학년별 과정</a>
        <a href="${b.id}-schools.html" data-sub="schools" class="is-active" aria-current="page">학교별 내신반</a>
        <a href="${b.id}-fees.html" data-sub="fees">시간 · 교습비</a>
        <a href="${b.id}-notice.html" data-sub="notice">소식</a>
        <a href="${b.id}-location.html" data-sub="location">오시는 길</a>
        <a class="btn btn--primary" href="#consult">상담 신청</a>`;
    }
  }
  const lvName = { high: "고등부", mid: "중등부", elem: "초등부" }[d.level];
  const forLevel = (br) => br.phones.filter((p) => !p.for || p.for.includes(d.level));
  const phones = b ? forLevel(b) : Object.values(B).flatMap((br) => forLevel(br).map((p) => ({ ...p, label: `${br.name} ${p.label}`, branch: br })));
  const fee = S.fees.filter((f) => (d.level === "high" ? f.k.startsWith("고등") : f.k === (d.level === "mid" ? "중등" : "초등")));
  document.title = `${d.title || d.h1 || d.name} | ${S.brand.full}${b ? " " + b.name : ""}`;   // tools/build-site.py 의 제목 규칙과 같게

  const others = b
    ? [...(b.schools.high || []), ...(b.schools.mid || [])].filter((s) => s.url && window.UI.schoolSlug(s.url) !== slug)
    : Object.entries(SC).filter(([k, x]) => k !== slug && !B[x.branch]).map(([k, x]) => ({ name: x.name, url: `/school/${k}/` }));

  /* 시험별로 나눠 보기: d.exams = [{ k, y, t, d, g }], 각 칸(sec)의 ex = 시험 k. ex 가 없는 칸(자주 묻는 질문)은 항상 아래에 보임 */
  const EX = d.exams || [], exKeys = EX.map((e) => e.k);
  const asked = new URLSearchParams(location.search).get("exam");
  let cur = exKeys.includes(asked) ? asked : exKeys[0];
  function examHtml() {
    if (EX.length < 2) return window.UI.docSections(d.sec);
    return `<div class="exam-switch" role="tablist" aria-label="시험 선택">
        <p class="exam-switch__head">시험을 골라 보세요</p>
        <div class="exam-switch__list">${EX.map((e, i) => `<button type="button" role="tab" class="exam-switch__btn" data-ex="${esc(e.k)}" aria-selected="${e.k === cur}">
          <span class="exam-switch__year">${esc(e.y)}${i === 0 ? ' <em>최신</em>' : ""}</span>
          <strong>${esc(e.t)}</strong>
          <span class="exam-switch__meta">${esc(e.d)} · ${esc(e.g)}</span></button>`).join("")}</div>
      </div>
      ${EX.map((e) => `<div class="exam-panel" role="tabpanel" data-ex="${esc(e.k)}"${e.k === cur ? "" : " hidden"}>${window.UI.docSections(d.sec.filter((x) => x.ex === e.k))}</div>`).join("")}
      ${window.UI.docSections(d.sec.filter((x) => !exKeys.includes(x.ex)))}`;
  }

  main.innerHTML = `
    <section class="p-hero">
      <div class="container">
        <p class="crumb">${inBranch ? `<a href="index.html">본원 홈</a> › <a href="${b.id}.html">${esc(b.name)}</a> › <a href="${b.id}-schools.html">학교별 내신반</a>` : `<a href="index.html">홈</a> › <a href="index.html#schools">학교별 기출 분석</a>`} › ${esc(d.name)}</p>
        <span class="eyebrow">${b ? `${esc(b.name)} · ${lvName} 내신반` : `${lvName} · ${esc(d.name)} 분석`}</span>
        <h1 class="p-hero__title">${esc(d.h1)}</h1>
        <p class="p-hero__lead">${window.boldMd(esc(d.lead))}</p>
        <div class="p-hero__cta">
          ${phones.map((p) => `<a class="btn btn--primary" href="${window.telHref(p.number)}">${esc(p.label)} ${esc(p.number)}</a>`).join("")}
          <a class="btn btn--ghost" href="${b ? b.id + ".html" : ""}#consult">${b ? esc(b.name) + " " : ""}상담 신청</a>
        </div>
      </div>
    </section>
    <div class="container doc-layout">
      <article class="doc">
        ${examHtml()}
      </article>
      <aside class="doc-side">
        ${b ? `<div class="doc-card">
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
        </div>` : `<div class="doc-card">
          <h3>장독대 ${lvName} 국어</h3>
          <dl>
            ${phones.map((p) => `<div><dt><a href="${p.branch.id}.html">${esc(p.branch.name)}</a></dt><dd>${esc(p.number)}<br>${esc(p.branch.address)}</dd></div>`).join("")}
            <div><dt>교습비(월)</dt><dd>${fee.map((f) => `${esc(f.k)} ${esc(f.v.replace("월 ", ""))}`).join(" · ")}</dd></div>
          </dl>
          <a class="btn btn--primary" href="#consult">상담 신청</a>
        </div>`}
        ${others.length ? `<div class="doc-card"><h3>${b ? esc(b.name) + " 다른 학교 분석" : "다른 분석"}</h3><div class="chips">${others.map((s) => { const h = window.UI.schoolHref(s); return `<a class="chip" href="${esc(h.href)}"${h.ext ? ' target="_blank" rel="noopener"' : ""}>${esc(s.name)}</a>`; }).join("")}</div></div>` : ""}
      </aside>
    </div>`;
  if (window.observeReveal) window.observeReveal(main);
  main.querySelectorAll(".exam-switch__btn").forEach((btn) => btn.addEventListener("click", () => {
    cur = btn.dataset.ex;
    main.querySelectorAll(".exam-switch__btn").forEach((x) => x.setAttribute("aria-selected", String(x === btn)));
    main.querySelectorAll(".exam-panel").forEach((x) => { x.hidden = x.dataset.ex !== cur; x.querySelectorAll(".reveal").forEach((r) => r.classList.add("is-visible")); });
    const u = new URL(location.href); if (cur === exKeys[0]) u.searchParams.delete("exam"); else u.searchParams.set("exam", cur);
    history.replaceState(null, "", u);
    if (window.detailTabs) window.detailTabs();
    const sw = main.querySelector(".exam-switch"), top = sw.getBoundingClientRect().top;
    if (top < 0) window.scrollTo({ top: window.scrollY + top - 140, behavior: "smooth" });
  }));
})();
