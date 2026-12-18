/* 상담 신청서 선택지와 접수 서버가 맞는지 확인합니다.
   저장소 맨 위에서:  node src/tools/test-consult.js   (또는 이 폴더에서 node tools/test-consult.js)
   선택지(js/core/consult-options.js)를 바꾼 뒤 꼭 실행하세요. */
const path = require("path");
const fs = require("fs");
const assert = require("assert");
const Module = require("module");

const here = path.resolve(__dirname, "..");
const repo = fs.existsSync(path.join(here, "api")) ? here : path.resolve(here, "..");
const optionsFile = [path.join(here, "js/core/consult-options.js"), path.join(repo, "public/js/core/consult-options.js")].find(fs.existsSync);

/* api/consult.js 는 public/ 의 선택지 파일을 읽으므로, 원본(src) 기준으로 시험할 때는 그 경로를 원본 파일로 돌림 */
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request.endsWith("public/js/core/consult-options.js")) return optionsFile;
  return resolve.call(this, request, parent, ...rest);
};

const OPTIONS = require(optionsFile);
const { toRow } = require(path.join(repo, "api/consult.js"));

const base = { branch: "sajik", grade: "고1", course: "", name: "홍길동", phone: "010-1234-5678", time: OPTIONS.times[0].label, agree: "동의" };
let count = 0;
const accepts = (d, label) => { const r = toRow({ ...base, ...d }); assert.ok(r.row, `${label} 이(가) 접수 서버에서 거절됨: ${r.invalid}`); count++; };
const rejects = (d, field) => { const r = toRow({ ...base, ...d }); assert.ok(!r.row && r.invalid.includes(field), `${field} 오류를 잡지 못함`); count++; };

OPTIONS.grades.forEach((g) => accepts({ grade: g.value, branch: g.only || "sajik" }, `학년 '${g.value}'`));
accepts({ grade: "초등", branch: "sajik" }, "초등 · 사직본원(초등관)");
// 2026-12-18 관리프로그램 합의: 고른 학년 그대로 저장
[["초등", "초등", "myeongji"], ["예중1", "예중1"], ["중1", "중1"], ["중2", "중2"], ["중3", "중3"], ["고1", "고1"], ["고2", "고2"], ["예비고3", "예비고3"], ["고3", "고3"]]
  .forEach(([v, band, br]) => { assert.strictEqual(toRow({ ...base, grade: v, branch: br || "sajik" }).row.grade_band, band, v); count++; });
assert.strictEqual(toRow({ ...base, grade: "중2", message: "질문", source: "QR" }).row.question, "질문\n\n[유입] QR"); count++;
assert.strictEqual(toRow({ ...base, grade: "고1" }).row.question, null); count++;
OPTIONS.courses.forEach((c) => accepts({ course: c.value }, `과정 '${c.value}'`));
accepts({ course: OPTIONS.courses.map((c) => c.value).join(", ") }, "과정 여러 개");
OPTIONS.times.forEach((t) => accepts({ time: t.label }, `연락 시간 '${t.label}'`));
["sajik", "myeongji"].forEach((b) => accepts({ branch: b }, `지점 '${b}'`));

rejects({ grade: "중학생" }, "grade_band");
rejects({ phone: "02-123-4567" }, "phone");
rejects({ agree: "" }, "agree");
rejects({ branch: "busan" }, "branch_site");

/* 유입 경로는 문의 내용 끝에 한 줄로 붙고, 문의 내용과 합쳐도 2000자를 넘지 않음 */
const question = (d) => toRow({ ...base, ...d }).row.question;
assert.strictEqual(question({ message: "질문", source: "네이버 검색 · 첫 페이지 /" }), "질문\n\n[유입] 네이버 검색 · 첫 페이지 /"); count++;
assert.strictEqual(question({ source: "QR · 전단지" }), "[유입] QR · 전단지"); count++;
assert.strictEqual(question({}), null); count++;
assert.ok(question({ message: "가".repeat(2000), source: "구글 검색" }).length <= 2000); count++;

/* 상담 희망 일시: 상담 가능 시간만, 중복 없이 최대 3개, 아무것도 없으면 [] */
const T = OPTIONS.slotTools;
const open = T.dates().filter((d) => d.open);
const [d1, d2] = open, t1 = T.timesFor(d1.date)[0], t2 = T.timesFor(d2.date)[1];
const slots = (v) => toRow({ ...base, pref_slots: v }).row.pref_slots;
assert.deepStrictEqual(slots(undefined), []); count++;
assert.deepStrictEqual(slots([{ date: d1.date, time: t1 }, { date: d1.date, time: t1 }, { date: d2.date, time: t2 }]), [{ date: d1.date, time: t1 }, { date: d2.date, time: t2 }].slice(0, OPTIONS.slots.max)); count++;
assert.strictEqual(slots(T.timesFor(d1.date).slice(0, 5).map((time) => ({ date: d1.date, time }))).length, OPTIONS.slots.max); count++;
const monday = T.dates().find((d) => d.dow === 1).date;   /* 월 · 화 휴무 */
assert.deepStrictEqual(slots([{ date: monday, time: "16:00" }, { date: d1.date, time: "23:00" }, "x"]), []); count++;
assert.ok(T.dates().every((d) => d.date > T.todayKST()), "오늘이나 지난 날짜가 나옴"); count++;

/* DB에 pref_slots 칸이 없을 때: 칸을 빼고 문의 내용 끝에 붙여 한 번만 다시 보냄 */
(async () => {
  const handler = require(path.join(repo, "api/consult.js"));
  const run = async (replies, body) => {
    const sent = [];
    global.fetch = async (url, o) => { sent.push(JSON.parse(o.body)); const [status, text] = replies[sent.length - 1] || [500, ""]; return { ok: status < 300, status, text: async () => text }; };
    let code; const res = { setHeader() {}, status(c) { code = c; return { end() {}, json() {} }; } };
    process.env.SUPABASE_ANON_KEY = "sb_publishable_test";
    const err = console.error, warn = console.warn; console.error = console.warn = () => {};
    await handler({ method: "POST", body: { ...base, message: "질문", source: "네이버 검색", pref_slots: [{ date: d1.date, time: t1 }, { date: d2.date, time: t2 }] } }, res);
    console.error = err; console.warn = warn;
    return { code, sent };
  };
  const ok = await run([[201, ""]]);
  assert.strictEqual(ok.sent.length, 1); assert.strictEqual(ok.sent[0].pref_slots.length, Math.min(2, OPTIONS.slots.max)); assert.strictEqual(ok.code, 204); count++;
  const fb = await run([[400, '{"code":"PGRST204","message":"Could not find the \'pref_slots\' column"}'], [201, ""]]);
  assert.strictEqual(fb.sent.length, 2); assert.ok(!("pref_slots" in fb.sent[1]));
  const want = [{ date: d1.date, time: t1 }, { date: d2.date, time: t2 }].slice(0, OPTIONS.slots.max).map(T.label).join(", ");
  assert.strictEqual(fb.sent[1].question, `질문\n\n[유입] 네이버 검색\n[상담 희망 일시] ${want}`);
  assert.strictEqual(fb.code, 204); count++;
  const other = await run([[429, "rate"]]);
  assert.strictEqual(other.sent.length, 1); assert.strictEqual(other.code, 429); count++;
  const twice = await run([[400, "PGRST204"], [400, "PGRST204"]]);
  assert.strictEqual(twice.sent.length, 2); assert.strictEqual(twice.code, 400); count++;
  console.log(`상담 신청 점검 통과 (${count}건)`);
})().catch((e) => { console.error(e.message); process.exit(1); });
