/* =========================================================
   지점 콘텐츠 — 사직본원 · 명지분원
   ---------------------------------------------------------
   지점 홈페이지(sajik.html · myeongji.html)는 모두 이 파일 하나로 그려집니다.
   지점을 새로 열면 같은 모양의 항목을 하나 더 만들고 tools/make-branch-pages.py 를 실행하세요.
   출처: 현재 홈페이지 /sajik/ · /myeongji/ (2026-11-25 확인). 공개 전 재확인 필요.
   ========================================================= */
window.BRANCHES = {
  sajik: {
    id: "sajik",
    name: "사직본원",
    area: "사직",
    full: "장독대국어논술학원 사직본원",
    tagline: "사직동 국민시장 작은 교습소에서 시작한 장독대의 첫 지점",
    lead: "부산 사직의 초·중·고 국어 전문 학원입니다. 초등 독서논술, 중등 국어 전 영역, 고등 수능과 학교별 내신을 자체 교재로 가르칩니다.",
    address: "부산광역시 연제구 종합운동장로 26, 대운빌딩 2층·8층",
    regNo: "제5621호",
    regNoElem: "제5508호",   // 초등관 등록번호 (2026-12-18)
    elemAddress: "부산광역시 연제구 아시아드대로 98, 4층",   // 초등관 주소 (2026-12-18)
    /* 2026-12-18 사직본원도 명지분원과 같게: 학년별 과정 교습비 빼기 · 본수업 문구 · 수업 운영 · 자주 묻는 질문 */
    fees: [
      { k: "초등A", v: "월 11만 원" }, { k: "초등B", v: "월 15만 원" }, { k: "초등", v: "월 18만 원" },
      { k: "중등", v: "월 23만 원" }, { k: "고등1", v: "월 30만 원" }, { k: "고등2", v: "월 35만 원" },
    ],
    schedule: { "본수업": "주중, 토, 일 중 선택", "개설 시간": null },
    divisionSide: { hideFee: true, lesson: { elem: "주중, 주말 선택", mid: "토·일 중 선택", high: "토·일 중 선택" } },
    faqOverride: {
      "수업은 언제 하나요?": { short: "주중, 주말 토, 일에 본수업과 주중 클리닉 수업이 진행됩니다.", long: "" },
      "교습비는 얼마인가요?": { short: "사직본원 월 교습비입니다.",
        long: "초등A 11만 원 · 초등B 15만 원 · 초등 18만 원 · 중등 23만 원 · 고등1 30만 원 · 고등2 35만 원" },
    },
    place: "https://naver.me/x52o7zCa",
    phones: [
      { label: "중고등 상담", number: "051-504-3578", for: ["mid", "high"] },
      { label: "초등 상담", number: "051-505-3578", for: ["elem"] },   /* 2026-12-18 사직본원 초등관 상담 번호 (상담 신청 칸에도 나옴) */
    ],
    /* 부서(학년) 구분 — 지점 홈페이지의 '초등부 / 중등부 / 고등부' 탭 */
    divisions: [
      { id: "elem", name: "초등부", course: "elem", floor: "[확인 필요] 층" },
      { id: "mid", name: "중등부", course: "mid", floor: "[확인 필요] 층" },
      { id: "high", name: "고등부", course: "high", floor: "[확인 필요] 층" },
    ],
    /* 학교별 내신반 · 기출 분석 (url 이 있으면 '기출 분석' 링크가 붙습니다) */
    schools: {
      high: [
        { name: "진여고", url: "https://dokdaejjang.kr/school/jinyeogo/" },
        { name: "동래고", url: "https://dokdaejjang.kr/school/dongnaego/" },
        { name: "양정고", url: "https://dokdaejjang.kr/school/yangjeonggo/" },   // 2026-12-16 분석 페이지 추가
        { name: "삼정고", url: "https://dokdaejjang.kr/school/samjeonggo/" },   // 2026-12-26 분석 페이지 추가
        { name: "동인고", url: "https://dokdaejjang.kr/school/dongingo/" },
        { name: "사직고", url: "https://dokdaejjang.kr/school/sajikgo/" },
        { name: "이사벨고", url: "https://dokdaejjang.kr/school/isabel/" },
        { name: "중앙여고", url: "https://dokdaejjang.kr/school/jungangyeogo/" },
        { name: "사직여고", url: "https://dokdaejjang.kr/school/sajikyeogo/" },
      ],
      mid: [
        { name: "연일중" },
        { name: "거성중", url: "https://dokdaejjang.kr/school/geoseong/" },
        { name: "사직중", url: "https://dokdaejjang.kr/school/sajikjung/" },
        { name: "사직여중", url: "https://dokdaejjang.kr/school/sajikyeojung/" },
        { name: "온천중", url: "https://dokdaejjang.kr/school/oncheon/" },
        { name: "만덕중" }, { name: "동의중" }, { name: "동래중" }, { name: "충렬중", url: "https://dokdaejjang.kr/school/chungnyeoljung/" },
        { name: "유락여중", url: "https://dokdaejjang.kr/school/yurakyeojung/" },
        { name: "내성중" }, { name: "연산중" },
        { name: "거제여중", url: "https://dokdaejjang.kr/school/geojeyeojung/" },
        { name: "부산국제중", url: "https://dokdaejjang.kr/school/busangukjejung-sajik/" },   // 2026-11-29 새로 추가
        { name: "브니엘예중", url: "https://dokdaejjang.kr/school/bnielyejung/" },   // 2026-12-11 새로 추가
        { name: "이사벨중", url: "https://dokdaejjang.kr/school/isabeljung/" },
        { name: "여명중", url: "https://dokdaejjang.kr/school/yeomyeong/" },
        { name: "동해중", url: "https://dokdaejjang.kr/school/donghaejung/" },
      ],
    },
    /* 학년별 시간표 — 칸에 "중2 · 사직중" 처럼 반 이름을 적으세요. 비어 있으면 '원장님 확인 필요' 자리로 보입니다. */
    timetable: {
      days: ["토", "일"],
      times: ["10:00", "13:30", "16:30", "20:00"],
      cells: {               // [예시] — 실제 반 배정으로 바꾸세요
        "토 10:00": "[예시] 초4 · 초5", "토 13:30": "[예시] 중1", "토 16:30": "[예시] 중2", "토 20:00": "[예시] 고1",
        "일 10:00": "[예시] 초6", "일 13:30": "[예시] 중3", "일 16:30": "[예시] 고2", "일 20:00": "[예시] 고3",
      },
    },
    kakao: "",               // 지점 카카오톡 채널 주소 (비우면 본원 채널 사용)
    hours: "수~금 15:00부터, 토 · 일 10:00부터 (월 · 화 휴무)",
    heroImg: "assets/img/photos/sajik-exterior.webp",   // 지점 첫 화면 사진 (시안용)
    photos: [
      { caption: "사직본원 건물 외관", img: "assets/img/photos/sajik-exterior.webp" },
      { caption: "안내 데스크", img: "assets/img/photos/sajik-desk.webp" },
      { caption: "강의실 복도", img: "assets/img/photos/sajik-corridor.webp" },
    ],
    faq: [
      { q: "사직본원은 어디에 있나요?", a: "부산광역시 연제구 종합운동장로 26, 대운빌딩 2층·8층에 있습니다. 중고등 상담 051-504-3578, 초등 상담 051-505-3578입니다." },
      { q: "사직본원에는 어느 학교 내신반이 있나요?", a: "고등부는 진여고, 동래고, 양정고, 삼정고, 동인고, 사직고, 이사벨고, 중앙여고, 사직여고, 중등부는 연일중 등 16개 학교 내신반을 시험 기간에 별도 시간표로 운영합니다." },
    ],
  },

  myeongji: {
    id: "myeongji",
    name: "명지분원",
    area: "명지",
    full: "장독대국어논술학원 명지분원",
    tagline: "명지국제신도시의 초·중·고 국어 전문 학원",
    lead: "부산 명지의 초·중·고 국어 전문 학원입니다. 초등 독서논술, 중등 국어 전 영역, 고등 수능과 학교별 내신을 자체 교재로 가르칩니다.",
    address: "부산광역시 강서구 명지국제8로 271, 8층",
    regNo: "제3155호",
    /* 2026-12-18 명지분원: 교습비등 게시표(2025년 11월 13일 현재) 그대로 — '시간 · 교습비' 칸에 표로 나옴 */
    feeTable: {
      asOf: "2025년 11월 13일 현재",
      rows: [
        ["국어", "국어A", 1200, "18만"], ["국어", "국어B", 720, "10만"], ["국어", "국어C", 1440, "23만"],
        ["국어", "국어D", 720, "12만"], ["국어", "국어E", 1440, "35만"], ["국어", "국어F", 1440, "30만"],
        ["국어", "국어G", 720, "15만"], ["국어", "국어H", 720, "10만"], ["국어", "국어I", 1200, "15만"],
        ["논술", "논술(입시)", 2160, "48만"],
      ],
    },
    /* 수업 운영 칸: 본수업 문구 바꿈, 개설 시간 줄은 뺌 (null = 빼기) */
    schedule: { "본수업": "주중, 토, 일 중 선택", "개설 시간": null },
    /* 학년별 과정 오른쪽 칸: 교습비 줄은 빼고 본수업만 */
    /* 자주 묻는 질문: 공통 질문 중 명지분원만 답을 바꿈 (2026-12-18) */
    faqOverride: {
      "수업은 언제 하나요?": { short: "주중, 주말 토, 일에 본수업과 주중 클리닉 수업이 진행됩니다.", long: "" },
      "교습비는 얼마인가요?": { short: "교습비등 게시표(2025년 11월 13일 현재) 그대로입니다.",
        long: "국어A 월 1,200분 18만 원 · 국어B 월 720분 10만 원 · 국어C 월 1,440분 23만 원 · 국어D 월 720분 12만 원 · 국어E 월 1,440분 35만 원 · 국어F 월 1,440분 30만 원 · 국어G 월 720분 15만 원 · 국어H 월 720분 10만 원 · 국어I 월 1,200분 15만 원 · 논술(입시) 월 2,160분 48만 원" },
    },
    divisionSide: { hideFee: true, lesson: { elem: "주중, 주말 선택", mid: "토·일 중 선택", high: "토·일 중 선택" } },
    place: "https://naver.me/5OlcDngS",
    phones: [
      { label: "초중고 상담", number: "051-207-3578", for: ["elem", "mid", "high"] },
    ],
    divisions: [
      { id: "elem", name: "초등부", course: "elem", floor: "8층" },
      { id: "mid", name: "중등부", course: "mid", floor: "8층" },
      { id: "high", name: "고등부", course: "high", floor: "8층" },
    ],
    schools: {
      high: [
        { name: "부산남고", url: "https://dokdaejjang.kr/school/busannamgo/" },
        { name: "명호고", url: "https://dokdaejjang.kr/school/myeonghogo/" },   // 2026-12-13 분석 페이지 추가
        { name: "경일고", url: "https://dokdaejjang.kr/school/gyeongilgo/" },
      ],
      mid: [
        { name: "학장중" },
        { name: "명지중", url: "https://dokdaejjang.kr/school/myeongjijung/" },
        { name: "경일중", url: "https://dokdaejjang.kr/school/gyeongiljung/" },
        { name: "가락중", url: "https://dokdaejjang.kr/school/garakjung/" },
        { name: "명호중", url: "https://dokdaejjang.kr/school/myeonghojung/" },
        { name: "하남중" },
        { name: "부산국제중", url: "https://dokdaejjang.kr/school/busangukjejung-myeongji/" },   // 2026-11-29 새로 추가
        { name: "김해서중", url: "https://dokdaejjang.kr/school/gimhaeseojung/" },   // 2026-12-09 새로 추가
      ],
    },
    /* 학년별 시간표 — 칸에 "중2 · 사직중" 처럼 반 이름을 적으세요. 비어 있으면 '원장님 확인 필요' 자리로 보입니다. */
    timetable: {
      days: ["토", "일"],
      times: ["10:00", "13:30", "16:30", "20:00"],
      cells: {               // [예시] — 실제 반 배정으로 바꾸세요
        "토 10:00": "[예시] 초4 · 초5", "토 13:30": "[예시] 중1", "토 16:30": "[예시] 중2", "토 20:00": "[예시] 고1",
        "일 10:00": "[예시] 초6", "일 13:30": "[예시] 중3", "일 16:30": "[예시] 고2", "일 20:00": "[예시] 고3",
      },
    },
    kakao: "",               // 지점 카카오톡 채널 주소 (비우면 본원 채널 사용)
    hours: "수~금 15:00부터, 토 · 일 10:00부터 (월 · 화 휴무)",
    heroImg: "assets/img/photos/myeongji-exterior.webp",   // 지점 첫 화면 사진 (시안용)
    photos: [
      { caption: "명지분원 건물 외관", img: "assets/img/photos/myeongji-exterior.webp" },
      { caption: "안내 데스크", img: "assets/img/photos/myeongji-desk.webp" },
      { caption: "강의실 복도와 도서관", img: "assets/img/photos/myeongji-hall-library.webp" },
      { caption: "상담실과 도서관", img: "assets/img/photos/myeongji-counsel-library.webp" },
      { caption: "학부모 설명회", img: "assets/img/photos/myeongji-seminar.webp" },
    ],
    faq: [
      { q: "명지분원은 어디에 있나요?", a: "부산광역시 강서구 명지국제8로 271, 8층에 있습니다. 초등부터 고등까지 국어와 논술을 가르치며, 상담 전화는 051-207-3578입니다." },
      { q: "명지분원에는 어느 학교 내신반이 있나요?", a: "고등부는 부산남고, 명호고, 경일고, 중등부는 학장중, 명지중, 경일중, 가락중, 명호중, 하남중 내신반을 시험 기간에 별도 시간표로 운영합니다." },
    ],
  },
};

/* 지점 하위 페이지 (공개 주소 /sajik/schools/ 처럼 지점 주소 아래에 생김)
   id → 파일 sajik-schools.html · 주소 /sajik/schools/ · sections = 그 페이지에 넣을 지점 페이지 섹션 */
window.BRANCH_PAGES = [
  { id: "courses",  name: "학년별 과정",   sections: ["info", "divisions"], lead: "초등부 · 중등부 · 고등부 수업과 교습비, 학년별 상담 번호를 안내합니다." },
  { id: "schools",  name: "학교별 내신반", sections: ["schools"],           lead: "학교별 내신반과 기출 분석입니다. 시험 기간에는 학교별 시간표로 따로 운영합니다." },
  { id: "fees",     name: "시간표 · 교습비", sections: ["fees"],            lead: "본수업 시간표, 클리닉, 교습비와 학원 등록번호를 안내합니다." },
  { id: "notice",   name: "소식",          sections: ["news"],              lead: "지점 개강 · 모집 · 설명회 소식과 블로그 최신 글입니다." },
  { id: "location", name: "오시는 길",     sections: ["location", "space"], lead: "주소, 상담 전화, 네이버 지도 길찾기와 학원 공간 사진입니다." },
];
