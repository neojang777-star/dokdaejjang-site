/* =========================================================
   섹션 그리기 도구 (메인 · 지점 홈페이지 공용)
   각 함수는 data/site.js · data/branches.js 의 내용을 받아 HTML 을 만듭니다.
   data-slot="…" 은 원장님 검토 패널의 '문구·사진 자리 표시'에서 보이는 이름표입니다.
   ========================================================= */
(function () {
  const esc = window.esc;
  const I = window.ICONS;
  const B = window.BRANCHES || {};
  const S = window.SITE;

  /* 원장님 확인이 필요한 빈 내용 자리 */
  const reviewing = () => !!(window.REVIEW && window.REVIEW.get().panel);
  const todo = (t = "원장님 확인 필요", key) => `<span class="todo"${key ? ` data-slot="문구 · ${esc(key)}"` : ""}>${esc(t)}</span>`;

  /* 카카오톡 채널: 주소가 있으면 버튼, 없으면 검토 중에만 '주소 입력 필요' 자리 */
  const kakaoRaw = (b) => (b && b.kakao) || S.brand.kakao || "";
  const kakaoUrl = (b) => kakaoRaw(b).replace(/^\[예시\]\s*/, "");
  const kakaoIsExample = (b) => /^\[예시\]/.test(kakaoRaw(b));
  function kakao(b, kind = "channel") {
    const url = kakaoUrl(b);
    if (!url && !reviewing()) return "";
    const label = url ? (kakaoIsExample(b) ? '카카오톡 상담 <span class="ex-tag">예시</span>' : "카카오톡 상담") : "카카오톡 채널 (주소 입력 필요)";
    const attrs = url ? `href="${esc(url)}" target="_blank" rel="noopener"` : `href="#" aria-disabled="true" onclick="return false" data-slot="링크 · ${b && b.kakao !== undefined ? "branches.js kakao" : "site.js brand.kakao"}"`;
    if (kind === "call") return `<a class="call call--kakao${url ? "" : " is-empty"}" ${attrs}><span class="call__icon">${I.kakao}</span><span><small>${b ? esc(b.name) + " " : ""}메시지로 편하게</small><strong>${label}</strong></span></a>`;
    return `<a class="channel-btn${url ? "" : " is-empty"}" ${attrs}><i class="k">K</i>${label}</a>`;
  }

  /* 학년별 시간표 (지점) */
  function timetable(b) {
    if (!b.timetable && window.PROD) return "";   /* 반 배정이 확정되면 표가 나옵니다 */
    const T = b.timetable || { days: [], times: [], cells: {} };
    return `<div class="tt reveal" id="timetable">
      <div class="tt__head"><h3>${esc(b.name)} 주말 본수업 시간표</h3><span class="info-note">토·일 각각 ${T.times.map(esc).join(", ")} 개설 · 클리닉 수~금 오후 3시~10시</span></div>
      <div class="tt__scroll"><table class="tt__table" data-slot="시간표 · branches.js timetable">
        <thead><tr><th scope="col">시간</th>${T.days.map((d) => `<th scope="col">${esc(d)}요일</th>`).join("")}</tr></thead>
        <tbody>${T.times.map((t) => `<tr><th scope="row">${esc(t)}</th>${T.days.map((d) => {
          const v = T.cells[`${d} ${t}`];
          return `<td>${v ? window.exTag(esc(v)) : todo("반 배정 확인 필요")}</td>`;
        }).join("")}</tr>`).join("")}</tbody>
      </table></div>
    </div>`;
  }

  /* 사진 슬롯: img 가 있을 때만 사진을 넣고, 없으면 자리 자체를 만들지 않습니다.
     사진 파일을 못 불러와도 그 칸을 통째로 지웁니다. */
  function slotImg(img, label, cls = "", slotName) {
    if (!img) return "";
    const slot = esc(slotName || "사진 · " + label);
    return `<div class="slot-img has-img ${cls}" data-slot="${slot}"><img src="${esc(img)}" alt="${esc(label)}" loading="lazy" onerror="var w=this.closest('.space-item')||this.parentNode;w.remove()"></div>`;
  }

  /* 수업 과정 카드 */
  function courses(list, opts = {}) {
    return list.map((c) => `
      <article class="course reveal">
        ${slotImg(c.img, c.level + " 수업 사진", "course__media", "사진 · courses." + c.id)}
        <div class="course__body">
          <span class="course__level">${esc(c.level)}</span>
          <h3 class="course__title" data-slot="문구 · courses.${esc(c.id)}">${esc(c.title)}</h3>
          <p class="course__text">${esc(c.text)}</p>
          <ul class="course__points">${c.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          ${opts.hideFee ? "" : `<div class="course__fee">${esc(c.fee)}</div>`}
        </div>
      </article>`).join("");
  }

  /* 수업 운영 · 교습비 · 입학 절차 */
  function infoBlock(opts = {}) {
    /* 지점별 수업 운영 바꾸기: opts.schedule = { 항목: 새 문구 | null(빼기) } */
    const over = opts.schedule || {};
    const schedule = S.schedule.filter((r) => over[r.k] !== null).map((r) => (over[r.k] ? { k: r.k, v: over[r.k] } : r));
    const run = `<div class="info-box reveal"><h3>수업 운영</h3>
          <dl class="kv" data-slot="문구 · site.js schedule">${schedule.map((r) => `<div><dt>${esc(r.k)}</dt><dd>${esc(r.v)}</dd></div>`).join("")}</dl></div>`;
    const steps = `<ol class="steps">${S.steps.map((s) => `<li class="step reveal"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("")}</ol>`;
    /* 메인: 수업 운영 | 사직본원 교습비 | 명지분원 교습비 (세 칸 나란히, 2026-12-18) */
    if (opts.branches) return `
      <div class="info-grid info-grid--3">${run}${opts.branches.map((b) => `<div class="info-box reveal"><h3>${esc(b.name)} 교습비 (월)</h3>
          ${b.feeTable ? feeTableHtml(b.feeTable) : `<dl class="fee-list fee-list--tight">${(b.fees || S.fees).map((r) => `<div><dt>${esc(r.k)}</dt><dd>${esc(r.v)}</dd></div>`).join("")}</dl>`}
          <p class="info-note">등록번호 ${esc(b.regNo)}${b.regNoElem ? ` · 초등관 ${esc(b.regNoElem)}` : ""}</p></div>`).join("")}</div>${steps}`;
    return `
      <div class="info-grid">${run}
        <div class="info-box reveal"><h3>교습비 (월)</h3>
          ${opts.feeTable ? feeTableHtml(opts.feeTable) : `<dl class="fee-list" data-slot="문구 · site.js fees">${(opts.fees || S.fees).map((r) => `<div><dt>${esc(r.k)}</dt><dd>${esc(r.v)}${r.note ? `<small>${esc(r.note)}</small>` : ""}</dd></div>`).join("")}</dl>
          ${opts.fees ? "" : feeNext()}`}
          <p class="info-note">${esc(opts.regNote || "사직본원 등록번호 제5621호, 명지분원 등록번호 제3155호")}</p></div>
      </div>
      ${steps}`;
  }

  /* 글 블록 (학교 분석 · 학원 소개 공용): tbl 표 · sub 소제목+문단 · p 문단 · ul 목록 · steps 준비 포인트 · qa 질문 · quote 인용 */
  function docBlock(x) {
    const t = (v) => window.boldMd(window.exTag(esc(v)));
    switch (x.t) {
      case "tbl": {
        const head = x.r[0].length > 2 ? x.r[0] : null, rows = head ? x.r.slice(1) : x.r;
        return `<div class="tbl-wrap"><table class="tbl">${head ? `<thead><tr>${head.map((h) => `<th scope="col">${t(h)}</th>`).join("")}</tr></thead>` : ""}<tbody>${rows.map((r) => `<tr><th scope="row">${t(r[0])}</th>${r.slice(1).map((c) => `<td>${t(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      }
      case "sub": return `<div class="doc-sub"><h3>${t(x.h)}</h3>${x.p.map((p) => `<p>${t(p)}</p>`).join("")}</div>`;
      case "p": return `<p${x.note ? ' class="doc-note"' : ""}>${t(x.x)}</p>`;
      case "quote": return `<blockquote class="doc-quote">${t(x.x)}</blockquote>`;
      case "ul": return `<ul class="doc-ul">${x.x.map((li) => `<li>${t(li)}</li>`).join("")}</ul>`;
      case "steps": return `<ol class="steps steps--doc">${x.x.map(([h, p]) => `<li class="step"><h3>${t(h)}</h3>${p ? `<p>${t(p)}</p>` : ""}</li>`).join("")}</ol>`;
      case "qa": return `<details class="faq-item doc-qa"><summary class="faq-item__q"><span class="faq-item__text">${t(x.q)}</span></summary><p class="faq-item__long">${t(x.a)}</p></details>`;
      case "cards": return `<div class="principles">${x.x.map(([h, p]) => `<div class="principle"><div class="principle__title">${t(h)}</div><p>${t(p)}</p></div>`).join("")}</div>`;
      default: return "";
    }
  }
  const docSections = (sec) => sec.map((s) => `<section class="doc-sec reveal"${s.id ? ` id="${esc(s.id)}"` : ""}${s.gr ? ` data-gr="${esc(s.gr)}"` : ""}><h2>${window.boldMd(esc(s.h))}</h2>${s.b.map(docBlock).join("")}</section>`).join("");

  /* 맨 아래 지점 정보 (주소 · 초등관 · 전화 · 등록번호 · 교습비) — 메인 · 지점 · 하위 페이지 공용 */
  function footBranch(b, title) {
    return `<div><h4>${title}</h4><p>${esc(b.address)}</p>${b.elemAddress ? `<p>초등관 ${esc(b.elemAddress)}</p>` : ""}${b.phones.map((p) => `<p>${esc(p.label)} ${esc(p.number)}</p>`).join("")}<p>학원 등록번호 ${esc(b.regNo)}${b.regNoElem ? ` · 초등관 등록번호 ${esc(b.regNoElem)}` : ""}</p><p>교습비(월) ${esc(feeLine(b))}</p><p><a href="${esc(b.place)}" target="_blank" rel="noopener">네이버 플레이스 →</a></p></div>`;
  }

  /* 지점 교습비 게시표 (교습과목 · 수강반 · 총 교습시간 · 교습비) */
  function feeTableHtml(T) {
    const n = (k) => T.rows.filter((r) => r[0] === k).length;
    return `<div class="tbl-wrap"><table class="tbl fee-tbl"><thead><tr><th scope="col">교습과목</th><th scope="col">수강반</th><th scope="col">총 교습시간<br><small>(분/월)</small></th><th scope="col">교습비<br><small>(월, 원)</small></th></tr></thead>
      <tbody>${T.rows.map((r, i) => `<tr>${i === 0 || T.rows[i - 1][0] !== r[0] ? `<th scope="rowgroup" rowspan="${n(r[0])}">${esc(r[0])}</th>` : ""}<td>${esc(r[1])}</td><td class="num">${Number(r[2]).toLocaleString("ko-KR")}</td><td class="num"><b>${esc(r[3])}</b></td></tr>`).join("")}</tbody></table></div>
      ${T.asOf ? `<p class="info-note">${esc(T.asOf)} 교습비등 게시 기준</p>` : ""}`;
  }

  /* 바뀔 교습비 미리 알림 (feesNext 가 있고 아직 그날이 안 됐을 때) */
  function feeNext() {
    const F = S.feesNext;
    if (!F) return "";
    const n = (S.news || []).find((x) => x.id === F.notice);
    return `<div class="fee-next">
      <p class="fee-next__head"><span class="fee-next__chip">${esc(F.label)}</span>교습비가 조정됩니다</p>
      <dl class="fee-next__list">${F.rows.map((r) => `<div><dt>${esc(r.k)}</dt><dd>${esc(r.v.replace("월 ", ""))}${r.note ? `<small>${esc(r.note)}</small>` : ""}</dd></div>`).join("")}</dl>
      ${n ? `<a class="more-link" href="notice.html?id=${esc(n.id)}">조정 안내 · 재원생 선납 혜택 보기</a>` : ""}
    </div>`;
  }

  /* 지점 교습비 한 줄 (대상 학년만) */
  function feeLine(b) {
    if (b.feeTable) return b.feeTable.rows.map((r) => `${r[1]} ${r[3]}`).join(" · ");   // 명지분원: 교습비등 게시표 그대로
    const ids = (b.divisions || []).map((d) => d.id);
    const map = { elem: ["초등"], mid: ["중등"], high: ["고등"] };
    const keys = ids.flatMap((id) => map[id] || []);
    return (b.fees || S.fees).filter((f) => keys.some((k) => f.k.startsWith(k))).map((f) => `${f.k} ${f.v.replace("월 ", "")}`).join(" · ");
  }

  /* 학교 분석 주소: 새 홈페이지로 옮긴 학교(data/schools.js)는 school.html, 아니면 현재 홈페이지 */
  function schoolSlug(url) { const m = /\/school\/([\w-]+)/.exec(url || ""); return m ? m[1] : ""; }
  function schoolHref(s) {
    const slug = schoolSlug(s.url);
    return slug && window.SCHOOLS && window.SCHOOLS[slug] ? { href: "school.html?s=" + slug, ext: false } : { href: s.url, ext: true };
  }

  /* 학교 분석에 들어 있는 학년: 섹션 학년 표시(gr) + 제목의 'N학년'. 학년마다 그 학년이 있는 첫 시험(exam) */
  function schoolGrades(slug) {
    const d = window.SCHOOLS && window.SCHOOLS[slug];
    if (!d) return {};
    const out = {}, keys = (d.exams || []).map((e) => e.k);
    (d.sec || []).forEach((x) => { if (x.gr && !(x.gr in out)) out[x.gr] = x.ex || ""; });
    const m = /([1-3])학년/.exec(d.h1 || "");
    if (m && !(m[1] in out)) out[m[1]] = "";
    Object.keys(out).forEach((g) => { const k = keys.find((k) => d.sec.some((x) => x.gr === g && x.ex === k)); out[g] = k || ""; });
    return out;
  }

  /* 학교별 기출 분석: ids = 보여 줄 지점 목록, opts.initial = 처음 선택할 지점(없으면 전체) */
  function schools(root, ids, opts = {}) {
    const multi = ids.length > 1;
    const first = ids.includes(opts.initial) ? opts.initial : "all";
    /* 수능 · 모의고사 분석: 지점 공통(branch "all") 항목은 학교 목록과 따로, 최신 것부터 */
    const exams = Object.entries(window.SCHOOLS || {}).filter(([, d]) => d.branch === "all").reverse();
    /* 학년별 보기: 기출 분석이 있는 학년만 (중1~중3 · 고1~고3) */
    const have = new Set();
    ids.forEach((id) => ["mid", "high"].forEach((lv) => (B[id].schools[lv] || []).forEach((x) => { if (x.url) Object.keys(schoolGrades(schoolSlug(x.url))).forEach((g) => have.add(lv + g)); })));
    const GL = [["mid1", "중1"], ["mid2", "중2"], ["mid3", "중3"], ["high1", "고1"], ["high2", "고2"], ["high3", "고3"]].filter(([k]) => have.has(k));
    const gradeRow = GL.length ? `<div class="grade-filter" role="group" aria-label="학년별로 보기"><span class="grade-filter__label">학년별</span><button type="button" data-g="all" aria-pressed="true">전체</button>${GL.map(([k, t]) => `<button type="button" data-g="${k}" aria-pressed="false">${t}</button>`).join("")}</div>` : "";
    root.innerHTML = `
      ${exams.length ? `<div class="exam-feature">
        <h3><b>수능 · 모의고사 분석</b> 고등부 공통</h3>
        <ul class="exam-list">${exams.map(([slug, d]) => `<li><a class="exam-card" href="school.html?s=${esc(slug)}">
          <span class="exam-card__label">${esc(d.tag || "수능")}</span>
          <strong class="exam-card__title">${esc(d.h1)}</strong>
          ${d.card ? `<span class="exam-card__meta">${esc(d.card)}</span>` : ""}
          <span class="exam-card__more">분석 보기 →</span></a></li>`).join("")}</ul>
      </div>` : ""}
      <div class="school-tools">
        ${multi ? `<div class="seg" role="group" aria-label="지점 선택"><button type="button" data-b="all" aria-pressed="${first === "all"}">전체</button>${ids.map((id) => `<button type="button" data-b="${id}" aria-pressed="${id === first}">${esc(B[id].name)}</button>`).join("")}</div>` : `<div class="seg" role="group" aria-label="학년 선택"><button type="button" data-l="all" aria-pressed="true">전체</button><button type="button" data-l="high" aria-pressed="false">고등부</button><button type="button" data-l="mid" aria-pressed="false">중등부</button></div>`}
        <label class="search"><span class="sr-only">학교 이름 검색</span>${I.search}<input type="search" placeholder="우리 아이 학교 찾기" autocomplete="off"></label>
      </div>
      ${gradeRow}
      <div class="school-groups">${ids.map((id) => ["high", "mid"].map((lv) => {
        const list = B[id].schools[lv] || [];
        const n = list.filter((s) => s.url).length;
        return `<div class="school-group" data-b="${id}" data-l="${lv}">
          <h3><b>${multi ? esc(B[id].name) + " · " : ""}${lv === "high" ? "고등부" : "중등부"}</b> ${list.length}개 학교 · 기출 분석 ${n}곳</h3>
          <ul class="school-list">${list.map((s) => s.url
            ? `<li><a class="school" href="${esc(schoolHref(s).href)}"${schoolHref(s).ext ? ' target="_blank" rel="noopener"' : ""} data-name="${esc(s.name)}" data-grades="${esc(Object.keys(schoolGrades(schoolSlug(s.url))).map((g) => lv + g).join(" "))}"><span>${esc(s.name)}</span><span class="school__tag">기출 분석 →</span></a></li>`
            : `<li><div class="school" data-name="${esc(s.name)}"><span>${esc(s.name)}</span><span class="school__tag school__tag--plain">내신반</span></div></li>`).join("")}</ul>
        </div>`;
      }).join("")).join("")}</div>
      <p class="school-empty" hidden>찾는 학교가 없나요? 상담으로 문의해 주세요.</p>`;
    const groups = [...root.querySelectorAll(".school-group")];
    const input = root.querySelector("input");
    let fb = first, fl = "all", fg = "all";
    /* 학년을 고르면 그 학년 분석으로 바로 열리게 주소에 ?grade= (그 학년이 다른 시험에만 있으면 &exam=) */
    root.querySelectorAll("a.school").forEach((a) => { a.dataset.base = a.getAttribute("href"); });
    function update() {
      const q = input.value.trim();
      let any = false;
      groups.forEach((g) => {
        const okGroup = (q || fb === "all" || g.dataset.b === fb) && (fl === "all" || g.dataset.l === fl) && (fg === "all" || fg.startsWith(g.dataset.l));   // 학교 이름으로 찾을 때는 모든 지점에서
        let shown = 0;
        g.querySelectorAll(".school").forEach((s) => {
          const ok = (!q || s.dataset.name.includes(q)) && (fg === "all" || (s.dataset.grades || "").split(" ").includes(fg));
          s.parentElement.hidden = !ok; if (ok) shown++;
          if (s.dataset.base) {
            const slug = schoolSlug(s.dataset.base) || (/[?&]s=([\w-]+)/.exec(s.dataset.base) || [])[1], gs = schoolGrades(slug), n = fg.slice(-1);
            const keys = ((window.SCHOOLS[slug] || {}).exams || []).map((e) => e.k);
            s.setAttribute("href", fg !== "all" && Object.keys(gs).length > 1 && n in gs ? s.dataset.base + (s.dataset.base.includes("?") ? "&" : "?") + "grade=" + n + (gs[n] && gs[n] !== keys[0] ? "&exam=" + gs[n] : "") : s.dataset.base);
          }
        });
        g.hidden = !okGroup || shown === 0;
        if (!g.hidden) any = true;
      });
      root.querySelector(".school-empty").hidden = any;
    }
    const press = (sel, b) => root.querySelectorAll(sel).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    root.querySelectorAll(".seg button").forEach((b) => b.addEventListener("click", () => {
      press(".seg button", b);
      if (b.dataset.b) fb = b.dataset.b;
      else { fl = b.dataset.l; fg = "all"; press(".grade-filter button", root.querySelector('.grade-filter button[data-g="all"]')); }   // 고등부/중등부를 고르면 학년은 전체로
      update();
    }));
    root.querySelectorAll(".grade-filter button").forEach((b) => b.addEventListener("click", () => {
      press(".grade-filter button", b);
      fg = b.dataset.g;
      const lvBtn = root.querySelector('.seg button[data-l="all"]');   // 지점 페이지: 학년을 고르면 고등부/중등부 버튼은 전체로
      if (lvBtn) { fl = "all"; press(".seg button", lvBtn); }
      update();
    }));
    input.addEventListener("input", update);
    update();
  }

  /* 원장 소개 · 교육 철학 */
  function principal(root, opts = {}) {
    const P = S.principal;
    root.innerHTML = `
      <div class="principal">
        ${slotImg(P.img, P.role + " " + P.name + " 사진", "principal__photo reveal", "사진 · principal.img")}
        <div class="reveal">
          <span class="eyebrow">원장 소개 · 교육 철학</span>
          <div class="principal__role">${esc(S.brand.full)} ${esc(P.role)}</div>
          <h2 class="principal__name">${esc(P.name)}</h2>
          <div class="principal__career chips">${P.career.map((c) => `<span class="chip">${esc(c)}</span>`).join("")}</div>
          <p class="principal__quote" data-slot="문구 · principal.quote">${esc(P.quote)}</p>
          ${opts.short ? "" : `<div class="principal__greeting" data-slot="문구 · principal.greeting">${P.greeting.map((g) => `<p>${esc(g)}</p>`).join("")}</div>`}
          ${opts.more ? `<p style="margin-top:1.2rem"><a class="more-link" href="${esc(opts.more)}">원장 인사말 · 교육 철학 전체 보기</a></p>` : ""}
        </div>
      </div>
      ${opts.short ? "" : `<div class="principles">${P.principles.map((p) => `
        <div class="principle reveal"><div class="principle__title">${esc(p.title)}</div><div class="principle__sub">${esc(p.sub)}</div><p>${esc(p.text)}</p></div>`).join("")}</div>`}`;
  }

  /* 학원 공간 */
  function space(list, video) {
    list = (list || []).filter((p) => p.img);
    return `<div class="space-grid" data-n="${list.length}">${list.map((p, i) => `
      <figure class="space-item reveal">${slotImg(p.img, p.caption, "", "사진 · 공간 " + (i + 1))}<figcaption>${esc(p.caption)}</figcaption></figure>`).join("")}</div>
      ${video && video.youtubeId ? (video.youtubeId
        ? `<div class="space-video slot-img"><iframe src="https://www.youtube-nocookie.com/embed/${esc(video.youtubeId)}" title="학원 소개 영상" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div>`
        : `<div class="space-video slot-img" data-slot="영상 · video.youtubeId"><div class="slot-img__label">${I.play}${esc(video.caption)}<br><small>유튜브 영상 ID를 넣으면 재생됩니다</small></div></div>`) : ""}`;
  }

  /* 소식 + 블로그 + 외부 채널 */
  function newsBlog(news, blog, opts = {}) {
    const chan = [
      S.brand.blog && `<a class="channel-btn" href="${esc(S.brand.blog)}" target="_blank" rel="noopener"><i>N</i>네이버 블로그</a>`,
      ...(opts.places || []).map((p) => `<a class="channel-btn" href="${esc(p.url)}" target="_blank" rel="noopener"><i>N</i>${esc(p.label)} 네이버 플레이스</a>`),
      kakao(opts.branch),
      S.brand.instagram && `<a class="channel-btn" href="${esc(S.brand.instagram)}" target="_blank" rel="noopener"><i style="background:#d62976">I</i>인스타그램</a>`,
      S.brand.youtube && `<a class="channel-btn" href="${esc(S.brand.youtube)}" target="_blank" rel="noopener"><i style="background:#f00">▶</i>유튜브</a>`,
    ].filter(Boolean).join("");
    return `
      <div class="news-blog">
        <div class="panel reveal" data-slot="문구 · site.js news">
          <div class="panel__head"><h3>주요 소식 · 특강</h3><a class="more-link" href="${esc(opts.noticeHref || "notice.html")}">전체 보기</a></div>
          ${news.slice(0, opts.max || 5).map((n) => `<a class="news-item" href="notice.html?id=${esc(n.id)}">
            <span class="news-item__status${n.status === "마감" ? " is-closed" : ""}">${esc(n.status)}</span>
            <div class="news-item__title">${esc(n.title.join(" "))}</div>
            <div class="news-item__meta">${window.exTag(esc(n.date))} · ${esc(n.kind)}${n.branch && n.branch !== "all" && B[n.branch] ? " · " + esc(B[n.branch].name) : ""}</div>
          </a>`).join("")}
        </div>
        <div class="panel reveal" data-slot="블로그 · site.js blog">
          <div class="panel__head"><h3>블로그 최신 글</h3><a class="more-link" href="news.html">전체 보기</a></div>
          ${blog.slice(0, 4).map((p) => `<a class="blog-item" href="${esc(p.url)}" target="_blank" rel="noopener"><div class="blog-item__date">${esc(p.date)}</div><div class="blog-item__title">${esc(p.title)}</div></a>`).join("")}
        </div>
      </div>
      <div class="channels reveal">${chan}</div>`;
  }

  /* 자주 묻는 질문 (대표 카드 · 검색 · 분류 · 짧은 답 → 자세한 답) */
  function faq(root, items, cats) {
    root.innerHTML = `
      ${items.some((f) => f.top) ? `<div class="faq-top">${items.map((f, i) => ({ ...f, i })).filter((f) => f.top).slice(0, 3).map((f) => `
        <button class="faq-top__card" type="button" data-open="${f.i}"><div class="faq-top__q">${esc(f.q)}</div><div class="faq-top__a">${esc(f.short)}</div></button>`).join("")}</div>` : ""}
      <div class="faq-tools">
        <label class="search"><span class="sr-only">질문 검색</span>${I.search}<input type="search" placeholder="예: 교습비, 클리닉, 내신반" autocomplete="off"></label>
        ${cats ? `<div class="pills" role="group" aria-label="질문 분류">${cats.map((c) => `<button class="pill" type="button" data-cat="${c.id}" aria-pressed="${c.id === "all"}">${esc(c.label)}</button>`).join("")}</div>` : ""}
      </div>
      <ul class="faq-list" aria-live="polite"></ul>`;
    const list = root.querySelector(".faq-list"), input = root.querySelector("input");
    let cat = "all";
    const hl = (t, q) => { let s = esc(t); if (q) { const re = new RegExp("(" + esc(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"); s = s.replace(re, "<mark>$1</mark>"); } return window.exTag(s); };
    function render() {
      const q = input.value.trim();
      const fill = (f) => {
        const g = { ...f };
        if (f.from === "consult.replyTime" && S.consult && S.consult.replyTime) g.short = S.consult.replyTime;
        return g;
      };
      const rows = items.map((f, i) => fill({ ...f, i })).filter((f) => (cat === "all" || f.cat === cat) && (!q || (f.q + (f.short || "") + (f.long || f.a || "")).includes(q)));
      list.innerHTML = rows.length ? rows.map((f) => `
        <li class="faq-item" id="faq-${f.i}">
          <button class="faq-item__q" type="button" aria-expanded="false"><span class="faq-item__text">${hl(f.q, q)}</span><span class="faq-item__icon">${I.plus}</span></button>
          <div class="faq-item__a" role="region"><div>
            ${f.short ? `<p class="faq-item__short">${hl(f.short, q)}</p>` : (f.confirm ? `<p class="faq-item__short">${todo("원장님 확인 후 답변 입력", "site.js faq")}</p>` : "")}
            ${(f.long || f.a) ? `<p class="faq-item__long">${hl(f.long || f.a, q)}</p>` : (f.confirm && f.short ? `<p class="faq-item__long">${todo("자세한 답변 원장님 확인 필요", "site.js faq")}</p>` : `<p class="faq-item__long"></p>`)}
            ${f.pending ? `<p class="faq-item__long">${todo(f.pending)}</p>` : ""}
            ${f.link ? `<p class="faq-item__long">${Object.keys(B).filter((k) => f.link[k]).map((k) => `<a class="more-link" href="${esc(f.link[k])}">${esc(B[k].name)} ${esc(f.link.label)}</a>`).join(" &nbsp; ")}</p>` : ""}
          </div></div>
        </li>`).join("") : `<li class="school-empty">찾는 질문이 없나요? 아래 상담 신청으로 편하게 물어보세요.</li>`;
      if (q && rows.length) toggle(list.querySelector(".faq-item"), true);
    }
    function toggle(item, force) {
      if (!item) return;
      const open = force ?? !item.classList.contains("is-open");
      item.classList.toggle("is-open", open);
      item.querySelector(".faq-item__q").setAttribute("aria-expanded", open);
    }
    list.addEventListener("click", (e) => { const b = e.target.closest(".faq-item__q"); b && toggle(b.closest(".faq-item")); });
    root.querySelectorAll(".pill").forEach((p) => p.addEventListener("click", () => {
      cat = p.dataset.cat; root.querySelectorAll(".pill").forEach((x) => x.setAttribute("aria-pressed", x === p)); render();
    }));
    let t; input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(render, 150); });
    root.querySelectorAll("[data-open]").forEach((c) => c.addEventListener("click", () => {
      cat = "all"; input.value = ""; root.querySelectorAll(".pill").forEach((x) => x.setAttribute("aria-pressed", x.dataset.cat === "all")); render();
      const it = document.getElementById("faq-" + c.dataset.open); toggle(it, true); it.scrollIntoView({ behavior: "smooth", block: "center" });
    }));
    render();
  }

  /* 강사 카드 */
  function teachers(list) {
    return list.map((t) => `
      <li><a class="teacher-card reveal" href="teacher.html?id=${encodeURIComponent(t.id)}">
        ${slotImg(t.photo, t.name + " 사진", "", "사진 · 강사 " + t.name)}
        <div class="teacher-card__body">
          <div class="teacher-card__role">${esc(t.role)}${t.branch && B[t.branch] ? " · " + esc(B[t.branch].name) : ""}</div>
          <h3 class="teacher-card__name">${esc(t.name)}</h3>
          <p class="teacher-card__line">${esc(t.oneLine)}</p>
        </div>
      </a></li>`).join("");
  }

  /* 전화 버튼 목록 */
  const calls = (phones, branchName, b) => phones.filter((p) => !p.noConsult).map((p) => `
    <a class="call" href="${window.telHref(p.number)}"><span class="call__icon">${I.phone}</span>
      <span><small>${esc(branchName ? branchName + " " : "")}${esc(p.label)}</small><strong>${esc(p.number)}</strong></span></a>`).join("") + (b !== undefined ? kakao(b, "call") : "");

  /* 상담 신청 후 연락 시점 안내 */
  const replyNote = () => (window.PROD && !(S.consult && S.consult.replyTime)) ? "" :  `<p class="consult__reply">${I.check}<span>상담 신청 후 연락: ${S.consult && S.consult.replyTime ? window.exTag(esc(S.consult.replyTime)) : todo("원장님 확인 필요 (예: 다음 영업일까지)", "site.js consult.replyTime")}</span></p>`;

  window.UI = { footBranch, docBlock, docSections, schoolSlug, schoolHref, feeLine, slotImg, courses, infoBlock, schools, principal, space, newsBlog, faq, teachers, calls, timetable, kakao, kakaoUrl, kakaoIsExample, replyNote, todo };
})();

/* 하위 페이지(학교 분석 · 공지 · 소개 · 블로그 · 강사) 공통 푸터: 두 지점 주소 · 전화 · 등록번호 · 교습비 · 네이버 플레이스
   (현재 홈페이지처럼 모든 페이지 아래에 학원 필수 정보를 보여 줌. 메인·지점 페이지는 각자 푸터를 채움) */
(function () {
  const grid = document.getElementById("footer-grid");
  if (!grid || grid.innerHTML.trim() || ["main", "sajik", "myeongji"].includes(document.body.dataset.page)) return;
  const S = window.SITE, B = window.BRANCHES, esc = window.esc;
  grid.innerHTML = `
    <div><a class="logo" href="index.html">${window.logoImg("dark")}</a>
      <p style="margin-top:1rem">${esc(S.brand.slogan)}</p>
      <div class="footer__links"><a href="about.html">학원 소개</a><a href="notice.html">공지 · 소식</a><a href="news.html">블로그</a><a class="footer__privacy" href="privacy.html">개인정보처리방침</a></div></div>
    ${Object.values(B).map((b) => window.UI.footBranch(b, `<a href="${b.id}.html">${esc(b.full)}</a>`)).join("")}`;
})();

