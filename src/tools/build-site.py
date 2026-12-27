"""공개용 빌드: 시안 파일을 '현재 홈페이지와 같은 주소 + 검색이 읽을 수 있는 HTML'로 만듭니다.

하는 일
  1. 각 페이지를 브라우저로 한 번 열어, 자바스크립트가 채운 글을 HTML 안에 미리 넣습니다.
     (화면은 시안과 같고, 네이버·구글은 글을 바로 읽습니다)
  2. 주소를 현재 홈페이지와 같게 만듭니다.
       index.html → /            about.html → /about/        sajik.html → /sajik/
       notice.html → /notice/    notice.html?id=X → /news/X/  news.html → /news/
       school.html?s=X → /school/X/
  3. 페이지마다 제목·설명·대표 주소·공유 이미지·JSON-LD(학원 정보, 자주 묻는 질문, 글 정보)를 넣습니다.
  4. sitemap.xml, robots.txt 를 만듭니다.
  5. 시안 전용(검토 패널, 내용 입력 화면, 인트로 비교, demo 소식)은 빼고, 남은 [예시]·확인 필요 표시를 알려 줍니다.

사용 (프로젝트 폴더에서)
  pip install playwright requests && python3 -m playwright install chromium
  python3 tools/build-site.py                       # dist/ 에 만듦
  python3 tools/build-site.py --old ../old-site     # 현재 홈페이지 백업의 img/, news/*/poster.webp 도 복사
  python3 tools/build-site.py --rss                 # 네이버 블로그 RSS 로 블로그 최신 글 자동 갱신
                                                    # (--old 를 주면 RSS 를 못 읽어도 지금 공개된 블로그 목록을 유지)
  python3 tools/build-site.py --chrome /usr/bin/google-chrome   # 설치된 크롬 사용
  python3 tools/build-site.py --with-admin          # 관리 화면도 /jdd-admin/ 에 올림 (기본은 뺌, 검색 제외)

dist/ 폴더 전체를 현재 홈페이지 자리에 올리면 됩니다(올리기 전 현재 파일 백업 필수).
"""
import argparse, datetime, functools, html, http.server, json, os, re, shutil, socketserver, subprocess, sys, threading
from pathlib import Path
from urllib.parse import parse_qs

ROOT = Path(__file__).resolve().parent.parent
BRANCH_IDS, SUB_IDS = set(), set()   # build() 에서 data/branches.js 로 채움
TODAY = datetime.date.today().isoformat()


# ---------- 데이터 읽기 (data/*.js 를 node 없이 JSON 으로) ----------
def load_js(path, var):
    """data 파일은 window.X = {...}; 형태. node 가 있으면 그대로 실행해 읽습니다."""
    code = f"global.window={{}};require({json.dumps(str(path))});process.stdout.write(JSON.stringify(window.{var}))"
    # 윈도우는 기본 글자 인코딩이 cp949 라서 한글이 깨지므로 UTF-8 로 고정 (2026-11-29)
    out = subprocess.run(["node", "-e", code], capture_output=True, encoding="utf-8", errors="replace", check=True)
    if not out.stdout:
        sys.exit(f"데이터를 읽지 못했습니다: {path}\n{out.stderr}")
    return json.loads(out.stdout)


# ---------- 주소 바꾸기 (js/core/links.js 의 prettyHref 와 같은 규칙) ----------
def pretty_href(h):
    if not h or re.match(r"^(#|https?:|tel:|mailto:|/|data:|javascript:)", h):
        return h
    m = re.match(r"^([\w-]+)\.html(\?[^#]*)?(#.*)?$", h)
    if not m:
        return h
    page, q, hash_ = m.group(1), (m.group(2) or "")[1:], m.group(3) or ""
    sp = re.match(r"^([a-z]+)-([a-z]+)$", page)
    if sp and sp.group(1) in BRANCH_IDS and sp.group(2) in SUB_IDS:      # sajik-schools.html → /sajik/schools/
        return f"/{sp.group(1)}/{sp.group(2)}/{hash_}"
    p = {k: v[0] for k, v in parse_qs(q).items()}
    if page == "index":
        return "/" + hash_
    if page in ("sajik", "myeongji"):
        return f"/{page}/{hash_}"
    if page == "about":
        return "/about/" + hash_
    if page == "privacy":
        return "/privacy/" + hash_
    if page == "news":
        return "/news/" + hash_
    if page == "school":
        return f"/school/{p['s']}/{hash_}" if "s" in p else "/#schools"
    if page == "notice":
        if "id" in p:
            return f"/news/{p['id']}/"
        return "/notice/" + (f"?b={p['b']}" if "b" in p else "") + hash_
    if page == "admin":
        return "/jdd-admin/" + hash_
    if page == "teacher":
        return "/teacher/" + ("?" + q if q else "") + hash_
    return h


def rewrite_urls(doc):
    doc = re.sub(r'(href|src)="(?:\./)?((?:css|js|data|assets)/[^"]+)"', r'\1="/\2"', doc)
    return re.sub(r'href="([^"]+)"', lambda m: f'href="{html.escape(pretty_href(html.unescape(m.group(1))), quote=True)}"', doc)


# ---------- CSS 합치기: main.css 의 @import 순서대로 한 파일 ----------
def bundle_css(entry, out):
    parts = []
    for m in re.finditer(r'@import url\("([^"]+)"\);', entry.read_text(encoding="utf-8")):
        parts.append((entry.parent / m.group(1)).read_text(encoding="utf-8"))
    out.write_text("/* 공개용으로 합친 스타일 — 고칠 때는 css/ 폴더의 원본 파일을 고치고 다시 빌드하세요 */\n" + "\n".join(parts), encoding="utf-8")


# ---------- JSON-LD ----------
def tel_intl(n):
    """051-504-3578 → +82-51-504-3578"""
    d = n.replace(" ", "")
    return "+82-" + d[1:] if d.startswith("0") else d


def postal(addr):
    """'부산광역시 연제구 종합운동장로 26, …' → 시·구·나머지로 나눔"""
    parts = addr.split(" ", 2)
    if len(parts) == 3 and parts[0].endswith(("시", "도")) and parts[1].endswith(("구", "군", "시")):
        return {"@type": "PostalAddress", "addressRegion": parts[0], "addressLocality": parts[1], "streetAddress": parts[2], "addressCountry": "KR"}
    return {"@type": "PostalAddress", "streetAddress": addr, "addressCountry": "KR"}


def branch_ld(S, b, url):
    return {"@type": "EducationalOrganization", "@id": f"{url}/{b['id']}/#branch", "name": b["full"],
            "alternateName": [f"장독대국어학원 {b['name']}", f"장독대국어 {b['name']}"], "url": f"{url}/{b['id']}/",
            "address": postal(b["address"]), "areaServed": f"부산 {b['area']}", "sameAs": [b["place"]],
            "telephone": tel_intl(b["phones"][0]["number"]),
            "contactPoint": [{"@type": "ContactPoint", "contactType": "customer service", "description": p["label"], "telephone": tel_intl(p["number"])} for p in b["phones"]],
            "parentOrganization": {"@id": url + "/#org"}}


def org_graph(S, B):
    """현재 홈페이지(2026-11-26 확인)와 같은 항목: 학원 설명, 대표원장, 지점별 주소·지역·전화"""
    url, seo, P = S["seo"]["url"], S["seo"], S["principal"]
    return {"@type": "EducationalOrganization", "@id": url + "/#org", "name": S["brand"]["full"],
            "alternateName": ["장독대국어학원", "장독대국어", "장독대"], "url": url + "/",
            "description": seo.get("orgDesc", ""), "slogan": S["brand"]["slogan"],
            "logo": url + "/assets/img/logo-full.png", "image": url + seo["ogImage"],
            "sameAs": [x for x in [S["brand"].get("blog"), S["brand"].get("instagram"), S["brand"].get("youtube")] if x and x.startswith("http")],
            "founder": {"@type": "Person", "name": P["name"], "jobTitle": P["role"], "description": seo.get("founderDesc", "")},
            "subOrganization": [branch_ld(S, b, url) for b in B.values()]}


def faq_ld(items):
    items = [(q, a) for q, a in items if q and a and "[예시]" not in a]
    if not items:
        return None
    return {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in items]}


def crumbs(url, pairs):
    return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": url + u} for i, (n, u) in enumerate(pairs)]}


def strip_md(t):
    return re.sub(r"\*\*(.+?)\*\*", r"\1", t or "")


def event_ld(e, b):
    ev = {"@type": "Event", "name": e["name"], "startDate": e["start"], "eventStatus": "https://schema.org/EventScheduled",
          "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
          "location": {"@type": "Place", "name": e.get("venue") or (b["full"] if b else ""), **({"address": postal(b["address"])} if b else {})}}
    if e.get("end"):
        ev["endDate"] = e["end"]
    return ev


# ---------- 경로 목록 ----------
def routes(S, B, SC, BP=()):
    seo, url = S["seo"], S["seo"]["url"]
    org = org_graph(S, B)
    site_faq = [(f["q"], f.get("long") or f.get("short")) for f in S.get("faq", []) if not f.get("confirm")]
    R = [
        dict(src="index.html", out="/", title=seo["home"]["title"], desc=seo["home"]["desc"], ld=[org]),
        dict(src="about.html", out="/about/", title=seo["about"]["title"], desc=seo["about"]["desc"],
             ld=[{"@type": "AboutPage", "name": seo["about"]["title"], "url": url + "/about/"}, org, crumbs(url, [("홈", "/"), ("학원 소개", "/about/")])]),
        dict(src="privacy.html", out="/privacy/", title=seo["privacy"]["title"], desc=seo["privacy"]["desc"],
             ld=[crumbs(url, [("홈", "/"), ("개인정보처리방침", "/privacy/")])]),
        dict(src="privacy-2026-12-03.html", out="/privacy/2026-12-03/", title="이전 개인정보처리방침 (2026년 12월 3일 시행) | " + S["brand"]["full"],
             desc="장독대국어논술학원의 이전 개인정보처리방침(2026년 12월 3일 시행본)입니다.", noindex=True,   # 12-27 처리방침 변경으로 보관 (검색 제외)
             ld=[crumbs(url, [("홈", "/"), ("개인정보처리방침", "/privacy/"), ("이전 처리방침", "/privacy/2026-12-03/")])]),
        dict(src="notice.html", out="/notice/", title=seo["notice"]["title"], desc=seo["notice"]["desc"], ld=[{"@type": "CollectionPage", "name": "주요 안내", "url": url + "/notice/"}]),
        dict(src="news.html", out="/news/", title=seo["news"]["title"], desc=seo["news"]["desc"], ld=[{"@type": "CollectionPage", "name": "블로그 최신 글", "url": url + "/news/"}]),
    ]
    for bid, b in B.items():
        bf = [(f["q"], f.get("a") or f.get("long") or f.get("short")) for f in b.get("faq", []) if not f.get("confirm")]
        R.append(dict(src=f"{bid}.html", out=f"/{bid}/", title=seo[bid]["title"], desc=seo[bid]["desc"],
                      ld=[branch_ld(S, b, url), faq_ld(bf)]))
        for sp in BP:   # 지점 하위 페이지 /sajik/schools/ …
            R.append(dict(src=f"{bid}-{sp['id']}.html", out=f"/{bid}/{sp['id']}/", title=f"{b['name']} {sp['name']} | {S['brand']['full']}",
                          desc=f"{b['full']} {sp['name']}. {sp['lead']} {b['address']}, {b['phones'][0]['number']}.",
                          ld=[branch_ld(S, b, url), crumbs(url, [("홈", "/"), (b["name"], f"/{bid}/"), (sp["name"], f"/{bid}/{sp['id']}/")])]))
    for slug, d in SC.items():
        b = B.get(d["branch"])   # 수능 분석처럼 지점 공통(branch "all")이면 없음
        qa = [(x["q"], strip_md(x["a"])) for s in d["sec"] for x in s["b"] if x["t"] == "qa"]
        trail = [(b["name"], f"/{b['id']}/"), ("학교별 내신반", f"/{b['id']}/schools/")] if b else [("학교별 기출 분석", "/#schools")]
        R.append(dict(src=f"school.html?s={slug}", out=f"/school/{slug}/", title=f"{d.get('title') or d.get('h1') or d['name']} | {S['brand']['full']}" + (f" {b['name']}" if b else ""),
                      desc=d.get("desc") or strip_md(d["lead"])[:160],
                      ld=[{"@type": "Article", "headline": d["h1"], "description": strip_md(d["lead"]), "inLanguage": "ko", "dateModified": TODAY,
                           "author": {"@id": url + "/#org"}, "publisher": {"@id": url + "/#org"}, "mainEntityOfPage": f"{url}/school/{slug}/"},
                          crumbs(url, [("홈", "/"), *trail, (d["name"], f"/school/{slug}/")]), faq_ld(qa)]))
    for n in S["news"]:
        if n.get("demo") or n.get("hold"):   # hold: 공개 대기 소식은 페이지를 만들지 않음
            continue
        t = " ".join(n["title"])
        R.append(dict(src=f"notice.html?id={n['id']}", out=f"/news/{n['id']}/", title=f"{t} | {S['brand']['full']}",
                      desc=(" ".join(n.get("body") or [n.get("sub", "")]))[:160],
                      ld=[{"@type": "NewsArticle", "headline": t, "datePublished": n["date"].replace(".", "-"), "inLanguage": "ko",
                           "author": {"@type": "Organization", "name": S["brand"]["full"]}, "mainEntityOfPage": f"{url}/news/{n['id']}/"}]
                         + [event_ld(e, B.get(n["branch"])) for e in n.get("events", [])]))
    return R


# ---------- 렌더링 ----------
EMPTY_ID = re.compile(r'<(\w+)\b([^>]*?\bid="([^"]+)"[^>]*)>(\s*)</\1>')


def serve(root):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=str(root))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def seo_get(S, k):
    return (S.get("seo") or {}).get(k) or ""


def head_block(S, r):
    url = S["seo"]["url"] + r["out"]
    img = S["seo"]["url"] + S["seo"]["ogImage"]
    e = lambda v: html.escape(v, quote=True)
    ld = [x for x in r["ld"] if x]
    out = [f'<meta name="description" content="{e(r["desc"])}" />',
           f'<link rel="canonical" href="{e(url)}" />',
           '<meta property="og:type" content="website" />',
           f'<meta property="og:site_name" content="{e(S["brand"]["full"])}" />',
           f'<meta property="og:title" content="{e(r["title"])}" />',
           f'<meta property="og:description" content="{e(r["desc"])}" />',
           f'<meta property="og:url" content="{e(url)}" />',
           f'<meta property="og:image" content="{e(img)}" />',
           '<meta property="og:locale" content="ko_KR" />']
    if ld:
        out.append('<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": ld}, ensure_ascii=False).replace("</", "<\\/") + "</script>")
    if seo_get(S, "naverVerification"):
        out.append(f'<meta name="naver-site-verification" content="{e(seo_get(S, "naverVerification"))}" />')
    if seo_get(S, "googleVerification"):
        out.append(f'<meta name="google-site-verification" content="{e(seo_get(S, "googleVerification"))}" />')
    out.append('<script>window.PRETTY = true; window.ROOT = "/";</script>')
    if seo_get(S, "googleAnalytics"):
        gid = e(seo_get(S, "googleAnalytics"))
        out.append(f'<script async src="https://www.googletagmanager.com/gtag/js?id={gid}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag("js",new Date());gtag("config","{gid}");</script>')
    if seo_get(S, "naverAnalytics"):
        out.append(f'<script src="//wcs.naver.net/wcslog.js"></script><script>if(!wcs_add)var wcs_add={{}};wcs_add["wa"]="{e(seo_get(S, "naverAnalytics"))}";if(window.wcs)wcs_do();</script>')
    return "\n  ".join(out)


def build(args):
    S, B = load_js(ROOT / "data/site.js", "SITE"), load_js(ROOT / "data/branches.js", "BRANCHES")
    SC = load_js(ROOT / "data/schools.js", "SCHOOLS")
    BP = load_js(ROOT / "data/branches.js", "BRANCH_PAGES")
    BRANCH_IDS.update(B.keys()); SUB_IDS.update(x["id"] for x in BP)
    blog = fetch_rss(S["brand"]["blog"]) if args.rss else None
    if blog:
        print(f"블로그 RSS: {len(blog)}개 글로 갱신")
    elif args.old:
        blog = old_rss_blog(Path(args.old))   # RSS 를 못 읽으면 지금 공개된 목록을 유지 (data/site.js 의 옛 목록으로 되돌아가지 않게)
    blog_inject = "window.RSS_BLOG = " + json.dumps(blog, ensure_ascii=False).replace("</", "<\\/") + ";" if blog else ""
    dist = ROOT / args.out
    if dist.exists():
        shutil.rmtree(dist)
    dist.mkdir(parents=True)
    for d in ("css", "js", "data", "assets"):
        shutil.copytree(ROOT / d, dist / d)
    shutil.rmtree(dist / "js/dev", ignore_errors=True)          # 시안 전용(검토 패널·내용 입력)은 공개에서 뺌
    bundle_css(ROOT / "css/main.css", dist / "css/main.css")    # css/main.css 의 @import 를 한 파일로 합침
    for d in (dist / "css").iterdir():                           # 합친 뒤 원본 조각 폴더는 공개본에서 뺌
        if d.is_dir():
            shutil.rmtree(d)
    if args.old:
        old = Path(args.old)
        if (old / "img").exists():
            shutil.copytree(old / "img", dist / "img", dirs_exist_ok=True)
        for poster in old.glob("news/*/poster.*"):
            (dist / poster.relative_to(old)).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(poster, dist / poster.relative_to(old))

    from playwright.sync_api import sync_playwright
    httpd = serve(ROOT)
    base = f"http://127.0.0.1:{httpd.server_address[1]}/"
    warnings, R = [], routes(S, B, SC, BP)
    prod_js = "window.PROD = true;" + blog_inject   # js/core/settings.js 가 읽음: 검토 패널 끔, demo 소식 뺌, RSS 블로그
    with sync_playwright() as p:
        browser = p.chromium.launch(**({"executable_path": args.chrome} if args.chrome else {}))
        page = browser.new_page(viewport={"width": 1280, "height": 900})
        page.add_init_script("try{sessionStorage.setItem('jdd_intro_seen','1');localStorage.clear()}catch(e){}")
        for r in R:
            src_file = r["src"].split("?")[0]
            source = (ROOT / src_file).read_text(encoding="utf-8")
            # 시안 전용 스크립트를 뺀 공개용 원본
            source = re.sub(r'\s*<script src="js/dev/[\w-]+\.js"></script>', "", source)
            source = source.replace('<script src="data/site.js"></script>', f'<script>{prod_js}</script>\n  <script src="data/site.js"></script>', 1)
            # 렌더링: 같은 원본을 임시 파일로 열어 JS 가 채운 결과를 얻음
            tmp = ROOT / f"__build_{src_file}"
            tmp.write_text(source, encoding="utf-8")
            try:
                page.goto(base + tmp.name + ("?" + r["src"].split("?")[1] if "?" in r["src"] else ""))
                page.wait_for_timeout(600)
                ids = [m.group(3) for m in EMPTY_ID.finditer(source)]
                filled = page.evaluate("""(ids) => { const o = {}; ids.forEach((id) => { const el = document.getElementById(id); if (el && el.innerHTML.trim()) o[id] = el.innerHTML.replace(/ is-visible/g, ""); }); return o; }""", ids)
                text = page.evaluate("document.body.innerText")
            finally:
                tmp.unlink(missing_ok=True)
            doc = EMPTY_ID.sub(lambda m: f"<{m.group(1)}{m.group(2)}>{filled.get(m.group(3), m.group(4))}</{m.group(1)}>", source)
            doc = re.sub(r"<title>.*?</title>", f"<title>{html.escape(r['title'])}</title>", doc, count=1, flags=re.S)
            doc = re.sub(r'\s*<meta name="description"[^>]*>', "", doc)
            doc = doc.replace("</title>", "</title>\n  " + head_block(S, r), 1)
            doc = rewrite_urls(doc)
            out = dist / r["out"].lstrip("/") / "index.html"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(doc, encoding="utf-8")
            for flag in ("[예시]", "ex-tag", "원장님 확인 필요", "확인 필요", "입력 필요", "교무과 협의 중"):
                if flag in text or (flag == "ex-tag" and 'class="ex-tag"' in doc):
                    warnings.append(f"{r['out']}: '{flag}' 표시가 남아 있음")
            print("만듦:", r["out"])
        browser.close()
    httpd.shutdown()

    # 관리 화면: 기본은 공개본에서 뺌(작업 PC의 프로젝트 폴더에서 admin.html 로 씀).
    # --with-admin 이면 /jdd-admin/ (검색 제외 · 링크 없음)에 넣음. 스타일은 한 파일로 합쳐 dist/css/admin.css
    if not args.with_admin:
        shutil.rmtree(dist / "js/admin", ignore_errors=True)
    admin_css = ["css/base/tokens.css", "css/base/base.css", "css/components/button.css", "css/pages/admin.css"]
    if args.with_admin:
        (dist / "css/admin.css").write_text("\n".join((ROOT / c).read_text(encoding="utf-8") for c in admin_css), encoding="utf-8")
        adm = (ROOT / "admin.html").read_text(encoding="utf-8")
        for i, c in enumerate(admin_css):
            adm = adm.replace(f'  <link rel="stylesheet" href="{c}" />\n', '  <link rel="stylesheet" href="css/admin.css" />\n' if i == 0 else "")
        (dist / "jdd-admin").mkdir(exist_ok=True)
        (dist / "jdd-admin/index.html").write_text(rewrite_urls(adm), encoding="utf-8")
        print("만듦: /jdd-admin/ (관리 화면)")

    (dist / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                      + "".join(f'  <url><loc>{S["seo"]["url"]}{r["out"]}</loc><lastmod>{TODAY}</lastmod></url>\n' for r in R if not r.get("noindex"))
                                      + "</urlset>\n", encoding="utf-8")
    (dist / "robots.txt").write_text(robots_txt(S), encoding="utf-8")
    (dist / "llms.txt").write_text(llms_txt(S, B, SC), encoding="utf-8")   # 12-24 AI 검색용 요약
    shutil.copy2(ROOT / "assets/img/favicon-32.png", dist / "favicon.png")
    # 2026-11-29 Vercel 배포 설정: 빌드 없이 이 폴더를 그대로 공개
    (dist / "vercel.json").write_text(json.dumps({"framework": None, "buildCommand": "", "installCommand": "", "outputDirectory": ".", "trailingSlash": True}, indent=2), encoding="utf-8")
    print(f"\n완료: {dist}  ({len(R)}개 페이지)")
    if not (dist / "img").exists():
        print("※ 사진(/img/…)과 공지 포스터가 없습니다. 현재 홈페이지 백업 폴더를 --old 로 지정하세요.")
    if warnings:
        print("\n공개 전 확인할 표시:")
        for w in sorted(set(warnings)):
            print("  -", w)


# ---------- AI 검색용 안내 (llms.txt) · robots ----------
# 12-24: ChatGPT 등 AI 유입이 많아 AI 가 학원 정보를 정확히 읽도록 공개 정보만 요약 (비밀값 · 공개 대기(hold) 소식 없음)
AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "ClaudeBot", "Claude-SearchBot", "Claude-User",
           "Google-Extended", "Applebot-Extended", "Bingbot", "Yeti", "Daumoa", "meta-externalagent"]


def robots_txt(S):
    url = S["seo"]["url"]
    out = "User-agent: *\nAllow: /\nDisallow: /jdd-admin/\n\n"
    out += "".join(f"User-agent: {b}\n" for b in AI_BOTS) + "Allow: /\nDisallow: /jdd-admin/\n\n"
    return out + f"Sitemap: {url}/sitemap.xml\n"


def llms_txt(S, B, SC):
    url, br = S["seo"]["url"], S["brand"]
    L = [f"# {br['full']}", "", f"> {S['seo']['home']['desc']} 대표원장 장양우(16년차). 슬로건: {br['slogan']}.", "",
         "## 지점", ""]
    for bid, b in B.items():
        phones = ", ".join(f"{p['label']} {p['number']}" for p in b["phones"])
        reg = f"학원 등록번호 {b['regNo']}" + (f", 초등관 등록번호 {b['regNoElem']}" if b.get("regNoElem") else "")
        L.append(f"- [{b['full']}]({url}/{bid}/): {b['address']}. {phones}. {reg}.")
        if b.get("elemAddress"):
            L.append(f"  - 초등관: {b['elemAddress']}")
        if b.get("fees"):
            L.append("  - 월 교습비: " + " · ".join(f"{f['k']} {f['v'].replace('월 ', '')}" for f in b["fees"]))
        if b.get("feeTable"):
            T = b["feeTable"]
            L.append(f"  - 교습비 게시표({T.get('asOf', '')}): " + " · ".join(f"{r[1]} {r[2]}분 {r[3]} 원" for r in T["rows"]))
        L.append(f"  - 운영 시간: {b.get('hours', '')}")
    sched = dict((x["k"], x["v"]) for x in S.get("schedule", []))
    ov = next(iter(B.values())).get("schedule", {})
    for k, v in ov.items():
        if v is None: sched.pop(k, None)
        else: sched[k] = v
    L += ["", "## 수업", ""] + [f"- {c['level']} · {c['title']}: {c['text']}" for c in S.get("courses", [])]
    L += [f"- {k}: {v}" for k, v in sched.items() if k != "운영 시간"]
    L += ["", "## 학교별 국어 시험 분석", "", "학교별 내신 기출을 장독대가 직접 분석한 페이지입니다.", ""]
    name = {bid: b["name"] for bid, b in B.items()}
    for slug, d in SC.items():
        tag = name.get(d.get("branch"), "")
        L.append(f"- [{d.get('h1') or d['name']}]({url}/school/{slug}/)" + (f" ({tag})" if tag else "") + f": {d.get('desc') or strip_md(d['lead'])[:160]}")
    fo = next(iter(B.values())).get("faqOverride", {})
    L += ["", "## 자주 묻는 질문", ""]
    for f in S.get("faq", []):
        if f.get("confirm") or f["q"] == "교습비는 얼마인가요?":
            continue
        a = (fo.get(f["q"], {}).get("short") if f["q"] in fo else None) or f.get("long") or f.get("short")
        L.append(f"- {f['q']} {a}")
    L += ["", "## 더 보기", "", f"- [학원 소개]({url}/about/)", f"- [블로그]({br['blog']})"]
    if br.get("instagram", "").startswith("http"):
        L.append(f"- [인스타그램]({br['instagram']})")
    L += [f"- [{b['name']} 네이버 플레이스]({b['place']})" for b in B.values() if b.get("place")]
    L += ["", f"기록 기준일: {TODAY}", ""]
    return "\n".join(L)


def old_rss_blog(old):
    """현재 공개 파일(index.html)에 들어 있는 블로그 목록(window.RSS_BLOG)"""
    f = old / "index.html"
    if not f.exists():
        return None
    text = f.read_text(encoding="utf-8")
    m = re.search(r"window\.RSS_BLOG = ", text)
    if not m:
        return None
    try:
        return json.JSONDecoder().raw_decode(text, m.end())[0]
    except ValueError:
        return None


def fetch_rss(blog_url):
    """네이버 블로그 RSS(https://rss.blog.naver.com/아이디.xml)에서 최신 글 10개"""
    try:
        import requests
        import xml.etree.ElementTree as ET
        bid = blog_url.rstrip("/").split("/")[-1]
        r = requests.get(f"https://rss.blog.naver.com/{bid}.xml", timeout=15)
        r.raise_for_status()
        items = ET.fromstring(r.content).findall("./channel/item")[:10]
        out = []
        for it in items:
            d = datetime.datetime.strptime(it.findtext("pubDate")[:25].strip(), "%a, %d %b %Y %H:%M:%S")
            link = re.sub(r"\?.*$", "", it.findtext("link"))
            out.append({"date": d.strftime("%Y.%m.%d"), "title": it.findtext("title").strip(), "url": link})
        return out
    except Exception as e:  # 실패하면 data/site.js 의 목록을 그대로 씀
        print("블로그 RSS 를 읽지 못해 기존 목록을 씁니다:", e)
        return None


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", default="dist")
    ap.add_argument("--old", help="현재 홈페이지 백업 폴더 (img/, news/*/poster.* 복사)")
    ap.add_argument("--rss", action="store_true", help="네이버 블로그 RSS 로 블로그 목록 갱신")
    ap.add_argument("--with-admin", action="store_true", help="관리 화면을 /jdd-admin/ 에 함께 올림 (기본은 뺌)")
    ap.add_argument("--chrome", help="크롬 실행 파일 경로 (playwright 브라우저 대신)")
    build(ap.parse_args())
