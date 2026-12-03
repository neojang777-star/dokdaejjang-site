/* 자주 묻는 질문: 처음엔 6개만, 나머지는 '질문 더 보기' */
document.addEventListener("DOMContentLoaded", () => setTimeout(function faqMore() {
  document.querySelectorAll(".faq-list").forEach((list) => {
    const run = () => {
      const items = [...list.children].filter((li) => li.classList.contains("faq-item"));
      const old = list.parentNode.querySelector(".faq-more"); if (old) old.remove();
      if (items.length <= 6 || list.dataset.open === "1") { items.forEach((li) => (li.hidden = false)); return; }
      items.forEach((li, i) => (li.hidden = i >= 6));
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "btn btn--ghost faq-more";
      btn.textContent = `질문 ${items.length - 6}개 더 보기`;
      btn.addEventListener("click", () => { list.dataset.open = "1"; run(); });
      list.after(btn);
    };
    run();
    new MutationObserver(run).observe(list, { childList: true });   /* 검색하면 다시 계산 */
  });
}, 120));
