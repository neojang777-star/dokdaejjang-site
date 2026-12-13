/* 학원 소개 · 대표원장 인사말 (about.html) — 내용은 data/about.js, 원장 사진·경력은 data/site.js principal */
(function () {
  const A = window.ABOUT, S = window.SITE, P = S.principal, esc = window.esc, UI = window.UI;
  const main = document.getElementById("main");
  const t = (v) => window.boldMd(esc(v));
  main.innerHTML = `
    <section class="p-hero">
      <div class="container">
        <p class="crumb"><a href="index.html">홈</a> › 학원 소개</p>
        <span class="eyebrow">${esc(A.slogan)}</span>
        <h1 class="p-hero__title p-hero__title--long">${esc(A.h1)}</h1>
        <div class="p-hero__cta"><a class="btn btn--primary" href="index.html#consult">상담 신청</a><a class="btn btn--ghost" href="#greeting">대표원장 인사말</a></div>
      </div>
    </section>
    <div class="container doc-layout doc-layout--wide">
      <article class="doc">${UI.docSections(A.sec)}</article>
    </div>
    <section class="section section--alt" id="greeting">
      <div class="container">
        <div class="greeting">
          <div class="greeting__side reveal">
            ${UI.slotImg(P.img, P.role + " " + P.name, "greeting__photo", "사진 · principal.img")}
            <p class="greeting__role">${esc(A.greeting.role)}</p>
            <ul class="greeting__career">${P.career.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
          </div>
          <div class="greeting__letter doc reveal">
            <h2 class="section-title">${esc(A.greeting.h)}</h2>
            ${A.greeting.key ? `<div class="greeting__key">
              <p class="greeting__hello">${esc(A.greeting.key.hello)}</p>
              <blockquote class="greeting__quote">${esc(A.greeting.key.quote)}</blockquote>
              <ol class="greeting__points">${A.greeting.key.points.map(([h, x]) => `<li><strong>${esc(h)}</strong><span>${esc(x)}</span></li>`).join("")}</ol>
              <p class="greeting__close">${esc(A.greeting.key.close)}</p>
            </div>` : ""}
            <details class="greeting__full" open><summary>인사말 전문 보기</summary>
            ${A.greeting.letter.map(UI.docBlock).join("")}
            </details>
            <p class="sig-line sig-line--about"><span class="greeting__sign">${t(A.greeting.sign)}</span>${window.sigSVG(P.role + " " + P.name + " 서명")}</p>
          </div>
        </div>
      </div>
    </section>
    <section class="section section--band" id="consult">
      <div class="container consult">
        <div>
          <span class="eyebrow">상담 신청</span>
          <h2 class="section-title">고민만 들고 <em>오세요</em></h2>
          <p class="section-lead">연락처만 남기시면 지점에서 바로 연락드립니다.</p>
          <div class="consult__calls" id="consult-calls"></div>
          <p class="consult__note">운영 시간 · 수~금 15:00부터, 토 · 일 10:00부터 (월 · 화 휴무)</p>
        </div>
        <div id="consult-form"></div>
      </div>
    </section>`;
  /* 메인과 같은 상담 칸 (두 지점 번호 + 신청서) */
  const BB = window.BRANCHES;
  document.getElementById("consult-calls").innerHTML = Object.keys(BB).map((id) => UI.calls(BB[id].phones, BB[id].name)).join("") + UI.kakao(null, "call") + UI.replyNote();
  if (window.Consult) window.Consult.init(document.getElementById("consult-form"), {});
  /* 휴대폰: 인사말은 핵심 문구만 보이고 전문은 접어 둠 / PC: 전문 펼침 */
  const fullG = document.querySelector(".greeting__full");
  const mqG = window.matchMedia("(max-width: 760px)");
  const syncG = () => { if (fullG) fullG.open = !mqG.matches; };
  syncG(); if (mqG.addEventListener) mqG.addEventListener("change", syncG);
  if (window.observeReveal) window.observeReveal(main);
})();
