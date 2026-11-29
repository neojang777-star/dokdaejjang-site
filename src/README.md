# 장독대 국어논술학원 홈페이지 리뉴얼 — 2차 개편 시안 (2026-11-25)

빌드 도구 없는 HTML · CSS · JS 입니다. index.html 을 브라우저로 열면 됩니다.

## 페이지
| 파일 | 내용 |
|---|---|
| index.html | 본원 메인(랜딩): 인트로 → 첫 화면·소식 슬라이드 → 지점 선택 → 실적 → 수업 과정 → 학교별 기출 → 원장 소개 → 공간 → 소식·블로그 → 강사 → FAQ → 상담 |
| sajik.html · myeongji.html | 지점 홈페이지(지점 전용 헤더·첫 화면·초등/중등/고등 탭·학교별 기출·시간·교습비·공간·오시는 길·FAQ·상담) |
| branch.html | 지점 홈페이지 틀. 고친 뒤 `python3 tools/make-branch-pages.py` 실행 |
| teacher.html?id=… | 강사 개별 소개 템플릿 |
| intro-gallery.html | 인트로 효과 비교(작업용) |

## 고치는 곳
| 바꾸고 싶은 것 | 파일 |
|---|---|
| 문구 · 과정 · 원장 소개 · 소식 · 블로그 · FAQ · 사진 | data/site.js |
| 지점 주소 · 전화 · 내신반 학교 · 지점 사진 · 지점 FAQ | data/branches.js |
| 테마 · 인트로 · 슬라이드 속도 · 애니메이션 강도 · 실적 표시 (기본값) | data/site.js 의 review |
| 색 | css/tokens.css (베이지 · 블랙 테마) |

사진: 각 항목의 `img: ""` 에 `assets/img/파일.jpg` 를 적으면 슬롯에 들어갑니다.
검토 패널의 '문구 · 사진 자리 표시'를 켜면 각 슬롯 이름표(어느 항목을 고치면 되는지)가 보입니다.

## 시안 검토 패널 (원장님 컨펌용)
화면 왼쪽 아래 '시안 검토': 테마(베이지/블랙), 인트로 효과·강도, 슬라이드 2·3·5초·멈춤, 애니메이션 끔·약·보통, 실적 보이기/숨기기, 자리 표시, 페이지 이동, 뒤로.
바꾼 값은 그 브라우저에만 저장됩니다. 확정 값은 data/site.js 의 review 에 적습니다.

## 공개 전
- data/site.js `review.panel = false` (검토 패널 끄기)
- `consultEndpoint` 연결 (상담 신청 접수처)
- [예시] · [확인 필요] 표시 내용 교체, 사진 넣기
- 입시 실적 섹션 사용 여부 원장님 확인 (현재 '학원 소개'에 '입시 결과를 내걸지 않는 이유'가 있음)

## 폴더
css/ (tokens · base · components · hero-slider · results · branch · intro · intro-effects)
js/ (settings · common · sections · hero-slider · consult · main · branch · teacher · intro · intro-effects · icons · review-panel)
data/ (site.js · branches.js) · tools/ (make-branch-pages.py) · assets/img/

## 2026-11-26 추가
- **school.html?s=학교코드** — 학교별 기출 분석 페이지. 내용은 `data/schools.js`. 지금은 진여고·명지중 2곳만 옮겼고, 나머지는 공개 직전에 `python3 tools/import-schools.py` 로 현재 홈페이지에서 가져옵니다. 옮긴 학교는 지점 페이지의 학교 목록에서 새 페이지로, 아직 안 옮긴 학교는 현재 홈페이지로 연결됩니다.
- **notice.html** — 공지·소식 목록(지점/상태/종류 필터), `?b=sajik` 지점별, `?id=소식ID` 상세. 내용은 `data/site.js` 의 news. `until` 날짜가 지나면 자동으로 '마감'.
- 지점 페이지: 정보 줄과 푸터에 **학원 등록번호 · 교습비(월) · 네이버 플레이스** 표시(교습비는 site.js fees 에서 그 지점 대상 학년만).

## 2026-11-26 (2) 현재 홈페이지 + 리뉴얼 강점 합치기
- **원본 로고**: `assets/img/logo-wide.png`(헤더), `logo-wide-dark.png`(어두운 배경·블랙 테마), `logo-full*.png`(세로형), `logo-emblem.png`, 파비콘, 공유 이미지 `og.jpg`. 원본 파일은 프로젝트 밖에 따로 보관.
- **현재 홈페이지에서 옮긴 것**: 학원 소개 원문(`data/about.js` → about.html), 주요 안내 5건(공지 id = 현재 주소), 블로그 최신 글 10건(news.html), 사진 경로(/img/…), 검색용 제목·설명(site.js `seo`).
- **주소 체계**: 시안은 파일 이름(sajik.html), 공개 때는 현재와 같은 주소(/sajik/, /school/코드/, /news/아이디/). 규칙은 `js/core/common.js` prettyHref 와 `tools/build-site.py` pretty_href 가 같습니다.
- **공개용 빌드** `python3 tools/build-site.py` → `dist/`
  - 글을 HTML 에 미리 채움(검색이 읽음) · 페이지별 제목/설명/대표 주소/공유 이미지/JSON-LD · sitemap.xml · robots.txt
  - 검토 패널·내용 입력·demo 소식 제외, 남은 [예시]·확인 필요 표시 목록 출력
  - `--old 현재홈페이지백업` 사진·포스터 복사, `--rss` 네이버 블로그 최신 글 자동 갱신
- **학교 분석 21곳**: `python3 tools/import-schools.py` (현재 홈페이지 구조 2026-11-26 확인 완료) 실행 후 빌드.


## 2026-11-26 (3) 폴더 구조 정리
```
index.html  about.html  sajik.html  myeongji.html  school.html  notice.html  news.html  teacher.html
branch.html            지점 페이지 틀 (tools/make-branch-pages.py 로 sajik/myeongji 생성)
content.html  intro-gallery.html   시안 검토 전용 (공개에서 제외)

css/
  main.css             진입 파일: 모든 페이지가 이것 하나만 불러옴 (@import 순서 = 우선순위)
  base/                tokens.css(색·글꼴·테마) · base.css(기본)
  layout/              header · footer · mobile-bar
  components/          button · slot-image · faq · notes · hero-slider · intro · intro-effects
  sections/            hero-brand · branch-cards · courses · schools · principal · space · news-blog · consult · results
  pages/               branch · subpage(학교 분석·공지) · about · teacher
js/
  core/                settings(검토 설정·내용 덮어쓰기) · icons · common(공통 동작·주소 규칙)
  components/          sections(화면 부품 UI.*) · hero-slider · consult · intro · intro-effects
  pages/               main · branch · school · notice · about · news · teacher
  dev/                 review-panel · content-editor  (시안 전용, 공개 빌드에서 자동 제외)
data/                  site · branches · schools · about  (문구·사진·숫자는 여기서만 고침)
assets/img/            로고 · 파비콘 · 공유 이미지
tools/                 build-site.py · import-schools.py · make-branch-pages.py
dist/                  공개용 결과물 (build-site.py 가 만듦: CSS 한 파일로 합침, dev 제외)
```
- 스크립트 순서: data → js/core/settings(head) … 본문 끝: core/icons → components/intro-effects → core/common → components/* → pages/* → dev/*

## 2026-11-26 (4) 지점 홈페이지 독립 · 하위 페이지 · 랜딩
- 지점마다 홈 + 하위 5개: `/sajik/`, `/sajik/courses/`, `/sajik/schools/`, `/sajik/fees/`, `/sajik/notice/`, `/sajik/location/` (명지점 같음).
  파일은 `branch.html` 틀을 고친 뒤 `python3 tools/make-branch-pages.py` 로 만듭니다. 하위 페이지 목록은 `data/branches.js` 의 `BRANCH_PAGES`.
- 지점 홈 = 지점만의 랜딩: 첫 화면 '상담 신청' 버튼 + 핵심 정보(내신반 수·교습비·등록번호), 중간 상담 띠 2개, 맨 아래 상담 신청서.
- 본원에서 지점으로 가는 링크는 새 창으로 열림 (`site.js` `branchNewTab`). 지점 안에서는 본원·다른 지점 링크가 하단에만 있음.

## 2026-11-27 관리 화면 (admin.html) · 보안
- `admin.html`: 로그인 없는 관리 화면. 공지·소식 / 학교별 기출 분석 / 자주 묻는 질문(메인·지점) / 교습비·시간표 / 지점 정보 / 블로그 / 강사 / 학원 소개 / 기본 문구·사진 / 고급(직접 편집) / 내보내기.
  - 고친 내용은 그 브라우저에만 임시저장(localStorage `jdd_admin_draft`), 같은 브라우저로 홈페이지를 열면 미리보기로 보임. 다른 방문자에게는 원래 내용.
  - 반영: 내보내기 → data 파일 zip 내려받기 → 프로젝트 `data/`에 덮어쓰기 → `python3 tools/build-site.py` → 업로드.
  - 학교 분석·학원 소개 본문은 쓰기 쉬운 글 형식(## 섹션, ### 소제목, | 표 |, - 목록, 1) 제목 :: 내용, Q./A., > 인용, * 카드, ! 메모).
- 보안
  - 관리 화면은 공개 사이트를 바꿀 수 없음(서버 없음). 공개용 빌드에서는 기본으로 빠짐(`--with-admin` 이면 /jdd-admin/, 검색 제외).
  - 불러오기는 코드를 실행하지 않고 관리 화면이 내보낸 데이터 형식만 읽음.
  - 링크·이미지 주소는 http·https·전화·메일·내부 주소만 허용(관리 화면 저장 때 막고, 홈페이지 표시 때도 걸러냄).
  - 상담 신청서: 숨은 칸 + 3초 이내 제출 무시(스팸 방지).
  - 호스팅·FTP 계정은 2단계 인증, 데이터 파일에 비밀번호·API 키 금지, 상담 접수 시트는 담당자만 공유.
