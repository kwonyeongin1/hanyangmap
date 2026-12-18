// 아이콘 모음 (선 아이콘, 색은 currentColor를 따라감)
const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

// 주의: Babel standalone은 파일마다 따로 변환해서, 객체 나머지 문법({ a, ...rest })을 쓰면
// 파일끼리 보조 변수 이름(_excluded)이 겹쳐 오류가 나요. 그래서 props를 통째로 받아 씀.
function Svg(props) {
  const size = props.size || 24;
  return (
    <svg {...iconProps} {...props} size={undefined} width={size} height={size}>
      {props.children}
    </svg>
  );
}

// ---- 하단 탭 ---- (선택된 탭은 안을 채우지 않고 선 색만 파랑으로 — 색은 TabBar가 정해요)
function IconHome({ filled }) {
  return (
    <Svg>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9v11h5v-6h4v6h5V9" />
    </Svg>
  );
}
function IconBuilding({ filled }) {
  return (
    <Svg>
      <path d="M3 21h18" />
      <path d="M4 9 12 4l8 5" />
      <path d="M5 9h14v12H5z" />
      <path d="M9 13v4M12 13v4M15 13v4" />
    </Svg>
  );
}
// 즐겨찾기 별 (Figma "공통 / 상태 아이콘 / 즐겨찾기" 둥근 별) — solid면 안을 채움
function IconStar({ filled, size = 24, solid }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill={solid ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3.5L17.2667 10.2667L24.7333 11.3167L19.3667 16.5667L20.65 23.9167L14 20.4167L7.35 23.9167L8.63333 16.5667L3.26667 11.3167L10.7333 10.2667L14 3.5Z" />
    </svg>
  );
}
function IconPerson({ filled }) {
  return (
    <Svg>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </Svg>
  );
}
// 하단 탭 전용 아이콘 4개 (Figma "하냥맵 · 마이페이지 개편안" › 하단 메뉴, 2026-12-18)
// 색은 currentColor라서 선택되면 TabBar 글자색(파랑)을 따라가요. 
function IconTabHome() {
  return (
    <svg className="fig22" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.75 9.625L11 2.75L19.25 9.625M4.58333 8.70833V19.25H9.16667V13.75H12.8333V19.25H17.4167V8.70833" />
    </svg>
  );
}
function IconTabBuilding() {
  return (
    <svg className="fig22" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.75 19.25H19.25M4.58333 19.25V7.33333H17.4167V19.25M2.75 7.33333L11 2.75L19.25 7.33333M8.25 19.25V14.6667H13.75V19.25M8.25 10.0833H8.25917M13.75 10.0833H13.7592" />
    </svg>
  );
}
function IconTabStar() {
  return (
    <svg className="fig22" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 2.75L13.5667 8.21802L19.25 9.0814L15.125 13.3023L16.1333 19.25L11 16.468L5.86667 19.25L6.875 13.3023L2.75 9.0814L8.43333 8.21802L11 2.75Z" />
    </svg>
  );
}
function IconTabPerson() {
  return (
    <svg className="fig26" width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M16.5 8.2C16.5 10.133 14.933 11.7 13 11.7C11.067 11.7 9.5 10.133 9.5 8.2C9.5 6.267 11.067 4.7 13 4.7C14.933 4.7 16.5 6.267 16.5 8.2Z" />
      <path d="M5.7 21C6 16.9 8.8 14.5 13 14.5C17.2 14.5 20 16.9 20.3 21" strokeLinecap="round" />
    </svg>
  );
}

// ---- 즐겨찾기 분류 아이콘 (Figma "즐겨찾기 / 분류 아이콘", 21px) ----
function IconFavBuilding({ size = 21 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 21 21" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.625 18.375H18.375M4.375 18.375V7H16.625V18.375M2.625 7L10.5 2.625L18.375 7M7.875 18.375V14H13.125V18.375M7.875 9.625H7.88375M13.125 9.625H13.1338" />
    </svg>
  );
}
// 강의실: 덮은 책 (Figma "1000" 화면 · 즐겨찾기 / 분류 아이콘 / 강의실)
function IconFavBook() {
  return (
    <svg width="21" height="21" viewBox="-2.675 -1.8 21 21" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0.825085 15.2625C0.825085 14.6823 1.05555 14.1259 1.46579 13.7157C1.87603 13.3055 2.43242 13.075 3.01259 13.075H14.8251V0.825H3.01259C2.43242 0.825 1.87603 1.05547 1.46579 1.4657C1.05555 1.87594 0.825085 2.43234 0.825085 3.0125V15.2625Z" />
      <path d="M0.825 15.2628C0.825 15.843 1.05547 16.3994 1.4657 16.8096C1.87594 17.2199 2.43234 17.4503 3.0125 17.4503H14.825V13.0753" />
    </svg>
  );
}
function IconFavCalendar() {
  return (
    <svg width="21" height="21" viewBox="-1.8 -1.8 21 21" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.575 2.575H14.825C15.7915 2.575 16.575 3.3585 16.575 4.325V14.825C16.575 15.7915 15.7915 16.575 14.825 16.575H2.575C1.6085 16.575 0.825 15.7915 0.825 14.825V4.325C0.825 3.3585 1.6085 2.575 2.575 2.575Z" />
      <path d="M12.2 0.825V4.325M5.2 0.825V4.325M0.825 6.95H16.575" />
    </svg>
  );
}
// 목록 오른쪽 작은 화살표 (Figma "즐겨찾기 / 행 보기")
function IconRowChevron() {
  return (
    <svg width="6" height="10.5" viewBox="0 0 6 10.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0.75 9.75L5.25 5.25L0.75 0.75" />
    </svg>
  );
}
// 마이페이지 (Figma "07 · 마이페이지") — 머리글 종, 알림 설정 카드의 큰 종
function IconMyBell() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 10C6 8.4087 6.63214 6.88258 7.75736 5.75736C8.88258 4.63214 10.4087 4 12 4C13.5913 4 15.1174 4.63214 16.2426 5.75736C17.3679 6.88258 18 8.4087 18 10V14.1C18 15.2 18.5 16.3 19.2 17.2L19.9 18H4.1L4.8 17.2C5.5 16.3 6 15.2 6 14.1V10Z" />
      <path d="M10 20H14" />
    </svg>
  );
}
function IconAlertBell() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 10.5C7 8.64348 7.7375 6.86301 9.05025 5.55025C10.363 4.2375 12.1435 3.5 14 3.5C15.8565 3.5 17.637 4.2375 18.9497 5.55025C20.2625 6.86301 21 8.64348 21 10.5V17.5L23.3333 21H4.66667L7 17.5V10.5Z" />
      <path d="M11.6667 24.5H16.3333" />
    </svg>
  );
}

// ---- 공통 ----
function IconSearch({ size = 20 }) {
  return (
    <Svg size={size} strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </Svg>
  );
}
function IconBack() {
  return <Svg strokeWidth="2.2"><path d="M15 5 8 12l7 7" /></Svg>;
}
function IconClose({ size = 18 }) {
  return <Svg size={size} strokeWidth="2"><path d="M6 6l12 12M18 6 6 18" /></Svg>;
}
function IconChevron({ size = 18 }) {
  return <Svg size={size} strokeWidth="2"><path d="m9 6 6 6-6 6" /></Svg>;
}
function IconPin({ size = 22 }) {
  return (
    <Svg size={size}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </Svg>
  );
}
function IconClock({ size = 18 }) {
  return <Svg size={size}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>;
}
function IconPlus({ size = 18 }) {
  return <Svg size={size} strokeWidth="2.2"><path d="M12 5v14M5 12h14" /></Svg>;
}
function IconMinusCircle({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" fill="#EF4444" />
      <path d="M7.5 12h9" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
function IconCalendar({ size = 18 }) {
  return <Svg size={size}><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></Svg>;
}
function IconWalk({ size = 16 }) {
  return (
    <Svg size={size}>
      <circle cx="13" cy="4.5" r="1.8" />
      <path d="m9 21 2.5-7 2.5 2.5V21M8 12l2-4.5 4 1 2 3.5M10.5 7.5 9 11" />
    </Svg>
  );
}
function IconLocate({ size = 22 }) {
  return (
    <Svg size={size} strokeWidth="2">
      <circle cx="12" cy="12" r="6.5" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </Svg>
  );
}
function IconExpand({ size = 16 }) {
  return <Svg size={size} strokeWidth="2"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></Svg>;
}
function IconBell({ size = 24 }) {
  return (
    <Svg size={size}>
      <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </Svg>
  );
}
function IconGear({ size = 24 }) {
  return (
    <Svg size={size}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </Svg>
  );
}

// ---- 수업 종류 아이콘: 교양 = 책(초록), 전공 = 학사모(파랑) ----
function IconBook({ size = 24 }) {
  return (
    <Svg size={size} strokeWidth="2">
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" />
      <path d="M12 6.5v13" />
    </Svg>
  );
}
function IconCap({ size = 24 }) {
  return (
    <Svg size={size} strokeWidth="2">
      <path d="m2.5 9.5 9.5-4.5 9.5 4.5-9.5 4.5z" />
      <path d="M6.5 11.5v4.5c1.5 1.5 3.5 2.2 5.5 2.2s4-.7 5.5-2.2v-4.5" />
      <path d="M21.5 9.5v5" />
    </Svg>
  );
}

function ClassTypeIcon({ type, size = 44 }) {
  const general = type === "general";
  return (
    <span className={"class-icon " + (general ? "general" : "major")} style={{ width: size, height: size }}>
      {general ? <IconBook size={size * 0.55} /> : <IconCap size={size * 0.55} />}
    </span>
  );
}

// 지도에서 보기 (지도 + 핀) — 내부도 화면 제목 옆
function IconMapView({ size = 24 }) {
  return (
    <Svg size={size} strokeWidth="1.9">
      <path d="M12 18.5l-3-1.5-6 3V7l6-3 6 3 6-3v7.5" />
      <path d="M9 4v13M15 7v5.5" />
      <path d="M21.12 20.12a3 3 0 1 0-4.24 0c.42.42 1.13 1.05 2.12 1.88 1.05-.89 1.76-1.52 2.12-1.88z" />
      <path d="M19 18v.01" />
    </Svg>
  );
}
