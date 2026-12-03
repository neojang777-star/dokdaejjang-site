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

const base = { branch: "sajik", grade: OPTIONS.grades[0].value, course: "", name: "홍길동", phone: "010-1234-5678", time: OPTIONS.times[0].label, agree: "동의" };
let count = 0;
const accepts = (d, label) => { const r = toRow({ ...base, ...d }); assert.ok(r.row, `${label} 이(가) 접수 서버에서 거절됨: ${r.invalid}`); count++; };
const rejects = (d, field) => { const r = toRow({ ...base, ...d }); assert.ok(!r.row && r.invalid.includes(field), `${field} 오류를 잡지 못함`); count++; };

OPTIONS.grades.forEach((g) => accepts({ grade: g.value }, `학년 '${g.value}'`));
OPTIONS.courses.forEach((c) => accepts({ course: c.value }, `과정 '${c.value}'`));
accepts({ course: OPTIONS.courses.map((c) => c.value).join(", ") }, "과정 여러 개");
OPTIONS.times.forEach((t) => accepts({ time: t.label }, `연락 시간 '${t.label}'`));
["sajik", "myeongji"].forEach((b) => accepts({ branch: b }, `지점 '${b}'`));

rejects({ grade: "중학생" }, "grade_band");
rejects({ phone: "02-123-4567" }, "phone");
rejects({ agree: "" }, "agree");
rejects({ branch: "busan" }, "branch_site");

console.log(`상담 신청 점검 통과 (${count}건)`);
