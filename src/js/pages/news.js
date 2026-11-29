/* 블로그 최신 글 (news.html, 공개 주소 /news/) — 내용은 data/site.js 의 blog
   ※ 현재 홈페이지처럼 자동 갱신하려면 tools/build-site.py 가 네이버 블로그 RSS 로 blog 목록을 채우도록 연결합니다(작업 순서도 참고). */
(function () {
  const S = window.SITE, esc = window.esc;
  document.getElementById("main").innerHTML = `
    <section class="p-hero">
      <div class="container">
        <p class="crumb"><a href="index.html">홈</a> › 블로그 최신 글</p>
        <span class="eyebrow">네이버 블로그</span>
        <h1 class="p-hero__title">블로그 최신 글</h1>
        <p class="p-hero__lead">장독대국어논술학원 네이버 블로그 최신 글입니다.</p>
        <div class="p-hero__cta"><a class="btn btn--primary" href="${esc(S.brand.blog)}" target="_blank" rel="noopener">네이버 블로그 가기</a><a class="btn btn--ghost" href="notice.html">공지 · 소식</a></div>
      </div>
    </section>
    <section class="section section--tight">
      <div class="container">
        <ul class="notice-list">${S.blog.map((p) => `
          <li><a class="notice-row" href="${esc(p.url)}" target="_blank" rel="noopener">
            <span class="news-item__status is-closed">블로그</span>
            <span class="notice-row__title">${esc(p.title)}</span>
            <span class="notice-row__meta">${esc(p.date)}</span>
          </a></li>`).join("")}</ul>
      </div>
    </section>`;
})();
