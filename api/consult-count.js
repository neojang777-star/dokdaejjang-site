/* =========================================================
   홈페이지 상담 신청 수 → 상담 칸 배지 "지금까지 상담 신청 N명 · 오늘 N명"
   - 관리프로그램 DB 함수 public.web_inquiry_counts() 를 부름 (숫자 2개만 돌려줌, 이름·번호 등 신청 내용은 읽지 않음)
   - 공개 키는 Vercel 환경변수 SUPABASE_ANON_KEY (상담 신청과 같은 키, 코드 · 커밋에 쓰지 않음)
   - 1분 동안 같은 답을 재사용 (방문할 때마다 DB를 부르지 않게)
   - DB 함수가 아직 없거나 실패하면 503 → 화면은 배지를 숨김
   ========================================================= */
const RPC_URL = "https://rvccoogxneupvghppayg.supabase.co/rest/v1/rpc/web_inquiry_counts";

module.exports = async function handler(req, res) {
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return res.status(405).json({ ok: false }); }
  const key = process.env.SUPABASE_ANON_KEY;
  if (!key) return res.status(503).json({ ok: false });
  try {
    const r = await fetch(RPC_URL, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: "{}",
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) { console.warn("[상담 신청 수] DB 응답", r.status); return res.status(503).json({ ok: false }); }
    const d = await r.json();
    const total = Number(d && d.total), today = Number(d && d.today);
    if (!Number.isFinite(total) || !Number.isFinite(today)) return res.status(503).json({ ok: false });
    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    return res.status(200).json({ ok: true, total, today });
  } catch (e) {
    console.warn("[상담 신청 수] 연결 실패", e.name);
    return res.status(503).json({ ok: false });
  }
};
