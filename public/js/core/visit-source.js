/* 유입 경로: 방문자가 어디서 들어왔는지(검색 · 블로그 · QR 등)와 처음 본 페이지를 기억해, 상담 신청 때 함께 보냅니다.
   - 브라우저 창을 닫으면 지워지는 sessionStorage 에만 둡니다. 개인을 알아볼 수 있는 정보는 담지 않습니다.
   - 전단지 · 현수막 QR 이나 광고 링크에는 주소 뒤에 ?utm_source=QR&utm_campaign=전단지_12월 처럼 붙이면 그대로 기록됩니다.
   - 사용: VisitSource.get() → "네이버 검색 · 첫 페이지 /school/sajikgo/" */
(function () {
  const KEY = "jdd_source";
  const HOSTS = [
    [/(^|\.)search\.naver\.com$/, "네이버 검색"],
    [/(^|\.)blog\.naver\.com$/, "네이버 블로그"],
    [/(^|\.)cafe\.naver\.com$/, "네이버 카페"],
    [/(^|\.)(map\.naver\.com|place\.naver\.com)$/, "네이버 지도 · 플레이스"],
    [/(^|\.)naver\.(com|me)$/, "네이버"],
    [/(^|\.)google\.[a-z.]+$/, "구글 검색"],
    [/(^|\.)daum\.net$/, "다음 검색"],
    [/(^|\.)bing\.com$/, "빙 검색"],
    [/(^|\.)instagram\.com$/, "인스타그램"],
    [/(^|\.)(facebook\.com|fb\.com)$/, "페이스북"],
    [/(^|\.)(youtube\.com|youtu\.be)$/, "유튜브"],
    [/(^|\.)kakao\.com$/, "카카오"],
  ];

  function detect() {
    const q = new URLSearchParams(location.search);
    const utm = [q.get("utm_source"), q.get("utm_medium"), q.get("utm_campaign")].filter(Boolean).join(" · ");
    if (utm) return utm.slice(0, 80);
    let host = "";
    try { host = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
    if (!host) return "직접 방문 (주소 입력 · 즐겨찾기 · 메신저 링크)";
    const hit = HOSTS.find(([re]) => re.test(host));
    return hit ? hit[1] : host.replace(/^www\./, "");
  }

  function sameSite() {
    try { return !!document.referrer && new URL(document.referrer).host === location.host; } catch (e) { return false; }
  }

  try {
    if (!sessionStorage.getItem(KEY) && !sameSite()) {
      sessionStorage.setItem(KEY, JSON.stringify({ from: detect(), landing: decodeURI(location.pathname) }));
    }
  } catch (e) {}

  window.VisitSource = {
    get() {
      try {
        const v = JSON.parse(sessionStorage.getItem(KEY) || "null");
        return v ? `${v.from} · 첫 페이지 ${v.landing}` : "";
      } catch (e) { return ""; }
    },
  };
})();
