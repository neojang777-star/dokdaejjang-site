/* =========================================================
   상담 신청서 (메인 · 지점 공용)
   - 메인: 1단계에서 지점(사직점 · 명지점)부터 고릅니다.
   - 지점 홈페이지: 그 지점이 미리 선택되고, 학년에 맞는 상담 번호를 보여 줍니다.
   - 접수 주소: data/site.js 의 consultEndpoint (비우면 실제 전송 안 함)
   사용: Consult.init(상자, { branch: "sajik" | null, grade: "초등" … })
   ========================================================= */
window.Consult = { init(root, opts = {}) {
  const esc = window.esc, I = window.ICONS, B = window.BRANCHES, S = window.SITE;
  const ids = Object.keys(B);
  const fixed = opts.branch && B[opts.branch] ? opts.branch : null;
  /* 2026-11-29 공개 사이트에서도 시안과 같은 신청서를 보여 줌(원장님 요청). 접수 주소가 비어 있으면 보낸 뒤 '전화 부탁' 안내로 바뀜 */
  const grades = [["초등", "elem"], ["중1·2", "mid"], ["중3", "mid"], ["고1", "high"], ["고2", "high"], ["고3·N수", "high"]];

  root.innerHTML = `
    <form class="form" novalidate>
      <div class="hp-field" aria-hidden="true"><label>홈페이지 주소<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
      <div class="form__steps" aria-hidden="true"><span></span><span></span></div>
      <div class="form__step">
        <h3 class="form__title">1. 지점과 학년</h3>
        ${fixed ? `<input type="hidden" name="branch" value="${fixed}">
          <p class="chip chip--brand" style="margin-bottom:1rem">${esc(B[fixed].full)} 상담</p>` : `
        <fieldset class="field"><legend>상담 받을 지점 *</legend>
          <div class="option-grid option-grid--wide">${ids.map((id) => `<label class="option"><input type="radio" name="branch" value="${id}"><span>${esc(B[id].name)}<small>${esc(B[id].address.split(" ").slice(1, 3).join(" "))}</small></span></label>`).join("")}</div>
          <p class="field__error" data-err="branch"></p></fieldset>`}
        <fieldset class="field"><legend>학생 학년 *</legend>
          <div class="option-grid">${grades.map(([g, lv]) => `<label class="option"><input type="radio" name="grade" value="${g}" data-lv="${lv}"><span>${g}</span></label>`).join("")}</div>
          <p class="field__error" data-err="grade"></p></fieldset>
        <fieldset class="field"><legend>관심 과정 (여러 개 선택 가능)</legend>
          <div class="option-grid">${["독서논술", "내신 대비", "수능 국어", "특강 · 설명회", "잘 모르겠어요"].map((c) => `<label class="option"><input type="checkbox" name="course" value="${c}"><span>${c}</span></label>`).join("")}</div></fieldset>
        <div class="field"><label for="f-school-${fixed || "main"}">학교 (선택)</label><input type="text" id="f-school-${fixed || "main"}" name="school" placeholder="${fixed === "myeongji" ? "예: 명지중" : "예: 사직중"}"></div>
        <div class="form__nav"><button class="btn btn--primary" type="button" data-next>다음</button></div>
      </div>
      <div class="form__step" hidden>
        <h3 class="form__title">2. 연락받을 정보</h3>
        <div class="field"><label for="f-name-${fixed || "main"}">보호자(또는 학생) 성함 *</label><input type="text" id="f-name-${fixed || "main"}" name="name" autocomplete="name"><p class="field__error" data-err="name"></p></div>
        <div class="field"><label for="f-phone-${fixed || "main"}">휴대폰 번호 *</label><input type="tel" id="f-phone-${fixed || "main"}" name="phone" inputmode="numeric" autocomplete="tel" placeholder="010-0000-0000"><p class="field__error" data-err="phone"></p></div>
        <div class="field"><label for="f-time-${fixed || "main"}">연락 편한 시간</label><select id="f-time-${fixed || "main"}" name="time"><option>상관없음</option><option>오후 (15–18시)</option><option>저녁 (18–21시)</option><option>주말</option></select></div>
        <div class="field"><label for="f-msg-${fixed || "main"}">궁금한 점 (선택)</label><textarea id="f-msg-${fixed || "main"}" name="message" placeholder="아이의 현재 상황이나 궁금한 점을 편하게 적어 주세요."></textarea></div>
        <div class="field"><label class="consent"><input type="checkbox" name="agree" value="동의"><span>개인정보 수집·이용에 동의합니다. (필수)
          <details><summary>자세히 보기</summary>수집 항목: 성함, 연락처, 학생 학년·학교, 문의 내용 / 이용 목적: 상담 안내 연락 / 보유 기간: 상담 완료 후 지체 없이 파기 (관계 법령에 따라 보관이 필요한 경우 그 기간 동안 보관)</details></span></label>
          <p class="field__error" data-err="agree"></p></div>
        <div class="form__nav"><button class="btn btn--ghost" type="button" data-prev>이전</button><button class="btn btn--primary" type="submit">상담 신청하기</button></div>
        <div class="form__reply">${window.UI.replyNote()}</div>
      </div>
    </form>
    <div class="form form__done" hidden role="status"><div class="form__done-icon">${I.check}</div><h3 class="form__title">신청이 접수되었습니다</h3><p data-done-msg></p><p data-done-call style="margin-top:1rem"></p></div>`;

  const form = root.querySelector("form");
  const steps = [...form.querySelectorAll(".form__step")];
  const dots = [...form.querySelectorAll(".form__steps span")];
  let cur = 0;
  const show = (n, focus) => {
    cur = n; steps.forEach((s, i) => (s.hidden = i !== n)); dots.forEach((d, i) => d.classList.toggle("is-done", i <= n));
    if (focus) steps[n].querySelector("input:not([type=hidden]), select, textarea")?.focus({ preventScroll: true });
  };
  const err = (k, m) => { const e = form.querySelector(`[data-err="${k}"]`); if (e) e.textContent = m || ""; };
  function valid(n) {
    let ok = true;
    if (n === 0) {
      if (!fixed && !form.querySelector('[name="branch"]:checked')) { err("branch", "지점을 선택해 주세요."); ok = false; } else err("branch");
      if (!form.querySelector('[name="grade"]:checked')) { err("grade", "학년을 선택해 주세요."); ok = false; } else err("grade");
    } else {
      if (!form.name.value.trim()) { err("name", "성함을 입력해 주세요."); ok = false; } else err("name");
      if (!/^01[016789]\d{7,8}$/.test(form.phone.value.replace(/\D/g, ""))) { err("phone", "휴대폰 번호를 확인해 주세요."); ok = false; } else err("phone");
      if (!form.agree.checked) { err("agree", "개인정보 수집·이용에 동의해 주세요."); ok = false; } else err("agree");
    }
    return ok;
  }
  form.phone.addEventListener("input", () => {
    const d = form.phone.value.replace(/\D/g, "").slice(0, 11);
    form.phone.value = d.length < 4 ? d : d.length < 8 ? `${d.slice(0, 3)}-${d.slice(3)}` : `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`;
  });
  form.addEventListener("click", (e) => {
    if (e.target.closest("[data-next]") && valid(0)) show(1, true);
    if (e.target.closest("[data-prev]")) show(0, true);
  });
  if (opts.grade) { const g = form.querySelector(`[name="grade"][value="${opts.grade}"]`); if (g) g.checked = true; }

  const openedAt = Date.now();
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!valid(1)) return;
    /* 스팸 방지: 숨은 칸이 채워졌거나 화면을 연 지 3초 안에 보낸 신청은 조용히 무시 */
    if (form.querySelector('[name="website"]').value || Date.now() - openedAt < 3000) { form.hidden = true; root.querySelector(".form__done").hidden = false; return; }
    const fd = new FormData(form); fd.delete("website");
    const data = Object.fromEntries(fd); data.course = fd.getAll("course").join(", "); data.submittedAt = new Date().toISOString();
    const b = B[data.branch];
    data.branchName = b ? b.name : "";
    const btn = form.querySelector('[type="submit"]'); btn.disabled = true; btn.textContent = "보내는 중…";
    let sent = false;
    if (S.consultEndpoint) {
      try { const r = await fetch(S.consultEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); sent = r.ok; } catch (er) {}
    }
    const done = root.querySelector(".form__done");
    form.hidden = true; done.hidden = false;
    done.querySelector("[data-done-msg]").textContent = sent
      ? `${data.branchName}에서 확인 후 남겨 주신 번호로 연락드리겠습니다.${S.consult && S.consult.replyTime ? " (" + S.consult.replyTime + ")" : ""}`
      : (S.consultEndpoint ? "전송 중 문제가 생겼습니다. 아래 번호로 연락 부탁드립니다." : (window.PROD ? "온라인 접수를 준비하고 있습니다. 번거로우시겠지만 아래 번호로 전화 주시면 바로 안내해 드리겠습니다." : "[시안 안내] 아직 접수 주소가 연결되지 않아 실제로 전송되지는 않았습니다."));
    if (!sent) done.querySelector(".form__title").textContent = window.PROD ? "전화로 안내해 드릴게요" : "신청이 접수되었습니다";
    if (b) {
      const lv = form.querySelector('[name="grade"]:checked')?.dataset.lv;
      const p = b.phones.find((x) => x.for.includes(lv)) || b.phones[0];
      done.querySelector("[data-done-call]").innerHTML = `급하시면 <a class="more-link" href="${window.telHref(p.number)}">${esc(b.name)} ${esc(p.label)} ${esc(p.number)}</a>`;
    }
  });
  show(0, false);
  return { setGrade(g) { const r = form.querySelector(`[name="grade"][value="${g}"]`); if (r) r.checked = true; } };
} };
