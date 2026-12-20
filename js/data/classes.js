// 수업 테이블 (기본 시간표, Figma "지도 홈" 요일별 화면 기준)
// - roomId → ROOMS의 id와 연결 (건물·층·평면도 핀 위치를 거기서 가져옴)
// - type: "general" = 교양(초록 책 아이콘), "major" = 전공(파란 학사모 아이콘)
// - days: 0=월 1=화 2=수 3=목 4=금 (여러 요일 가능)
// 처음 시간표는 비어 있어요 (DEFAULT_CLASSES = []).
// SAMPLE_CLASSES는 예시 시간표 — 마이페이지 > 설정 > "예시 데이터 불러오기"를 누르면 들어가요.
// 앱에서 시간표를 편집하면 localStorage에 저장돼요.
const DEFAULT_CLASSES = [];
const SAMPLE_CLASSES = [
  { id: "c1", title: "모바일앱개발",            type: "major",   days: [0], start: "09:00", end: "12:00", roomId: "fusion-303" },
  { id: "c2", title: "학술영어",                type: "general", days: [1], start: "11:00", end: "13:00", roomId: "conf-101" },
  { id: "c3", title: "데이터사이언스의이해",     type: "major",   days: [1], start: "14:00", end: "17:00", roomId: "sol-415" },
  { id: "c4", title: "미디어윤리와리터러시",     type: "major",   days: [2], start: "09:00", end: "12:00", roomId: "sol-414" },
  { id: "c5", title: "디자인공학드로잉&3D실습2", type: "major",   days: [3], start: "09:00", end: "13:00", roomId: "design-206-1" },
  { id: "c6", title: "매스커뮤니케이션론",       type: "major",   days: [3], start: "14:00", end: "17:00", roomId: "sol-414" },
  { id: "c7", title: "온라인저널리즘",           type: "major",   days: [4], start: "11:00", end: "14:00", roomId: "sol-415" },
];

const DAY_NAMES = ["월", "화", "수", "목", "금"];
