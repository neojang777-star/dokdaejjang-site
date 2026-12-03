/* 매일 블로그 새 글 점검 (.github/workflows/auto-close.yml 이 실행)
   네이버 블로그 RSS 의 가장 최근 글이 공개 파일(public/index.html)에 아직 없으면 그 글 주소를 출력합니다.
   RSS 를 읽지 못하거나 새 글이 없으면 아무것도 출력하지 않습니다.
   사용: node src/tools/check-blog.js public   (저장소 맨 위 폴더에서, Node 18 이상) */
const fs = require("fs");
const path = require("path");

const src = path.resolve(__dirname, "..");
const pub = path.resolve(process.argv[2] || "public");

global.window = {};
require(path.join(src, "data/site.js"));
const id = window.SITE.brand.blog.replace(/\/+$/, "").split("/").pop();

(async () => {
  try {
    const res = await fetch(`https://rss.blog.naver.com/${id}.xml`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) return;
    const item = (await res.text()).match(/<item>[\s\S]*?<link>(?:<!\[CDATA\[)?\s*([^<\]\s]+)/);
    if (!item) return;
    const latest = item[1].replace(/\?.*$/, "");
    const home = fs.readFileSync(path.join(pub, "index.html"), "utf8");
    if (!home.includes(latest)) process.stdout.write(latest);
  } catch (e) {
    console.error("블로그 RSS 를 읽지 못했습니다:", e.message);
  }
})();
