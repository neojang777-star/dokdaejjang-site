/* =========================================================
   시작 화면 재생
   - 효과 번호 · 강도: data/site.js 의 review.introEffect · review.introIntensity (검토 패널에서 바꿀 수 있음)
     주소 끝에 ?fx=번호 를 붙이면 그 효과로 미리 볼 수 있음
   - 밖에서 새로 들어올 때마다 재생, 사이트 안 이동 · 새로고침 · 뒤로가기는 재생 안 함 (?intro=1 이면 항상 재생)
   - '건너뛰기' 버튼 · Esc · Enter 로 즉시 종료
   - 동작 줄이기 설정 사용자는 차분한 버전
   - 휴대폰: 시작 화면 동안 뒤의 본문은 그리지 않음(css), 3D 겹 수 줄임, 슬로건 글꼴 도착 후 시작(최대 0.8초)
   - 끝나면 document 에 'intro:done' 이벤트 → 메인 첫 화면 등장 연출 시작
   ========================================================= */
(function () {
  const intro = document.getElementById("intro");
  if (!intro || !window.IntroFX) return;

  const params = new URLSearchParams(location.search);
  /* 2026-11-29 원장님 요청: 밖에서 홈페이지로 새로 들어올 때마다 재생
     (주소 입력 · 즐겨찾기 · 네이버/카톡 링크 · 다른 사이트에 갔다가 다시 들어옴 → 재생)
     사이트 안에서 메뉴 · 로고로 이동, 새로고침, 뒤로가기 → 재생 안 함 */
  const force = params.get("intro") === "1" || params.has("fx");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = window.REVIEW ? window.REVIEW.get() : {};
  const intensity = params.has("fx") ? "full" : (R.introIntensity || "soft");   /* off | soft | full */
  let fromInside = false;
  try { fromInside = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
  let navType = "navigate";
  try { navType = (performance.getEntriesByType("navigation")[0] || {}).type || "navigate"; } catch (e) {}
  const seen = fromInside || navType === "reload" || navType === "back_forward";
  if ((seen && !force) || (intensity === "off" && !params.has("fx"))) { intro.remove(); return; }

  intro.hidden = false;
  document.body.classList.add("is-intro");
  const stage = intro.querySelector(".intro__stage");
  const effect = reduced ? IntroFX.reduced : IntroFX.get(params.get("fx") || R.introEffect || 1);
  const theme = document.documentElement.dataset.theme;
  /* 휴대폰: 3D 겹 수를 줄이고, 슬로건 글꼴이 도착한 뒤 시작 (도중에 글꼴이 바뀌며 멈칫하던 문제, 2026-12-03) */
  const lite = window.matchMedia("(max-width: 760px)").matches;

  let done = false, timer = 0;
  function finish() {
    if (done) return;
    done = true;
    clearTimeout(timer);
    /* 뒤의 본문을 먼저 그린 다음(마지막 장면이 멈춰 있는 동안) 사라지기 시작 → 사라지는 도중 멈칫하지 않음 */
    document.body.classList.remove("is-intro");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      intro.classList.add("is-leaving");
      document.dispatchEvent(new CustomEvent("intro:done"));
      setTimeout(() => { IntroFX.stop(stage); intro.remove(); }, 550);
    }));
  }
  function play() {
    if (done) return;
    const ms = effect.run(stage, { intensity, theme, lite });
    intro.style.setProperty("--intro-ms", ms + "ms");
    timer = setTimeout(finish, ms);
  }
  intro.querySelector(".intro__skip").addEventListener("click", finish);
  document.addEventListener("keydown", function onKey(e) {
    if (e.key === "Escape" || e.key === "Enter") { finish(); document.removeEventListener("keydown", onKey); }
  });

  if (lite) {
    /* 바탕만 먼저 깔고, 본문 스크립트가 페이지를 다 만든 뒤 + 슬로건 글꼴이 온 뒤(최대 0.8초) 시작 */
    stage.className = "fx fx--" + (theme === "beige" ? "light" : "dark");
    const pageReady = new Promise((r) => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", r, { once: true }) : r()))
      .then(() => new Promise((r) => setTimeout(r, 120)));
    const font = document.fonts && document.fonts.load
      ? Promise.race([document.fonts.load('700 1em "Noto Serif KR"', "장쌤이랑 독하게 공부해 대학가자 국어논술학원"), new Promise((r) => setTimeout(r, 800))]).catch(() => {})
      : Promise.resolve();
    Promise.all([pageReady, font]).then(play);
  } else play();
})();
