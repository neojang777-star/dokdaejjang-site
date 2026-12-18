/* =========================================================
   지점 홈페이지 그리기 (sajik.html · myeongji.html 공용)
   지점은 <html data-branch="sajik"> 또는 주소의 ?b=sajik 로 정해집니다.
   순서: 첫 화면(지점 소개 + 지점 소식) → 지점 정보 → 학년별 과정 → 학교별 기출
        → 시간·교습비 → 원장 소개 → 공간 → 소식·블로그 → 오시는 길 → 질문 → 상담
   ========================================================= */
(function () {
  const S = window.SITE, BR = window.BRANCHES, UI = window.UI, I = window.ICONS;
  const esc = window.esc, $ = (s) => document.querySelector(s);
  const sub = document.documentElement.dataset.sub || "home";      // home 또는 하위 페이지 id (data/branches.js BRANCH_PAGES)
  const has = (s) => !!document.querySelector(s);                  // 이 페이지에 있는 섹션만 그림
  const id = new URLSearchParams(location.search).get("b") || document.documentElement.dataset.branch;
  const b = BR[id] || BR[Object.keys(BR)[0]];
  const others = Object.keys(BR).filter((k) => k !== b.id);
  if (sub === "home") document.title = `${b.full} | ${b.area} 국어학원, 초중고 내신·수능·논술`;
  document.querySelectorAll("#nav [data-sub]").forEach((a) => { if (a.dataset.sub === sub) a.setAttribute("aria-current", "page"); });

  /* ---------- 헤더 ---------- */
  $("#logo-branch").textContent = b.name;
  if (has("#branch-switch")) $("#branch-switch").innerHTML = Object.keys(BR).map((k) => `<a href="${sub === "home" ? k : k + "-" + sub}.html"${k === b.id ? ' aria-current="page"' : ""}>${esc(BR[k].name)}</a>`).join("") + `<a href="index.html">본원</a>`;

  /* ---------- 첫 화면 (지점 홈) / 하위 페이지 머리 ---------- */
  const ctaHTML = b.phones.map((p) => `<a class="btn btn--primary" href="${window.telHref(p.number)}">${I.phone}${esc(p.label)} ${esc(p.number)}</a>`).join("")
    + (UI.kakaoUrl(b) ? `<a class="btn btn--ghost" href="${esc(UI.kakaoUrl(b))}" target="_blank" rel="noopener">${I.kakao}카카오톡 상담</a>` : "")
    + `<a class="btn btn--ghost" href="${esc(b.place)}" target="_blank" rel="noopener">${I.map}네이버 플레이스</a>`;
  if (has("#sub-cta")) $("#sub-cta").innerHTML = ctaHTML;
  if (has("#b-area")) {
  $("#b-area").textContent = b.area;
  $("#b-eyebrow").textContent = b.tagline;
  $("#b-title").innerHTML = `장독대 <em>${esc(b.name)}</em>`;
  /* 첫 화면은 핵심만: 긴 소개문 대신 학년별 핵심 3가지를 크게 — 원문 b.lead 는 data 에 그대로 */
  $("#b-lead").innerHTML = `<span class="b-hero__chips">${b.divisions.map((d) => { const c = (S.courses || []).find((x) => x.id === d.course); return `<span><b>${esc(d.name)}</b>${c ? esc(c.title) : ""}</span>`; }).join("")}</span>`;
  /* 랜딩: 상담 신청을 맨 앞에, 그다음 전화 · 카카오 · 플레이스 */
  if (b.heroImg && has("#b-photo")) {   /* 지점 첫 화면 사진 (data/branches.js heroImg) */
    $("#b-photo").innerHTML = `<img src="${esc(b.heroImg)}" alt="${esc(b.full)}" onerror="this.parentNode.hidden=true">`;
    $("#b-photo").hidden = false; $("#b-photo").closest(".b-hero").classList.add("has-photo");
  }
  /* 첫 화면은 단순하게: 상담 신청 + 전화만 (카카오 · 플레이스 · 교습비는 바로 아래 정보 줄과 오시는 길에 있음) */
  /* UX: 주 버튼은 하나(상담 신청), 전화는 그 아래 한 줄 글자 링크로 */
  $("#b-cta").innerHTML = `<a class="btn btn--primary btn--lg" href="#consult">${esc(b.name)} 상담 신청</a>`
    + `<p class="b-hero__tel">${I.phone}${b.phones.map((p) => `<a href="${window.telHref(p.number)}"><span>${esc(p.label.replace(" 상담", ""))}</span> ${esc(p.number)}</a>`).join("<i>·</i>")}</p>`;
  const nSch = (b.schools.high || []).length + (b.schools.mid || []).length;
  const yrs = ((S.results && S.results.stats) || []).find((x) => /장독대/.test(x.label));
  $("#b-facts").innerHTML = [[nSch, "개 학교", "학교별 내신반"], yrs ? [yrs.value, yrs.suffix, yrs.label] : null, [b.divisions.length, "개 과정", "초 · 중 · 고"]]
    .filter(Boolean).map(([n, u, l]) => `<li><strong>${esc(n)}<small>${esc(u)}</small></strong><span>${esc(l)}</span></li>`).join("");
  window.HeroSlider.init(S.news.filter((n) => n.status !== "마감" && n.theme && (n.branch === b.id || n.branch === "all"))
    .map((n) => Object.assign({}, n, { cta: n.cta && { label: n.cta.label.replace(/^(사직본원|명지분원) /, ""), href: "#consult" } })));
  }

  /* ---------- 지점 정보 ---------- */
  if (has("#b-info")) {
  const nHigh = (b.schools.high || []).length, nMid = (b.schools.mid || []).length;
  $("#b-info").innerHTML = [
    ["주소", b.address],
    ["상담 전화", b.phones.map((p) => `${p.label.replace(" 상담", "")} ${p.number}`).join(" · ")],
    ["대상", b.divisions.map((d) => d.name).join(" · ")],
    ["내신반", `고등 ${nHigh}곳 · 중등 ${nMid}곳`],
    ["교습비(월, 원)", UI.feeLine(b).replace(/ 원/g, "")],
    ["학원 등록번호", b.regNo],
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
  }

  /* ---------- 학년별 과정 (초등부 · 중등부 · 고등부 탭) ---------- */
  if (has("#division-box")) {
  $("#div-title").innerHTML = `${esc(b.name)} <em>초등부 · 중등부 · 고등부</em>`;
  const courseOf = (cid) => S.courses.find((c) => c.id === cid);
  const box = $("#division-box");
  box.innerHTML = `
    <div class="seg division__tabs" role="tablist" aria-label="학년 선택">${b.divisions.map((d, i) => `<button type="button" role="tab" id="dt-${d.id}" aria-controls="dp-${d.id}" aria-pressed="${i === 0}" aria-selected="${i === 0}">${esc(d.name)}</button>`).join("")}</div>
    ${b.divisions.map((d, i) => {
      const c = courseOf(d.course);
      const phone = b.phones.find((p) => p.for.includes(d.id)) || b.phones[0];
      const sch = d.id === "elem" ? [] : (b.schools[d.id] || []);
      const grade = d.id === "elem" ? "초등" : d.id === "mid" ? "중1" : "고1";
      return `<div class="division__panel" role="tabpanel" id="dp-${d.id}" aria-labelledby="dt-${d.id}" ${i ? "hidden" : ""}>
        <div class="division__main">
          ${UI.slotImg(c.img, `${b.name} ${d.name} 수업 사진`, "division__media", `사진 · ${b.name} ${d.name}`)}
          <div>
            <span class="course__level">${esc(b.name)} ${esc(d.name)}</span>
            <h3 class="division__title">${esc(c.title)}</h3>
            <p class="course__text">${esc(c.text)}</p>
            <ul class="course__points">${c.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          </div>
        </div>
        <aside class="division__side">
          <dl class="kv">
            ${b.divisionSide && b.divisionSide.hideFee ? "" : `<div><dt>교습비</dt><dd>${esc(c.fee)} (월)</dd></div>`}
            <div><dt>본수업</dt><dd>${esc((b.divisionSide && b.divisionSide.lesson && b.divisionSide.lesson[d.id]) || "토·일 중 선택, 주 1회 3시간")}</dd></div>
            <div><dt>클리닉</dt><dd>수~금 오후 3시~10시</dd></div>
            ${sch.length ? `<div><dt>내신반</dt><dd>${sch.map((s) => esc(s.name)).join(", ")}</dd></div>` : ""}
            ${(b.timetable || !window.PROD) ? `<div><dt>반 시간</dt><dd><a class="more-link" href="${has("#fee-box") ? "#timetable" : b.id + "-fees.html#timetable"}">시간표 보기</a></dd></div>` : ""}
          </dl>
          <a class="call" href="${window.telHref(phone.number)}" style="margin-top:1rem"><span class="call__icon">${I.phone}</span><span><small>${esc(b.name)} ${esc(phone.label)}</small><strong>${esc(phone.number)}</strong>${d.id === "elem" && b.regNoElem ? `<small class="call__reg">초등관 등록번호 ${esc(b.regNoElem)}</small>` : ""}</span></a>
          <a class="btn btn--primary btn--block" href="#consult" data-grade="${grade}" style="margin-top:0.6rem">${esc(d.name)} 상담 신청</a>
        </aside>
      </div>`;
    }).join("")}`;
  const tabs = [...box.querySelectorAll('[role="tab"]')];
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => tabs.forEach((x) => { const on = x === t; x.setAttribute("aria-pressed", on); x.setAttribute("aria-selected", on); document.getElementById(x.getAttribute("aria-controls")).hidden = !on; }));
    t.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") tabs[(i + 1) % tabs.length].click(), tabs[(i + 1) % tabs.length].focus(); if (e.key === "ArrowLeft") tabs[(i - 1 + tabs.length) % tabs.length].click(), tabs[(i - 1 + tabs.length) % tabs.length].focus(); });
  });
  }

  /* ---------- 학교별 기출 ---------- */
  if (has("#school-box")) {
  $("#school-title").innerHTML = `${esc(b.name)} <em>학교별 내신반</em> · 기출 분석`;
  /* 이 지점 학교 먼저, 다른 지점도 지점별로 나눠 함께 표시. 휴대폰은 목록이 길어 처음엔 이 지점만 */
  UI.schools($("#school-box"), [b.id, ...others], { initial: window.matchMedia("(max-width: 600px)").matches ? b.id : "all" });
  }

  /* ---------- 시간 · 교습비 ---------- */
  if (has("#fee-box")) {
  $("#fee-box").innerHTML = UI.timetable(b) + UI.infoBlock({ regNote: `${b.full} 등록번호 ${b.regNo}${b.regNoElem ? ` · 초등관 등록번호 ${b.regNoElem}` : ""}`, schedule: b.schedule, feeTable: b.feeTable, fees: b.fees });
  }

  /* ---------- 원장 소개 (짧게) ---------- */
  if (has("#principal-box")) {
  UI.principal($("#principal-box"), { short: true, more: "about.html#greeting" });
  }

  /* ---------- 공간 ---------- */
  if (has("#space-box")) {
  $("#space-title").innerHTML = `${esc(b.name)} <em>둘러보기</em>`;
  $("#space-box").innerHTML = UI.space(b.photos);
  }

  /* ---------- 소식 · 블로그 ---------- */
  if (has("#news-box")) {
  $("#news-title").innerHTML = `${esc(b.name)} <em>소식</em>`;
  const myNews = S.news.filter((n) => n.branch === b.id || n.branch === "all");
  $("#news-box").innerHTML = UI.newsBlog(myNews, S.blog, { places: [{ label: b.name, url: b.place }], branch: b, noticeHref: "notice.html?b=" + b.id });
  }

  /* ---------- 오시는 길 ---------- */
  if (has("#loc-box")) {
  $("#loc-title").innerHTML = `${esc(b.name)} <em>오시는 길</em>`;
  $("#loc-box").innerHTML = `
    <div class="b-loc__info reveal">
      <h3>${esc(b.full)}</h3>
      <p class="b-loc__addr">${esc(b.address)}</p>
      <dl class="kv">${b.phones.map((p) => `<div><dt>${esc(p.label)}</dt><dd><a href="${window.telHref(p.number)}">${esc(p.number)}</a></dd></div>`).join("")}
        <div><dt>운영 시간</dt><dd>${esc(b.hours)}</dd></div></dl>
      <div class="hero__cta"><a class="btn btn--primary" href="${esc(b.place)}" target="_blank" rel="noopener">${I.map}네이버 지도 · 길찾기</a></div>
      ${window.PROD ? "" : `<p class="info-note">주차 · 대중교통 안내 문구 자리 [확인 필요]</p>`}
    </div>
    ${b.heroImg ? `<figure class="b-loc__photo reveal"><img src="${esc(b.heroImg)}" alt="${esc(b.full)} 건물" loading="lazy" onerror="this.parentNode.remove()"></figure>` : ""}`;
  }

  /* ---------- 자주 묻는 질문 ---------- */
  if (has("#faq-box")) {
  $("#faq-title").innerHTML = `${esc(b.name)}에 <em>자주 묻는 질문</em>`;
  UI.faq($("#faq-box"), b.faq.concat(S.faq.filter((f) => (f.cat !== "join" || f.q.includes("입학")) && f.q !== "학교별 내신반이 있나요?" /* 지점 질문과 겹쳐 뺌 */)).map((f) => Object.assign({ cat: "all" }, f, (b.faqOverride || {})[f.q] || {}, { top: false })));
  }

  /* ---------- 실적 띠: 2026-12-18 숫자 삭제 → 장독대국어 16년 + 학원 연혁표 ---------- */
  if (has("#proof-box") && S.results) {   // 검토 패널의 "실적 숨기기"는 CSS(.hide-results)로 함께 숨김
    const R = S.results, P = S.principal;
    $("#proof-box").innerHTML = `<div class="b-proof__head"><p class="b-proof__kicker">${esc(R.eyebrow)}</p><p class="b-proof__who">${esc(P.role)} ${esc(P.name)} · ${P.career.map(esc).join(" · ")}</p></div>
      <ul class="b-proof__stats b-proof__stats--history">${R.stats.map((s) => `<li><strong>${esc(String(s.value))}${s.plus ? "+" : ""}<small>${esc(s.suffix)}</small></strong><span>${esc(s.label)}</span></li>`).join("")}
        <li class="b-proof__history"><ol>${(R.history || []).map((h) => `<li><time>${esc(h.date)}</time><span>${esc(h.title)}</span></li>`).join("")}</ol></li></ul>
      ${R.disclaimer ? `<p class="b-proof__note">${esc(R.disclaimer)}</p>` : ""}`;   // 2026-12-18: 메인 실적 섹션을 내려 '실적 자세히 보기' 링크 삭제
  } else if (has("#proof")) $("#proof").hidden = true;

  /* ---------- 랜딩 중간 상담 띠 ---------- */
  const band = (title, text, grade) => `<div><strong class="b-cta-band__title">${esc(title)}</strong><p>${esc(text)}</p></div>
    <div class="b-cta-band__actions"><a class="btn btn--primary" href="#consult"${grade ? ` data-grade="${grade}"` : ""}>상담 신청</a>${b.phones.map((p) => `<a class="btn btn--ghost" href="${window.telHref(p.number)}">${esc(p.label)} ${esc(p.number)}</a>`).join("")}</div>`;
  if (has("#cta1-box")) $("#cta1-box").innerHTML = band(`우리 아이 학교 내신반, ${b.name}에서 상담하세요`, "학교와 학년을 알려 주시면 맞는 반과 시간표를 안내해 드립니다.");
  if (has("#cta2-box")) $("#cta2-box").innerHTML = band(`${b.name}에 직접 와서 보셔도 좋습니다`, `${b.address} · ${b.hours}`);

  /* ---------- 상담 ---------- */
  $("#consult-title").innerHTML = `${esc(b.name)} <em>상담 신청</em>`;
  /* 상담 신청 칸 전화: 고른 학년에 맞는 번호만 (초등 → 초등 상담, 중·고 → 중고등 상담) — 2026-12-18 */
  const drawCalls = () => {
    const lv = document.querySelector('#consult-form [name="grade"]:checked')?.dataset.lv;
    const ph = lv ? b.phones.filter((p) => p.for.includes(lv)) : [];
    $("#consult-calls").innerHTML = UI.calls(ph.length ? ph : b.phones, b.name, b) + UI.replyNote();
  };
  drawCalls();
  document.getElementById("consult-form")?.addEventListener("change", (e) => { if (e.target.name === "grade") drawCalls(); });
  $("#consult-note").textContent = `${b.address} · 운영 시간 ${b.hours}`;
  const form = window.Consult.init($("#consult-form"), { branch: b.id });
  document.querySelectorAll("[data-grade]").forEach((a) => a.addEventListener("click", () => { form.setGrade(a.dataset.grade); drawCalls(); }));

  /* ---------- 푸터 ---------- */
  $("#footer-grid").innerHTML = `
    <div><a class="logo" href="index.html">${window.logoImg("dark")}<span class="logo__branch">${esc(b.name)}</span></a>
      <p style="margin-top:1rem">${esc(S.brand.slogan)}</p>
      <div class="footer__links"><a href="index.html">본원 홈</a><a href="${esc(S.brand.blog)}" target="_blank" rel="noopener">네이버 블로그</a><a href="${esc(b.place)}" target="_blank" rel="noopener">네이버 플레이스</a><a class="footer__privacy" href="privacy.html">개인정보처리방침</a></div></div>
    ${UI.footBranch(b, esc(b.full))}
    ${others.map((k) => `<div><h4><a href="${k}.html">${esc(BR[k].name)} 홈페이지 →</a></h4><p>${esc(BR[k].address)}</p>${BR[k].phones.map((p) => `<p>${esc(p.label)} ${esc(p.number)}</p>`).join("")}</div>`).join("")}`;

  /* ---------- 모바일 하단 바 ---------- */
  $("#mobile-bar").innerHTML = b.phones.map((p) => `<a href="${window.telHref(p.number)}">${esc(p.label.replace(" 상담", ""))} 전화<small>${esc(p.number)}</small></a>`).join("")
    + (UI.kakaoUrl(b) ? `<a class="is-kakao" href="${esc(UI.kakaoUrl(b))}" target="_blank" rel="noopener">카톡 상담<small>메시지로</small></a>` : `<a href="${esc(b.place)}" target="_blank" rel="noopener">길찾기<small>네이버 지도</small></a>`)
    + `<a class="is-primary" href="#consult">상담 신청<small>${esc(b.name)}</small></a>`;

  window.fillIcons();
  document.body.classList.add("is-ready");
  window.observeReveal();
})();
