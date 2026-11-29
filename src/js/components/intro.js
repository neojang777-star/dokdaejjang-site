/* =========================================================
   시작 화면 재생
   - 효과 번호 · 강도: data/site.js 의 review.introEffect · review.introIntensity (검토 패널에서 바꿀 수 있음)
     주소 끝에 ?fx=번호 를 붙이면 그 효과로 미리 볼 수 있음
   - 밖에서 새로 들어올 때마다 재생, 사이트 안 이동 · 새로고침 · 뒤로가기는 재생 안 함 (?intro=1 이면 항상 재생)
   - '건너뛰기' 버튼 · Esc · Enter 로 즉시 종료
   - 동작 줄이기 설정 사용자는 차분한 버전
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
  const ms = effect.run(stage, { intensity, theme: document.documentElement.dataset.theme });
  intro.style.setProperty("--intro-ms", ms + "ms");

  let done = false;
  function finish() {
    if (done) return;
    done = true;
    intro.classList.add("is-leaving");
    document.body.classList.remove("is-intro");
    document.dispatchEvent(new CustomEvent("intro:done"));
    setTimeout(() => { IntroFX.stop(stage); intro.remove(); }, 550);
  }
  const timer = setTimeout(finish, ms);
  intro.querySelector(".intro__skip").addEventListener("click", () => { clearTimeout(timer); finish(); });
  document.addEventListener("keydown", function onKey(e) {
    if (e.key === "Escape" || e.key === "Enter") { clearTimeout(timer); finish(); document.removeEventListener("keydown", onKey); }
  });
})();
