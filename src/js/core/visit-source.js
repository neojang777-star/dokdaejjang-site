/* 유입 경로: 방문자가 어디서 들어왔는지(검색 · 블로그 · QR 등)와 처음 본 페이지를 기억해, 상담 신청 때 함께 보냅니다.
   - 브라우저 창을 닫으면 지워지는 sessionStorage 에만 둡니다. 개인을 알아볼 수 있는 정보는 담지 않습니다.
   - 전단지 · 현수막 QR 이나 광고 링크에는 주소 뒤에 ?utm_source=QR&utm_campaign=전단지_12월 처럼 붙이면 그대로 기록됩니다.
   - AI(ChatGPT · 퍼플렉시티 · 제미나이 등)는 'AI · ChatGPT'처럼 앞에 AI 를 붙여 따로 보입니다. (12-24)
   - 인스타그램: 프로필 링크는 ?utm_source=instagram&utm_medium=프로필, 스토리는 utm_medium=스토리 처럼 붙이면 구분됩니다.
   - 사용: VisitSource.get() → "네이버 검색 · 첫 페이지 /school/sajikgo/" */
(function () {
  const KEY = "jdd_source";
  // 12-24: AI 유입(ChatGPT 등)을 따로 표시 — 구글 검색 규칙보다 먼저 (gemini.google.com 이 '구글 검색'으로 잡히지 않게)
  const AI = [
    [/(^|\.)(chatgpt\.com|chat\.openai\.com|openai\.com)$/, "AI · ChatGPT"],
    [/(^|\.)perplexity\.ai$/, "AI · 퍼플렉시티"],
    [/(^|\.)(gemini\.google\.com|bard\.google\.com)$/, "AI · 제미나이"],
    [/(^|\.)(copilot\.microsoft\.com|copilot\.cloud\.microsoft)$/, "AI · 코파일럿"],
    [/(^|\.)claude\.ai$/, "AI · 클로드"],
    [/(^|\.)wrtn\.ai$/, "AI · 뤼튼"],
    [/(^|\.)(clova-x\.naver\.com|clovax\.naver\.com|cue\.search\.naver\.com)$/, "AI · 네이버 클로바X · 큐:"],
    [/(^|\.)(chat\.deepseek\.com|deepseek\.com)$/, "AI · 딥시크"],
    [/(^|\.)(grok\.com|x\.ai)$/, "AI · 그록"],
    [/(^|\.)(meta\.ai)$/, "AI · 메타 AI"],
  ];
  const HOSTS = [
    ...AI,
    [/(^|\.)search\.naver\.com$/, "네이버 검색"],
    [/(^|\.)blog\.naver\.com$/, "네이버 블로그"],
    [/(^|\.)cafe\.naver\.com$/, "네이버 카페"],
    [/(^|\.)(map\.naver\.com|place\.naver\.com)$/, "네이버 지도 · 플레이스"],
    [/(^|\.)naver\.(com|me)$/, "네이버"],
    [/(^|\.)google\.[a-z.]+$/, "구글 검색"],
    [/(^|\.)daum\.net$/, "다음 검색"],
    [/(^|\.)bing\.com$/, "빙 검색"],
    [/(^|\.)instagram\.com$/, "인스타그램"],   // l.instagram.com (게시물·프로필 링크)도 여기
    [/(^|\.)threads\.(net|com)$/, "스레드"],
    [/(^|\.)(facebook\.com|fb\.com)$/, "페이스북"],
    [/(^|\.)(youtube\.com|youtu\.be)$/, "유튜브"],
    [/(^|\.)kakao\.com$/, "카카오"],
  ];

  // utm_source 이름 정리: ChatGPT 는 링크에 ?utm_source=chatgpt.com 을 붙여 보냄 · 인스타 프로필 링크는 ?utm_source=instagram
  const SRC = [
    [/chatgpt|openai/i, "AI · ChatGPT"], [/perplexity/i, "AI · 퍼플렉시티"], [/gemini/i, "AI · 제미나이"], [/copilot/i, "AI · 코파일럿"],
    [/claude/i, "AI · 클로드"], [/wrtn|뤼튼/i, "AI · 뤼튼"], [/^(instagram|insta|ig|인스타|인스타그램)$/i, "인스타그램"], [/threads/i, "스레드"],
  ];

  function detect() {
    const q = new URLSearchParams(location.search);
    const s0 = q.get("utm_source") || "";
    const hit0 = SRC.find(([re]) => re.test(s0));
    const utm = [hit0 ? hit0[1] : s0, q.get("utm_medium"), q.get("utm_campaign")].filter(Boolean).join(" · ");
    if (utm) return utm.slice(0, 80);
    let host = "";
    try { host = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
    // 인스타그램 앱 안 브라우저는 들어온 곳(referrer)을 안 남기는 경우가 많아 앱 표시(userAgent)로 알아봄
    const ua = navigator.userAgent || "";
    if (!host && /Instagram/i.test(ua)) return "인스타그램 (앱)";
    if (!host && /Barcelona|Threads/i.test(ua)) return "스레드 (앱)";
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
