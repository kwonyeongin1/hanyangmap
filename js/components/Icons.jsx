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

// ---- 하단 탭 ----
function IconHome({ filled }) {
  return (
    <Svg>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9v11h5v-6h4v6h5V9" fill={filled ? "currentColor" : "none"} fillOpacity={filled ? 0.12 : 0} />
    </Svg>
  );
}
function IconBuilding({ filled }) {
  return (
    <Svg>
      <path d="M3 21h18" />
      <path d="M4 9 12 4l8 5" />
      <path d="M5 9h14v12H5z" fill={filled ? "currentColor" : "none"} fillOpacity={filled ? 0.12 : 0} />
      <path d="M9 13v4M12 13v4M15 13v4" />
    </Svg>
  );
}
function IconStar({ filled, size = 24, solid }) {
  return (
    <Svg size={size}>
      <path
        d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"
        fill={solid ? "currentColor" : filled ? "currentColor" : "none"}
        fillOpacity={solid ? 1 : filled ? 0.12 : 0}
      />
    </Svg>
  );
}
function IconPerson({ filled }) {
  return (
    <Svg>
      <circle cx="12" cy="8" r="4" fill={filled ? "currentColor" : "none"} fillOpacity={filled ? 0.12 : 0} />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </Svg>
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
