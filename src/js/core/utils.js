/* 공통 도구: 글자 이스케이프, 전화 링크, 로고, 예시 표시, 굵게 표시 */
window.esc = function (s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
};
window.telHref = (n) => "tel:" + String(n || "").replace(/[^0-9+]/g, "");
/* 원본 로고 이미지 (assets/img). variant: "auto"(테마 따라) | "dark"(어두운 배경용) */
window.logoImg = (variant = "auto") => {
  const R = window.ROOT || "";
  const light = `<img class="logo__img logo__img--light" src="${R}assets/img/logo-wide.png" alt="장쌤이랑 독하게 공부해 대학가자 장독대국어논술학원" width="659" height="160">`;
  const dark = `<img class="logo__img logo__img--dark" src="${R}assets/img/logo-wide-dark.png" alt="${variant === "dark" ? "장쌤이랑 독하게 공부해 대학가자 장독대국어논술학원" : ""}" width="659" height="160">`;
  return variant === "dark" ? dark.replace("logo__img--dark", "logo__img--only") : light + dark;
};
/* 이미 HTML 로 바뀐 글 안의 "[예시]" 를 작은 '예시' 표시로 */
window.exTag = (html) => String(html ?? "").replace(/\[예시\]\s?/g, '<span class="ex-tag">예시</span>');

/* 글 안의 **굵게** 를 <b> 로 (esc 한 뒤에 사용) */
window.boldMd = (html) => String(html ?? "").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

/* 사진 불러오기 표시: 도착한 사진에 is-loaded (모양은 css/components/image-load.css) */
(function () {
  const done = (e) => { if (e.target.tagName === "IMG") e.target.classList.add("is-loaded"); };
  document.addEventListener("load", done, true);
  document.addEventListener("error", done, true);
  for (const img of document.images) if (img.complete) img.classList.add("is-loaded");
  document.documentElement.classList.add("img-fx");
})();
