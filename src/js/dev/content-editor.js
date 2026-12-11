/* =========================================================
   내용 입력 화면 (content.html)
   - 칸에는 지금 적용 중인 값(저장한 값, 없으면 data 파일의 예시)이 들어 있습니다.
   - 저장: 이 브라우저에 저장 → 모든 시안 페이지에 바로 반영 (js/core/settings.js 가 덮어씀)
   - 보낼 내용 복사: 확정 내용을 글로 복사 → 받아서 data/site.js · data/branches.js 에 옮김
   ========================================================= */
(function () {
  const S = window.SITE, B = window.BRANCHES, C = window.CONTENT, esc = window.esc;
  const form = document.getElementById("ce-form");
  const msg = document.getElementById("ce-msg");
  const ids = Object.keys(B);
  const faqs = S.faq.filter((f) => f.id && f.confirm);

  /* 칸 만들기 */
  document.getElementById("ce-bkakao").innerHTML = ids.map((id) =>
    `<label class="ce-field"><span>${esc(B[id].name)} 채널 (선택)</span><input name="kakao-${id}" type="url" inputmode="url" placeholder="비우면 본원 채널"></label>`).join("");
  document.getElementById("ce-faq").innerHTML = faqs.map((f) => `
    <div class="ce-q">
      <h3>${esc(f.q)}</h3>
      ${f.from === "consult.replyTime" ? `<p class="ce-help" style="margin:0.4rem 0 0">짧은 답은 위 ‘연락 시점’ 문구가 그대로 쓰입니다.</p>` : `<label class="ce-field"><span>짧은 답</span><input name="faq-${f.id}-short" type="text"></label>`}
      <label class="ce-field"><span>자세한 답</span><textarea name="faq-${f.id}-long"></textarea></label>
    </div>`).join("");
  document.getElementById("ce-tt").innerHTML = ids.map((id) => {
    const T = B[id].timetable;
    return `<div><h3>${esc(B[id].name)}</h3><div class="ce-scroll"><table class="ce-tt"><thead><tr><th>시간</th>${T.days.map((d) => `<th>${esc(d)}요일</th>`).join("")}</tr></thead>
      <tbody>${T.times.map((t) => `<tr><th>${esc(t)}</th>${T.days.map((d) => `<td><input name="tt-${id}-${d} ${t}" type="text" aria-label="${esc(B[id].name)} ${esc(d)}요일 ${esc(t)}"></td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
  }).join("");

  /* 지금 값 채우기 */
  const field = (n) => form.elements.namedItem(n);
  function fill() {
    field("replyTime").value = S.consult.replyTime || "";
    field("kakao").value = S.brand.kakao || "";
    ids.forEach((id) => {
      field(`kakao-${id}`).value = B[id].kakao || "";
      const T = B[id].timetable;
      T.days.forEach((d) => T.times.forEach((t) => { field(`tt-${id}-${d} ${t}`).value = T.cells[`${d} ${t}`] || ""; }));
    });
    faqs.forEach((f) => {
      const s = field(`faq-${f.id}-short`); if (s) s.value = f.short || "";
      field(`faq-${f.id}-long`).value = f.long || "";
    });
    out();
  }

  /* 칸 → 저장할 내용 */
  function collect() {
    const c = { replyTime: field("replyTime").value.trim(), kakao: field("kakao").value.trim(), faq: {}, branches: {} };
    faqs.forEach((f) => {
      const s = field(`faq-${f.id}-short`);
      c.faq[f.id] = { long: field(`faq-${f.id}-long`).value.trim() };
      if (s) c.faq[f.id].short = s.value.trim();
    });
    ids.forEach((id) => {
      const T = B[id].timetable, cells = {};
      T.days.forEach((d) => T.times.forEach((t) => { cells[`${d} ${t}`] = field(`tt-${id}-${d} ${t}`).value.trim(); }));
      c.branches[id] = { kakao: field(`kakao-${id}`).value.trim(), cells };
    });
    return c;
  }

  /* 보낼 내용 (사람이 읽기 쉬운 글) */
  function out() {
    const c = collect();
    const lines = ["[장독대 홈페이지 — 원장님 확인 내용]", "", "■ 상담 후 연락 시점: " + (c.replyTime || "(비움)"), "",
      "■ 카카오톡 채널", "- 본원: " + (c.kakao || "(비움)"), ...ids.map((id) => `- ${B[id].name}: ${c.branches[id].kakao || "(본원 채널 사용)"}`), "",
      "■ 학부모 질문"];
    faqs.forEach((f) => {
      lines.push(`Q. ${f.q}`);
      if (c.faq[f.id].short != null) lines.push(`  짧은 답: ${c.faq[f.id].short || "(비움)"}`);
      lines.push(`  자세한 답: ${c.faq[f.id].long || "(비움)"}`);
    });
    lines.push("", "■ 주말 시간표");
    ids.forEach((id) => {
      lines.push(`[${B[id].name}]`);
      Object.entries(c.branches[id].cells).forEach(([k, v]) => lines.push(`  ${k}  ${v || "(비움)"}`));
    });
    const left = (JSON.stringify(c).match(/\[예시\]/g) || []).length;
    lines.push("", left ? `※ 아직 [예시] 표시가 ${left}곳 남아 있습니다.` : "※ [예시] 표시 없음 — 모두 확정");
    document.getElementById("ce-out").value = lines.join("\n");
    return left;
  }
  form.addEventListener("input", () => { out(); msg.textContent = "저장하지 않은 변경이 있습니다."; });

  /* 버튼 */
  document.getElementById("ce-save").addEventListener("click", () => {
    const ok = C.save(collect());
    const left = out();
    msg.innerHTML = ok
      ? `저장했습니다. <a class="more-link" href="index.html#faq">메인에서 보기</a> <a class="more-link" href="sajik.html#timetable">사직본원 시간표</a>${left ? ` · [예시] ${left}곳 남음` : ""}`
      : "이 브라우저에서는 저장할 수 없습니다. ‘보낼 내용 복사’로 보내 주세요.";
  });
  document.getElementById("ce-reset").addEventListener("click", () => {
    C.clear();
    const d = C.defaults();
    S.consult.replyTime = d.replyTime; S.brand.kakao = d.kakao;
    faqs.forEach((f) => { f.short = d.faq[f.id].short; f.long = d.faq[f.id].long; });
    ids.forEach((id) => { B[id].kakao = d.branches[id].kakao; B[id].timetable.cells = d.branches[id].cells; });
    fill(); msg.textContent = "data 파일의 예시 내용으로 되돌렸습니다.";
  });
  document.getElementById("ce-copy").addEventListener("click", async () => {
    out();
    const ta = document.getElementById("ce-out");
    try { await navigator.clipboard.writeText(ta.value); msg.textContent = "복사했습니다. 카카오톡이나 메일에 붙여 넣어 보내 주세요."; }
    catch (e) { ta.focus(); ta.select(); msg.textContent = "자동 복사가 막혀 있어 글을 선택해 두었습니다. 복사(Ctrl+C / 길게 눌러 복사)해 주세요."; }
  });

  fill();
})();
