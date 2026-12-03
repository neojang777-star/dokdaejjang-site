/* =========================================================
   시작 화면 효과 10종
   - 모두 학원 로고 엠블럼 + 슬로건(장쌤이랑 독하게 공부해 대학가자) 사용
   - 각 효과: run(root) → 전체 길이(ms)를 돌려줌
   - root 는 position:relative/absolute/fixed 인 아무 상자 (전체 화면 · 미리보기 카드 공용)
   - 사용할 효과 번호는 data/site.js 의 introEffect 로 정합니다.
   ========================================================= */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const EASE = {
    out: "cubic-bezier(.22,1,.36,1)",
    back: "cubic-bezier(.34,1.56,.64,1)",
    in: "cubic-bezier(.55,0,1,.45)",
    inOut: "cubic-bezier(.7,0,.3,1)",
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  let uid = 0;

  /* ---------- 작은 도구들 ---------- */
  function E(tag, cls, parent, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  /* 첫 애니메이션: fill both(시작 전에도 첫 장면 유지) / 같은 요소의 두 번째 이후: forwards */
  const A = (el, kf, o) => el.animate(kf, Object.assign({ fill: "both", easing: EASE.out }, o));
  const A2 = (el, kf, o) => el.animate(kf, Object.assign({ fill: "forwards", easing: EASE.out }, o));
  const at = (cls, root) => E("div", "fx-at " + cls, root);

  function setup(root, theme) {
    root.innerHTML = "";
    const W = root.clientWidth, H = root.clientHeight;
    const portrait = H > W * 1.15;     /* 휴대폰 세로 화면: 로고를 키우고 슬로건을 3줄로 */
    root.className = "fx" + (theme ? " fx--" + theme : "") + (portrait ? " fx-portrait" : "");
    root._rafs = [];
    const u = portrait ? W / 62 : Math.min(W, H) / 100;
    root.style.setProperty("--u", u + "px");
    root.style.setProperty("--logo-mask", window.LOGO_MASK);
    return { W, H, u };
  }
  /* 로고 중심 좌표를 --cx, --cy 로 기록 (애니메이션 적용 전에 측정) */
  function center(root, el) {
    const r = el.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const cx = r.left - rr.left + r.width / 2, cy = r.top - rr.top + r.height / 2;
    root.style.setProperty("--cx", cx + "px");
    root.style.setProperty("--cy", cy + "px");
    return { cx, cy, w: r.width, h: r.height };
  }

  function sloganWords() {
    const t = window.SITE && window.SITE.hero && window.SITE.hero.title;
    if (t && typeof t[0] === "object") return t;
    return [{ mark: "장", rest: "쌤이랑" }, { mark: "독", rest: "하게 공부해" }, { mark: "대", rest: "학가자" }];
  }

  function lockup(root, opts = {}) {
    const w = E("div", "fx-lockup" + (opts.white ? " fx-white" : ""), root);
    const logo = E("div", "fx-logo", w, opts.logoHtml != null ? opts.logoHtml : window.ICONS.logo);
    const s = E("div", "fx-slogan", w);
    sloganWords().forEach((word, wi) => {
      const line = E("span", "fx-line", s);
      if (wi) E("span", "fx-sp fx-gap", line, "&nbsp;");
      E("span", "fx-ch hl", line, word.mark);
      [...word.rest].forEach((ch) => E("span", ch === " " ? "fx-sp" : "fx-ch", line, ch === " " ? "&nbsp;" : ch));
    });
    const name = E("div", "fx-name", w, "국어논술학원");
    return { w, logo, s, chars: [...s.querySelectorAll(".fx-ch")], name };
  }

  function playText(L, t0, mode) {
    L.chars.forEach((c, i) => {
      const hl = c.classList.contains("hl");
      if (mode === "type") {
        A(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: t0 + i * 55 });
      } else if (hl) {
        A(c, [{ opacity: 0, transform: "scale(0) rotate(-180deg)" }, { opacity: 1, transform: "none" }], { duration: 550, delay: t0 + 120 + i * 34, easing: EASE.back });
      } else {
        A(c, [{ opacity: 0, transform: "translateY(.6em) rotateX(-80deg)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: t0 + i * 34 });
      }
    });
    A(L.name, [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: t0 + (mode === "type" ? L.chars.length * 55 : 380) });
  }
  const hideText = (L, t, dur = 300) => [L.s, L.name].forEach((e) => A2(e, [{ opacity: 1 }, { opacity: 0 }], { duration: dur, delay: t }));

  /* span: 두께(겹 수 기준). 겹 수(depth)를 줄여도 두께는 span 만큼 유지 */
  function build3D(logoEl, depth, u, span = depth) {
    logoEl.innerHTML = "";
    const inner = E("div", "fx-3d", logoEl);
    const gap = (u * 0.28 * span) / depth;
    for (let d = depth; d >= 1; d--) {
      const l = E("span", "fx-layer", inner, window.ICONS.logo);
      l.style.transform = `translateZ(${-d * gap}px)`;
    }
    E("span", "fx-face", inner, window.ICONS.logo);
    return inner;
  }
  function shine(parent, delay, dur = 800) {
    const s = E("span", "fx-shine", parent);
    A(s, [{ backgroundPosition: "-150% 0" }, { backgroundPosition: "150% 0" }], { duration: dur, delay, easing: "ease-out" });
    return s;
  }
  function ring(root, delay, scale = 5) {
    const r = at("fx-ring", root);
    A(r, [{ transform: "scale(.2)", opacity: 0 }, { opacity: 1, offset: 0.08 }, { transform: `scale(${scale})`, opacity: 0 }], { duration: 900, delay, easing: "cubic-bezier(.2,.7,.2,1)" });
  }
  function flash(root, delay) {
    const f = at("fx-flash", root);
    A(f, [{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1)", opacity: 1, offset: 0.25 }, { transform: "scale(2.2)", opacity: 0 }], { duration: 700, delay });
  }
  function wipe(root, delay, c) {
    const w = E("div", "fx-wipe", root);
    const p = `${c.cx}px ${c.cy}px`;
    A(w, [{ clipPath: `circle(0% at ${p})` }, { clipPath: `circle(150% at ${p})` }], { duration: 450, delay, easing: EASE.inOut });
  }
  function canvas(root) {
    const c = E("canvas", "fx-canvas", root);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = root.clientWidth, H = root.clientHeight;
    c.width = W * dpr; c.height = H * dpr;
    const ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, W, H };
  }
  function loop(root, dur, draw) {
    const t0 = performance.now();
    const f = (now) => {
      if (!root.isConnected) return;
      const t = now - t0;
      draw(t);
      if (t < dur) root._rafs.push(requestAnimationFrame(f));
    };
    root._rafs.push(requestAnimationFrame(f));
  }
  const COLORS = ["#ff8a3d", "#e95503", "#ffd2b0", "#ffffff"];

  /* 입자: 모였다가(converge) 폭발(burst) */
  function particles(root, c, burstAt, dur, o = {}) {
    const { ctx, W, H } = canvas(root);
    const N = Math.round((W < 700 ? 80 : 160) * (o.density || 1)), far = Math.hypot(W, H) * 0.6, u = Math.min(W, H) / 100;
    const cols = o.light ? ["#e95503", "#ff8a3d", "#c94600", "#f5b48a"] : COLORS;
    const P = Array.from({ length: N }, () => ({
      a: Math.random() * Math.PI * 2, r0: far * rnd(0.6, 1.2), rEnd: u * rnd(6, 22),
      spin: rnd(-0.8, 0.8), size: rnd(0.8, 3) * Math.max(0.6, u / 8), c: cols[(Math.random() * 4) | 0], v: rnd(6, 20),
    }));
    loop(root, dur, (t) => {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = o.light ? "source-over" : "lighter";
      P.forEach((p) => {
        let r, a, al;
        if (t < burstAt) { const k = 1 - Math.pow(1 - Math.min(1, t / (burstAt - 200)), 3); r = p.r0 + (p.rEnd - p.r0) * k; a = p.a + p.spin * k; al = Math.min(1, t / 300) * 0.9; }
        else { const k = (t - burstAt) / 700; r = p.rEnd + p.v * (t - burstAt) * 0.09 * (1 + k * 2) * (u / 8); a = p.a + p.spin; al = Math.max(0, 1 - k); }
        const x = c.cx + Math.cos(a) * r, y = c.cy + Math.sin(a) * r;
        ctx.globalAlpha = al; ctx.fillStyle = ctx.strokeStyle = p.c;
        ctx.beginPath(); ctx.arc(x, y, p.size, 0, 7); ctx.fill();
        if (t >= burstAt) { ctx.lineWidth = p.size * 0.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(c.cx + Math.cos(a) * r * 0.82, c.cy + Math.sin(a) * r * 0.82); ctx.stroke(); }
      });
    });
  }
  /* 꽃가루(합격 축하) */
  function confetti(root, c, start, n = 110) {
    const { ctx, W, H } = canvas(root);
    const u = Math.min(W, H) / 100;
    const P = Array.from({ length: n }, () => {
      const a = rnd(-Math.PI, 0), s = rnd(1.2, 3.6) * u;
      return { vx: Math.cos(a) * s * rnd(0.6, 1.4), vy: Math.sin(a) * s - u * rnd(0.5, 1.5), rot: rnd(0, 6), vr: rnd(-0.3, 0.3), w: u * rnd(0.8, 1.6), h: u * rnd(0.4, 0.8), c: COLORS[(Math.random() * 4) | 0] };
    });
    loop(root, start + 2200, (t) => {
      ctx.clearRect(0, 0, W, H);
      if (t < start) return;
      const f = (t - start) / 16;
      P.forEach((p) => {
        const x = c.cx + p.vx * f, y = c.cy + p.vy * f + 0.5 * u * 0.09 * f * f;
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot + p.vr * f);
        ctx.globalAlpha = Math.max(0, 1 - (t - start) / 2200);
        ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      });
    });
  }
  function svgEl(parent, attrs) {
    const s = document.createElementNS(NS, "svg");
    Object.entries(attrs || {}).forEach(([k, v]) => s.setAttribute(k, v));
    parent.appendChild(s);
    return s;
  }
  const svgChild = (parent, tag, attrs) => {
    const e = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
    parent.appendChild(e);
    return e;
  };

  /* =========================================================
     효과 목록
     ========================================================= */
  const EFFECTS = [
    /* 11 (2번+3번 결합) -------------------------------------------- */
    {
      id: 11, name: "먹물 도장", tag: "2번 + 3번 결합",
      desc: "한지 바탕에 로고 도장이 '쾅' 찍히면 그 자리에 주황 먹물 인장이 번지고 로고가 흰색으로 바뀝니다. 잉크가 튀고 슬로건이 나타난 뒤, 먹물이 화면 전체로 번지며 메인으로 넘어갑니다.",
      run(root) {
        const { W, H, u } = setup(root, "light");
        const id = "seal" + ++uid;
        const scene = E("div", "fx-scene", root);
        const svg = svgEl(scene, { class: "fx-svg", viewBox: `0 0 ${W} ${H}` });
        svg.innerHTML = `<defs><filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency="${(0.9 / u / 10).toFixed(4)}" numOctaves="3" seed="${uid}"/><feDisplacementMap in="SourceGraphic" scale="${u * 5}"/></filter></defs>`;
        const L = lockup(scene);
        L.w.style.gap = "calc(var(--u) * 7.5)";        /* 인장이 슬로건을 덮지 않도록 간격 확보 */
        L.logo.style.width = "calc(var(--u) * 27)";
        const c = center(root, L.logo);
        const blot = (x, y, r, op) => {
          const e = svgChild(svg, "circle", { cx: x, cy: y, r, fill: "#e95503", opacity: op, filter: `url(#${id})` });
          e.style.transformBox = "fill-box"; e.style.transformOrigin = "center";
          return e;
        };
        /* 배경에 옅게 번지는 먹물 */
        for (let i = 0; i < 7; i++) {
          const b = blot(rnd(0, W), rnd(0, H), u * rnd(8, 22), rnd(0.05, 0.11));
          A(b, [{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: 1400, delay: 500 + i * 70 });
        }
        /* 도장 '쾅' */
        A(L.logo, [{ transform: "scale(4.2) rotate(-20deg)", opacity: 0, filter: "blur(14px)" }, { transform: "scale(1) rotate(-6deg)", opacity: 1, filter: "blur(0)" }], { duration: 430, delay: 150, easing: EASE.in });
        /* 찍힌 자리에 인장 번짐 + 로고 흰색으로 */
        const seal = blot(c.cx, c.cy, Math.max(c.w, c.h) * 0.74, 1);
        A(seal, [{ transform: "scale(0)" }, { transform: "scale(1.1)", offset: 0.6 }, { transform: "scale(1)" }], { duration: 750, delay: 570 });
        A2(L.logo, [{ color: "#e95503" }, { color: "#ffffff" }], { duration: 260, delay: 640 });
        A(scene, [
          { transform: "translate(0,0)" }, { transform: "translate(-1.2%,.8%)" }, { transform: "translate(1%,-1%)" },
          { transform: "translate(-.6%,.4%)" }, { transform: "translate(.3%,-.2%)" }, { transform: "translate(0,0)" },
        ], { duration: 380, delay: 580, easing: "linear", fill: "none" });
        /* 잉크 튐 */
        for (let i = 0; i < 26; i++) {
          const d = at("fx-dot", scene);
          d.style.width = d.style.height = `calc(var(--u) * ${rnd(0.6, 2.6).toFixed(2)})`;
          const a = rnd(0, Math.PI * 2), r = rnd(22, 46);
          A(d, [{ transform: "translate(0,0) scale(0)", opacity: 0 }, { transform: `translate(calc(var(--u)*${(Math.cos(a) * r).toFixed(1)}),calc(var(--u)*${(Math.sin(a) * r).toFixed(1)})) scale(1)`, opacity: 0.9 }], { duration: 380, delay: 580 });
        }
        ring(scene, 580, 3);
        shine(L.logo, 1450);
        playText(L, 950);
        /* 먹물이 화면 전체로 */
        const flood = blot(c.cx, c.cy, Math.hypot(W, H), 1);
        A(flood, [{ transform: "scale(0)" }, { transform: "scale(1.1)" }], { duration: 600, delay: 2150, easing: EASE.inOut });
        return 2750;
      },
    },

    /* 1 ------------------------------------------------------ */
    {
      id: 1, name: "3D 비행 + 입자 폭발", tag: "화려함 ★★★★★",
      desc: "빛 입자가 모이는 가운데 로고가 화면 깊은 곳에서 회전하며 날아와 '쿵' 찍힙니다. 충격파와 함께 입자가 터지고, 주황 원이 화면을 덮으며 메인으로 넘어갑니다.",
      run(root, o = {}) {
        /* o.intensity: "soft"(약하게, 약 1.9초) | "full"(강하게, 약 2.7초) · o.theme: "beige" 면 밝은 바탕 · o.lite: 휴대폰(겹 수 줄임) */
        const soft = o.intensity === "soft", light = o.theme === "beige";
        const { u } = setup(root, light ? "light" : "dark");
        const L = lockup(root, { logoHtml: "" });
        const c = center(root, L.logo);
        const glow = at("fx-glow", root); root.prepend(glow);
        A(glow, [{ transform: "scale(.2)", opacity: 0 }, { opacity: soft ? 0.6 : 1, offset: 0.4 }, { transform: "scale(1.2)", opacity: soft ? 0.6 : 1 }], { duration: soft ? 1600 : 2200 });
        if (!soft) {
          const rays = at("fx-rays", root); root.prepend(rays);
          A(rays, [{ opacity: 0, transform: "rotate(0)" }, { opacity: 1, offset: 0.3 }, { opacity: 1, transform: "rotate(40deg)" }], { duration: 2600, delay: 400, easing: "linear" });
        }
        particles(root, c, soft ? 1450 : 1900, soft ? 1900 : 2700, { density: soft ? 0.45 : 1, light });
        const depth = soft ? 10 : 16;
        const inner = build3D(L.logo, o.lite ? 4 : depth, u, depth);
        const wv = E("span", "fx-wave", L.logo);
        const fly = soft ? 900 : 1150;
        A(L.logo, [{ transform: soft ? "translateZ(-700px) rotateY(360deg) rotateX(15deg)" : "translateZ(-1400px) rotateY(720deg) rotateX(30deg)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "none", opacity: 1 }], { duration: fly, easing: "cubic-bezier(.2,.8,.2,1)" });
        A(inner, [{ transform: "none" }, { transform: soft ? "scale(1.06)" : "scale(1.12)", offset: 0.35 }, { transform: "none" }], { duration: 550, delay: fly - 50 });
        A(wv, [{ transform: "scale(.6)", opacity: 0 }, { opacity: soft ? 0.6 : 1, offset: 0.1 }, { transform: "scale(1.8)", opacity: 0 }], { duration: 800, delay: fly - 30, easing: "ease-out" });
        shine(inner, fly + 100);
        playText(L, soft ? 800 : 1000);
        if (soft) return 1900;               /* 약하게: 충격파 · 화면 덮기 없이 조용히 사라짐 */
        ring(root, 1900);
        wipe(root, 2150, c);
        return 2650;
      },
    },

    /* 2 ------------------------------------------------------ */
    {
      id: 2, name: "먹물 번짐 (인장)", tag: "고급스러움 ★★★★",
      desc: "한지 같은 밝은 바탕에 주황 먹물이 번지며 인장(도장) 모양이 생기고, 그 안에 흰 로고가 떠오릅니다. 마지막에 먹물이 화면 전체로 번지며 전환됩니다.",
      run(root) {
        const { W, H, u } = setup(root, "light");
        const id = "ink" + ++uid;
        const L = lockup(root, { logoHtml: window.ICONS.logo });
        const c = center(root, L.logo);
        const svg = svgEl(root, { class: "fx-svg", viewBox: `0 0 ${W} ${H}` });
        root.prepend(svg);
        svg.innerHTML = `<defs><filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency="${(0.9 / u / 10).toFixed(4)}" numOctaves="3" seed="${uid}"/><feDisplacementMap in="SourceGraphic" scale="${u * 5}"/></filter></defs>`;
        const blot = (x, y, r, fill, op) => {
          const e = svgChild(svg, "circle", { cx: x, cy: y, r, fill, opacity: op, filter: `url(#${id})` });
          e.style.transformBox = "fill-box"; e.style.transformOrigin = "center";
          return e;
        };
        for (let i = 0; i < 7; i++) {
          const b = blot(rnd(0, W), rnd(0, H), u * rnd(8, 22), "#e95503", rnd(0.05, 0.12));
          A(b, [{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: 1200, delay: i * 80, easing: EASE.out });
        }
        const seal = blot(c.cx, c.cy, c.w * 0.82, "#e95503", 1);
        A(seal, [{ transform: "scale(0)" }, { transform: "scale(1.08)", offset: 0.7 }, { transform: "scale(1)" }], { duration: 900, delay: 250 });
        L.logo.style.color = "#fff";
        A(L.logo, [{ opacity: 0, filter: "blur(8px)", transform: "scale(.85)" }, { opacity: 1, filter: "blur(0)", transform: "none" }], { duration: 600, delay: 800 });
        shine(L.logo, 1300);
        playText(L, 1000);
        const flood = blot(c.cx, c.cy, Math.hypot(W, H), "#e95503", 1);
        A(flood, [{ transform: "scale(0)" }, { transform: "scale(1.1)" }], { duration: 600, delay: 2050, easing: EASE.inOut });
        return 2650;
      },
    },

    /* 3 ------------------------------------------------------ */
    {
      id: 3, name: "도장 '쾅'", tag: "임팩트 ★★★★★",
      desc: "흐릿하게 떠 있던 대형 로고가 도장처럼 내리꽂히며 화면이 흔들리고 주황 잉크가 튑니다. '합격 도장'을 찍는 느낌입니다.",
      run(root) {
        setup(root, "light");
        const scene = E("div", "fx-scene", root);
        const L = lockup(scene);
        const c = center(root, L.logo);
        A(L.logo, [{ transform: "scale(4.2) rotate(-20deg)", opacity: 0, filter: "blur(14px)" }, { transform: "scale(1) rotate(-6deg)", opacity: 1, filter: "blur(0)" }], { duration: 430, delay: 150, easing: EASE.in });
        A(scene, [
          { transform: "translate(0,0)" }, { transform: "translate(-1.2%,.8%)" }, { transform: "translate(1%,-1%)" },
          { transform: "translate(-.6%,.4%)" }, { transform: "translate(.3%,-.2%)" }, { transform: "translate(0,0)" },
        ], { duration: 380, delay: 580, easing: "linear", fill: "none" });
        for (let i = 0; i < 26; i++) {
          const d = at("fx-dot", scene);
          const s = rnd(0.6, 2.6);
          d.style.width = d.style.height = `calc(var(--u) * ${s})`;
          const a = rnd(0, Math.PI * 2), r = rnd(18, 42);
          A(d, [{ transform: "translate(0,0) scale(0)", opacity: 0 }, { transform: `translate(calc(var(--u)*${(Math.cos(a) * r).toFixed(1)}),calc(var(--u)*${(Math.sin(a) * r).toFixed(1)})) scale(1)`, opacity: 0.9 }], { duration: 380, delay: 580, easing: EASE.out });
        }
        ring(scene, 580, 3);
        playText(L, 900);
        confetti(root, c, 1350, 70);
        return 2500;
      },
    },

    /* 4 ------------------------------------------------------ */
    {
      id: 4, name: "선 그리기 → 채우기", tag: "세련됨 ★★★★",
      desc: "빛나는 주황 선이 로고 윤곽을 따라 그려진 뒤 안이 채워지고, 슬로건이 타자기처럼 한 글자씩 찍힙니다. 깔끔하고 지적인 인상입니다.",
      run(root) {
        const { H } = setup(root, "dark");
        for (let i = 1; i <= 7; i++) {
          const l = E("div", "fx-hline", root);
          l.style.top = (i * H) / 8 + "px";
          A(l, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 900, delay: i * 60, easing: EASE.inOut });
        }
        const L = lockup(root, { logoHtml: "" });
        const c = center(root, L.logo);
        const svg = svgEl(L.logo, { viewBox: window.LOGO.viewBox });
        const fillP = svgChild(svg, "path", { d: window.LOGO.d, "fill-rule": "evenodd", fill: "#e95503" });
        const line = svgChild(svg, "path", { d: window.LOGO.d, fill: "none", stroke: "#ff8a3d", "stroke-width": "0.45", pathLength: "1", "stroke-dasharray": "1", "stroke-linejoin": "round" });
        line.style.filter = "drop-shadow(0 0 1px #ff8a3d)";
        A(line, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1300, delay: 100, easing: EASE.inOut });
        A(fillP, [{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: 1250 });
        A(L.logo, [{ filter: "drop-shadow(0 0 0 rgba(233,85,3,0))" }, { filter: "drop-shadow(0 0 calc(var(--u)*3) rgba(233,85,3,.8))", offset: 0.5 }, { filter: "drop-shadow(0 0 calc(var(--u)*1.5) rgba(233,85,3,.45))" }], { duration: 800, delay: 1450 });
        playText(L, 1350, "type");
        const caret = E("span", "fx-caret", L.s);
        A(caret, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, iterations: 6, direction: "alternate", easing: "steps(1)" });
        wipe(root, 2250, c);
        return 2750;
      },
    },

    /* 5 ------------------------------------------------------ */
    {
      id: 5, name: "장·독·대 합체", tag: "친근함 ★★★★",
      desc: "'장·독·대' 세 개의 주황 공이 통통 튀며 떨어진 뒤, 회전하며 하나로 합쳐져 로고가 됩니다. 합쳐지는 순간 축하 꽃가루가 터집니다.",
      run(root) {
        setup(root, "dark");
        const L = lockup(root);
        const c = center(root, L.logo);
        A(L.logo, [{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1.25)", opacity: 1, offset: 0.6 }, { transform: "none", opacity: 1 }], { duration: 600, delay: 1300, easing: EASE.back });
        sloganWords().forEach((w, i) => {
          const b = at("fx-ball", root);
          b.textContent = w.mark;
          const x = (i - 1) * 19;
          A(b, [
            { transform: `translate(calc(var(--u)*${x}), calc(var(--u)*-70))`, opacity: 0 },
            { transform: `translate(calc(var(--u)*${x}), 0)`, opacity: 1, offset: 0.55, easing: "ease-out" },
            { transform: `translate(calc(var(--u)*${x}), calc(var(--u)*-7))`, offset: 0.75, easing: "ease-in" },
            { transform: `translate(calc(var(--u)*${x}), 0)`, opacity: 1 },
          ], { duration: 850, delay: i * 140, easing: "ease-in" });
          A2(b, [
            { transform: `translate(calc(var(--u)*${x}), 0) rotate(0) scale(1)`, opacity: 1 },
            { transform: "translate(0,0) rotate(360deg) scale(.4)", opacity: 0 },
          ], { duration: 420, delay: 1000 + i * 40, easing: EASE.in });
        });
        flash(root, 1320);
        ring(root, 1350, 4);
        confetti(root, c, 1350);
        playText(L, 1550);
        return 2850;
      },
    },

    /* 6 ------------------------------------------------------ */
    {
      id: 6, name: "조각 맞추기", tag: "역동성 ★★★★",
      desc: "흩어져 있던 36개의 조각이 사방에서 날아와 로고를 완성하고, 빛이 훑고 지나갑니다. 마지막엔 다시 조각으로 흩어지며 메인이 열립니다.",
      run(root) {
        setup(root, "dark");
        const L = lockup(root, { logoHtml: "" });
        const c = center(root, L.logo);
        const N = 6, w = c.w, h = c.h;
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          const t = E("div", "fx-tile", L.logo);
          Object.assign(t.style, { left: (i * w) / N + "px", top: (j * h) / N + "px", width: w / N + 0.6 + "px", height: h / N + 0.6 + "px" });
          const inner = E("div", "", t, window.ICONS.logo);
          const s = inner.firstChild;
          Object.assign(s.style, { width: w + "px", height: h + "px", left: (-i * w) / N + "px", top: (-j * h) / N + "px" });
          A(inner, [{ transform: `translate(calc(var(--u)*${rnd(-90, 90).toFixed(0)}), calc(var(--u)*${rnd(-70, 70).toFixed(0)})) rotate(${rnd(-270, 270).toFixed(0)}deg) scale(.3)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 900, delay: rnd(0, 550), easing: EASE.out });
          const a = Math.atan2(j - N / 2 + 0.5, i - N / 2 + 0.5);
          A2(t, [{ transform: "none", opacity: 1 }, { transform: `translate(calc(var(--u)*${(Math.cos(a) * 120).toFixed(0)}), calc(var(--u)*${(Math.sin(a) * 120).toFixed(0)})) rotate(${rnd(-180, 180).toFixed(0)}deg)`, opacity: 0 }], { duration: 650, delay: 2050 + rnd(0, 200), easing: EASE.in });
        }
        shine(L.logo, 1350);
        flash(root, 1250);
        playText(L, 1150);
        hideText(L, 2050);
        return 2900;
      },
    },

    /* 7 ------------------------------------------------------ */
    {
      id: 7, name: "주황 셔터", tag: "깔끔함 ★★★",
      desc: "주황 셔터 7장이 차례로 내려와 화면을 덮고, 그 위에 흰 로고와 슬로건이 나타납니다. 셔터가 아래로 걷히면 바로 메인 화면이 보입니다.",
      run(root) {
        setup(root, "");
        const bg = E("div", "fx-bg", root);
        const S = 7;
        const stripes = [];
        for (let i = 0; i < S; i++) {
          const s = E("div", "fx-stripe", root);
          Object.assign(s.style, { left: (i * 100) / S + "%", width: `calc(${100 / S}% + 1px)` });
          A(s, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 500, delay: i * 60, easing: EASE.inOut });
          stripes.push(s);
        }
        A(bg, [{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: 900 });
        const L = lockup(root, { white: true });
        A(L.logo, [{ transform: "scale(.5)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 600, delay: 650, easing: EASE.back });
        playText(L, 900);
        A2(L.w, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(calc(var(--u)*-4))" }], { duration: 350, delay: 2000 });
        stripes.forEach((s, i) => A2(s, [{ transform: "scaleY(1)", transformOrigin: "bottom" }, { transform: "scaleY(0)", transformOrigin: "bottom" }], { duration: 500, delay: 2150 + (S - 1 - i) * 60, easing: EASE.inOut }));
        return 2950;
      },
    },

    /* 8 ------------------------------------------------------ */
    {
      id: 8, name: "슬로건 키네틱", tag: "홍보 영상 느낌 ★★★★★",
      desc: "'장쌤이랑 → 독하게 → 공부해 → 대학가자!'가 화면 가득 빠르게 전환되며 배경색도 바뀝니다. 광고 영상 같은 리듬감 뒤에 로고로 마무리합니다.",
      run(root) {
        setup(root, "dark");
        const w = sloganWords();
        const seq = [
          { html: `<b class="hl">${w[0].mark}</b>${w[0].rest}`, bg: "#231815", inn: [{ transform: "scale(3)", opacity: 0, filter: "blur(12px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }] },
          { html: `<b class="hl">${w[1].mark}</b>하게`, bg: "#e95503", orange: true, inn: [{ transform: "translateX(110%)" }, { transform: "none" }] },
          { html: "공부해", bg: "#120b09", inn: [{ transform: "perspective(600px) rotateX(-90deg)", opacity: 0 }, { transform: "none", opacity: 1 }] },
          { html: `<b class="hl">${w[2].mark}</b>${w[2].rest}!`, bg: "#e95503", orange: true, inn: [{ transform: "scale(0)" }, { transform: "scale(1.15)", offset: 0.7 }, { transform: "none" }], ease: EASE.back },
        ];
        const slot = 470;
        seq.forEach((s, i) => {
          const p = E("div", "fx-panel", root); p.style.background = s.bg;
          A(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 60, delay: i * slot });
          const word = E("div", "fx-word" + (s.orange ? " on-orange" : ""), root);
          A(word, [{ visibility: "hidden" }, { visibility: "visible" }], { duration: 1, delay: i * slot });
          const inner = E("span", "", word, s.html);
          A(inner, s.inn, { duration: 380, delay: i * slot, easing: s.ease || EASE.out });
          A2(word, [{ opacity: 1 }, { opacity: 0 }], { duration: 60, delay: (i + 1) * slot + (i === 3 ? 120 : 0) });
        });
        const end = 4 * slot + 120;
        const p = E("div", "fx-panel fx--dark", root);
        A(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: end });
        const L = lockup(root);
        const c = center(root, L.logo);
        A(L.logo, [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 550, delay: end, easing: EASE.back });
        ring(root, end + 100, 4);
        playText(L, end + 150);
        void c;
        return end + 1100;
      },
    },

    /* 9 ------------------------------------------------------ */
    {
      id: 9, name: "로고 터널", tag: "몰입감 ★★★★",
      desc: "로고 윤곽선이 겹겹이 화면 밖으로 쏟아져 나오며 터널을 지나는 듯한 속도감을 만들고, 마지막에 진짜 로고가 착지합니다.",
      run(root) {
        setup(root, "dark");
        const L = lockup(root);
        center(root, L.logo);
        for (let i = 0; i < 14; i++) {
          const r = at("fx-tring", root);
          const s = svgEl(r, { viewBox: window.LOGO.viewBox });
          svgChild(s, "path", { d: window.LOGO.d, "fill-rule": "evenodd", fill: "none", stroke: i % 2 ? "#ff8a3d" : "#e95503", "stroke-width": "1.2", "vector-effect": "non-scaling-stroke" });
          A(r, [{ transform: "scale(.05)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "scale(7)", opacity: 0 }], { duration: 1300, delay: i * 85, easing: EASE.in });
        }
        const glow = at("fx-glow", root); root.prepend(glow);
        A(glow, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)" }], { duration: 900, delay: 1300 });
        A(L.logo, [{ transform: "scale(4)", opacity: 0, filter: "blur(10px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }], { duration: 600, delay: 1450, easing: EASE.out });
        flash(root, 1900);
        shine(L.logo, 2000);
        playText(L, 1750);
        return 2900;
      },
    },

    /* 10 ----------------------------------------------------- */
    {
      id: 10, name: "장독 채우기", tag: "브랜드 스토리 ★★★★",
      desc: "빈 장독(로고 윤곽) 안에 주황 물결이 차오르며 로고가 완성됩니다. '독하게 채워 가는 공부'를 표현한 연출입니다.",
      run(root) {
        setup(root, "dark");
        const L = lockup(root, { logoHtml: "" });
        center(root, L.logo);
        const [x0, y0, w, h] = window.LOGO.ratio;
        const id = "fill" + ++uid;
        const svg = svgEl(L.logo, { viewBox: window.LOGO.viewBox });
        svg.innerHTML = `<defs><clipPath id="${id}"><path d="${window.LOGO.d}" clip-rule="evenodd"/></clipPath></defs>`;
        svgChild(svg, "path", { d: window.LOGO.d, "fill-rule": "evenodd", fill: "rgba(233,85,3,.13)", stroke: "#e95503", "stroke-width": "0.35" });
        const g = svgChild(svg, "g", { "clip-path": `url(#${id})` });
        const rise = svgChild(g, "g", {});
        const amp = h * 0.035, per = w / 2;
        const wave = (yOff) => {
          let d = `M ${x0 - w * 2} ${yOff}`;
          for (let x = x0 - w * 2; x < x0 + w * 2; x += per) d += ` q ${per / 4} ${-amp} ${per / 2} 0 t ${per / 2} 0`;
          return d + ` V ${y0 + h * 3} H ${x0 - w * 2} Z`;
        };
        const back = svgChild(rise, "path", { d: wave(0), fill: "#ff8a3d", opacity: "0.55" });
        const front = svgChild(rise, "path", { d: wave(amp * 0.6), fill: "#e95503" });
        A(rise, [{ transform: `translate(0px, ${y0 + h + amp * 2}px)` }, { transform: `translate(0px, ${y0 - amp * 3}px)` }], { duration: 1700, delay: 200, easing: EASE.inOut });
        A(front, [{ transform: "translateX(0px)" }, { transform: `translateX(${-per}px)` }], { duration: 700, iterations: 5, easing: "linear" });
        A(back, [{ transform: `translateX(${-per}px)` }, { transform: "translateX(0px)" }], { duration: 1000, iterations: 4, easing: "linear" });
        for (let i = 0; i < 6; i++) {
          const b = svgChild(g, "circle", { cx: x0 + w * rnd(0.3, 0.7), cy: y0 + h * 0.9, r: rnd(0.4, 1), fill: "#ffd2b0" });
          A(b, [{ transform: "translateY(0)", opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { transform: `translateY(${-h * 0.6}px)`, opacity: 0 }], { duration: 1200, delay: 500 + i * 180, easing: "ease-out" });
        }
        A(L.logo, [{ filter: "drop-shadow(0 0 0 rgba(233,85,3,0))" }, { filter: "drop-shadow(0 0 calc(var(--u)*3) rgba(233,85,3,.85))", offset: 0.5 }, { filter: "drop-shadow(0 0 calc(var(--u)*1.5) rgba(233,85,3,.45))" }], { duration: 800, delay: 1850 });
        shine(L.logo, 1950);
        playText(L, 1650);
        return 2950;
      },
    },

    /* 12 ----------------------------------------------------- */
    {
      id: 12, name: "키노트 (PPT 스타일)", tag: "트렌디 · 밝은 톤 ★★★★★",
      desc: "흰 화면에 큰 글자가 한 장면에 한 메시지씩 넘어갑니다. 장쌤이랑 → (주황 화면) 독하게 공부해 → 대학가자 → 숫자 카드 3장 → 로고. 요즘 발표 슬라이드처럼 굵고 시원한 연출입니다 (2026-11-29).",
      run(root) {
        setup(root, "light");
        root.classList.add("kn");
        const w = sloganWords();
        const st = ((window.SITE && window.SITE.results && window.SITE.results.stats) || []).filter((x) => x.hero).slice(0, 3);
        const showStats = st.length && !(window.REVIEW && window.REVIEW.get().showResults === false);
        const T = 620;   /* 한 장면 길이 */
        /* 장면: 배경 + 가운데 큰 글자 (아래에서 밀려 올라오는 마스크 등장) */
        const scene = (i, bg, html, cls = "") => {
          const p = E("div", "fx-panel", root); p.style.background = bg;
          A(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: i * T });
          const box = E("div", "kn-slide " + cls, root);
          A(box, [{ visibility: "hidden" }, { visibility: "visible" }], { duration: 1, delay: i * T });
          const line = E("div", "kn-line", box);
          const inner = E("span", "", line, html);
          A(inner, [{ transform: "translateY(105%)" }, { transform: "none" }], { duration: 420, delay: i * T, easing: EASE.out });
          A2(box, [{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: (i + 1) * T - 60 });
          return box;
        };
        scene(0, "#ffffff", `<b class="hl">${w[0].mark}</b>${w[0].rest}`);
        const s2 = scene(1, "#e95503", `<b class="hl">${w[1].mark}</b>${w[1].rest}`, "kn-on-orange");
        const bar = E("i", "kn-bar", s2); A(bar, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 380, delay: T + 200, easing: EASE.inOut });
        const s3 = scene(2, "#fff4ec", `<b class="hl">${w[2].mark}</b>${w[2].rest}<em>!</em>`);
        void s3;
        let t = 3 * T;
        if (showStats) {
          const p = E("div", "fx-panel", root); p.style.background = "#ffffff";
          A(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: t });
          const grid = E("div", "kn-bento", root);
          A(grid, [{ visibility: "hidden" }, { visibility: "visible" }], { duration: 1, delay: t });
          st.forEach((x, i) => {
            const c = E("div", "kn-card" + (i === 0 ? " is-main" : ""), grid, `<strong>${x.value}${x.plus ? "<sup>+</sup>" : ""}<small>${x.suffix || ""}</small></strong><span>${String(x.label).replace(/[<>&"]/g, "")}</span>`);
            A(c, [{ transform: "translateY(40%) scale(.92)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 480, delay: t + 80 + i * 110, easing: EASE.back });
          });
          A2(grid, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.96)" }], { duration: 200, delay: t + 1150 });
          t += 1300;
        }
        const p = E("div", "fx-panel", root); p.style.background = "radial-gradient(110% 90% at 50% 40%, #ffffff 0%, #fff4ec 70%, #ffe7d6 100%)";
        A(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: t });
        const L = lockup(root);
        center(root, L.logo);
        A(L.logo, [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, delay: t + 80, easing: EASE.back });
        playText(L, t + 160);
        return t + 1150;
      },
    },
  ];

  /* 차분한 버전 (동작 줄이기 설정 사용자용) */
  const REDUCED = {
    id: 0, name: "차분한 버전",
    run(root) {
      setup(root, document.documentElement.dataset.theme === "beige" ? "light" : "dark");
      const L = lockup(root);
      A(L.w, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
      return 900;
    },
  };

  /* 모든 연출 정지 (건너뛰기 · 다시 보기) */
  function stop(root) {
    (root._rafs || []).forEach(cancelAnimationFrame);
    root._rafs = [];
    if (root.getAnimations) root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  }

  window.INTRO_EFFECTS = EFFECTS;
  window.IntroFX = { effects: EFFECTS, reduced: REDUCED, stop, get: (n) => EFFECTS.find((e) => e.id === Number(n)) || EFFECTS[0] };
})();
