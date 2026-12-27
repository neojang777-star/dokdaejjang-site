# 장독대국어논술학원 홈페이지 — 수정 안내

HTML · CSS · JS로 만든 사이트입니다. 별도 프레임워크나 설치할 라이브러리가 없습니다.
`index.html`을 브라우저로 열면 시안 화면을 볼 수 있습니다.
공개용 파일은 `python tools/build-site.py`로 만듭니다.

## 1. 무엇을 바꾸려면 어느 파일을 고치나

### 글 · 숫자 · 사진 (대부분 여기서 끝납니다)
| 바꾸고 싶은 것 | 파일 | 항목 |
|---|---|---|
| 메인 첫 화면 문구 | `data/site.js` | `hero` |
| 소식 · 특강 · 모집 (슬라이드와 공지에 함께 나옴) | `data/site.js` | `news` |
| 입시 실적 숫자 · 띠 문구 | `data/site.js` | `results` |
| 수업 과정 · 운영 시간 · 교습비 · 입학 절차 | `data/site.js` | `courses` · `schedule` · `fees` · `steps` |
| 원장 사진 · 이력 · 한 줄 말 · 교육 원칙 | `data/site.js` | `principal` |
| 학원 공간 사진 | `data/site.js` | `space` |
| 블로그 최신 글 | `data/site.js` | `blog` |
| 자주 묻는 질문 (공통) | `data/site.js` | `faq` |
| 카카오 채널 · 블로그 주소 | `data/site.js` | `brand` |
| 상담 신청서 접수 주소 (`/api/consult` → 관리프로그램 '홈페이지 신청') | `data/site.js` | `consultEndpoint` |
| 검색에 나오는 제목 · 설명 | `data/site.js` | `seo` |
| 지점 주소 · 전화 · 등록번호 · 내신반 학교 · 지점 사진 · 지점 질문 | `data/branches.js` | 지점별 항목 |
| 학교별 기출 분석 글 | `data/schools.js` | 학교 코드별 항목 |
| 학원 소개 글 · 원장 인사말 | `data/about.js` | `sec` · `greeting` |
| 개인정보처리방침 | `privacy.html` | 본문 그대로 (아래 7번 참고) |
| 상담 신청서 학년 · 과정 · 연락 시간 선택지 | `js/core/consult-options.js` | 접수 서버와 같이 씀 (아래 6번) |

사진은 `assets/img/photos/`에 넣고, 위 파일의 `img: "assets/img/photos/파일이름.webp"`처럼 경로만 적습니다.

### 모양 (CSS)
| 바꾸고 싶은 것 | 파일 |
|---|---|
| 기본 색 · 글꼴 · 글자 크기 · 여백 값 | `css/base/tokens.css` |
| 포인트 색 · 사직본원 / 명지분원 색 | `css/base/theme.css` |
| 글자 · 섹션 제목 · PC 내용 폭 등 기본 | `css/base/base.css` |
| 맨 위 메뉴(헤더) | `css/layout/header.css` |
| 맨 아래 정보(푸터) | `css/layout/footer.css` |
| 휴대폰 하단 전화 바 · PC 오른쪽 퀵메뉴 | `css/layout/mobile-bar.css` |
| 첫 화면 슬라이드 (휴대폰 첫 화면 포함) | `css/components/hero-slider.css` |
| 메인 첫 화면 브랜드 장 | `css/sections/hero-brand.css` |
| 빨간 펜 밑줄 · 서명 '장' | `css/components/pen-signature.css` |
| 시작 화면(인트로) | `css/components/intro.css` · `intro-effects.css` |
| 버튼 | `css/components/button.css` |
| 사진이 불러와질 때 나타나는 효과 | `css/components/image-load.css` |
| 자주 묻는 질문 | `css/components/faq.css` |
| 지점 카드 · 실적 · 수업 과정 · 학교 목록 · 원장 소개 · 공간 · 소식 · 상담 | `css/sections/` 안의 같은 이름 파일 |
| 지점 페이지 | `css/pages/branch.css` |
| 학원 소개 · 원장 인사말 | `css/pages/about.css` |
| 강사 카드 | `css/pages/teacher.css` |
| 학교 분석 · 공지 상세 · 모집 페이지 · 따라오는 탭 | `css/pages/subpage.css` · `landing.css` |

각 파일 안에서 PC 전용은 `@media (min-width: …)`, 휴대폰 전용은 `@media (max-width: …)` 묶음에 있습니다.
휴대폰 기준은 600px · 760px · 960px입니다.

### 동작 (JS)
| 바꾸고 싶은 것 | 파일 |
|---|---|
| 메인 페이지에 무엇을 어떤 순서로 그릴지 | `js/pages/main.js` |
| 지점 페이지 | `js/pages/branch.js` |
| 학원 소개 · 학교 분석 · 공지 · 블로그 · 강사 | `js/pages/about.js` · `school.js` · `notice.js` · `news.js` · `teacher.js` |
| 여러 페이지가 같이 쓰는 화면 부품 (수업 과정, 학교 목록, 질문 등) | `js/components/sections.js` |
| 첫 화면 슬라이드 (넘김 간격, 자동 넘김) | `js/components/hero-slider.js` · 간격 값은 `data/site.js`의 `review.slideSeconds` |
| 상담 신청서 | `js/components/consult.js` |
| 시작 화면(인트로) | `js/components/intro.js` · `intro-effects.js` |
| PC 퀵메뉴 | `js/components/quick-menu.js` |
| 서명 '장' · 빨간 펜 | `js/components/pen-signature.js` |
| 상세 페이지 탭 · '한눈에 보기' 카드 | `js/components/detail-page.js` |
| 상담 칸 장쌤 캐릭터 | `js/components/consult-character.js` |
| 질문 '더 보기' | `js/components/faq-more.js` |
| 헤더 · 메뉴 · 지점 드롭다운 · 하단 바 · 등장 효과 | `js/core/layout.js` |
| 소식 자동 마감 기준 (마감일 · 마지막 일정 날짜) | `js/core/news-status.js` (아래 9번) |
| 상담 신청 유입 경로 (검색 · 블로그 · QR) | `js/core/visit-source.js` (아래 6번) |
| 주소 규칙 (/sajik/ 같은 공개 주소), 같은 페이지 칸 이동 | `js/core/links.js` |
| 공통 도구 (전화 링크, 로고 등) | `js/core/utils.js` |
| 아이콘 | `js/core/icons.js` |

## 2. 꼭 지킬 규칙

1. **CSS 순서가 곧 우선순위입니다.** `css/main.css`의 `@import` 순서대로 적용되고, 아래에 있을수록 이깁니다.
   - `base/theme.css`(색)는 항상 맨 마지막입니다.
   - 새 CSS 파일을 만들면 `main.css`에 한 줄 추가해야 적용됩니다.
2. **지점 페이지는 틀 하나로 만듭니다.** `sajik.html`, `myeongji.html`과 하위 페이지를 직접 고치지 말고 `branch.html`을 고친 뒤 아래를 실행합니다.
   ```
   python tools/make-branch-pages.py
   ```
3. **JS 파일 순서도 지킵니다.** 각 HTML 맨 아래의 순서는 아래와 같습니다. 새 JS 파일을 넣을 때도 이 순서를 따릅니다.
   ```
   core/icons → components/intro-effects → (intro) → core/utils → core/links → core/layout
   → components/quick-menu → pen-signature → detail-page → consult-character → faq-more
   → components/sections → hero-slider → consult → pages/… → dev/…
   ```
4. **글은 data 파일에서만 고칩니다.** HTML이나 JS에 문구를 직접 적지 않습니다.
5. **비밀번호 · API 키는 어떤 파일에도 넣지 않습니다.**

## 3. 수정 → 확인 → 공개 순서

1. 고칠 파일을 수정합니다. 지점 틀을 고쳤다면 `python tools/make-branch-pages.py`를 실행합니다.
2. 공개용 파일을 만듭니다.
   ```
   python tools/build-site.py --old <지금 홈페이지 백업 폴더>
   ```
   `dist/`에 공개용 사이트가 생깁니다. CSS는 한 파일로 합쳐지고, 검토 패널 같은 시안 전용 파일은 빠집니다.
3. 미리 봅니다.
   ```
   py -m http.server 8000 -d dist
   ```
   그다음 http://localhost:8000/ 에서 PC와 휴대폰(개발자 도구의 휴대폰 보기)으로 확인합니다.
4. 저장소의 `public/`을 `dist/` 내용으로, `src/`를 이 폴더 내용으로 바꾼 뒤 GitHub에 올립니다. Vercel이 1~2분 안에 dokdaejjang.kr에 반영합니다.
5. 되돌리기: Vercel > dokdaejjang-site > Deployments에서 이전 배포를 고른 뒤 Instant Rollback을 누릅니다.

## 4. 학교별 기출 분석 올리기

1. `data/schools.js`에 학교 코드(예: `busangukjejung-sajik`)로 항목을 추가합니다. 기존 학교 항목을 복사해 내용만 바꾸면 됩니다.
2. `data/branches.js`의 그 지점 `schools.high` 또는 `schools.mid` 목록에 `{ name: "학교 이름", url: "https://dokdaejjang.kr/school/학교코드/" }`를 추가합니다.
3. 위 3번 순서대로 빌드하고 공개합니다. 주소는 `/school/학교코드/`입니다.

## 5. 폴더

```
index.html  about.html  privacy.html  notice.html  news.html  school.html  teacher.html
sajik*.html  myeongji*.html     지점 페이지 (branch.html 틀로 자동 생성)
branch.html                     지점 페이지 틀
admin.html  content.html  intro-gallery.html   작업용 화면 (공개 빌드에서 제외)
vercel.repo.json  auto-close.repo.yml   저장소 맨 위 vercel.json · .github/workflows/auto-close.yml 원본

data/        글 · 숫자 · 사진 경로 (site · branches · schools · about)
css/         main.css(진입) · base · layout · components · sections · pages
js/          core(공통) · components(부품) · pages(페이지별) · dev(시안 전용) · admin
assets/img/  로고 · 파비콘 · 사진 · 캐릭터
tools/       build-site.py(공개용 빌드) · make-branch-pages.py(지점 페이지) · import-schools.py · test-consult.js(상담 선택지 점검) · check-closed.js(자동 마감 점검) · check-blog.js(블로그 새 글 점검)
dist/        공개용 결과물 (build-site.py 가 만듦)
```

## 6. 상담 신청 접수 (api/consult.js)

- 저장소 맨 위 `api/consult.js`는 Vercel 서버 함수입니다. 신청서를 관리프로그램으로 넘깁니다.
  - 서버 지역은 서울입니다(`vercel.json`의 `"regions": ["icn1"]`).
  - 접속 키는 Vercel 환경변수 `SUPABASE_ANON_KEY`에만 둡니다. 코드에는 넣지 않습니다.
- 신청서 선택지(학년 · 과정 · 연락 시간)는 `js/core/consult-options.js` 한 곳에만 있습니다. 화면과 접수 서버가 같이 읽습니다.
  - `label`(화면 글자)만 바꾸는 것은 괜찮습니다.
  - `value`를 바꾸거나 항목을 더하려면 관리프로그램 DB의 허용 값을 먼저 맞춰야 합니다.
  - 바꾼 뒤에는 `node src/tools/test-consult.js`로 확인합니다. "점검 통과"가 나와야 합니다.
- 유입 경로: 방문자가 처음 들어온 곳(네이버 검색 · 블로그 · QR 등)과 처음 본 페이지를 신청서와 함께 보냅니다.
  - 관리프로그램에 따로 칸이 없어서 문의 내용 끝에 `[유입] 네이버 검색 · 첫 페이지 /school/sajikgo/`처럼 한 줄로 붙습니다.
  - 전단지 · 현수막 QR, 광고 링크는 주소 뒤에 `?utm_source=QR&utm_campaign=전단지_12월`처럼 붙이면 그 이름으로 남습니다.
- 접수가 실패하면 Vercel › dokdaejjang-site › Logs에 `consult:`로 시작하는 줄이 남습니다. 이름 · 번호 같은 개인정보는 남기지 않습니다.
  - 학부모 화면에는 "전화 부탁" 안내가 나갑니다.

## 7. 개인정보처리방침 (privacy.html)

- 아래가 바뀌면 `privacy.html`도 같은 날 고치고, 13조의 시행일 · 이전 처리방침 목록 · 바뀐 내용을 갱신합니다.
  - 이전 처리방침은 `privacy-시행일.html`로 남기고 `tools/build-site.py` 경로 목록에 넣습니다 (예: `privacy-2026-12-03.html` → `/privacy/2026-12-03/`, 검색 제외).
  - 받는 항목 · 보관 기간 · 위탁 업체 · 서버 지역 · 보호책임자
  - 방문 통계(구글 · 네이버) 도입: 쿠키 사용 → 10조 수정
- 신청서 동의 문구(`js/components/consult.js`의 '동의 내용 보기')와 처리방침 2 · 3조는 항상 같은 내용이어야 합니다.
- 처리방침 3조의 보관 기간은 실제로 지켜야 합니다. 관리프로그램에서 상담이 끝난 신청과 1년 지난 신청을 지웁니다.

## 8. 관리 화면 (admin.html)

- 로그인 없는 내용 편집 화면입니다. 고친 내용은 그 브라우저에만 임시 저장됩니다.
- 반영 순서: 내보내기 → data 파일을 내려받아 `data/`에 덮어쓰기 → 빌드 → 공개.
- 공개 사이트에는 기본으로 들어가지 않습니다. `--with-admin`을 붙이면 `/jdd-admin/`에 검색 제외로 올라갑니다.
- 상담 신청서는 숨은 칸과 3초 이내 제출 무시로 스팸을 막습니다.

## 9. 소식 자동 마감 · 블로그 자동 갱신

- `data/site.js`의 `news` 항목은 마감 기준일 **다음 날 0시(한국 시간)**부터 '마감'이 됩니다.
  - 기준일: `until`(마감일). 없으면 `events`의 마지막 일정 날짜(`end` 또는 `start`).
  - 둘 다 없는 소식은 `status`를 손으로 "마감"으로 바꿉니다.
- 마감되면 공지 목록 · 상세의 배지가 '마감'으로 바뀌고, 첫 화면 슬라이드와 네이버 폼 신청 버튼이 빠집니다.
- 화면: 방문자 브라우저가 날짜를 보고 바로 바꿉니다(`js/core/news-status.js`).
- 공개 파일(검색이 읽는 HTML): GitHub Actions '소식 마감 · 블로그 자동 갱신'(`.github/workflows/auto-close.yml`)이 매일 0시 10분에 점검합니다.
  - 마감이 지났는데 `public/news/아이디/`에 아직 '진행 중'으로 남은 소식이 있거나, 네이버 블로그 최신 글이 홈페이지에 아직 없으면 `public/`을 다시 만들어 올립니다. 없으면 아무것도 하지 않습니다.
  - 블로그 목록은 네이버 블로그 RSS에서 최신 10개를 가져옵니다. RSS를 못 읽으면 지금 공개된 목록을 그대로 둡니다(`--old`).
  - 실행 기록: GitHub 저장소 › Actions › 소식 마감 · 블로그 자동 갱신. 바로 돌리려면 Run workflow.
  - 자동으로 올라간 커밋이 있으니, PC에서 올리기 전에는 꼭 `git pull`을 먼저 합니다.
