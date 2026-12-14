// 학교 행사 테이블 (Figma "04 · 학교 행사 및 카드뉴스" 기준)
// - 행사 장소는 4개 건물 밖(광장, 부스)이라 roomId 대신 place + lat/lng(카카오 장소 검색: 민주광장, 쪽문)로 연결
// - cards: 카드뉴스 이미지 (순서대로 넘겨보기)
// - category: 행사 종류 (EVENT_CATEGORIES) → 지도 핀 색
// - tint: 즐겨찾기 달력 아이콘 색 (bar = 위 띠, bg = 바탕) — Figma 즐겨찾기 화면 기준
// 행사 종류별 핀 색 (Figma "04 · 학교 행사" 색 규칙)
const EVENT_CATEGORIES = {
  festival: { label: "축제", color: "#EF4444" },          // 봄축, 가을축, ~인의 밤 등 교내 축제
  club:     { label: "동아리 가두모집", color: "#F97316" },
  edu:      { label: "교육", color: "#22C55E" },            // 전공페스티벌, 커리어페스티벌, 초청 강연 등
  snack:    { label: "간식 행사", color: "#3B82F6" },
  etc:      { label: "기타", color: "#A855F7" },            // 추석귀향버스, 라이온스타 팀원 모집 등
};

// 행사 → 핀 색 (종류가 없거나 모르는 값이면 "기타" 색)
function eventColor(e) {
  return (EVENT_CATEGORIES[e && e.category] || EVENT_CATEGORIES.etc).color;
}

const EVENTS = [
  {
    id: "e1", category: "snack", tint: { bar: "#1E5BD6", bg: "#EAF1FF" },
    title: "2026 2학기 중간고사 간식사업",
    host: "총학생회 ACT 복지사업국",
    when: "10.14(수) 13:00–15:00",
    place: "학생복지관 앞 민주광장",
    lat: 37.298118, lng: 126.834903, coordsVerified: true,
    summary: "시험기간 학우들을 응원하는 간식사업이에요. 서브웨이 치킨 슬라이스·이탈리안 비엠티 15cm 세트를 각 125세트씩 선착순으로 나눠줘요. 총학생회비 납부자 대상이고, 실물/모바일 학생증을 지참해야 해요.",
    cards: ["e1_1", "e1_2", "e1_3", "e1_4", "e1_5", "e1_6"].map((n) => `assets/events/${n}.jpg`),
  },
  {
    id: "e2", category: "etc", tint: { bar: "#8457B9", bg: "#F1EAFC" },
    title: "라이온스타 · 창업 팀원 찾기",
    host: "창업교육센터 라이온스타",
    when: "10.27(화)–28(수) 12:00–16:00",
    place: "쪽문 앞 마켓 Accelerate 부스",
    lat: 37.299117, lng: 126.83838, coordsVerified: true,
    summary: "부스 게시판에 포스트잇을 적어 붙이면 과일모찌를 줘요 (하루 150개 한정). 11월 마지막 주 네트워킹 행사도 현장에서 구글폼으로 신청할 수 있어요.",
    cards: ["assets/events/e2_1.jpg"],
  },
  {
    id: "e3", category: "festival", tint: { bar: "#EF4444", bg: "#FDECEC" },
    title: "2026 LIONS칼리지 자유인의 밤",
    host: "LIONS칼리지 학생회 EAR:US",
    when: "10.30(금) 16:00–21:00",
    place: "민주광장",
    lat: 37.298118, lng: 126.834903, coordsVerified: true,
    summary: "함께한 1년을 마무리하는 시상식이에요. 드레스코드는 BLACK & GOLD 또는 BLACK & RED예요.",
    cards: ["e3_1", "e3_2", "e3_3", "e3_4", "e3_5"].map((n) => `assets/events/${n}.jpg`),
  },
];
