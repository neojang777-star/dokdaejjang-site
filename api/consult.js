/* =========================================================
   홈페이지 상담 신청 → 관리프로그램 접수 (Supabase public.web_inquiries)
   - 홈페이지 신청서(js/components/consult.js)가 이 주소(/api/consult)로 보냄
   - 공개 키(publishable 또는 옛 anon)는 Vercel 환경변수 SUPABASE_ANON_KEY 에만 둠 (코드 · 커밋에 쓰지 않음, secret · service_role 키 금지)
   - 표는 '넣기만' 권한이라 Prefer: return=minimal 필수
   - 학부모 이름 · 번호는 어디에도 기록하지 않음
   ========================================================= */
const TABLE_URL = "https://rvccoogxneupvghppayg.supabase.co/rest/v1/web_inquiries";

const BRANCHES = { sajik: "사직점", myeongji: "명지점" };
const GRADES = ["초등", "중1·2", "중3", "고1", "고2", "고3·N수"];
const COURSES = ["독서논술", "내신 대비", "수능 국어", "특강 · 설명회", "잘 모르겠어요"];
/* 홈페이지 화면 글자 → DB 값 (화면은 '오후 (15–18시)', DB는 괄호 앞 공백 없음) */
const TIMES = { "상관없음": "상관없음", "오후 (15–18시)": "오후(15–18시)", "저녁 (18–21시)": "저녁(18–21시)", "주말": "주말" };
const PHONE = /^01[0-9]-?[0-9]{3,4}-?[0-9]{4}$/;

const text = (v) => (typeof v === "string" ? v.trim() : "");
const orNull = (v, max) => { const t = text(v); return t && t.length <= max ? t : null; };

/* 신청서 값을 DB 9개 칸으로. 맞지 않으면 null */
function toRow(d) {
  const name = text(d.name), phone = text(d.phone);
  const courses = text(d.course).split(", ").filter(Boolean);
  const row = {
    branch_site: BRANCHES[d.branch],
    grade_band: GRADES.includes(d.grade) ? d.grade : undefined,
    courses: courses.every((c) => COURSES.includes(c)) ? courses : undefined,
    school: orNull(d.school, 40),
    name: name.length >= 1 && name.length <= 30 ? name : undefined,
    phone: PHONE.test(phone) ? phone : undefined,
    contact_time: TIMES[text(d.time) || "상관없음"],
    question: orNull(d.message, 2000),
    agree: d.agree === "동의" || d.agree === true,
  };
  const ok = row.agree && Object.values(row).every((v) => v !== undefined);
  return ok ? row : null;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).end(); }
  const key = process.env.SUPABASE_ANON_KEY;
  if (!key) return res.status(503).json({ ok: false });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  const row = body && typeof body === "object" ? toRow(body) : null;
  if (!row) return res.status(400).json({ ok: false });

  /* 새 publishable 키(sb_publishable_…)는 apikey 헤더만, 옛 anon 키(eyJ…)는 Authorization 도 함께 */
  const headers = { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;

  try {
    const r = await fetch(TABLE_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(8000),
    });
    if (r.ok) return res.status(204).end();
    return res.status(r.status === 429 || r.status === 400 ? r.status : 502).json({ ok: false });   // 같은 번호 1시간 5건 초과 등
  } catch {
    return res.status(504).json({ ok: false });
  }
};

module.exports.toRow = toRow;
