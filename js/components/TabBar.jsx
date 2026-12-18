// 하단 메뉴 (Figma "공통 / 하단 메뉴")
const TABS = [
  { id: "home",      label: "홈",        Icon: IconTabHome },
  { id: "buildings", label: "건물내부도", Icon: IconTabBuilding },
  { id: "favorites", label: "즐겨찾기",   Icon: IconTabStar },
  { id: "mypage",    label: "마이페이지", Icon: IconTabPerson },
];

// 위에 떠 있는 화면이 어느 탭에 속하는지 (그 탭을 파랗게 표시)
// 예: 지도에서 "내부도 보기"로 들어간 층별 내부도 → 건물내부도 탭
const SCREEN_TAB = {
  floor: "buildings",
  search: "home",
  history: "mypage",
  settings: "mypage",
  alerts: "mypage",
  contact: "mypage",
  appinfo: "mypage",
};

function TabBar() {
  const { tab, stack, nav } = useApp();
  const top = stack[stack.length - 1];
  const current = (top && SCREEN_TAB[top.name]) || tab;
  return (
    <nav className="tabbar">
      {TABS.map(({ id, label, Icon }) => {
        const active = current === id;
        return (
          <button
            key={id}
            className={"tab" + (active ? " active" : "")}
            onClick={() => nav.goTab(id)}
            aria-current={active ? "page" : undefined}
          >
            <Icon filled={active} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
