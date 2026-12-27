/* =========================================================
   홈페이지 상담 신청 → 관리프로그램 접수 (Supabase public.web_inquiries)
   - 홈페이지 신청서(js/components/consult.js)가 이 주소(/api/consult)로 보냄
   - 공개 키(publishable 또는 옛 anon)는 Vercel 환경변수 SUPABASE_ANON_KEY 에만 둠 (코드 · 커밋에 쓰지 않음, secret · service_role 키 금지)
   - 표는 '넣기만' 권한이라 Prefer: return=minimal 필수
   - 학부모 이름 · 번호는 어디에도 기록하지 않음
   - 학생 이름(student_name, 12-27): 앞뒤 공백을 빼고 1~30자면 DB 칸에 넣음. 비어 있으면(예전 화면) null 로 접수, 30자 넘으면 거절
   - 저장 실패 때 다시 보내기 (최대 2번, 429 는 다시 보내지 않음)
     · 상담 희망 일시(pref_slots): DB에 칸이 없으면(400 · PGRST204) 그 칸만 빼고 문의 내용 끝에 '[상담 희망 일시] …' 한 줄로
     · 학생 이름: 400 오류에 student_name 이 적혀 있거나 권한 오류(401 · 403 · 42501)면
       student_name 과 pref_slots 를 함께 빼고 '[학생 이름] …' · '[상담 희망 일시] …' 줄로
   ========================================================= */
const TABLE_URL = "https://rvccoogxneupvghppayg.supabase.co/rest/v1/web_inquiries";

const OPTIONS = require("../public/js/core/consult-options.js");   // 화면 신청서와 같은 선택지
const BRANCHES = { sajik: "사직점", myeongji: "명지점" };   // 관리프로그램 DB 값 (화면에는 사직본원 · 명지분원으로 보임)
const COURSES = OPTIONS.courses.map((c) => c.value);
const TIMES = Object.fromEntries(OPTIONS.times.map((t) => [t.label, t.value]));   // 화면 글자 → DB 값
const PHONE = /^01[0-9]-?[0-9]{3,4}-?[0-9]{4}$/;

const text = (v) => (typeof v === "string" ? v.trim() : "");
const orNull = (v, max) => { const t = text(v); return t && t.length <= max ? t : null; };

/* 관리프로그램에 따로 칸이 없는 정보는 문의 내용 끝에 한 줄씩 붙입니다:
   [학년] 고른 학년이 DB 학년 칸 값과 다를 때 · [유입] 검색 · 블로그 · QR 등 · [상담 희망 일시] DB에 그 칸이 없을 때.
   합쳐서 2000자를 넘지 않게 문의 내용을 줄입니다. */
const QUESTION_MAX = 2000;
const gradeOf = (v) => OPTIONS.grades.find((g) => g.value === text(v));
const gradeLine = (v) => { const g = gradeOf(v); return g && g.value !== g.band ? `[학년] ${g.value}` : ""; };
function compose(message, source, extra = "", grade = "") {
  const src = text(source).replace(/\s+/g, " ").slice(0, 150);
  const tail = [gradeLine(grade), src && `[유입] ${src}`, extra].filter(Boolean).join("\n");
  const msg = orNull(message, QUESTION_MAX);
  if (!tail) return msg;
  return msg ? `${msg.slice(0, QUESTION_MAX - tail.length - 2)}\n\n${tail}` : tail;
}
const slotLine = (slots) => (slots && slots.length ? `[상담 희망 일시] ${slots.map(OPTIONS.slotTools.label).join(", ")}` : "");
const studentLine = (v) => (v ? `[학생 이름] ${v}` : "");
/* 저장 실패 응답을 보고 빼야 할 칸을 고름. 없으면 [] (다시 보내지 않음) */
function dropFor(status, detail) {
  if (status === 401 || status === 403 || /42501/.test(detail)) return ["student_name", "pref_slots"];   // 넣기 권한 없음
  if (status !== 400) return [];
  if (/student_name/i.test(detail)) return ["student_name", "pref_slots"];
  if (/PGRST204|pref_slots|column/i.test(detail)) return ["pref_slots"];
  return [];
}

/* 신청서 값을 DB 칸으로. 맞지 않는 칸 이름은 invalid 에 (값은 담지 않음) */
function toRow(d) {
  const name = text(d.name), phone = text(d.phone), student = text(d.student_name);
  const courses = text(d.course).split(", ").filter(Boolean);
  const g = gradeOf(d.grade);
  const row = {
    branch_site: BRANCHES[d.branch],
    grade_band: g && (!g.only || g.only === d.branch) ? g.band : undefined,   // 초등은 명지분원만
    courses: courses.every((c) => COURSES.includes(c)) ? courses : undefined,
    school: orNull(d.school, 40),
    name: name.length >= 1 && name.length <= 30 ? name : undefined,
    phone: PHONE.test(phone) ? phone : undefined,
    contact_time: TIMES[text(d.time) || "상관없음"],
    question: compose(d.message, d.source, "", d.grade),
    agree: d.agree === "동의" || d.agree === true ? true : undefined,
    pref_slots: OPTIONS.slotTools.clean(d.pref_slots),   // 모양이 틀리거나 상담 시간이 아닌 것은 빼고 받음
  };
  if (student.length > 30) row.student_name = undefined;   // 30자 초과는 거절
  else if (student) row.student_name = student;            // 비어 있으면 칸을 보내지 않음 → DB 에는 null
  const invalid = Object.keys(row).filter((k) => row[k] === undefined);
  return { row: invalid.length ? null : row, invalid };
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).end(); }
  const key = process.env.SUPABASE_ANON_KEY;
  if (!key) return res.status(503).json({ ok: false });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  const { row, invalid } = body && typeof body === "object" ? toRow(body) : { row: null, invalid: ["body"] };
  if (!row) {
    console.error("consult: 맞지 않는 칸", invalid.join(","));   // Vercel › Logs 에서 확인. 값(이름 · 번호)은 남기지 않음
    return res.status(400).json({ ok: false, invalid });
  }

  /* 새 publishable 키(sb_publishable_…)는 apikey 헤더만, 옛 anon 키(eyJ…)는 Authorization 도 함께 */
  const headers = { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;

  const send = (data) => fetch(TABLE_URL, { method: "POST", headers, body: JSON.stringify(data), signal: AbortSignal.timeout(8000) });
  try {
    const dropped = new Set();
    const build = () => {
      const data = { ...row };
      dropped.forEach((k) => delete data[k]);
      if (!dropped.size) return data;
      const extra = [dropped.has("student_name") ? studentLine(row.student_name) : "", dropped.has("pref_slots") ? slotLine(row.pref_slots) : ""].filter(Boolean).join("\n");
      return { ...data, question: compose(body.message, body.source, extra, body.grade) };
    };
    let r = await send(build());
    for (let retry = 0; !r.ok && retry < 2; retry++) {
      if (r.status === 429) break;   // 같은 번호 1시간 5건 초과 등: 다시 보내지 않음
      const add = dropFor(r.status, await r.text().catch(() => "")).filter((k) => !dropped.has(k));
      if (!add.length) break;
      add.forEach((k) => dropped.add(k));
      console.warn("consult: 칸 저장 실패 → 문의 내용에 붙여 다시 보냄", add.join(","));   // 칸 이름만 남김
      r = await send(build());
    }
    if (r.ok) return res.status(204).end();
    console.error("consult: 관리프로그램 저장 실패", r.status);   // 429 = 같은 번호 1시간 5건 초과 등
    return res.status(r.status === 429 || r.status === 400 ? r.status : 502).json({ ok: false });
  } catch (error) {
    console.error("consult: 관리프로그램 응답 없음", error.name);
    return res.status(504).json({ ok: false });
  }
};

module.exports.toRow = toRow;
module.exports.compose = compose;
module.exports.slotLine = slotLine;
module.exports.studentLine = studentLine;
module.exports.dropFor = dropFor;
