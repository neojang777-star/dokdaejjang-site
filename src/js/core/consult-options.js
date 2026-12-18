/* 상담 신청서 선택지 — 화면(js/components/consult.js)과 접수 서버(api/consult.js)가 이 파일 하나를 함께 씁니다.
   value 는 관리프로그램 DB에 저장되는 값입니다. 화면 글자(label)만 바꾸는 것은 괜찮지만,
   value 를 바꾸거나 항목을 더하려면 관리프로그램 쪽 허용 값을 먼저 맞춰야 신청이 들어갑니다.
   바꾼 뒤에는 node tools/test-consult.js 로 확인하세요. */
(function (root, options) {
  if (typeof module === "object" && module.exports) module.exports = options;
  else root.CONSULT_OPTIONS = options;
})(typeof self !== "undefined" ? self : this, {
  /* 학년: value = 화면에 보이고 신청서가 보내는 값(화면은 그대로), band = 관리프로그램 DB grade_band 값.
     2026-12-18 관리프로그램과 합의: 고른 학년을 그대로 저장 (중1 · 중2 따로, 예중1 · 예비고3 그대로, 초등은 '초등').
     예중1 · 예비고3은 관리프로그램 SQL 170 적용 뒤에만 저장됨 — 그 전에 배포하면 신청 실패.
     value 와 band 가 다르면 접수 서버가 문의 내용 끝에 '[학년] …' 처럼 한 줄로 남깁니다.
     only: 그 지점에서만 상담 (지금은 없음 · 2026-12-18 사직본원 초등관도 상담) */
  grades: [
    { value: "초등", band: "초등", level: "elem" },   // 2026-12-18 사직본원 초등관(제5508호)도 상담 → 두 지점 모두
    { value: "예중1", band: "예중1", level: "mid" },
    { value: "중1", band: "중1", level: "mid" },
    { value: "중2", band: "중2", level: "mid" },
    { value: "중3", band: "중3", level: "mid" },
    { value: "고1", band: "고1", level: "high" },
    { value: "고2", band: "고2", level: "high" },
    { value: "예비고3", band: "예비고3", level: "high" },
    { value: "고3", band: "고3", level: "high" },
  ],
  courses: [
    { value: "독서논술" },
    { value: "내신 대비" },
    { value: "수능 국어" },
    { value: "특강 · 설명회" },
    { value: "잘 모르겠어요" },
  ],
  times: [
    { label: "상관없음", value: "상관없음" },
    { label: "오후 (15–18시)", value: "오후(15–18시)" },
    { label: "저녁 (18–21시)", value: "저녁(18–21시)" },
    { label: "주말", value: "주말" },
  ],
  /* 상담 희망 일시 (선택 · 1개) — 상담 가능 시간은 여기 한 곳만 바꾸면 화면과 접수 서버에 함께 적용됩니다.
     hours: 요일(0 일요일 ~ 6 토요일)별 [첫 시작, 마지막 시작], 없으면 그날은 고를 수 없음 · 한국 시간 기준
     holidays: 고를 수 없는 공휴일. 설날 · 추석처럼 해마다 날짜가 바뀌는 날은 미리 넣어 주세요. */
  slots: {
    days: 14,
    stepMin: 30,
    max: 1,
    hours: { 0: ["10:00", "17:30"], 3: ["15:00", "21:30"], 4: ["15:00", "21:30"], 5: ["15:00", "21:30"], 6: ["10:00", "17:30"] },   // 월 · 화 휴무 (2026-12-13 기획팀장)
    holidays: ["2026-12-25", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04", "2027-01-05",   /* 12.31~1.5 연말연시 휴무 */ "2027-03-01", "2027-05-05", "2027-06-06", "2027-08-15", "2027-10-03", "2027-10-09", "2027-12-25"],
  },
});

/* 상담 희망 일시 계산 (화면 · 접수 서버 공용) */
(function (root) {
  const O = typeof module === "object" && module.exports ? module.exports : root.CONSULT_OPTIONS;
  const C = O.slots;
  const DOW = "일월화수목금토";
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (t) => `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
  const parse = (date) => { const [y, m, d] = date.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const toMin = (hm) => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };
  /* 한국 시간 기준 오늘 (기기 시간대와 상관없이) */
  function todayKST(now = new Date()) { return ymd(new Date(now.getTime() + 9 * 3600 * 1000)); }
  function timesFor(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || C.holidays.includes(date)) return [];
    const range = C.hours[parse(date).getUTCDay()];
    if (!range) return [];
    const out = [];
    for (let m = toMin(range[0]); m <= toMin(range[1]); m += C.stepMin) out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
    return out;
  }
  /* 내일부터 days 일 */
  function dates(now) {
    const base = parse(todayKST(now));
    return Array.from({ length: C.days }, (_, i) => { const date = ymd(new Date(base.getTime() + (i + 1) * 86400000)); return { date, dow: parse(date).getUTCDay(), open: timesFor(date).length > 0 }; });
  }
  const dayLabel = (date) => { const t = parse(date); return `${t.getUTCMonth() + 1}/${t.getUTCDate()}(${DOW[t.getUTCDay()]})`; };
  const label = (s) => `${dayLabel(s.date)} ${s.time}`;
  /* 받은 값 정리: 모양이 맞고 상담 가능 시간인 것만, 중복 없이 max 개까지 */
  function clean(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set(), out = [];
    for (const s of list) {
      if (!s || typeof s.date !== "string" || typeof s.time !== "string" || !timesFor(s.date).includes(s.time)) continue;
      const k = `${s.date} ${s.time}`;
      if (seen.has(k)) continue;
      seen.add(k); out.push({ date: s.date, time: s.time });
      if (out.length === C.max) break;
    }
    return out;
  }
  O.slotTools = { todayKST, dates, timesFor, dayLabel, label, clean };
})(typeof self !== "undefined" ? self : this);
