/* PC 오른쪽 퀵메뉴 (961px 이상). 휴대폰은 하단 상담 바(mobile-bar)를 씁니다.
   지점 페이지에서는 그 지점 전화 · 상담 · 오시는 길로 연결합니다. */
(function quickMenu() {
  const page = (location.pathname.split("/").pop() || "index.html");
  if (/^(admin|content|intro-gallery)/.test(page) || !window.ICONS || !window.SITE) return;
  const I = window.ICONS, B = window.BRANCHES || {}, S = window.SITE;
  const bid = document.documentElement.dataset.branch;
  const b = bid && B[bid];
  const home = b ? bid + ".html" : "index.html";
  const sameHome = b ? (page === bid + ".html") : (page === "index.html" || page === "");
  const at = (hash) => (sameHome ? "" : home) + hash;
  const kakaoRaw = (b && b.kakao) || (S.brand && S.brand.kakao) || "";
  const kakao = kakaoRaw.replace(/\[예시\]\s?/, "");
  const items = [
    { cls: "qm__item--main", href: at("#consult"), icon: I.pen, label: "상담 신청" },
    b && b.phones && b.phones[0]
      ? { href: window.telHref(b.phones[0].number), icon: I.phone, label: "전화 상담" }
      : { href: at("#consult"), icon: I.phone, label: "전화 상담" },
    kakao ? { href: kakao, icon: I.kakao, label: "카톡 상담", ext: true } : null,
    { href: b ? at("#location") : "index.html#branches", icon: I.map, label: b ? "오시는 길" : "지점 안내" },
  ].filter(Boolean);
  const nav = document.createElement("nav");
  nav.className = "qm"; nav.setAttribute("aria-label", "빠른 메뉴");
  const charBase = window.PROD ? "/" : "";
  nav.innerHTML = items.map((it) => `<a class="qm__item ${it.cls || ""}" href="${window.esc(it.href)}"${it.ext ? ' target="_blank" rel="noopener"' : ""}>${it.icon}<span>${it.label}</span></a>`).join("")
    + `<button class="qm__top" type="button" aria-label="맨 위로">${I.arrow}</button>`;
  document.body.appendChild(nav);
  nav.querySelector(".qm__top").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();
