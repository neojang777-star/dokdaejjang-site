/* =========================================================
   메인(본원) 페이지 그리기
   순서: 첫 화면 → 지점 선택 → 실적 → 수업 과정 → 학교별 기출 → 원장 소개
        → 공간 → 소식·블로그 → 강사 → 자주 묻는 질문 → 상담 → 푸터
   ========================================================= */
(function () {
  const S = window.SITE, B = window.BRANCHES, UI = window.UI, I = window.ICONS;
  const esc = window.esc, $ = (s) => document.querySelector(s);
  const ids = Object.keys(B);

  /* ---------- 헤더: 지점 메뉴 ---------- */
  $("#nav-branches").innerHTML = ids.map((id) => `<a href="${id}.html"><strong>${esc(B[id].name)} 홈페이지 →</strong><small>${esc(B[id].address)}</small></a>`).join("");

  /* ---------- 첫 화면 ---------- */
  $("#hero-eyebrow").textContent = S.hero.eyebrow;
  $("#hero-title").innerHTML = S.hero.title.map((t) => `<span><b class="mark">${esc(t.mark)}</b>${esc(t.rest)}</span>`).join("");
  $("#hero-lead").textContent = S.hero.lead;
  $("#hero-logo").innerHTML = S.hero.img ? `<img src="${esc(S.hero.img)}" alt="">` : I.logo;
  $("#hero-branches").innerHTML = ids.map((id) => `
    <a class="hero__branch" href="${id}.html"><b>${esc(B[id].area.slice(0, 1))}</b><span>${esc(B[id].name)} 홈페이지 →<small>${B[id].phones.length > 1 ? B[id].phones.map((p) => `${esc(p.label.replace(" 상담", ""))} ${esc(p.number)}`).join(" · ") : esc(B[id].phones[0].number)}</small></span></a>`).join("");

  /* 실적 띠 */
  const R = S.results;
  const fmt = (n) => Number(n).toLocaleString("ko-KR");
  /* 첫 화면 상자: 장독대국어 16년 + 학원 연혁표 (2026-12-18 대표원장님 회의: 진학 실적 숫자 대신) */
  const yr = R.stats.find((s) => s.hero) || R.stats[0];
  $("#hero-proof").innerHTML = `<div class="hero-proof__head">${yr ? `<b class="hero-proof__years"><span data-count="${yr.value}">0</span>${esc(yr.suffix)}</b>` : ""}<span>${esc(yr ? yr.label : "")} 연혁</span></div>
    <ol class="hero-history">${(R.history || []).map((h) => `<li><time>${esc(h.date.split(".")[0])}</time><span>${esc(h.title)}</span></li>`).join("")}</ol>`;
  /* 로고 아래 로고 설명 */
  if (R.logo) { const note = document.createElement("p"); note.className = "hero-logo-note"; note.textContent = R.logo.text; $("#hero-logo").appendChild(note); }
  /* PC: 로고 위쪽을 '장쌤이랑' 첫 줄 높이에 맞춤 (2026-12-18 원장님) */
  const alignLogo = () => {
    const logo = $("#hero-logo"), title = $("#hero-title"), slide = logo && logo.offsetParent;
    if (!logo || !title || !slide) return;
    logo.style.left = ""; logo.style.width = ""; logo.style.padding = "";
    if (innerWidth <= 1100) { logo.style.top = ""; logo.classList.remove("is-aligned"); return; }
    /* 창이 좁으면: 로고와 설명이 왼쪽 지점 버튼 · 연혁과 겹치지 않게 오른쪽으로 밀고, 모자라면 로고를 줄임 (2026-12-18) */
    const sr = slide.getBoundingClientRect();
    const leftEdge = Math.max(0, ...[...document.querySelectorAll(".hero__branches > *, #hero-proof .hero-history")].map((e) => e.getBoundingClientRect().right)) - sr.left + 20 + logo.offsetWidth * 0.15;   // 바깥 점선(원보다 15% 바깥)까지 띄움
    const rightEdge = sr.width - 110;   // 오른쪽 떠 있는 상담 · 전화 버튼 자리
    if (logo.offsetLeft < leftEdge) {
      const w = Math.round(Math.min(logo.offsetWidth, Math.max(220, (rightEdge - leftEdge) / 1.15)));
      logo.style.width = w + "px"; logo.style.padding = Math.round(w * 0.17) + "px"; logo.style.left = leftEdge + "px";
    }
    const t = title.getBoundingClientRect().top - slide.getBoundingClientRect().top;
    logo.style.top = Math.round(t + logo.offsetWidth * 0.15) + "px"; logo.classList.add("is-aligned");   // 바깥 점선(원보다 15% 바깥)의 맨 위 = 장쌤이랑 맨 위
  };
  alignLogo(); addEventListener("load", alignLogo);
  addEventListener("resize", () => { clearTimeout(alignLogo.t); alignLogo.t = setTimeout(alignLogo, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignLogo);
  /* 슬라이드: 진행 중인 소식만 */
  /* 2번째 장: 대표원장 소개 — 사진 · 이력 · 실적 숫자 · 서명 */
  const P0 = S.principal, R0 = S.results || {};
  const principalSlide = {
    theme: "paper", badge: "장쌤 · " + P0.role + " 소개",
    title: [P0.role, P0.name], sub: "“" + P0.quote + "”",
    chips: P0.career,
    facts: (S.review && S.review.showResults === false) ? [] : (R0.stats || []).map((s) => ({ k: s.label, v: s.value + (s.plus ? "+" : "") + (s.suffix || "") })),
    visual: { type: "photo", img: P0.img },
    cta: { label: "원장 인사말 보기", href: "about.html#greeting" }, more: { label: "상담 신청", href: "#consult" },
  };
  window.HeroSlider.init([principalSlide].concat(S.news.filter((n) => n.status !== "마감" && n.theme)));

  /* ---------- 지점 선택 카드 ---------- */
  $("#branch-cards").innerHTML = ids.map((id) => {
    const b = B[id];
    const nSchools = (b.schools.high || []).length + (b.schools.mid || []).length;
    return `<a class="branch-card reveal" data-branch="${id}" href="${id}.html" aria-label="${esc(b.name)} 홈페이지로 이동">
      ${UI.slotImg(b.heroImg || (b.photos[0] && b.photos[0].img), b.name + " 대표 사진", "branch-card__media", "사진 · " + b.name + " 대표 사진")}
      <div class="branch-card__body">
        <h3 class="branch-card__name">${esc(b.full)}</h3>
        <p class="branch-card__addr">${esc(b.address)}</p>
        <div class="chips">${b.divisions.map((d) => `<span class="chip chip--brand">${esc(d.name)}</span>`).join("")}<span class="chip">학교별 내신반 ${nSchools}곳</span></div>
        <div class="branch-card__phones">${b.phones.map((p) => `<span class="chip" style="justify-content:space-between;min-height:40px;border-radius:10px"><span>${esc(p.label)}</span>&nbsp;<b>${esc(p.number)}</b></span>`).join("")}</div>
        <div class="branch-card__foot"><span class="branch-card__reg">등록번호 ${esc(b.regNo)}${b.regNoElem ? `<i>·</i>초등관 ${esc(b.regNoElem)}` : ""}</span><span class="branch-card__go">${esc(b.name)} 홈페이지 →</span></div>
      </div></a>`;
  }).join("");

  /* ---------- 입시 실적 ---------- */
  $("#results-eyebrow").textContent = R.eyebrow;
  $("#results-title").innerHTML = R.title.map((t) => `<span class="line">${esc(t)}</span>`).join("");
  $("#results-lead").textContent = R.lead || ""; if (!R.lead) $("#results-lead").hidden = true;
  $("#stats").innerHTML = R.stats.map((s) => {
    const cols = String(s.value).split("").map((d) => `<span class="odo__digit"><span class="odo__strip" data-d="${d}">${Array.from({ length: 20 }, (_, i) => `<span>${i % 10}</span>`).join("")}</span></span>`).join("");
    return `<div class="odo"><div class="odo__num" aria-label="${fmt(s.value)}${s.plus ? " 이상" : ""} ${esc(s.suffix)}">${cols}${s.plus ? '<span class="odo__plus">+</span>' : ""}<span class="odo__unit">${esc(s.suffix)}</span></div><div class="odo__label">${esc(s.label)}</div></div>`;
  }).join("");
  /* 두 줄 기울어진 띠 → 한 줄 반듯한 띠 (두 줄 내용을 합쳐서) */
  $("#marquee").innerHTML = [[].concat(...(R.marquee || []))].map((row, i) => {
    const items = row.map((t) => `<span class="marquee__item">${esc(t)}</span>`).join("");
    return `<div class="marquee__row marquee__row--${i ? "b" : "a"}" aria-hidden="${i ? "true" : "false"}"><div class="marquee__track">${items}${items}</div></div>`;
  }).join("");
  if (R.highlights && R.highlights.length) {
    $("#pass-list").innerHTML = R.highlights.map((h, i) => `<li class="pass-card${h.featured ? " pass-card--featured" : ""}" style="transition-delay:${i * 90}ms"><div class="pass-card__univ">${esc(h.univ)}</div><div class="pass-card__dept">${esc(h.dept)}</div><div class="pass-card__meta"><span class="badge">${esc(h.type)}</span><span>${esc(h.who)}</span></div></li>`).join("");
  } else $("#pass-wall").hidden = true;
  $("#results-disclaimer").textContent = R.disclaimer || ""; if (!R.disclaimer) $("#results-disclaimer").hidden = true;
  /* 실적 기준 = 대표원장 지도 이력 (사진 · 이름 · 경력) */
  const P = S.principal;
  $("#results-career").innerHTML = `${P.img ? `<img class="res-career__photo" src="${esc(P.img.replace("principal.webp", "principal-face.webp"))}" alt="${esc(P.role + " " + P.name)}" loading="lazy" onerror="this.remove()">` : ""}
    <div><p class="res-career__kicker">${esc(S.brand.full)}</p><p class="res-career__name">${esc(P.role)} ${esc(P.name)}</p>
    <ul class="res-career__list">${P.career.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>`;
  const resultsEl = $("#results");
  resultsEl.addEventListener("pointermove", (e) => { const r = resultsEl.getBoundingClientRect(); resultsEl.style.setProperty("--mx", e.clientX - r.left + "px"); resultsEl.style.setProperty("--my", e.clientY - r.top + "px"); });
  const motionOff = () => document.documentElement.dataset.motion === "off";
  function roll(odo) {
    odo.classList.add("is-visible");
    const strips = [...odo.querySelectorAll(".odo__strip")];
    strips.forEach((st, i) => { if (motionOff()) st.style.transition = "none"; st.style.transitionDelay = i * 120 + "ms"; st.style.transform = `translateY(-${10 + Number(st.dataset.d)}em)`; });
    setTimeout(() => odo.classList.add("is-done"), motionOff() ? 0 : 2200 + strips.length * 120);
  }
  window.onView([$("#results-title")], (el) => el.classList.add("is-visible"), 0.5);
  window.onView([...document.querySelectorAll(".odo")], roll, 0.5);
  window.onView([...document.querySelectorAll(".pass-card")], (el) => el.classList.add("is-visible"), 0.2);

  /* ---------- 수업 과정 ---------- */
  /* 2026-12-18: 지점과 같게 — 과정 카드 교습비 빼고, 수업 운영 본수업 문구 · 개설 시간 삭제, 교습비는 지점별 */
  $("#course-grid").innerHTML = UI.courses(S.courses, { hideFee: true });
  $("#course-info").innerHTML = UI.infoBlock({ schedule: { "본수업": "주중, 토, 일 중 선택", "개설 시간": null }, branches: ids.map((id) => B[id]) });

  /* ---------- 학교별 기출 분석 ---------- */
  UI.schools($("#school-box"), ids);

  /* ---------- 원장 소개 ---------- */
  UI.principal($("#principal-box"), { more: "about.html#greeting" });

  /* ---------- 공간 ---------- */
  $("#space-box").innerHTML = UI.space(S.space, S.video);

  /* ---------- 소식 · 블로그 ---------- */
  $("#news-box").innerHTML = UI.newsBlog(S.news, S.blog, { places: ids.map((id) => ({ label: B[id].name, url: B[id].place })) });

  /* ---------- 강사 ---------- */
  /* 강사 소개: '원장님만' — 대표원장 카드 하나 (다른 강사는 data/site.js teachers 에서 published 로 켜면 뒤에 붙음) */
  const PP = S.principal, base = window.PROD ? "/" : "";
  const solo = `<li class="teacher-solo"><a class="teacher-card teacher-card--solo reveal" href="about.html#sec-1">
      ${UI.slotImg(PP.img, PP.role + " " + PP.name + " 사진", "", "사진 · principal.img")}
      <div class="teacher-card__body">
        <div class="teacher-card__role">${esc(S.brand.full)} ${esc(PP.role)}</div>
        <h3 class="teacher-card__name">${esc(PP.name)} <small>장쌤</small></h3>
        <p class="teacher-card__line">“${esc(PP.quote)}”</p>
        <ul class="teacher-card__career">${PP.career.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
        <p class="teacher-card__more">인사말 · 교육 철학 보기 →</p>
      </div></a></li>`;
  const pub = S.teachers.filter((t) => t.published && !/\[예시\]/.test(t.name));
  $("#teacher-grid").innerHTML = solo + (pub.length ? UI.teachers(pub) : "");

  /* ---------- 상담 ---------- */
  $("#consult-calls").innerHTML = ids.map((id) => UI.calls(B[id].phones, B[id].name)).join("") + UI.kakao(null, "call") + UI.replyNote();
  window.Consult.init($("#consult-form"), {});

  /* ---------- 푸터 ---------- */
  $("#footer-grid").innerHTML = `
    <div><a class="logo" href="index.html">${window.logoImg("dark")}</a>
      <p style="margin-top:1rem">${esc(S.brand.slogan)}</p>
      <div class="footer__links"><a href="about.html">학원 소개</a><a href="notice.html">공지 · 소식</a><a href="news.html">블로그</a><a class="footer__privacy" href="privacy.html">개인정보처리방침</a></div></div>
    ${ids.map((id) => UI.footBranch(B[id], `<a href="${id}.html">${esc(B[id].name)} →</a>`)).join("")}`;

  /* ---------- 모바일 하단 바 ---------- */
  $("#mobile-bar").innerHTML = ids.map((id) => `<a href="${window.telHref(B[id].phones[0].number)}">${esc(B[id].name)} 전화<small>${B[id].phones.length > 1 ? B[id].phones.map((p) => `${esc(p.label.replace(" 상담", ""))} ${esc(p.number)}`).join(" · ") : esc(B[id].phones[0].number)}</small></a>`).join("")
    + (S.brand.kakao ? `<a class="is-kakao" href="${esc(S.brand.kakao)}" target="_blank" rel="noopener">카톡 상담<small>메시지로</small></a>` : "")
    + `<a class="is-primary" href="#consult">상담 신청<small>1분이면 끝</small></a>`;

  /* ---------- 첫 화면 등장 (시작 화면이 끝난 뒤) ---------- */
  function countUp(el) {
    const target = Number(el.dataset.count), t0 = performance.now(), dur = motionOff() ? 1 : 1400;
    const step = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function ready() {
    if (document.body.classList.contains("is-ready")) return;
    document.body.classList.add("is-ready");
    setTimeout(() => document.querySelectorAll("#hero-proof [data-count]").forEach(countUp), 600);
  }
  if (document.body.classList.contains("is-intro")) document.addEventListener("intro:done", () => setTimeout(ready, 100), { once: true });
  else requestAnimationFrame(ready);

  window.fillIcons();
  window.observeReveal();
})();
