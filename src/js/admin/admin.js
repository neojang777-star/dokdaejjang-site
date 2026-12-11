/* =========================================================
   홈페이지 관리 화면 (admin.html)
   - 로그인 없음. 고친 내용은 이 브라우저에만 임시저장(js/core/settings.js 의 DRAFT)
   - 같은 브라우저로 홈페이지를 열면 고친 내용이 보임(미리보기)
   - '내보내기'에서 data 폴더 파일(site.js · branches.js · schools.js · about.js)로 내려받아 반영
   ========================================================= */
(function () {
  "use strict";
  const esc = window.esc;
  const D = { SITE: window.SITE, BRANCHES: window.BRANCHES, BRANCH_PAGES: window.BRANCH_PAGES, SCHOOLS: window.SCHOOLS || {}, ABOUT: window.ABOUT };
  const S = () => D.SITE, B = () => D.BRANCHES;
  const main = document.getElementById("ad-main"), nav = document.getElementById("ad-nav"), statusEl = document.getElementById("ad-status");
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let dirtyForm = false;

  /* ---------- 저장 · 상태 ---------- */
  function persist(msg) {
    const ok = window.DRAFT.save(D);
    showStatus();
    toast(ok ? (msg || "저장했습니다. 이 브라우저에서 홈페이지를 열면 바로 보입니다.") : "저장하지 못했습니다 (브라우저 저장 공간을 확인하세요)");
  }
  function changed() {
    const o = window.DRAFT.original();
    return window.DRAFT.NAMES.filter((n) => D[n] != null && o[n] != null && JSON.stringify(D[n]) !== JSON.stringify(o[n]));
  }
  function showStatus() {
    const c = changed();
    if (window.DRAFT.skipped.length) {
      statusEl.textContent = "데이터 파일이 바뀌어 이전 임시저장은 적용하지 않았습니다";
      statusEl.className = "ad-status is-dirty";
    } else if (c.length) {
      const t = window.DRAFT.at ? new Date(window.DRAFT.at).toLocaleString("ko-KR") : "";
      statusEl.textContent = `임시저장된 변경 있음 (${c.length}개 파일)${t ? " · " + t : ""} · 내보내기 전`;
      statusEl.className = "ad-status is-dirty";
    } else {
      statusEl.textContent = "변경 없음 (데이터 파일과 같음)";
      statusEl.className = "ad-status";
    }
  }
  let toastT;
  function toast(t) {
    let el = document.querySelector(".ad-toast");
    if (!el) { el = document.createElement("div"); el.className = "ad-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2600);
  }
  window.addEventListener("beforeunload", (e) => { if (dirtyForm) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- 글 블록 ↔ 쓰기 쉬운 글 형식 ---------- */
  const MARKUP_HELP = `<p class="ad-markup">쓰는 법: <code>## 섹션 제목</code> 새 섹션 · <code>### 소제목</code> 소제목(아래 문단이 묶임, <code>---</code> 로 끝) · <code>| 항목 | 내용 |</code> 표 · <code>- 내용</code> 목록 · <code>1) 제목 :: 내용</code> 준비 포인트 · <code>Q. 질문</code> 다음 줄 <code>A. 답</code> · <code>&gt; 인용</code> · <code>* 제목 :: 내용</code> 카드 · <code>! 문장</code> 강조 메모 · 그 밖의 줄은 문단(빈 줄로 구분) · <code>**굵게**</code></p>`;
  function blocksToText(blocks) {
    const out = [];
    blocks.forEach((x, i) => {
      const next = blocks[i + 1];
      switch (x.t) {
        case "tbl": out.push(x.r.map((r) => "| " + r.join(" | ") + " |").join("\n")); break;
        case "sub": out.push(["### " + x.h].concat(x.p).join("\n\n") + (next && next.t === "p" ? "\n\n---" : "")); break;
        case "p": out.push((x.note ? "! " : "") + x.x); break;
        case "quote": out.push("> " + x.x); break;
        case "ul": out.push(x.x.map((l) => "- " + l).join("\n")); break;
        case "steps": out.push(x.x.map(([h, p], k) => `${k + 1}) ${h} :: ${p}`).join("\n")); break;
        case "qa": out.push("Q. " + x.q + "\nA. " + x.a); break;
        case "cards": out.push(x.x.map(([h, p]) => `* ${h} :: ${p}`).join("\n")); break;
      }
    });
    return out.join("\n\n");
  }
  function secToText(sec) {
    return sec.map((s) => `## ${s.h}${s.id ? ` {#${s.id}}` : ""}\n\n` + blocksToText(s.b)).join("\n\n");
  }
  function textToSec(text, allowLoose) {
    const sec = []; let cur = null, sub = null, para = [], qa = null;
    const block = (b) => { if (!cur) { if (!allowLoose) throw new Error("첫 줄은 '## 섹션 제목' 이어야 합니다"); cur = { h: "", b: [] }; sec.push(cur); } cur.b.push(b); return b; };
    const flush = () => {
      if (qa) { qa.a = qa.a.trim(); qa = null; }
      if (!para.length) return;
      const t = para.join(" ").trim(); para = [];
      if (!t) return;
      if (sub) sub.p.push(t); else block({ t: "p", x: t });
    };
    const last = () => cur && cur.b[cur.b.length - 1];
    text.replace(/\r/g, "").split("\n").forEach((raw) => {
      const l = raw.trim();
      if (!l) { flush(); return; }
      let m;
      if ((m = /^##\s+(.*?)(?:\s*\{#([\w-]+)\})?$/.exec(l)) && !l.startsWith("###")) { flush(); sub = null; cur = { h: m[1] }; if (m[2]) cur.id = m[2]; cur.b = []; sec.push(cur); return; }
      if ((m = /^###\s+(.*)$/.exec(l))) { flush(); sub = block({ t: "sub", h: m[1], p: [] }); return; }
      if (l === "---") { flush(); sub = null; return; }
      if (l.startsWith("|")) { flush(); sub = null; const row = l.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim()); const lb = last(); if (lb && lb.t === "tbl" && lb.open) lb.r.push(row); else block({ t: "tbl", r: [row], open: true }); return; }
      if ((m = /^-\s+(.*)$/.exec(l))) { flush(); sub = null; const lb = last(); if (lb && lb.t === "ul" && lb.open) lb.x.push(m[1]); else block({ t: "ul", x: [m[1]], open: true }); return; }
      if ((m = /^\d+\)\s+(.*?)\s*::\s*(.*)$/.exec(l))) { flush(); sub = null; const lb = last(); if (lb && lb.t === "steps" && lb.open) lb.x.push([m[1], m[2]]); else block({ t: "steps", x: [[m[1], m[2]]], open: true }); return; }
      if ((m = /^\*\s+(.*?)\s*::\s*(.*)$/.exec(l))) { flush(); sub = null; const lb = last(); if (lb && lb.t === "cards" && lb.open) lb.x.push([m[1], m[2]]); else block({ t: "cards", x: [[m[1], m[2]]], open: true }); return; }
      if ((m = /^Q\.\s*(.*)$/.exec(l))) { flush(); sub = null; qa = block({ t: "qa", q: m[1], a: "" }); return; }
      if ((m = /^A\.\s*(.*)$/.exec(l)) && qa) { qa.a = m[1]; return; }
      if ((m = /^>\s*(.*)$/.exec(l))) { flush(); sub = null; block({ t: "quote", x: m[1] }); return; }
      if ((m = /^!\s+(.*)$/.exec(l))) { flush(); sub = null; block({ t: "p", x: m[1], note: 1 }); return; }
      if (qa) { qa.a += (qa.a ? " " : "") + l; return; }
      const lb = last(); if (lb && lb.open) delete lb.open;
      para.push(l);
    });
    flush();
    sec.forEach((s) => s.b.forEach((b) => { delete b.open; }));
    return sec;
  }
  const textToBlocks = (t) => { const s = textToSec(t, true); return s.reduce((a, x) => a.concat(x.b), []); };
  window.ADMIN_MARKUP = { secToText, textToSec, blocksToText, textToBlocks };   // 시험용

  /* ---------- 입력 칸 ---------- */
  const conv = {
    text: { to: (v) => v ?? "", from: (v) => v },
    lines: { to: (v) => (v || []).join("\n"), from: (v) => v.split("\n").map((s) => s.trim()).filter(Boolean) },
    paras: { to: (v) => (v || []).join("\n\n"), from: (v) => v.replace(/\r/g, "").split(/\n\s*\n/).map((s) => s.replace(/\n/g, " ").trim()).filter(Boolean) },
    csv: { to: (v) => (v || []).join(", "), from: (v) => v.split(",").map((s) => s.trim()).filter(Boolean) },
  };
  /* pairs: [{a,b}] ↔ "a | b" 줄 */
  const pairs = (keys) => ({
    to: (v) => (v || []).map((o) => keys.map((k) => Array.isArray(o[k]) ? o[k].join(",") : (o[k] ?? "")).join(" | ")).join("\n"),
    from: (v) => v.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const c = l.split("|").map((s) => s.trim()); const o = {}; keys.forEach((k, i) => { if (c[i] !== undefined && c[i] !== "") o[k] = c[i]; }); return o; }),
  });
  function fieldHTML(f, item) {
    const v = f.get ? f.get(item) : item[f.k];
    const id = "f-" + f.k.replace(/\W/g, "_");
    const wide = f.wide || ["textarea", "lines", "paras", "pairs", "markup"].includes(f.type) ? " ad-field--wide" : "";
    const help = f.help ? `<small>${f.help}</small>` : "";
    if (f.type === "check") return `<label class="ad-field ad-check${wide}"><input type="checkbox" data-k="${f.k}" ${v ? "checked" : ""}> ${esc(f.label)}</label>`;
    if (f.type === "select") return `<label class="ad-field${wide}" for="${id}"><span>${esc(f.label)}</span><select id="${id}" data-k="${f.k}">${f.options.map(([val, lab]) => `<option value="${esc(val)}"${String(v ?? "") === val ? " selected" : ""}>${esc(lab)}</option>`).join("")}</select>${help}</label>`;
    const c = f.conv || conv[f.type] || conv.text;
    const val = c.to(v);
    if (["textarea", "lines", "paras", "pairs", "markup"].includes(f.type) || f.conv) {
      return `<label class="ad-field${wide}" for="${id}"><span>${esc(f.label)}</span><textarea id="${id}" data-k="${f.k}"${f.tall ? ' class="is-tall"' : ""} rows="${f.rows || 4}">${esc(val)}</textarea>${help}${f.type === "markup" ? MARKUP_HELP : ""}</label>`;
    }
    return `<label class="ad-field${wide}" for="${id}"><span>${esc(f.label)}</span><input id="${id}" type="${f.type === "date" ? "date" : "text"}" data-k="${f.k}" value="${esc(val)}"${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ""}>${help}</label>`;
  }
  function readField(f, form) {
    const el = form.querySelector(`[data-k="${f.k}"]`);
    if (!el) return undefined;
    if (f.type === "check") return el.checked;
    if (f.type === "select") return el.value;
    if (f.type === "markup") return el.value;
    const c = f.conv || conv[f.type] || conv.text;
    return c.from(el.value);
  }
  function setField(f, item, val) {
    if (f.set) return f.set(item, val);
    if (val === "" || val === false || (Array.isArray(val) && !val.length)) { if (f.keepEmpty) item[f.k] = val; else delete item[f.k]; } else item[f.k] = val;
  }

  /* ---------- 주소 검사 (javascript: 등 위험한 주소 막기) ---------- */
  const URL_KEY = /(url|href|form|place|kakao|blog|instagram|youtube|img|poster|photo|endpoint)$/i;
  function badUrls(o, out = []) {
    if (Array.isArray(o)) o.forEach((x) => badUrls(x, out));
    else if (o && typeof o === "object") Object.keys(o).forEach((k) => {
      const v = o[k];
      if (typeof v === "string" && URL_KEY.test(k) && v && !/^\[예시\]/.test(v) && !window.safeUrl(v)) out.push(`${k}: ${v.slice(0, 40)}`);
      else if (v && typeof v === "object") badUrls(v, out);
    });
    return out;
  }

  /* ---------- 공용: 목록 편집기 ---------- */
  function listEditor(o) {
    // o: { title, help, items: () => array, label(item), sub(item), fields, newItem(), onSave(item, old, isNew) -> error|undefined, onDelete(item), filters? }
    let filter = o.filterDefault || "all";
    function renderList() {
      const items = o.items();
      const shown = items.map((it, i) => [it, i]).filter(([it]) => !o.filter || filter === "all" || o.filter(it, filter));
      main.innerHTML = `<h1>${esc(o.title)}</h1><p class="ad-help">${o.help || ""}</p>
        <div class="ad-bar">
          ${o.filters ? `<select id="ad-filter" aria-label="거르기">${o.filters.map(([v, l]) => `<option value="${v}"${v === filter ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>` : ""}
          <span class="ad-grow"></span>
          ${o.newItem ? `<button class="btn btn--primary btn--sm" type="button" id="ad-new">+ 새로 추가</button>` : ""}
        </div>
        <div class="ad-list">${shown.length ? shown.map(([it, i]) => `
          <div class="ad-row"><div><div class="ad-row__title">${o.label(it)}</div>${o.sub ? `<div class="ad-row__sub">${o.sub(it)}</div>` : ""}</div>
          <div class="ad-row__btns">
            ${o.reorder !== false ? `<button type="button" data-up="${i}" aria-label="위로">↑</button><button type="button" data-down="${i}" aria-label="아래로">↓</button>` : ""}
            <button type="button" data-edit="${i}">수정</button>${o.onDelete !== null ? `<button type="button" class="is-danger" data-del="${i}">삭제</button>` : ""}
          </div></div>`).join("") : `<div class="ad-empty">항목이 없습니다.</div>`}</div>`;
      const fsel = main.querySelector("#ad-filter"); if (fsel) fsel.onchange = () => { filter = fsel.value; renderList(); };
      const nb = main.querySelector("#ad-new"); if (nb) nb.onclick = () => renderForm(o.newItem(filter), -1);
      main.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => renderForm(clone(items[+b.dataset.edit]), +b.dataset.edit));
      main.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => {
        const it = items[+b.dataset.del];
        if (!confirm(`'${o.plain ? o.plain(it) : "이 항목"}'을(를) 삭제할까요? 내보내기 전까지는 '임시저장 지우기'로 되돌릴 수 있습니다.`)) return;
        if (o.onDelete) o.onDelete(it, +b.dataset.del); else items.splice(+b.dataset.del, 1);
        persist("삭제했습니다."); renderList();
      });
      const move = (i, d) => { const j = i + d; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; persist("순서를 바꿨습니다."); renderList(); };
      main.querySelectorAll("[data-up]").forEach((b) => b.onclick = () => move(+b.dataset.up, -1));
      main.querySelectorAll("[data-down]").forEach((b) => b.onclick = () => move(+b.dataset.down, 1));
    }
    function renderForm(item, idx) {
      const isNew = idx < 0;
      const fields = typeof o.fields === "function" ? o.fields(item) : o.fields;
      main.innerHTML = `<h1>${esc(o.title)} · ${isNew ? "새로 추가" : "수정"}</h1>
        <form class="ad-form" id="ad-form" novalidate>
          ${fields.map((f) => fieldHTML(f, item)).join("")}
          <div class="ad-form__btns"><button class="btn btn--primary" type="submit">저장</button><button class="btn btn--ghost" type="button" id="ad-cancel">취소</button><span class="ad-grow"></span>${o.preview ? `<a class="btn btn--ghost" href="${o.preview(item)}" target="_blank" rel="noopener">이 항목 미리보기</a>` : ""}</div>
        </form>`;
      const form = main.querySelector("#ad-form");
      form.oninput = () => { dirtyForm = true; };
      main.querySelector("#ad-cancel").onclick = () => { if (dirtyForm && !confirm("저장하지 않은 내용이 있습니다. 나갈까요?")) return; dirtyForm = false; renderList(); };
      form.onsubmit = (e) => {
        e.preventDefault();
        const old = clone(item);
        try { fields.forEach((f) => setField(f, item, readField(f, form))); }
        catch (err) { showError(form, err.message); return; }
        const bad = badUrls(item); if (bad.length) { showError(form, "허용되지 않는 주소입니다 (http·https·전화·내부 주소만 가능): " + bad.join(", ")); return; }
        const err = o.onSave ? o.onSave(item, old, isNew, idx) : undefined;
        if (err) { showError(form, err); return; }
        if (!o.onSave) { if (isNew) o.items().push(item); else o.items()[idx] = item; }
        dirtyForm = false; persist(); renderList();
      };
    }
    function showError(form, msg) {
      let e = form.querySelector(".ad-error"); if (!e) { e = document.createElement("div"); e.className = "ad-error"; form.prepend(e); }
      e.textContent = msg; e.scrollIntoView({ block: "center" });
    }
    renderList();
  }

  /* ---------- 공용: 하나짜리 편집기 (지점 정보 · 기본 문구 등) ---------- */
  function formEditor(o) {
    // o: { title, help, target(), fields, onSave(target) }
    const item = o.target();
    main.innerHTML = `<h1>${esc(o.title)}</h1><p class="ad-help">${o.help || ""}</p>${o.top || ""}
      <form class="ad-form" id="ad-form" novalidate>${o.fields.map((f) => fieldHTML(f, item)).join("")}
      <div class="ad-form__btns"><button class="btn btn--primary" type="submit">저장</button><span class="ad-grow"></span>${o.preview ? `<a class="btn btn--ghost" href="${o.preview}" target="_blank" rel="noopener">미리보기</a>` : ""}</div></form>`;
    if (o.mount) o.mount();
    const form = main.querySelector("#ad-form");
    form.oninput = () => { dirtyForm = true; };
    form.onsubmit = (e) => {
      e.preventDefault();
      try { o.fields.forEach((f) => setField(f, item, readField(f, form))); const bad = badUrls(item); if (bad.length) throw new Error("허용되지 않는 주소입니다 (http·https·전화·내부 주소만 가능): " + bad.join(", ")); if (o.onSave) o.onSave(item, form); }
      catch (err) { let x = form.querySelector(".ad-error"); if (!x) { x = document.createElement("div"); x.className = "ad-error"; form.prepend(x); } x.textContent = err.message; return; }
      dirtyForm = false; persist(); formEditor(o);
    };
  }

  const branchOpts = () => Object.values(B()).map((b) => [b.id, b.name]);
  const branchName = (id) => (B()[id] ? B()[id].name : id === "all" ? "전체 지점" : id);
  const today = () => new Date().toISOString().slice(0, 10).replace(/-/g, ".");

  /* =========================================================
     메뉴별 화면
     ========================================================= */
  const PAGES = {};

  /* ---------- 공지 · 소식 ---------- */
  PAGES.news = () => listEditor({
    title: "공지 · 소식",
    help: "개강 · 모집 · 설명회 · 특강 소식입니다. 위에 있을수록 먼저 보입니다. <b>슬라이드 색</b>을 고르면 메인·지점 첫 화면 홍보 슬라이드에도 나옵니다. 마감일(비우면 마지막 일정 날짜)이 지나면 다음 날 0시에 자동으로 '마감'이 되고, 공개 파일도 매일 밤 자동으로 갱신됩니다.",
    items: () => S().news,
    filters: [["all", "전체"], ["open", "진행 중"], ["closed", "마감"], ...branchOpts().map(([v, l]) => [v, l + " 소식"])],
    filter: (n, f) => f === "open" ? n.status !== "마감" : f === "closed" ? n.status === "마감" : n.branch === f || n.branch === "all",
    label: (n) => `${n.status === "마감" ? '<span class="ad-badge">마감</span>' : '<span class="ad-badge ad-badge--on">진행 중</span>'}${n.theme ? '<span class="ad-badge ad-badge--on">슬라이드</span>' : ""}${esc((n.title || []).join(" "))}`,
    plain: (n) => (n.title || []).join(" "),
    sub: (n) => `${esc(branchName(n.branch))} · ${esc(n.kind || "")} · 게시 ${esc(n.date || "")}${n.until ? " · 마감 " + esc(n.until) : ""} · 주소 /news/${esc(n.id)}/`,
    preview: (n) => `notice.html?id=${encodeURIComponent(n.id || "")}`,
    newItem: (f) => ({ id: "", branch: B()[f] ? f : "all", status: "진행 중", date: today(), kind: "모집", title: [""], body: [] }),
    fields: [
      { k: "title0", label: "제목", get: (n) => (n.title || [])[0], set: (n, v) => { n.title = [v].concat((n.title || []).slice(1)); }, wide: true },
      { k: "title1", label: "제목 둘째 줄 (슬라이드에서 줄바꿈, 없으면 비움)", get: (n) => (n.title || [])[1], set: (n, v) => { n.title = [n.title[0]].concat(v ? [v] : []); }, wide: true },
      { k: "branch", label: "지점", type: "select", options: [["all", "전체 지점"], ...branchOpts()] },
      { k: "kind", label: "종류", placeholder: "모집 · 개강 · 설명회 · 특강" },
      { k: "status", label: "상태", type: "select", options: [["진행 중", "진행 중"], ["마감", "마감"]] },
      { k: "date", label: "게시일", placeholder: "2026.12.01" },
      { k: "until", label: "마감일 (지나면 자동 마감 · 비우면 마지막 일정 날짜)", type: "date" },
      { k: "id", label: "주소용 이름 (영문·숫자·-)", help: "공개 주소가 /news/이름/ 이 됩니다. 비우면 날짜로 자동 생성. 이미 공개된 공지는 바꾸지 마세요(검색 주소가 바뀜).", placeholder: "2026-12-sajik-winter" },
      { k: "sub", label: "한 줄 요약", type: "textarea", rows: 2 },
      { k: "body", label: "본문 (문단은 빈 줄로 구분)", type: "paras", rows: 8 },
      { k: "form", label: "신청 폼 주소 (네이버 폼 등)", placeholder: "https://naver.me/…" },
      { k: "phone", label: "전화 신청 번호", placeholder: "051-504-3578" },
      { k: "poster", label: "포스터 이미지 경로", placeholder: "/news/이름/poster.webp 또는 assets/img/…" },
      { k: "theme", label: "슬라이드 색 (고르면 첫 화면 슬라이드에 나옴)", type: "select", options: [["", "슬라이드에 안 넣음"], ["orange", "주황"], ["dark", "어두운색"], ["paper", "밝은 종이색"]] },
      { k: "badge", label: "슬라이드 작은 제목", placeholder: "명지본원 · 모집" },
      { k: "facts", label: "슬라이드 핵심 정보 (한 줄에 '항목 | 내용')", conv: pairs(["k", "v"]), rows: 3 },
      { k: "ctaLabel", label: "슬라이드 버튼 글자", get: (n) => n.cta && n.cta.label, set: (n, v) => { if (v) n.cta = Object.assign({}, n.cta, { label: v }); else delete n.cta; } },
      { k: "ctaHref", label: "슬라이드 버튼 연결", get: (n) => n.cta && n.cta.href, set: (n, v) => { if (n.cta) n.cta.href = v || "#consult"; }, placeholder: "sajik.html#consult" },
      { k: "events", label: "행사 일정 (검색용, 한 줄에 '이름 | 시작 | 끝')", conv: pairs(["name", "start", "end"]), rows: 2, help: "예: 사직본원 설명회 | 2026-12-10T19:00:00+09:00" },
    ],
    onSave(n, old, isNew, idx) {
      if (!(n.title || [])[0]) return "제목을 입력하세요.";
      if (!n.id) n.id = (n.date || today()).replace(/\./g, "-").slice(0, 7) + "-" + (n.branch || "all") + "-" + Date.now().toString(36).slice(-4);
      if (!/^[\w-]+$/.test(n.id)) return "주소용 이름은 영문·숫자·- 만 쓸 수 있습니다.";
      if (S().news.some((x, i) => x.id === n.id && i !== idx)) return "같은 주소용 이름이 이미 있습니다.";
      if (n.theme && !n.visual) n.visual = { type: "emblem", caption: n.kind || "" };
      if (isNew) S().news.unshift(n); else S().news[idx] = n;
    },
  });

  /* ---------- 학교별 기출 분석 ---------- */
  PAGES.schools = () => {
    const arr = () => Object.entries(D.SCHOOLS).map(([slug, d]) => Object.assign({ slug }, d));
    listEditor({
      title: "학교별 기출 분석",
      help: "학교 분석 페이지(공개 주소 /school/코드/)입니다. 저장하면 지점 페이지의 학교 목록에도 '기출 분석' 링크가 붙습니다. 아직 옮기지 않은 학교는 현재 홈페이지 분석으로 연결됩니다.",
      items: arr,
      reorder: false,
      filters: [["all", "전체"], ...branchOpts()],
      filter: (d, f) => d.branch === f,
      label: (d) => `<span class="ad-badge">${esc(branchName(d.branch))}</span><span class="ad-badge">${d.level === "high" ? "고등" : "중등"}</span>${esc(d.name)} — ${esc(d.h1 || "")}`,
      plain: (d) => d.name,
      sub: (d) => `주소 /school/${esc(d.slug)}/ · 섹션 ${d.sec ? d.sec.length : 0}개`,
      preview: (d) => `school.html?s=${encodeURIComponent(d.slug || "")}`,
      newItem: (f) => ({ slug: "", branch: B()[f] ? f : "sajik", level: "high", name: "", title: "", h1: "", desc: "", lead: "", sec: [] }),
      fields: [
        { k: "name", label: "학교 이름", placeholder: "진여고" },
        { k: "slug", label: "학교 코드 (영문, 주소에 쓰임)", placeholder: "jinyeogo", help: "현재 홈페이지와 같은 코드를 쓰면 검색 주소가 이어집니다." },
        { k: "branch", label: "지점", type: "select", options: branchOpts() },
        { k: "level", label: "학년", type: "select", options: [["high", "고등"], ["mid", "중등"]] },
        { k: "h1", label: "페이지 제목", wide: true, placeholder: "진여고 2학년 화법과 언어 시험 분석" },
        { k: "title", label: "검색 제목 (브라우저 탭)", wide: true, placeholder: "진여고 2학년 화법과 언어 시험 분석·내신 대비" },
        { k: "desc", label: "검색 설명 (100자 안팎)", type: "textarea", rows: 2 },
        { k: "lead", label: "첫 문단", type: "textarea", rows: 3 },
        { k: "secText", label: "본문", type: "markup", tall: true, rows: 22, get: (d) => secToText(d.sec || []), set: (d, v) => { d.sec = textToSec(v); } },
      ],
      onSave(d, old, isNew) {
        if (!d.name) return "학교 이름을 입력하세요.";
        if (!d.h1) d.h1 = d.name + " 국어 시험 분석";
        if (!d.title) d.title = d.h1;
        if (!/^[a-z0-9-]+$/.test(d.slug || "")) return "학교 코드는 영문 소문자·숫자·- 로 입력하세요.";
        if (isNew && D.SCHOOLS[d.slug]) return "같은 학교 코드가 이미 있습니다.";
        if (!isNew && old.slug !== d.slug) delete D.SCHOOLS[old.slug];
        const slug = d.slug; const o = Object.assign({}, d); delete o.slug;
        D.SCHOOLS[slug] = o;
        // 지점 학교 목록에 연결 (같은 이름이 있으면 링크만, 없으면 추가)
        Object.values(B()).forEach((b) => ["high", "mid"].forEach((lv) => (b.schools[lv] || []).forEach((s) => { if (s.url && s.url.includes(`/school/${old.slug || slug}/`) && (b.id !== o.branch || lv !== o.level)) delete s.url; })));
        const list = (B()[o.branch].schools[o.level] = B()[o.branch].schools[o.level] || []);
        const hit = list.find((s) => s.name === o.name);
        const url = `https://dokdaejjang.kr/school/${slug}/`;
        if (hit) hit.url = url; else list.push({ name: o.name, url });
      },
      onDelete(d) {
        delete D.SCHOOLS[d.slug];
        Object.values(B()).forEach((b) => ["high", "mid"].forEach((lv) => (b.schools[lv] || []).forEach((s) => { if (s.url && s.url.includes(`/school/${d.slug}/`)) delete s.url; })));
      },
    });
  };

  /* ---------- 자주 묻는 질문 ---------- */
  PAGES.faq = () => {
    let scope = "site";
    const cats = () => (S().faqCategories || []).filter((c) => c.id !== "all").map((c) => [c.id, c.label]);
    const run = () => {
      const isSite = scope === "site";
      listEditor({
        title: "자주 묻는 질문",
        help: isSite ? "메인 페이지 질문입니다. '대표 질문'은 처음부터 펼쳐 보입니다. 짧은 답은 목록에, 자세한 답은 펼쳤을 때 보입니다." : `${esc(branchName(scope))} 페이지 질문입니다.`,
        items: () => isSite ? S().faq : B()[scope].faq,
        label: (f) => `${f.top ? '<span class="ad-badge ad-badge--on">대표</span>' : ""}${f.pending ? '<span class="ad-badge">협의 중</span>' : ""}${esc(f.q)}`,
        plain: (f) => f.q,
        sub: (f) => esc((f.short || f.a || "").slice(0, 60)),
        newItem: () => isSite ? { cat: "class", q: "", short: "", long: "" } : { q: "", a: "" },
        preview: () => isSite ? "index.html#faq" : `${scope}.html#faq`,
        fields: isSite ? [
          { k: "q", label: "질문", wide: true },
          { k: "cat", label: "분류", type: "select", options: cats() },
          { k: "top", label: "대표 질문으로 먼저 보이기", type: "check" },
          { k: "short", label: "짧은 답 (한 줄)", type: "textarea", rows: 2 },
          { k: "long", label: "자세한 답", type: "textarea", rows: 4 },
          { k: "pending", label: "협의 중 표시 (비우면 안 보임)", placeholder: "교무과 협의 중" },
        ] : [
          { k: "q", label: "질문", wide: true },
          { k: "a", label: "답", type: "textarea", rows: 4 },
        ],
        onSave(f, old, isNew, idx) {
          if (!f.q) return "질문을 입력하세요.";
          const arr = isSite ? S().faq : B()[scope].faq;
          if (isNew) arr.push(f); else arr[idx] = f;
        },
      });
      const bar = main.querySelector(".ad-bar");
      bar.insertAdjacentHTML("afterbegin", `<select id="ad-scope" aria-label="페이지">${[["site", "메인 페이지"], ...branchOpts().map(([v, l]) => [v, l + " 페이지"])].map(([v, l]) => `<option value="${v}"${v === scope ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`);
      main.querySelector("#ad-scope").onchange = (e) => { scope = e.target.value; run(); };
    };
    run();
  };

  /* ---------- 교습비 · 시간표 ---------- */
  PAGES.fees = () => {
    let bid = Object.keys(B())[0];
    const draw = () => {
      const b = B()[bid], tt = b.timetable || (b.timetable = { days: ["토", "일"], times: [], cells: {} });
      formEditor({
        title: "교습비 · 시간표",
        help: "교습비는 두 지점 공통이며 지점 정보 줄 · 하단 · 학교 분석 옆 안내에 자동으로 들어갑니다. 시간표는 지점별입니다. 칸을 비우면 빈칸으로 보입니다.",
        target: () => S(),
        fields: [
          { k: "fees", label: "교습비 (한 줄에 '구분 | 금액')", conv: pairs(["k", "v"]), rows: 5, help: "구분 이름(초등 · 중등 · 고등A · 고등B)은 지점 정보의 학년과 맞춰 주세요." },
          { k: "courseFee", label: "과정 카드의 교습비 (한 줄에 '과정 | 금액')", get: (s) => s.courses.map((c) => `${c.level} | ${c.fee || ""}`).join("\n"), set: (s, v) => { v.split("\n").forEach((l) => { const [lv, fee] = l.split("|").map((x) => (x || "").trim()); const c = s.courses.find((x) => x.level === lv); if (c) c.fee = fee; }); }, conv: { to: (v) => v, from: (v) => v }, rows: 3 },
        ],
        top: `<div class="ad-card"><h2>시간표</h2><div class="ad-bar"><select id="ad-tt-branch" aria-label="지점">${branchOpts().map(([v, l]) => `<option value="${v}"${v === bid ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>
          <label>요일 <input id="ad-tt-days" value="${esc(tt.days.join(", "))}" size="10"></label><label>시간 <input id="ad-tt-times" value="${esc(tt.times.join(", "))}" size="30"></label><button class="btn btn--ghost btn--sm" type="button" id="ad-tt-apply">칸 다시 그리기</button></div>
          <div class="ad-grid-tt" id="ad-tt"></div><div class="ad-bar"><span class="ad-grow"></span><button class="btn btn--primary btn--sm" type="button" id="ad-tt-save">시간표 저장</button></div></div>`,
        mount() {
          const grid = () => {
            const days = conv.csv.from(main.querySelector("#ad-tt-days").value), times = conv.csv.from(main.querySelector("#ad-tt-times").value);
            main.querySelector("#ad-tt").innerHTML = `<table><tr><th></th>${days.map((d) => `<th>${esc(d)}</th>`).join("")}</tr>${times.map((t) => `<tr><th>${esc(t)}</th>${days.map((d) => `<td><input data-cell="${esc(d + " " + t)}" value="${esc(tt.cells[d + " " + t] || "")}"></td>`).join("")}</tr>`).join("")}</table>`;
          };
          grid();
          main.querySelector("#ad-tt-branch").onchange = (e) => { bid = e.target.value; draw(); };
          main.querySelector("#ad-tt-apply").onclick = grid;
          main.querySelector("#ad-tt-save").onclick = () => {
            tt.days = conv.csv.from(main.querySelector("#ad-tt-days").value); tt.times = conv.csv.from(main.querySelector("#ad-tt-times").value);
            const cells = {}; main.querySelectorAll("[data-cell]").forEach((i) => { if (i.value.trim()) cells[i.dataset.cell] = i.value.trim(); });
            tt.cells = cells; persist("시간표를 저장했습니다.");
          };
        },
        preview: "sajik-fees.html",
      });
    };
    draw();
  };

  /* ---------- 지점 정보 ---------- */
  PAGES.branch = () => {
    let bid = Object.keys(B())[0];
    const draw = () => formEditor({
      title: "지점 정보",
      help: "지점 홈페이지 첫 화면 · 정보 줄 · 오시는 길 · 하단에 들어가는 내용입니다. 학원 등록번호 · 주소 · 전화는 법정 표시 사항이라 정확히 입력하세요.",
      target: () => B()[bid],
      top: `<div class="ad-bar"><select id="ad-branch" aria-label="지점">${branchOpts().map(([v, l]) => `<option value="${v}"${v === bid ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></div>`,
      mount() { main.querySelector("#ad-branch").onchange = (e) => { bid = e.target.value; draw(); }; },
      preview: `${bid}.html`,
      fields: [
        { k: "full", label: "지점 정식 이름", placeholder: "장독대국어논술학원 사직본원" },
        { k: "area", label: "지역 (첫 화면 큰 글자)", placeholder: "사직" },
        { k: "tagline", label: "첫 화면 작은 제목", wide: true },
        { k: "lead", label: "첫 화면 소개 문장", type: "textarea", rows: 2 },
        { k: "address", label: "주소", wide: true },
        { k: "regNo", label: "학원 등록번호", placeholder: "제5621호" },
        { k: "hours", label: "운영 시간" },
        { k: "place", label: "네이버 플레이스 주소" },
        { k: "kakao", label: "카카오톡 채널 주소 (비우면 본원 채널)" },
        { k: "phones", label: "상담 전화 (한 줄에 '이름 | 번호 | 대상 학년')", conv: { to: (v) => (v || []).map((p) => `${p.label} | ${p.number} | ${(p.for || []).join(",")}`).join("\n"), from: (v) => v.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [label, number, f] = l.split("|").map((x) => (x || "").trim()); const o = { label, number }; if (f) o.for = f.split(",").map((x) => x.trim()).filter(Boolean); return o; }) }, rows: 3, help: "대상 학년: elem(초등), mid(중등), high(고등). 비우면 모든 학년." },
        { k: "schoolsHigh", label: "고등 내신반 학교 (한 줄에 하나)", get: (b) => (b.schools.high || []).map((s) => s.name), set: (b, v) => { b.schools.high = v.map((n) => (b.schools.high || []).find((s) => s.name === n) || { name: n }); }, type: "lines", rows: 6, help: "기출 분석 링크는 '학교별 기출 분석' 메뉴에서 저장하면 자동으로 붙습니다." },
        { k: "schoolsMid", label: "중등 내신반 학교 (한 줄에 하나)", get: (b) => (b.schools.mid || []).map((s) => s.name), set: (b, v) => { b.schools.mid = v.map((n) => (b.schools.mid || []).find((s) => s.name === n) || { name: n }); }, type: "lines", rows: 6 },
        { k: "heroImg", label: "지점 첫 화면 사진 경로", wide: true, placeholder: "assets/img/photos/sajik-desk.webp" },
        { k: "photos", label: "지점 사진 (한 줄에 '설명 | 이미지 경로')", conv: pairs(["caption", "img"]), rows: 5, help: "경로 예: assets/img/sajik-lobby.webp · 경로를 비우면 '사진 넣는 자리'로 보입니다." },
      ],
    });
    draw();
  };

  /* ---------- 블로그 글 ---------- */
  PAGES.blog = () => listEditor({
    title: "블로그 최신 글",
    help: "메인 · 지점 페이지에는 위의 4개, 블로그 페이지에는 전체가 보입니다. 공개용 빌드를 '--rss'로 돌리면 네이버 블로그에서 자동으로 채워집니다.",
    items: () => S().blog,
    label: (p) => esc(p.title), plain: (p) => p.title, sub: (p) => `${esc(p.date || "")} · ${esc(p.url || "")}`,
    newItem: () => ({ date: today(), title: "", url: "https://blog.naver.com/dokdaejjang/" }),
    fields: [{ k: "title", label: "제목", wide: true }, { k: "date", label: "날짜", placeholder: "2026.11.27" }, { k: "url", label: "글 주소" }],
    onSave(p, old, isNew, idx) { if (!p.title) return "제목을 입력하세요."; if (isNew) S().blog.unshift(p); else S().blog[idx] = p; },
  });

  /* ---------- 강사 소개 ---------- */
  PAGES.teachers = () => listEditor({
    title: "강사 소개",
    help: "'공개'에 체크한 강사만 홈페이지에 보입니다 (교무과 협의 후 결정).",
    items: () => S().teachers,
    label: (t) => `${t.published ? '<span class="ad-badge ad-badge--on">공개</span>' : '<span class="ad-badge">비공개</span>'}${esc(t.name)} · ${esc(t.role || "")}`,
    plain: (t) => t.name, sub: (t) => esc(branchName(t.branch)),
    preview: (t) => `teacher.html?id=${encodeURIComponent(t.id || "")}`,
    newItem: () => ({ id: "teacher-" + Date.now().toString(36).slice(-5), published: false, branch: "sajik", name: "", role: "", subjects: [], features: [], career: [] }),
    fields: [
      { k: "name", label: "이름" }, { k: "role", label: "담당 (예: 중등부 국어)" },
      { k: "branch", label: "지점", type: "select", options: branchOpts() }, { k: "published", label: "홈페이지에 공개", type: "check" },
      { k: "photo", label: "사진 경로" }, { k: "oneLine", label: "한 줄 소개", wide: true },
      { k: "subjects", label: "담당 과목 (쉼표로 구분)", type: "csv", wide: true },
      { k: "features", label: "수업 특징 (한 줄에 '제목 | 설명')", conv: pairs(["title", "text"]), rows: 3 },
      { k: "career", label: "경력 (한 줄에 하나)", type: "lines", rows: 4 },
    ],
    onSave(t, old, isNew, idx) { if (!t.name) return "이름을 입력하세요."; if (isNew) S().teachers.push(t); else S().teachers[idx] = t; },
  });

  /* ---------- 학원 소개 ---------- */
  PAGES.about = () => formEditor({
    title: "학원 소개 · 원장 인사말",
    help: "학원 소개 페이지(/about/)입니다. 원장님 원문이므로 원장님 확인 없이 고치지 않습니다.",
    target: () => D.ABOUT,
    preview: "about.html",
    fields: [
      { k: "slogan", label: "작은 제목" }, { k: "title", label: "검색 제목" },
      { k: "h1", label: "첫 문장 (큰 제목)", type: "textarea", rows: 2 },
      { k: "secText", label: "본문", type: "markup", tall: true, rows: 22, get: (a) => secToText(a.sec), set: (a, v) => { a.sec = textToSec(v); } },
      { k: "gRole", label: "인사말 서명 위 직함", get: (a) => a.greeting.role, set: (a, v) => { a.greeting.role = v; } },
      { k: "gSign", label: "인사말 서명", get: (a) => a.greeting.sign, set: (a, v) => { a.greeting.sign = v; } },
      { k: "gText", label: "원장 인사말", type: "markup", tall: true, rows: 16, get: (a) => blocksToText(a.greeting.letter), set: (a, v) => { a.greeting.letter = textToBlocks(v); } },
    ],
  });

  /* ---------- 기본 문구 · 사진 ---------- */
  PAGES.basic = () => formEditor({
    title: "기본 문구 · 사진",
    help: "메인 첫 화면, 원장 소개, 상담 안내, 학원 공간 사진, 연락 채널입니다.",
    target: () => S(),
    preview: "index.html",
    fields: [
      { k: "heroEyebrow", label: "메인 첫 화면 작은 제목 (검색 제목에도 쓰임)", get: (s) => s.hero.eyebrow, set: (s, v) => { s.hero.eyebrow = v; }, wide: true },
      { k: "heroLead", label: "메인 첫 화면 소개 문장", get: (s) => s.hero.lead, set: (s, v) => { s.hero.lead = v; }, type: "textarea", rows: 2 },
      { k: "replyTime", label: "상담 신청 후 연락 안내", get: (s) => s.consult.replyTime, set: (s, v) => { s.consult.replyTime = v; }, wide: true },
      { k: "kakao", label: "카카오톡 채널 주소 (본원)", get: (s) => s.brand.kakao, set: (s, v) => { s.brand.kakao = v; } },
      { k: "blog", label: "네이버 블로그 주소", get: (s) => s.brand.blog, set: (s, v) => { s.brand.blog = v; } },
      { k: "instagram", label: "인스타그램 주소", get: (s) => s.brand.instagram, set: (s, v) => { s.brand.instagram = v; } },
      { k: "youtube", label: "유튜브 주소", get: (s) => s.brand.youtube, set: (s, v) => { s.brand.youtube = v; } },
      { k: "pImg", label: "원장 사진 경로", get: (s) => s.principal.img, set: (s, v) => { s.principal.img = v; } },
      { k: "pCareer", label: "원장 경력 (한 줄에 하나)", type: "lines", get: (s) => s.principal.career, set: (s, v) => { s.principal.career = v; }, rows: 3 },
      { k: "pQuote", label: "원장 한마디", get: (s) => s.principal.quote, set: (s, v) => { s.principal.quote = v; }, type: "textarea", rows: 2 },
      { k: "pGreeting", label: "메인 원장 소개 문단 (빈 줄로 구분)", type: "paras", get: (s) => s.principal.greeting, set: (s, v) => { s.principal.greeting = v; }, rows: 6 },
      { k: "space", label: "메인 학원 공간 사진 (한 줄에 '설명 | 이미지 경로 | 지점')", conv: pairs(["caption", "img", "branch"]), get: (s) => s.space, set: (s, v) => { s.space = v; }, rows: 6 },
      { k: "consultEndpoint", label: "상담 신청서 접수 주소 (구글 Apps Script 등)", help: "비우면 신청서를 보낼 때 전화 안내로 대신합니다." },
      { k: "naverAnalytics", label: "네이버 애널리틱스 ID", get: (s) => s.seo.naverAnalytics, set: (s, v) => { s.seo.naverAnalytics = v; } },
      { k: "googleAnalytics", label: "구글 애널리틱스 측정 ID", get: (s) => s.seo.googleAnalytics, set: (s, v) => { s.seo.googleAnalytics = v; } },
      { k: "naverVerification", label: "네이버 서치어드바이저 확인값", get: (s) => s.seo.naverVerification, set: (s, v) => { s.seo.naverVerification = v; } },
      { k: "googleVerification", label: "구글 서치 콘솔 확인값", get: (s) => s.seo.googleVerification, set: (s, v) => { s.seo.googleVerification = v; } },
    ],
  });

  /* ---------- 고급: 데이터 직접 편집 ---------- */
  PAGES.advanced = () => {
    let name = "SITE";
    const draw = () => {
      main.innerHTML = `<h1>고급 · 데이터 직접 편집</h1><p class="ad-help">다른 메뉴에 없는 항목(실적 숫자, 과정 설명, 첫 화면 슬로건 등)을 직접 고칩니다. 형식이 틀리면 저장되지 않습니다. 잘 모르면 쓰지 마세요.</p>
        <div class="ad-bar"><select id="ad-adv" aria-label="데이터">${["SITE", "BRANCHES", "BRANCH_PAGES", "SCHOOLS", "ABOUT"].map((n) => `<option${n === name ? " selected" : ""}>${n}</option>`).join("")}</select></div>
        <form class="ad-form" id="ad-form"><label class="ad-field ad-field--wide"><span>${name}</span><textarea class="is-tall" rows="30" id="ad-json">${esc(JSON.stringify(D[name], null, 2))}</textarea></label>
        <div class="ad-form__btns"><button class="btn btn--primary" type="submit">저장</button></div></form>`;
      main.querySelector("#ad-adv").onchange = (e) => { name = e.target.value; draw(); };
      main.querySelector("#ad-form").onsubmit = (e) => {
        e.preventDefault();
        try { const v = JSON.parse(main.querySelector("#ad-json").value); const bad = badUrls(v); if (bad.length) throw new Error("허용되지 않는 주소: " + bad.slice(0, 3).join(", ")); D[name] = v; persist(); draw(); }
        catch (err) { alert("형식 오류로 저장하지 않았습니다: " + err.message); }
      };
    };
    draw();
  };

  /* ---------- 내보내기 · 불러오기 ---------- */
  const FILES = [
    ["data/site.js", () => fileText("SITE", "사이트 공통: 문구 · 공지 · 실적 · 과정 · 교습비 · 자주 묻는 질문 · 블로그 · 강사 · 검색 설정")],
    ["data/branches.js", () => fileText("BRANCHES", "지점 정보") + "\n" + fileText("BRANCH_PAGES", "지점 하위 페이지 목록", true)],
    ["data/schools.js", () => fileText("SCHOOLS", "학교별 기출 분석")],
    ["data/about.js", () => fileText("ABOUT", "학원 소개 · 원장 인사말")],
  ];
  function fileText(name, title, noHead) {
    const head = noHead ? "" : `/* =========================================================\n   ${title}\n   관리 화면(admin.html)에서 ${new Date.toLocaleString("ko-KR")}에 만든 파일입니다.\n   ========================================================= */\n`;
    return head + `window.${name} = ${JSON.stringify(D[name], null, 2)};\n`;
  }
  function download(name, text, type) {
    const blob = text instanceof Blob ? text : new Blob([text], { type: type || "text/javascript;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  /* 압축 없는 zip (외부 라이브러리 없이) */
  function zip(files) {
    const enc = new TextEncoder(), crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
    const crc = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
    const parts = [], central = []; let off = 0;
    files.forEach(([name, text]) => {
      const n = enc.encode(name), d = enc.encode(text), c = crc(d);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
      parts.push(new Uint8Array(h.buffer), n, d);
      const ce = new DataView(new ArrayBuffer(46)); ce.setUint32(0, 0x02014b50, true); ce.setUint16(4, 20, true); ce.setUint16(6, 20, true); ce.setUint16(8, 0x0800, true); ce.setUint32(16, c, true); ce.setUint32(20, d.length, true); ce.setUint32(24, d.length, true); ce.setUint16(28, n.length, true); ce.setUint32(42, off, true);
      central.push(new Uint8Array(ce.buffer), n); off += 30 + n.length + d.length;
    });
    const cs = central.reduce((a, b) => a + b.length, 0);
    const end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cs, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: "application/zip" });
  }
  window.ADMIN_ZIP = zip;   // 시험용
  PAGES.export = () => {
    const c = changed();
    main.innerHTML = `<h1>내보내기 · 반영하기</h1>
      <p class="ad-help">관리 화면에서 고친 내용은 아직 이 브라우저에만 있습니다. 아래 파일을 내려받아 프로젝트의 <code>data</code> 폴더에 덮어쓴 뒤, 공개용 빌드(<code>python3 tools/build-site.py</code>)를 다시 돌려 올리면 홈페이지에 반영됩니다.</p>
      <div class="ad-card"><h2>1. 내려받기</h2><p>${c.length ? `바뀐 데이터: <b>${c.join(", ")}</b>` : "아직 바뀐 내용이 없습니다."}</p>
        <div class="ad-bar"><button class="btn btn--primary" type="button" id="ad-zip">data 파일 한 번에 내려받기 (zip)</button></div>
        <div class="ad-files">${FILES.map(([f], i) => `<div><code>${f}</code><button class="btn btn--ghost btn--sm" type="button" data-dl="${i}">내려받기</button><button class="btn btn--ghost btn--sm" type="button" data-cp="${i}">내용 복사</button></div>`).join("")}</div></div>
      <div class="ad-card"><h2>2. 다른 컴퓨터에서 이어서 하기</h2><p>이 관리 화면에서 내려받은 data 파일(.js)을 불러오면 이어서 고칠 수 있습니다. 보안을 위해 관리 화면이 만든 파일만 읽으며, 다른 사람이 보낸 파일은 불러오지 마세요.</p>
        <div class="ad-bar"><input type="file" id="ad-import" accept=".js" multiple></div></div>
      <div class="ad-card"><h2>3. 처음으로 되돌리기</h2><p>이 브라우저의 임시저장을 지우고 현재 data 파일 내용으로 돌아갑니다. 내려받지 않은 변경은 사라집니다.</p>
        <div class="ad-bar"><button class="btn btn--ghost" type="button" id="ad-reset">임시저장 지우기</button></div></div>`;
    main.querySelector("#ad-zip").onclick = () => download(`jangdokdae-data-${new Date().toISOString().slice(0, 10)}.zip`, zip(FILES.map(([f, t]) => [f, t()])));
    main.querySelectorAll("[data-dl]").forEach((b) => b.onclick = () => { const [f, t] = FILES[+b.dataset.dl]; download(f.split("/")[1], t()); });
    main.querySelectorAll("[data-cp]").forEach((b) => b.onclick = async () => { const [f, t] = FILES[+b.dataset.cp]; try { await navigator.clipboard.writeText(t()); toast(`${f} 내용을 복사했습니다.`); } catch (e) { toast("복사하지 못했습니다. 내려받기를 쓰세요."); } });
    main.querySelector("#ad-reset").onclick = () => { if (!confirm("임시저장을 지울까요? 내려받지 않은 변경은 사라집니다.")) return; window.DRAFT.clear(); location.reload(); };
    main.querySelector("#ad-import").onchange = async (e) => {
      const got = [];
      for (const file of e.target.files) {
        const text = await file.text();
        /* 보안: 파일 안의 코드를 실행하지 않고, 관리 화면이 내보낸 'window.이름 = {데이터};' 형식만 읽습니다 */
        try {
          const parts = text.split(/^window\.(\w+)\s*=\s*/m);
          if (parts.length < 3) throw new Error("관리 화면에서 내보낸 data 파일만 불러올 수 있습니다");
          for (let i = 1; i < parts.length; i += 2) {
            const n = parts[i]; if (!window.DRAFT.NAMES.includes(n)) continue;
            const v = JSON.parse(parts[i + 1].trim().replace(/;\s*$/, ""));
            const bad = badUrls(v); if (bad.length) throw new Error("위험한 주소가 들어 있어 불러오지 않았습니다: " + bad.slice(0, 3).join(", "));
            D[n] = v; got.push(n);
          }
        } catch (err) { alert(`${file.name}을(를) 읽지 못했습니다: ${err.message}`); }
      }
      if (got.length) { persist(`불러왔습니다: ${got.join(", ")}`); PAGES.export(); }
    };
  };

  /* ---------- 메뉴 ---------- */
  const MENU = [
    ["news", "공지 · 소식", "개강 · 모집 · 설명회 · 슬라이드"],
    ["schools", "학교별 기출 분석", "학교 추가 · 분석 글"],
    ["faq", "자주 묻는 질문", "메인 · 지점별"],
    ["fees", "교습비 · 시간표", ""],
    ["branch", "지점 정보", "주소 · 전화 · 내신반 · 사진"],
    ["blog", "블로그 글", ""],
    ["teachers", "강사 소개", ""],
    ["about", "학원 소개", "원장 인사말"],
    ["basic", "기본 문구 · 사진", "첫 화면 · 원장 · 채널 · 통계"],
    "-",
    ["advanced", "고급 · 직접 편집", ""],
    ["export", "내보내기 · 반영", "data 파일 내려받기"],
  ];
  function go(id) {
    if (dirtyForm && !confirm("저장하지 않은 내용이 있습니다. 다른 메뉴로 갈까요?")) return;
    dirtyForm = false;
    nav.querySelectorAll("button").forEach((b) => b.toggleAttribute("aria-current", b.dataset.go === id));
    nav.querySelectorAll("button[aria-current]").forEach((b) => b.setAttribute("aria-current", "page"));
    try { history.replaceState(null, "", "#" + id); } catch (e) {}
    PAGES[id](); window.scrollTo(0, 0);
  }
  nav.innerHTML = MENU.map((m) => m === "-" ? "<hr>" : `<button type="button" data-go="${m[0]}">${esc(m[1])}${m[2] ? `<small>${esc(m[2])}</small>` : ""}</button>`).join("");
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });
  showStatus();
  go(PAGES[location.hash.slice(1)] ? location.hash.slice(1) : "news");
})();
