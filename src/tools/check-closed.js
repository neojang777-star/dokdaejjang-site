/* 매일 자동 마감 점검 (.github/workflows/auto-close.yml 이 실행)
   마감 기준일이 지났는데 공개 파일(public/news/아이디/)에는 아직 '진행 중'으로 저장된 소식의 아이디를 출력합니다.
   출력이 비어 있으면 다시 만들 필요가 없습니다.
   사용: node src/tools/check-closed.js public   (저장소 맨 위 폴더에서) */
const fs = require("fs");
const path = require("path");

const src = path.resolve(__dirname, "..");
const pub = path.resolve(process.argv[2] || "public");
const CLOSED_MARK = "마감된 안내입니다";

global.window = {};
require(path.join(src, "data/site.js"));
const NewsStatus = require(path.join(src, "js/core/news-status.js"));
const today = NewsStatus.ymd(new Date());

const stale = window.SITE.news
  .filter((n) => !n.demo && n.id && NewsStatus.isClosed(n, today))
  .filter((n) => {
    const file = path.join(pub, "news", n.id, "index.html");
    return fs.existsSync(file) && !fs.readFileSync(file, "utf8").includes(CLOSED_MARK);
  })
  .map((n) => n.id);

process.stdout.write(stale.join(" "));
