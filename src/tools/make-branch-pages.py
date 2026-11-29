"""branch.html(틀)로 지점 홈페이지와 지점 하위 페이지 파일을 만듭니다.
사용: python3 tools/make-branch-pages.py   (프로젝트 폴더에서 실행)

만드는 파일 (지점마다)
  sajik.html              지점 홈 (공개 주소 /sajik/)
  sajik-courses.html      학년별 과정   (/sajik/courses/)
  sajik-schools.html      학교별 내신반 (/sajik/schools/)
  sajik-fees.html         시간표·교습비 (/sajik/fees/)
  sajik-notice.html       지점 소식     (/sajik/notice/)
  sajik-location.html     오시는 길     (/sajik/location/)
지점 목록·문구는 data/branches.js 의 BRANCHES, 하위 페이지 목록은 BRANCH_PAGES 에서 읽습니다."""
import json, re, pathlib, subprocess
root = pathlib.Path(__file__).resolve().parent.parent
tpl = (root / "branch.html").read_text(encoding="utf-8")
code = f"global.window={{}};require({json.dumps(str(root / 'data/branches.js'))});process.stdout.write(JSON.stringify({{b:window.BRANCHES,p:window.BRANCH_PAGES}}))"
D = json.loads(subprocess.run(["node", "-e", code], capture_output=True, text=True, check=True).stdout)

SECTION = re.compile(r'(\n[ \t]*<!--[^\n]*-->)?\n[ \t]*<section\b[^>]*\bid="(\w+)"[\s\S]*?</section>')
HERO = re.compile(r'\n[ \t]*<!-- 지점 첫 화면[\s\S]*?</section>')


def esc(s):
    return s.replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")


for bid, b in D["b"].items():
    base = tpl.replace("__BRANCH__", bid).replace("__FULL__", b["full"])
    home = (base.replace("__SUB__", "home")
                .replace("__TITLE__", f"{b['full']} | {b['area']} 국어학원, 초중고 내신·수능·논술")
                .replace("__DESC__", esc(b["lead"])))
    (root / f"{bid}.html").write_text(home, encoding="utf-8")
    print("만듦:", f"{bid}.html")
    for sp in D["p"]:
        keep = set(sp["sections"]) | {"consult", "top"}
        html = base.replace("__SUB__", sp["id"]).replace("__TITLE__", f"{b['name']} {sp['name']} | {b['full']}").replace("__DESC__", esc(f"{b['full']} {sp['name']}. {sp['lead']}"))
        hero = f'''
    <!-- 지점 하위 페이지 머리 (내용은 js/pages/branch.js 가 채움) -->
    <section class="p-hero b-sub" id="top">
      <div class="container">
        <p class="crumb"><a href="index.html">본원 홈</a> › <a href="{bid}.html">{b['name']}</a> › {sp['name']}</p>
        <span class="eyebrow">{b['full']}</span>
        <h1 class="p-hero__title">{b['name']} {sp['name']}</h1>
        <p class="p-hero__lead">{sp['lead']}</p>
        <div class="p-hero__cta" id="sub-cta"></div>
      </div>
    </section>'''
        html = HERO.sub(lambda m: hero, html, count=1)
        html = SECTION.sub(lambda m: m.group(0) if m.group(2) in keep else "", html)
        html = re.sub(r'<a class="more-link section-head__more"[^>]*data-home-only>[^<]*</a>', "", html)
        html = re.sub(r'\s*<script src="js/components/hero-slider\.js"></script>', "", html)
        (root / f"{bid}-{sp['id']}.html").write_text(html, encoding="utf-8")
        print("만듦:", f"{bid}-{sp['id']}.html")
