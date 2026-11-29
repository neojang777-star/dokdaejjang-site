/* 공용 SVG 아이콘 — 장독(옹기) 엠블럼 포함 */
(function () {
  const JAR_PATHS =
    '<path d="M37 12h26a5 5 0 0 1 0 10H37a5 5 0 0 1 0-10z"/>' +
    '<path d="M33 25h34c0 4 4 6 10 10 10 7 14 18 14 30 0 19-15 29-41 29S9 84 9 65c0-12 4-23 14-30 6-4 10-6 10-10z"/>';

  /* 학원 로고 엠블럼 — 받은 로고(62×60px)를 벡터로 따낸 모양.
     원본 AI/SVG 파일을 받으면 LOGO_PATH 와 LOGO_VIEWBOX 만 바꾸면 됩니다. */
  const LOGO_VIEWBOX = "14.06 8.19 42.94 45.69";
  const LOGO_PATH = '<path fill-rule="evenodd" d="M49.00 8.75 L45.06 8.69 L43.56 8.94 L42.56 8.94 L40.62 8.69 L38.62 8.69 L37.50 8.81 L28.62 8.75 L26.31 8.81 L25.19 8.94 L23.56 8.90 L23.06 9.01 L22.81 9.25 L22.71 9.75 L22.81 12.12 L22.67 12.75 L22.06 13.81 L20.38 15.38 L18.41 18.00 L17.95 18.75 L17.49 19.81 L16.67 21.12 L15.79 23.31 L14.99 26.75 L14.62 28.75 L14.56 32.38 L14.73 33.25 L16.09 37.25 L16.54 39.38 L17.11 40.50 L17.76 42.12 L18.42 43.38 L19.61 46.31 L20.56 47.56 L21.16 48.19 L21.71 49.31 L23.56 51.62 L24.44 52.38 L26.19 53.21 L27.25 53.38 L30.00 53.31 L44.94 53.38 L45.62 53.28 L47.44 52.28 L48.25 51.44 L50.21 48.50 L50.66 47.69 L51.21 47.06 L51.67 46.12 L52.26 45.25 L54.11 41.31 L55.21 38.50 L55.72 36.44 L56.21 35.06 L56.50 32.75 L56.50 29.75 L56.38 27.69 L56.14 26.38 L55.66 25.00 L55.34 23.56 L54.05 20.44 L53.24 18.88 L52.40 17.62 L51.44 16.44 L49.74 14.62 L48.97 13.19 L48.88 12.25 L49.12 11.12 L49.12 8.94 Z M47.88 14.80 L49.12 15.69 L49.62 16.31 L50.31 16.94 L51.03 17.81 L51.66 19.00 L52.36 19.94 L52.80 21.25 L53.30 22.06 L54.15 24.25 L54.75 26.50 L54.75 27.44 L55.06 29.12 L55.19 30.44 L55.00 33.75 L54.84 34.44 L53.85 36.62 L53.46 38.69 L52.58 40.44 L52.03 42.19 L51.78 42.69 L51.12 43.26 L50.06 43.50 L42.88 43.50 L41.88 43.22 L41.40 42.75 L41.25 42.38 L41.31 39.06 L41.51 38.31 L41.88 37.88 L42.38 37.61 L43.56 37.44 L49.19 37.62 L51.31 37.56 L51.50 37.25 L51.50 34.62 L51.40 34.19 L51.25 33.97 L46.31 33.94 L43.56 34.06 L38.62 34.00 L38.06 34.10 L37.78 34.31 L37.62 34.81 L37.69 35.44 L37.62 41.81 L37.69 45.94 L37.79 46.30 L37.94 46.41 L38.44 46.50 L46.62 46.50 L47.38 46.66 L47.75 46.84 L47.97 47.06 L48.16 47.44 L48.19 47.81 L47.92 48.56 L46.94 50.06 L46.06 50.88 L45.50 51.22 L44.62 51.44 L43.25 51.44 L41.50 51.62 L40.62 51.81 L40.00 51.81 L38.62 51.50 L37.19 51.56 L36.44 51.44 L32.75 51.44 L30.50 51.62 L28.19 51.56 L26.75 51.44 L25.75 51.10 L25.12 50.62 L24.38 49.88 L23.58 48.81 L23.19 47.81 L23.24 47.25 L23.56 46.88 L23.94 46.65 L24.62 46.50 L33.31 46.47 L33.51 46.31 L33.56 46.12 L33.58 43.75 L33.49 43.58 L33.31 43.50 L25.12 43.50 L24.00 43.26 L23.52 42.81 L23.31 42.31 L23.31 38.69 L23.45 38.25 L24.06 37.61 L25.12 37.38 L33.31 37.54 L33.53 37.38 L33.62 37.00 L33.69 34.81 L33.47 34.19 L33.06 33.94 L20.38 34.04 L19.95 34.22 L19.77 34.50 L19.69 36.38 L19.36 37.88 L19.00 38.31 L18.75 38.45 L18.44 38.45 L18.06 38.19 L17.60 37.12 L16.62 32.81 L16.56 28.44 L16.74 27.31 L17.20 25.94 L17.71 23.50 L19.66 20.00 L20.29 19.31 L20.80 18.31 L22.62 16.00 L24.19 14.70 L25.38 14.38 L31.31 14.31 L31.75 14.41 L32.12 14.62 L32.49 15.06 L32.62 15.44 L32.62 16.12 L32.30 17.88 L31.31 19.38 L30.25 20.44 L28.12 22.14 L24.44 24.54 L22.44 26.08 L21.54 26.62 L21.67 27.31 L22.29 28.06 L23.65 30.44 L24.00 30.70 L24.38 30.79 L25.31 30.36 L26.00 29.77 L28.56 28.21 L32.88 25.34 L34.25 24.21 L34.94 23.52 L35.50 23.30 L36.00 23.25 L36.88 23.52 L38.81 25.29 L39.81 25.84 L41.69 27.15 L44.31 28.73 L45.06 29.27 L46.00 29.77 L46.50 30.23 L47.12 30.52 L47.50 30.56 L47.95 30.25 L49.90 27.19 L49.90 26.69 L43.06 22.21 L41.94 21.38 L41.06 20.56 L39.75 19.06 L39.45 18.56 L38.80 16.75 L38.69 15.56 L38.84 15.12 L39.38 14.59 L40.00 14.36 L40.69 14.25 L44.25 14.38 L45.62 14.31 L47.12 14.55 Z"/>';

  const ICONS = {
    logo: `<svg viewBox="${LOGO_VIEWBOX}" fill="currentColor" aria-hidden="true">${LOGO_PATH}</svg>`,
    jar: `<svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${JAR_PATHS}</svg>`,
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    kakao: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.8 1.9 5.3 4.7 6.7l-1 3.6c-.1.3.3.6.6.4l4.2-2.8c.5.1 1 .1 1.5.1 5.5 0 10-3.6 10-8S17.5 3 12 3z"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  };

  /* 마스크용 data URI (인트로 빛 효과) */
  const JAR_MASK = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='black'>${JAR_PATHS}</svg>`
  )}")`;

  const LOGO_MASK = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${LOGO_VIEWBOX}' fill='black'>${LOGO_PATH.replace(/"/g, "'")}</svg>`
  )}")`;

  window.ICONS = ICONS;
  window.LOGO_MASK = LOGO_MASK;
  window.LOGO = { viewBox: LOGO_VIEWBOX, d: (LOGO_PATH.match(/ d="([^"]+)"/) || [])[1], ratio: LOGO_VIEWBOX.split(' ').map(Number) };
  window.JAR_MASK = JAR_MASK;

  /* data-icon="phone" 속성이 붙은 요소에 아이콘 채우기 */
  window.fillIcons = function (root = document) {
    root.querySelectorAll("[data-icon]").forEach((el) => {
      if (!el.dataset.iconDone) {
        el.insertAdjacentHTML("afterbegin", ICONS[el.dataset.icon] || "");
        el.dataset.iconDone = "1";
      }
    });
  };
})();
