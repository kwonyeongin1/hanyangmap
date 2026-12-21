// 앱 전체: 탭 화면 위에 이동한 화면(stack)을 겹쳐서 보여줌
const TAB_SCREENS = {
  home: HomeScreen,
  buildings: BuildingsScreen,
  favorites: FavoritesScreen,
  mypage: MyPageScreen,
};

const STACK_SCREENS = {
  search: SearchScreen,
  floor: FloorScreen,
  event: EventScreen,
  history: HistoryScreen,
  settings: SettingsScreen,
  alerts: AlertsScreen,
  contact: ContactScreen,
  appinfo: AppInfoScreen,
};

function Shell() {
  const { tab, stack, nav, route, endRoute } = useApp();
  useClassAlerts(); // 수업 시작 10분 전 알림
  useEventAlerts(); // 저장한 행사 전날·1시간 전 알림
  // 휴대폰 뒤로가기: 이동한 화면 → 한 칸 뒤로, 길찾기 → 길찾기 끝, 다른 탭 → 홈 탭
  useBackHandler(tab !== "home", () => nav.goTab("home"));
  useBackHandler(!!route, endRoute);
  useBackHandler(stack.length > 0, nav.pop);
  const [splash, setSplash] = React.useState(true);
  const top = stack[stack.length - 1];
  const TabScreen = TAB_SCREENS[tab];
  const Top = top && STACK_SCREENS[top.name];

  return (
    <div className="phone">
      <StatusBar />
      <main className="content">
        {/* 탭 화면은 계속 살려두고(스크롤·상태 유지) 위에 다른 화면을 덮음 */}
        {/* 홈(지도)은 항상 살려둬요 → 다른 탭에서 길찾기로 와도 지도를 새로 만들지 않아요 */}
        {/* 탭 화면은 나타날 때 살짝 페이드 (.tab-layer, style.css) — key={tab}이라 탭을 바꿀 때마다 새로 시작 */}
        <div className="layer tab-layer" hidden={!!Top || tab !== "home"}><HomeScreen /></div>
        {tab !== "home" && <div className="layer tab-layer" key={tab} hidden={!!Top}><TabScreen /></div>}
        {/* 위에 겹치는 화면(검색·내부도·행사·이력·설정·알림)도 열릴 때 같은 페이드 (.stack-layer) */}
        {Top && <div className="layer stack-layer" key={stack.length}><Top {...top.props} /></div>}
      </main>
      <TabBar />
      <Toast />
      {/* 스플래시가 떠 있는 동안 뒤에서 지도·데이터를 미리 불러와요 */}
      {splash && <Splash onDone={() => setSplash(false)} />}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
