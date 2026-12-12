/* =========================================================
   원장님 컨펌용 '시안 검토' 패널
   - 테마(베이지/블랙) · 인트로(효과 번호 · 강도) · 슬라이드 속도 · 움직임 강도
     · 실적 섹션 보이기 · 문구/사진 자리 표시 · 페이지 이동 · 뒤로
   - 바꾼 값은 이 브라우저에만 저장됩니다. 확정한 값은 data/site.js 의 review 에 적으세요.
   - 공개할 때: site.js review.panel = false (또는 이 파일을 불러오는 한 줄 삭제)
   ========================================================= */
(function () {
  if (!window.REVIEW || !window.REVIEW.get().panel) return;
  const R = window.REVIEW;
  const esc = window.esc;
  const page = document.body.dataset.page || "main";

  /* ---------- 지나온 페이지 기록 (미리보기 창 밖으로 나가지 않는 '뒤로') ---------- */
  const TK = "jdd_trail";
  const here = (location.pathname.split("/").pop() || "index.html") + location.search;
  let trail = [];
  try { trail = JSON.parse(sessionStorage.getItem(TK) || "[]"); } catch (e) {}
  if (trail.at(-1) !== here) trail.push(here);
  trail = trail.slice(-30);
  const saveTrail = () => { try { sessionStorage.setItem(TK, JSON.stringify(trail)); } catch (e) {} };
  saveTrail();
  function back() {
    trail.pop();
    let prev = trail.pop();
    while (prev && prev === here) prev = trail.pop();
    saveTrail();
    location.href = prev || "index.html";
  }

  const css = `
  .rv-fab{position:fixed;left:16px;bottom:16px;z-index:1001;display:flex;gap:8px}
  .rv-fab button{min-height:46px;padding:0 16px;border-radius:999px;border:0;cursor:pointer;font:800 14px/1 var(--font-sans);color:#fff;background:#231815;box-shadow:0 8px 22px -8px rgba(0,0,0,.55)}
  .rv-fab .rv-open{background:#cc4800}
  .rv-fab button:focus-visible,.rv button:focus-visible,.rv select:focus-visible{outline:2px solid #ff8a3d;outline-offset:3px}
  .rv{position:fixed;left:16px;bottom:72px;z-index:1002;width:min(360px,calc(100vw - 32px));max-height:calc(100vh - 120px);overflow:auto;
    background:#fffdf9;color:#231815;border-radius:18px;box-shadow:0 24px 60px -20px rgba(0,0,0,.55);border:1px solid rgba(35,24,21,.12);
    font:14px/1.5 var(--font-sans);padding:16px 16px 12px;display:none}
  .rv.is-open{display:block}
  .rv h2{font-size:16px;margin:0 0 2px;display:flex;justify-content:space-between;align-items:center}
  .rv h2 button{width:36px;height:36px;border-radius:50%;border:0;background:#f3e9dc;cursor:pointer;font-size:16px}
  .rv p.rv-sub{margin:0 0 10px;color:#6b5f5a;font-size:12px}
  .rv-row{padding:10px 0;border-top:1px solid rgba(35,24,21,.1)}
  .rv-row>b{display:block;font-size:12px;color:#6b5f5a;margin-bottom:6px}
  .rv-seg{display:flex;flex-wrap:wrap;gap:4px}
  .rv-sw{display:grid;grid-template-columns:repeat(2,1fr);gap:4px}
  .rv-sw button{display:flex;align-items:center;gap:6px;min-height:32px;padding:0 8px;border-radius:9px;border:1px solid rgba(35,24,21,.14);background:#fff;cursor:pointer;font:700 12px var(--font-sans);color:#231815;text-align:left}
  .rv-sw button i{flex:none;width:14px;height:14px;border-radius:4px;background:var(--c)}
  .rv-sw button[aria-pressed="true"]{border-color:var(--c);box-shadow:inset 0 0 0 2px var(--c)}
  .rv-seg button{flex:1 1 auto;min-height:38px;padding:0 10px;border-radius:10px;border:1px solid rgba(35,24,21,.14);background:#fff;cursor:pointer;font:700 13px var(--font-sans);color:#231815}
  .rv-seg button[aria-pressed="true"]{background:#cc4800;border-color:#cc4800;color:#fff}
  .rv select{width:100%;min-height:40px;border-radius:10px;border:1px solid rgba(35,24,21,.14);background:#fff;padding:0 10px;font:600 13px var(--font-sans);color:#231815;margin-bottom:6px}
  .rv-links{display:grid;grid-template-columns:1fr 1fr;gap:4px}
  .rv-links a,.rv-links button{display:grid;place-items:center;min-height:38px;border-radius:10px;background:#f3e9dc;font:700 13px var(--font-sans);color:#231815;border:0;cursor:pointer;text-decoration:none}
  .rv-links a[aria-current="page"]{background:#231815;color:#fff}
  .rv-foot{display:flex;justify-content:space-between;gap:8px;margin-top:8px;font-size:12px;color:#6b5f5a}
  .rv-foot button{border:0;background:none;color:#c24400;font:700 12px var(--font-sans);cursor:pointer;text-decoration:underline}
  @media (max-width:960px){.rv-fab{bottom:calc(var(--mobile-bar-h,64px) + 12px)}.rv{bottom:calc(var(--mobile-bar-h,64px) + 66px);max-height:calc(100vh - 160px)}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const effects = (window.IntroFX && window.IntroFX.effects) || [];
  const seg = (key, opts) => `<div class="rv-seg" data-key="${key}">${opts.map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join("")}</div>`;
  const pages = [["index.html", "본원 홈", "main"], ["sajik.html", "사직본원", "sajik"], ["myeongji.html", "명지분원", "myeongji"], ["about.html", "학원 소개", "about"], ["notice.html", "공지", "notice"], ["news.html", "블로그", "news"], ["school.html?s=jinyeogo", "학교 분석", "school"], ["intro-gallery.html", "인트로 비교", "gallery"], ["content.html", "✎ 내용 입력", "content"], ["admin.html", "⚙ 관리 화면", "admin"]];

  const fab = document.createElement("div");
  fab.className = "rv-fab";
  fab.innerHTML = `<button type="button" class="rv-back">← 뒤로</button><button type="button" class="rv-open" aria-expanded="false" aria-controls="rv-panel">시안 검토</button>`;
  const panel = document.createElement("div");
  panel.className = "rv"; panel.id = "rv-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "시안 검토");
  panel.innerHTML = `
    <h2>시안 검토 <button type="button" class="rv-close" aria-label="닫기">✕</button></h2>
    <p class="rv-sub">원장님 확인용 · 바꾼 값은 이 브라우저에만 적용됩니다</p>
    
    <div class="rv-row"><b>첫 진입 인트로</b>
      <select data-key="introEffect" aria-label="인트로 효과">${effects.map((e) => `<option value="${e.id}">${String(e.id).padStart(2, "0")} · ${esc(e.name)}</option>`).join("")}</select>
      ${seg("introIntensity", [["off", "끔"], ["soft", "약하게"], ["full", "강하게"]])}
      <div class="rv-links" style="margin-top:6px"><button type="button" class="rv-replay" style="grid-column:span 2">▶ 인트로 다시 보기</button></div></div>
    <div class="rv-row"><b>소식 · 특강 슬라이드 넘김</b>${seg("slideSeconds", [["2", "2초"], ["3", "3초"], ["5", "5초"], ["0", "멈춤"]])}</div>
    <div class="rv-row"><b>스크롤 애니메이션 강도</b>${seg("motion", [["off", "끔"], ["soft", "약하게"], ["normal", "보통"]])}</div>
    <div class="rv-row"><b>입시 실적 섹션</b>${seg("showResults", [["true", "보이기"], ["false", "숨기기"]])}</div>
    <div class="rv-row"><b>문구 · 사진 자리 표시 (수정 위치 이름표)</b>${seg("showSlots", [["false", "끄기"], ["true", "켜기"]])}</div>
    <div class="rv-row"><b>페이지 이동</b><div class="rv-links">${pages.map(([h, l, p], i) => `<a href="${h}"${p === page ? ' aria-current="page"' : ""}${i === pages.length - 1 ? ' style="grid-column:span 2;background:#cc4800;color:#fff"' : ""}>${l}</a>`).join("")}</div></div>
    <div class="rv-foot"><span>확정 값은 data/site.js 의 review 에 적습니다</span><button type="button" class="rv-reset">기본값</button></div>`;
  document.body.append(fab, panel);

  function sync() {
    const s = R.get();
    panel.querySelectorAll(".rv-seg").forEach((g) => g.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(s[g.dataset.key]) === b.dataset.v)));
    panel.querySelector('select[data-key="introEffect"]').value = String(s.introEffect);
    panel.querySelectorAll(".rv-sw button[data-a2]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.a2 === String(s.accent2[window.SITE_KEY]))));
    panel.querySelectorAll(".rv-sw button[data-bg]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.bg === String(s.bg))));
  }
  panel.querySelectorAll(".rv-sw button[data-bg]").forEach((b) => b.addEventListener("click", () => { R.set("bg", b.dataset.bg); sync(); }));
  panel.querySelectorAll(".rv-sw button[data-a2]").forEach((b) => b.addEventListener("click", () => { R.set("accent2", Object.assign({}, R.get().accent2, { [window.SITE_KEY]: b.dataset.a2 })); sync(); }));
  panel.querySelectorAll(".rv-seg button").forEach((b) => b.addEventListener("click", () => {
    const key = b.closest(".rv-seg").dataset.key;
    let v = b.dataset.v;
    if (key === "slideSeconds") v = Number(v);
    if (key === "showResults" || key === "showSlots") v = v === "true";
    R.set(key, v); sync();
    if (key === "motion") document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  }));
  panel.querySelector("select").addEventListener("change", (e) => { R.set("introEffect", Number(e.target.value)); if (R.get().introIntensity === "off") R.set("introIntensity", "soft"); sync(); });
  panel.querySelector(".rv-replay").addEventListener("click", () => {
    try { sessionStorage.removeItem("jdd_intro_seen"); } catch (e) {}
    if (R.get().introIntensity === "off") R.set("introIntensity", "soft");
    trail.pop(); saveTrail();
    location.href = "index.html?intro=1";
  });
  panel.querySelector(".rv-reset").addEventListener("click", () => R.reset());
  const openBtn = fab.querySelector(".rv-open");
  const setOpen = (o) => { panel.classList.toggle("is-open", o); openBtn.setAttribute("aria-expanded", String(o)); };
  openBtn.addEventListener("click", () => setOpen(!panel.classList.contains("is-open")));
  panel.querySelector(".rv-close").addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  fab.querySelector(".rv-back").addEventListener("click", back);
  sync();
})();
