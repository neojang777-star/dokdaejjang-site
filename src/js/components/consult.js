/* =========================================================
   상담 신청서 (메인 · 지점 공용)
   - 메인: 1단계에서 지점(사직본원 · 명지분원)부터 고릅니다.
   - 지점 홈페이지: 그 지점이 미리 선택되고, 학년에 맞는 상담 번호를 보여 줍니다.
   - 접수 주소: data/site.js 의 consultEndpoint (비우면 실제 전송 안 함) → /api/consult 가 관리프로그램으로 넘김
   - 학년 · 과정 · 연락 시간 선택지, 상담 희망 일시(상담 가능 시간): js/core/consult-options.js (접수 서버와 같은 파일)
   - 학생 이름(student_name)과 신청하시는 분 성함(name)을 따로 받습니다. (12-27)
   - 유입 경로(js/core/visit-source.js)를 함께 보내면 접수 서버가 문의 내용 끝에 붙여 관리프로그램에 남깁니다.
   사용: Consult.init(상자, { branch: "sajik" | null, grade: "초등" … })
   ========================================================= */
window.Consult = { init(root, opts = {}) {
  const esc = window.esc, I = window.ICONS, B = window.BRANCHES, S = window.SITE, O = window.CONSULT_OPTIONS;
  const ids = Object.keys(B), T = O.slotTools, MAX = O.slots.max;
  const fixed = opts.branch && B[opts.branch] ? opts.branch : null;
  const uid = fixed || "main";

  root.innerHTML = `
    <form class="form" novalidate>
      <div class="hp-field" aria-hidden="true"><label>홈페이지 주소<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
      <div class="form__steps" aria-hidden="true"><span></span><span></span></div>
      <div class="form__step">
        <h3 class="form__title">1. 지점과 학년</h3>
        ${fixed ? `<input type="hidden" name="branch" value="${fixed}">
          <p class="chip chip--brand form__branch">${esc(B[fixed].full)} 상담</p>` : `
        <fieldset class="field"><legend>상담 받을 지점 *</legend>
          <div class="option-grid option-grid--wide">${ids.map((id) => `<label class="option"><input type="radio" name="branch" value="${id}"><span>${esc(B[id].name)}<small>${esc(B[id].address.split(" ").slice(1, 3).join(" "))}</small></span></label>`).join("")}</div>
          <p class="field__error" data-err="branch"></p></fieldset>`}
        <fieldset class="field"><legend>학생 학년 *</legend>
          <div class="option-grid option-grid--grade">${O.grades.map((g) => `<label class="option"><input type="radio" name="grade" value="${esc(g.value)}" data-lv="${g.level}"${g.only ? ` data-only="${g.only}"` : ""}><span>${esc(g.label || g.value)}</span></label>`).join("")}</div>
          <p class="field__note" data-grade-note hidden></p>
          <p class="field__error" data-err="grade"></p></fieldset>
        <fieldset class="field"><legend>관심 과정 (여러 개 선택 가능)</legend>
          <div class="option-grid">${O.courses.map((c) => `<label class="option"><input type="checkbox" name="course" value="${esc(c.value)}"><span>${esc(c.label || c.value)}</span></label>`).join("")}</div></fieldset>
        <div class="field"><label for="f-school-${uid}">학교 (선택)</label><input type="text" id="f-school-${uid}" name="school" placeholder="${fixed === "myeongji" ? "예: 명지중" : "예: 사직중"}"></div>
        <div class="form__nav"><button class="btn btn--primary" type="button" data-next>다음</button></div>
      </div>
      <div class="form__step" hidden>
        <h3 class="form__title">2. 연락받을 정보</h3>
        <div class="field"><label for="f-student-${uid}">학생 이름 *</label><input type="text" id="f-student-${uid}" name="student_name" maxlength="30" autocomplete="off"><p class="field__error" data-err="student_name"></p></div>
        <div class="field"><label for="f-name-${uid}">신청하시는 분 성함 *</label><p class="field__hint" id="f-name-hint-${uid}">만 14세 미만 학생은 보호자가 신청해 주세요. 학생 본인이면 같은 이름을 적어 주세요.</p><input type="text" id="f-name-${uid}" name="name" autocomplete="name" aria-describedby="f-name-hint-${uid}"><p class="field__error" data-err="name"></p></div>
        <div class="field"><label for="f-phone-${uid}">휴대폰 번호 *</label><input type="tel" id="f-phone-${uid}" name="phone" inputmode="numeric" autocomplete="tel" placeholder="010-0000-0000"><p class="field__error" data-err="phone"></p></div>
        <div class="field"><label for="f-time-${uid}">연락 편한 시간</label><select id="f-time-${uid}" name="time">${O.times.map((t) => `<option>${esc(t.label)}</option>`).join("")}</select></div>
        <fieldset class="field slot-pick">
          <legend>상담 희망 일시 <small>(선택 · ${MAX === 1 ? "1개" : `최대 ${MAX}개`})</small></legend>
          <p class="slot-pick__note">고르신 시간은 희망 시간입니다. 학원에서 전화로 확인한 뒤 확정됩니다.</p>
          <p class="slot-pick__note slot-pick__note--test"><b>상담 신청해 주시면 학원에서 연락드리고 테스트 시간은 학부모님과 조율됩니다.</b></p>
          <div class="slot-pick__row" role="group" aria-label="날짜">${T.dates().map((d) => { const [md, dow] = T.dayLabel(d.date).split("("); return `<button type="button" class="slot-day${d.dow === 6 ? " is-sat" : ""}" data-date="${d.date}" aria-label="${esc(T.dayLabel(d.date))}" aria-pressed="false"${d.open ? "" : " disabled"}><b>${esc(md)}</b><small>${esc(dow.replace(")", ""))}</small></button>`; }).join("")}</div>
          <div class="slot-pick__times" role="group" aria-label="시간" data-times><p class="slot-pick__empty">날짜를 고르면 시간이 나와요.</p></div>
          <div class="slot-pick__picked" data-picked hidden><span class="slot-pick__label">고른 시간</span><span data-picked-list></span></div>
          <p class="slot-pick__msg" data-slot-msg role="status"></p>
        </fieldset>
        <div class="field"><label for="f-msg-${uid}">궁금한 점 (선택)</label><textarea id="f-msg-${uid}" name="message" placeholder="아이의 현재 상황이나 궁금한 점을 편하게 적어 주세요."></textarea></div>
        <div class="field"><label class="consent"><input type="checkbox" name="agree" value="동의"><span>[필수] 개인정보 수집·이용에 동의합니다.</span></label>
          <details class="consent__detail"><summary>동의 내용 보기</summary>
            <dl>
              <div><dt>수집 항목</dt><dd>필수: 학생 이름, 신청하시는 분(보호자 또는 만 14세 이상 학생) 성함, 휴대폰 번호, 상담 지점, 학생 학년 · 선택: 관심 과정, 학교, 연락 편한 시간, 문의 내용 · 자동: 유입 경로(검색 · 블로그 · QR 등)와 처음 본 페이지</dd></div>
              <div><dt>이용 목적</dt><dd>상담 신청 확인과 상담 안내 연락, 홍보 효과 확인</dd></div>
              <div><dt>보유 기간</dt><dd>상담이 끝나면 지체 없이 파기합니다. 상담이 이루어지지 않은 신청도 신청일로부터 1년이 지나면 파기합니다.</dd></div>
              <div><dt>동의 거부</dt><dd>동의하지 않으실 수 있습니다. 동의하지 않으면 온라인 신청은 할 수 없으며, 전화 상담은 그대로 이용하실 수 있습니다.</dd></div>
            </dl>
            <a class="more-link" href="privacy.html">개인정보처리방침 전체 보기</a>
          </details>
          <p class="field__error" data-err="agree"></p></div>
        <div class="form__nav"><button class="btn btn--ghost" type="button" data-prev>이전</button><button class="btn btn--primary" type="submit">상담 신청하기</button></div>
        <div class="form__reply">${window.UI.replyNote()}</div>
      </div>
    </form>
    <div class="form form__done" hidden role="status"><div class="form__done-icon">${I.check}</div><h3 class="form__title">신청이 접수되었습니다</h3><p data-done-msg></p><p class="form__done-slots" data-done-slots hidden></p><p class="form__done-call" data-done-call></p></div>`;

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
      const gr = form.querySelector('[name="grade"]:checked'), br = fixed || form.querySelector('[name="branch"]:checked')?.value;
      if (!gr) { err("grade", "학년을 선택해 주세요."); ok = false; }
      else if (gr.dataset.only && br && br !== gr.dataset.only) { err("grade", `${gr.value}은 ${B[gr.dataset.only].name}에서만 상담할 수 있습니다.`); ok = false; }
      else err("grade");
    } else {
      if (!form.elements.student_name.value.trim()) { err("student_name", "학생 이름을 입력해 주세요."); ok = false; } else err("student_name");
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
  /* 상담 희망 일시: 날짜 → 시간 칩, 고른 순서대로 최대 MAX 개 (1개면 새로 누른 시간으로 바뀜) */
  const picked = [];
  let day = "";
  const slotBox = form.querySelector(".slot-pick");
  const say = (m) => { slotBox.querySelector("[data-slot-msg]").textContent = m || ""; };
  const has = (date, time) => picked.some((x) => x.date === date && x.time === time);
  function drawSlots() {
    slotBox.querySelectorAll("[data-date]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.date === day)));
    const box = slotBox.querySelector("[data-times]");
    if (day) box.innerHTML = T.timesFor(day).map((t) => `<button type="button" class="slot-chip slot-chip--time" data-time="${t}" aria-pressed="${has(day, t)}">${t}</button>`).join("");
    const wrap = slotBox.querySelector("[data-picked]");
    wrap.hidden = !picked.length;
    wrap.querySelector("[data-picked-list]").innerHTML = picked.map((x, i) => `<button type="button" class="slot-picked" data-rm="${i}" aria-label="${esc(T.label(x))} 빼기">${esc(T.label(x))} <span aria-hidden="true">✕</span></button>`).join("");
  }
  slotBox.addEventListener("click", (e) => {
    const d = e.target.closest("[data-date]"), t = e.target.closest("[data-time]"), rm = e.target.closest("[data-rm]");
    if (d && !d.disabled) day = d.dataset.date;
    else if (t) {
      const i = picked.findIndex((x) => x.date === day && x.time === t.dataset.time);
      if (i >= 0) picked.splice(i, 1);
      else if (MAX === 1) picked.splice(0, 1, { date: day, time: t.dataset.time });
      else if (picked.length >= MAX) return say(`최대 ${MAX}개까지 고를 수 있어요.`);
      else picked.push({ date: day, time: t.dataset.time });
      say();
    } else if (rm) { picked.splice(Number(rm.dataset.rm), 1); say(); }
    else return;
    drawSlots();
  });

  /* 지점 한정 학년(초등 → 명지분원): 누르면 안내, 지점 선택 화면이면 그 지점을 골라 줌 */
  const gradeNote = form.querySelector("[data-grade-note]");
  function onlyNote() {
    const gr = form.querySelector('[name="grade"]:checked');
    const only = gr && gr.dataset.only, opt = only && O.grades.find((g) => g.value === gr.value);
    gradeNote.hidden = !only;
    if (!only) return;
    if (!fixed) { const r = form.querySelector(`[name="branch"][value="${only}"]`); if (r) r.checked = true; err("branch"); }
    gradeNote.innerHTML = `${esc(opt.note)}${fixed && fixed !== only ? ` <a class="more-link" href="${only}.html#consult">${esc(B[only].name)} 상담 신청으로 가기</a>` : fixed ? "" : ` ${esc(B[only].name)}을 선택했습니다.`}`;
  }
  form.addEventListener("change", (e) => { if (e.target.name === "grade" || e.target.name === "branch") { onlyNote(); err("grade"); } });
  /* 선택 칸 색: 지점 페이지는 그 지점 색, 본원 메인은 고른 지점 색 (2026-12-16) */
  const pickColor = () => { const br = fixed || form.querySelector('[name="branch"]:checked')?.value; if (br) form.dataset.pick = br; else delete form.dataset.pick; };
  form.addEventListener("change", (e) => { if (e.target.name === "branch" || e.target.name === "grade") pickColor(); });
  pickColor();

  if (opts.grade) { const g = form.querySelector(`[name="grade"][value="${opts.grade}"]`); if (g) { g.checked = true; onlyNote(); } }

  const openedAt = Date.now();
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!valid(1)) return;
    /* 스팸 방지: 숨은 칸이 채워졌거나 화면을 연 지 3초 안에 보낸 신청은 조용히 무시 */
    if (form.querySelector('[name="website"]').value || Date.now() - openedAt < 3000) { form.hidden = true; root.querySelector(".form__done").hidden = false; return; }
    const fd = new FormData(form); fd.delete("website");
    const data = Object.fromEntries(fd); data.course = fd.getAll("course").join(", "); data.submittedAt = new Date().toISOString();
    if (window.VisitSource) data.source = window.VisitSource.get();
    const b = B[data.branch];
    data.branchName = b ? b.name : "";
    const slots = picked.slice();
    data.pref_slots = slots;
    const btn = form.querySelector('[type="submit"]'); btn.disabled = true; btn.textContent = "보내는 중…";
    let sent = false;
    if (S.consultEndpoint) {
      try {
        const r = await fetch(S.consultEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
          signal: AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined,
        });
        sent = r.ok;
        if (sent) document.dispatchEvent(new CustomEvent("consult:sent"));   /* 상담 칸 배지 숫자 +1 (consult-count.js) */
        if (!sent) console.warn("[상담 신청] 접수 실패", r.status, await r.text().catch(() => ""));
      } catch (error) {
        console.warn("[상담 신청] 접수 서버에 연결하지 못함", error.name);
      }
    }
    const done = root.querySelector(".form__done");
    form.hidden = true; done.hidden = false;
    done.querySelector("[data-done-msg]").textContent = sent
      ? "상담 신청이 접수되었습니다. 확인 후 연락드리겠습니다."
      : (S.consultEndpoint ? "전송 중 문제가 생겼습니다. 아래 번호로 연락 부탁드립니다." : (window.PROD ? "온라인 접수를 준비하고 있습니다. 번거로우시겠지만 아래 번호로 전화 주시면 바로 안내해 드리겠습니다." : "[시안 안내] 아직 접수 주소가 연결되지 않아 실제로 전송되지는 않았습니다."));
    if (sent && slots.length) {
      const line = done.querySelector("[data-done-slots]");
      line.textContent = `희망 시간: ${T.label(slots[0])}${slots.length > 1 ? ` 외 ${slots.length - 1}개` : ""} — 학원에서 전화로 확인해 드릴게요.`;
      line.hidden = false;
    }
    if (!sent) done.querySelector(".form__title").textContent = window.PROD ? "전화로 안내해 드릴게요" : "신청이 접수되었습니다";
    if (b) {
      const lv = form.querySelector('[name="grade"]:checked')?.dataset.lv;
      const p = b.phones.find((x) => x.for.includes(lv)) || b.phones[0];
      done.querySelector("[data-done-call]").innerHTML = `급하시면 <a class="more-link" href="${window.telHref(p.number)}">${esc(b.name)} ${esc(p.label)} ${esc(p.number)}</a>`;
    }
  });
  show(0, false);
  return { setGrade(g) { const r = form.querySelector(`[name="grade"][value="${g}"]`); if (r) { r.checked = true; onlyNote(); } } };
} };
