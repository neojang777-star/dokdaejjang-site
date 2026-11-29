"""현재 홈페이지(dokdaejjang.kr/school/학교코드/)의 학교별 기출 분석을 새 홈페이지용 data/schools.js 로 옮깁니다.

사용 (프로젝트 폴더에서):
    pip install requests beautifulsoup4
    python3 tools/import-schools.py              # data/branches.js 에 url 이 있는 학교 전부
    python3 tools/import-schools.py jinyeogo     # 특정 학교만 (기존 파일에 덮어쓰기)

※ 시험 기간마다 현재 홈페이지 분석이 바뀌면 다시 실행하면 됩니다.
※ 지점·학년은 data/branches.js 의 schools 목록에서 자동으로 찾습니다.
"""
import json, re, sys, pathlib
import os
try:
    import requests
except ImportError:
    requests = None
from bs4 import BeautifulSoup

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://dokdaejjang.kr/school/{}/"
OUT = ROOT / "data/schools.js"


def branch_map():
    """branches.js 에서 학교코드 → (지점, 학년, 이름)"""
    txt = (ROOT / "data/branches.js").read_text(encoding="utf-8")
    res = {}
    for bm in re.finditer(r'\n  (\w+): \{\s*\n\s*id: "(\w+)"', txt):
        start = bm.end()
        nxt = re.search(r'\n  \w+: \{\s*\n\s*id: "', txt[start:])
        chunk = txt[start: start + nxt.start()] if nxt else txt[start:]
        for lv in ("high", "mid"):
            lm = re.search(lv + r': \[([\s\S]*?)\]', chunk)
            if not lm:
                continue
            for sm in re.finditer(r'name: "([^"]+)"[^}]*?url: "[^"]*/school/([\w-]+)/?"', lm.group(1)):
                res[sm.group(2)] = (bm.group(2), lv, sm.group(1))
    return res


def text(el):
    return re.sub(r"\s+", " ", el.get_text(" ", strip=True)).strip()


def rich(el):
    """굵은 글씨(<b>)는 **굵게** 로 남기고 나머지 태그는 지웁니다."""
    el = BeautifulSoup(str(el), "html.parser")
    for b in el.find_all(["b", "strong"]):
        b.replace_with("**" + b.get_text() + "**")
    t = re.sub(r"\s+", " ", el.get_text(" ", strip=True)).strip()
    return re.sub(r"\*\*\s+(.*?)\s+\*\*", r"**\1**", t).replace(" **", " **")


def parse(html):
    """현재 홈페이지 학교 분석 구조(2026-11-26 확인):
    main > div.hero(h1, p.lead) / section > div.wrap > h2, div.scroll>table, div.two>div>(h3,p,ul), h3+p, p(.note), ul, ol.steps(li>b+span), details, div.branches(건너뜀)"""
    soup = BeautifulSoup(html, "html.parser")
    main = soup.find("main") or soup
    hero = main.select_one(".hero")
    desc = soup.find("meta", attrs={"name": "description"})
    page = {
        "title": text(soup.title).split("|")[0].strip() if soup.title else "",
        "desc": desc["content"] if desc else "",
        "h1": text(hero.find("h1")) if hero and hero.find("h1") else "",
        "lead": rich(hero.select_one("p.lead")) if hero and hero.select_one("p.lead") else "",
        "sec": [],
    }
    for sec in main.find_all("section"):
        wrap = sec.find("div", class_="wrap", recursive=False) or sec
        h2 = wrap.find("h2", recursive=False)
        if not h2:
            continue
        blocks, open_sub = [], None
        for el in wrap.find_all(recursive=False):
            cls = el.get("class") or []
            if el.name == "h2" or "branches" in cls:
                open_sub = None
                continue
            if el.name == "table" or "scroll" in cls:
                tbl = el if el.name == "table" else el.find("table")
                blocks.append({"t": "tbl", "r": [[rich(c) for c in tr.find_all(["th", "td"])] for tr in tbl.find_all("tr")]})
                open_sub = None
            elif "two" in cls:
                for col in el.find_all(recursive=False):
                    cur = None
                    for c in col.find_all(recursive=False):
                        if c.name == "h3":
                            cur = {"t": "sub", "h": text(c), "p": []}
                            blocks.append(cur)
                        elif c.name == "ul" and cur:
                            cur["p"].extend("· " + rich(li) for li in c.find_all("li", recursive=False))
                        elif cur:
                            cur["p"].append(rich(c))
                        else:
                            blocks.append({"t": "p", "x": rich(c)})
                open_sub = None
            elif el.name == "ol" and "steps" in cls:
                steps = []
                for li in el.find_all("li", recursive=False):
                    b = li.find("b")
                    title = text(b) if b else ""
                    if b:
                        b.extract()
                    steps.append([title, rich(li)])
                blocks.append({"t": "steps", "x": steps})
                open_sub = None
            elif el.name in ("ul", "ol"):
                blocks.append({"t": "ul", "x": [rich(li) for li in el.find_all("li", recursive=False)]})
                open_sub = None
            elif el.name == "details":
                s = el.find("summary")
                q = text(s) if s else ""
                if s:
                    s.extract()
                blocks.append({"t": "qa", "q": q, "a": rich(el)})
                open_sub = None
            elif el.name == "h3":
                open_sub = {"t": "sub", "h": text(el), "p": []}
                blocks.append(open_sub)
            elif el.name == "p" and text(el):
                if "note" in cls:
                    blocks.append({"t": "p", "x": rich(el), "note": 1})
                elif open_sub:
                    open_sub["p"].append(rich(el))
                else:
                    blocks.append({"t": "p", "x": rich(el)})
            elif text(el):
                blocks.append({"t": "p", "x": rich(el)})
        if blocks:
            page["sec"].append({"h": text(h2), "b": blocks})
    return page


def main():
    bm = branch_map()
    want = sys.argv[1:] or list(bm)
    data = {}
    if OUT.exists() and sys.argv[1:]:
        m = re.search(r"window\.SCHOOLS = (\{[\s\S]*\});", OUT.read_text(encoding="utf-8"))
        if m and m.group(1).lstrip().startswith('{"'):
            data = json.loads(m.group(1))
    for slug in want:
        if slug not in bm:
            print("건너뜀 (branches.js 에 없음):", slug)
            continue
        local = os.environ.get("SCHOOL_HTML_DIR")   # 미리 저장한 HTML 폴더에서 읽기 (인터넷이 막힌 환경용)
        if local:
            html = (pathlib.Path(local) / f"{slug}.html").read_text(encoding="utf-8")
        else:
            r = requests.get(BASE.format(slug), timeout=20)
            r.raise_for_status()
            r.encoding = "utf-8"
            html = r.text
        branch, level, name = bm[slug]
        data[slug] = {"branch": branch, "level": level, "name": name, **parse(html)}
        print("가져옴:", slug, name, len(data[slug]["sec"]), "개 섹션")
    head = ("/* 학교별 기출 분석 — tools/import-schools.py 로 현재 홈페이지에서 가져온 파일입니다.\n"
            "   블록 종류: tbl(표) · sub(소제목+문단) · p(문단) · ul(목록) · steps(준비 포인트) · qa(질문) */\n")
    OUT.write_text(head + "window.SCHOOLS = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    print("저장:", OUT, len(data), "곳")


if __name__ == "__main__":
    main()
