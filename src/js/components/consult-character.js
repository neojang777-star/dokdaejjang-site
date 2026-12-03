/* 상담 칸 제목 왼쪽에 생각하는 장쌤 캐릭터 */
document.addEventListener("DOMContentLoaded", () => setTimeout(function jangssam() {
  const base = window.PROD ? "/" : "";
  document.querySelectorAll(".section--band .consult > div:first-child").forEach((col) => {
    if (col.querySelector(".consult__char")) return;
    const h2 = col.querySelector("h2"); if (!h2) return;
    /* 제목 묶음(머리글 · 제목 · 설명)을 한 칸으로 모으고, 그 왼쪽에 생각하는 장쌤 */
    const head = document.createElement("div"); head.className = "consult__head";
    const txt = document.createElement("div");
    [...col.children].filter((el) => el === h2 || el.classList.contains("eyebrow") || (el.classList.contains("section-lead") && el.previousElementSibling === h2)).forEach((el) => txt.appendChild(el));
    head.innerHTML = `<figure class="consult__char"><img src="${base}assets/img/char/jangssam-think.webp" alt="생각하는 장쌤 캐릭터" width="600" height="791"></figure>`;
    head.appendChild(txt);
    col.prepend(head);
  });
}, 80));
