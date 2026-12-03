/* 상담 신청서 선택지 — 화면(js/components/consult.js)과 접수 서버(api/consult.js)가 이 파일 하나를 함께 씁니다.
   value 는 관리프로그램 DB에 저장되는 값입니다. 화면 글자(label)만 바꾸는 것은 괜찮지만,
   value 를 바꾸거나 항목을 더하려면 관리프로그램 쪽 허용 값을 먼저 맞춰야 신청이 들어갑니다.
   바꾼 뒤에는 node tools/test-consult.js 로 확인하세요. */
(function (root, options) {
  if (typeof module === "object" && module.exports) module.exports = options;
  else root.CONSULT_OPTIONS = options;
})(typeof self !== "undefined" ? self : this, {
  grades: [
    { value: "초등", level: "elem" },
    { value: "중1·2", level: "mid" },
    { value: "중3", level: "mid" },
    { value: "고1", level: "high" },
    { value: "고2", level: "high" },
    { value: "고3·N수", level: "high" },
  ],
  courses: [
    { value: "독서논술" },
    { value: "내신 대비" },
    { value: "수능 국어" },
    { value: "특강 · 설명회" },
    { value: "잘 모르겠어요" },
  ],
  times: [
    { label: "상관없음", value: "상관없음" },
    { label: "오후 (15–18시)", value: "오후(15–18시)" },
    { label: "저녁 (18–21시)", value: "저녁(18–21시)" },
    { label: "주말", value: "주말" },
  ],
});
