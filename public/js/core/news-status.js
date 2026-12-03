/* 소식 자동 마감 — 화면(js/core/settings.js)과 매일 자동 마감 점검(tools/check-closed.js)이 이 파일 하나를 함께 씁니다.
   마감 기준일: until(마감일)이 있으면 그날, 없으면 events 의 마지막 일정 날짜(end 또는 start).
   기준일 다음 날 0시(한국 시간)부터 '마감'입니다. 둘 다 없으면 상태를 손으로 바꿔야 합니다. */
(function (root, api) {
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.NewsStatus = api;
})(typeof self !== "undefined" ? self : this, (function () {
  function closeDate(n) {
    if (n.until) return n.until;
    const days = (n.events || []).map((e) => String(e.end || e.start || "").slice(0, 10)).filter(Boolean).sort();
    return days.length ? days[days.length - 1] : "";
  }

  function ymd(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
  }

  function isClosed(n, today) {
    if (n.status === "마감") return true;
    const d = closeDate(n);
    return !!d && d < today;
  }

  function apply(news, today) {
    news.forEach((n) => { if (isClosed(n, today)) n.status = "마감"; });
    return news;
  }

  return { closeDate, ymd, isClosed, apply };
})());
