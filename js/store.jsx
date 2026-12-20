// 앱 전체 상태: 시간표, 즐겨찾기, 화면 이동, 토스트 메시지
// localStorage에 저장해서 새로고침해도 유지돼요. (저장이 막힌 환경이면 그냥 기본값으로 동작)
// ── 휴대폰 뒤로가기 ───────────────────────────────────────────
// 이 앱은 한 페이지라서 그냥 두면 휴대폰 뒤로가기 = 앱을 나가요.
// 그래서 "닫을 수 있는 것"(이동한 화면, 시트, 팝업, 크게 보기…)이 열려 있는 동안
// 브라우저 기록에 한 칸(guard)을 깔아 두고, 뒤로가기가 오면 가장 나중에 열린 것 하나만 닫아요.
//  - 각 화면/시트는 useBackHandler(열려있음, 닫는함수) 로 등록
//  - 다 닫혀서 홈 첫 화면이 되면 guard를 치워서 → 다음 뒤로가기는 앱을 나가요
const BackStack = { list: [], seq: 0, guard: false, ignore: 0, timer: null };

function syncBackGuard() {
  clearTimeout(BackStack.timer);
  // 한 번의 동작으로 닫고 여는 게 같이 일어나도 한 번만 맞추도록 살짝 미뤄요
  BackStack.timer = setTimeout(() => {
    if (BackStack.ignore > 0) return;          // 우리가 부른 history.back()이 아직 처리 중
    const need = BackStack.list.length > 0;
    if (need && !BackStack.guard) {
      history.pushState({ hanyangmap: true }, "");
      BackStack.guard = true;
    } else if (!need && BackStack.guard) {     // 앱 안의 ← 버튼으로 다 닫았으면 깔아둔 칸도 치움
      BackStack.guard = false;
      BackStack.ignore++;
      history.back();
    }
  }, 0);
}

window.addEventListener("popstate", () => {
  if (BackStack.ignore > 0) { BackStack.ignore--; syncBackGuard(); return; }
  BackStack.guard = false;                     // 깔아둔 칸이 방금 빠졌어요
  const top = BackStack.list.reduce((a, h) => (!a || h.seq > a.seq ? h : a), null);
  if (top) top.run();
  syncBackGuard();                             // 아직 닫을 게 남았으면 다시 깔아요
});

function useBackHandler(active, onBack) {
  const fnRef = React.useRef(onBack);
  fnRef.current = onBack;
  React.useEffect(() => {
    if (!active) return;
    const h = { seq: ++BackStack.seq, run: () => fnRef.current() };
    BackStack.list.push(h);
    syncBackGuard();
    return () => {
      BackStack.list = BackStack.list.filter((x) => x !== h);
      syncBackGuard();
    };
  }, [active]);
}

const STORAGE_KEYS = {
  classes: "hanyangmap.classes.v2",   // v2: 기본 시간표를 비움 (예전 v1 저장값은 안 씀)
  favs: "hanyangmap.favs.v1",
  history: "hanyangmap.history.v1",
  settings: "hanyangmap.settings.v1",
  alerts: "hanyangmap.alerts.v1",
  searches: "hanyangmap.searches.v1",   // 최근 본 결과 이름 (검색 화면 아래 목록)
  typed: "hanyangmap.typed.v1",         // 내가 친 검색어 그대로 (검색 화면 위 동그란 버튼)
};

// 예시 길찾기 이력 (Figma "마이페이지 · 최근 길찾기" 예시와 같은 순서) — 설정 > 예시 데이터 불러오기
// kind: "campus"(건물, id=동 번호) | "event"(행사, id=행사 id), roomId: 강의실, note: 아래 작은 글씨
const SAMPLE_HISTORY = [
  { kind: "campus", id: "317", roomId: "fusion-303", note: "모바일앱개발" },
  { kind: "campus", id: "202", roomId: "sol-415", note: "데이터사이언스의이해" },
  { kind: "campus", id: "206", roomId: "conf-101", note: "학술영어" },
  { kind: "campus", id: "202", roomId: "sol-414", note: "미디어윤리와리터러시" },
  { kind: "campus", id: "110", roomId: "design-206-1", note: "디자인공학드로잉&3D실습2" },
].map((h, i) => ({ ...h, key: `${h.kind}-${h.id}-${h.roomId || ""}`, at: 1 - i }));

const DEFAULT_SETTINGS = { classAlert: true, eventAlert: true, classAlertMin: 10, notifAllowed: true, geoAllowed: true };

// 예시 즐겨찾기 — 설정 > 예시 데이터 불러오기
const SAMPLE_FAVS = {
  buildings: ["202", "317"],          // 동 번호
  rooms: ["fusion-303", "sol-415"],   // ROOMS id
  events: ["e1", "e2"],               // EVENTS id
};

// 처음 켰을 때·초기화했을 때: 즐겨찾기와 길찾기 이력은 비어 있어요
const DEFAULT_FAVS = { buildings: [], rooms: [], events: [] };
const DEFAULT_HISTORY = [];

function readStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function usePersisted(key, fallback) {
  const [value, setValue] = React.useState(() => readStored(key, fallback));
  React.useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 저장 불가 환경 */ }
  }, [key, value]);
  return [value, setValue];
}

const AppCtx = React.createContext(null);
function useApp() {
  return React.useContext(AppCtx);
}

function AppProvider({ children }) {
  const [classes, setClasses] = usePersisted(STORAGE_KEYS.classes, DEFAULT_CLASSES);
  const [favs, setFavs] = usePersisted(STORAGE_KEYS.favs, DEFAULT_FAVS);
  const [history, setHistory] = usePersisted(STORAGE_KEYS.history, DEFAULT_HISTORY);
  const [settings, setSettings] = usePersisted(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
  const [alerts, setAlerts] = usePersisted(STORAGE_KEYS.alerts, []); // 도착한 알림 목록
  const [searches, setSearches] = usePersisted(STORAGE_KEYS.searches, []); // 최근 본 결과 (최신이 앞)
  const [typed, setTyped] = usePersisted(STORAGE_KEYS.typed, []);          // 친 검색어 그대로 (최신이 앞)
  function addTyped(text) {
    const t = text.trim();
    if (!t) return;
    setTyped((list) => [t, ...list.filter((x) => x !== t)].slice(0, 8)); // 최대 8개
  }

  // 최근 검색어: 같은 말은 맨 앞으로 올리고 최대 10개까지
  function addSearch(text) {
    const t = text.trim();
    if (!t) return;
    setSearches((list) => [t, ...list.filter((x) => x !== t)].slice(0, 10));
  }
  function removeSearch(text) { setSearches((list) => list.filter((x) => x !== text)); }
  function clearSearches() { setSearches([]); }

  // 길찾기 이력: 길찾기 화면을 열 때마다 맨 위에 기록 (같은 장소는 하나만)
  function addHistory(item) {
    const key = `${item.kind}-${item.id}-${item.roomId || ""}`;
    setHistory((list) => [{ ...item, key, at: Date.now() }, ...list.filter((h) => h.key !== key)].slice(0, 30));
  }
  function clearHistory() {
    setHistory([]);
  }
  function removeHistory(key) {
    setHistory((list) => list.filter((h) => h.key !== key));
  }
  function setSetting(name, value) {
    setSettings((s) => ({ ...s, [name]: value }));
  }
  function pushAlert(alert) {
    setAlerts((list) => (list.some((a) => a.key === alert.key) ? list : [{ ...alert, at: Date.now() }, ...list].slice(0, 50)));
  }

  // 화면 이동: 탭 + 그 위에 쌓이는 화면들(stack)
  const [tab, setTab] = React.useState("home");
  const [stack, setStack] = React.useState([]);
  const nav = {
    push: (name, props = {}) => setStack((s) => [...s, { name, props }]),
    pop: () => setStack((s) => s.slice(0, -1)),
    replace: (name, props = {}) => setStack((s) => [...s.slice(0, -1), { name, props }]),
    goTab: (t) => { setTab(t); setStack([]); setRoute(null); },
  };

  // 길찾기: 새 화면을 띄우지 않고 "홈 지도"를 길찾기 모드로 바꿔요 (지도가 끊기지 않게)
  //  route = { kind, id, roomId?, classTitle?, at, back: { tab, stack } }
  //  back: 길찾기를 시작한 화면 → 뒤로가기(endRoute)로 그대로 돌아가요
  const [route, setRoute] = React.useState(null);
  function startRoute({ kind, id, roomId, classTitle }) {
    const t = DB.target(kind, id);
    if (!t) { toast("아직 위치 정보가 없는 곳이에요"); return; }
    const room = roomId && DB.room(roomId);
    addHistory({   // 마이페이지 "최근 길찾기"
      kind, id, roomId: roomId || null,
      note: kind === "event" ? DB.event(id).when : room ? room.name : t.sub, // 시간표 과목명 말고 장소 정보
    });
    setRoute({ kind, id, roomId: roomId || null, classTitle: classTitle || null, at: Date.now(), back: { tab, stack } });
    setTab("home");
    setStack([]);
  }
  function endRoute() {
    const back = route && route.back;
    setRoute(null);
    if (back) { setTab(back.tab); setStack(back.stack); }
  }

  // 홈 지도에서 특정 장소를 선택해서 보여주기 (건물 목록·검색·즐겨찾기 → 지도)
  const [mapFocus, setMapFocus] = React.useState(null); // { kind: "campus"|"event", id, roomId?, at }
  function showOnMap(kind, id, roomId) {
    setMapFocus({ kind, id, roomId: roomId || null, at: Date.now() });
    nav.goTab("home");
  }

  // 토스트
  const [toastMsg, setToastMsg] = React.useState(null);
  const toastTimer = React.useRef(null);
  function toast(msg) {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2200);
  }

  // 즐겨찾기
  const isFav = (kind, id) => favs[kind].includes(id);
  function toggleFav(kind, id) {
    const on = isFav(kind, id);
    setFavs((f) => ({ ...f, [kind]: on ? f[kind].filter((x) => x !== id) : [...f[kind], id] }));
    toast(on ? "즐겨찾기 목록에서 지웠어요" : "즐겨찾기 목록에 추가했어요");
  }

  // 시간표
  function saveClass(cls) {
    setClasses((list) => {
      const exists = list.some((c) => c.id === cls.id);
      return exists ? list.map((c) => (c.id === cls.id ? cls : c)) : [...list, cls];
    });
  }
  function deleteClass(id) {
    setClasses((list) => list.filter((c) => c.id !== id));
  }

  // 설정 > 예시 데이터 불러오기: 시간표·즐겨찾기·길찾기 이력을 예시로 바꿔요
  function loadSampleClasses() {
    setClasses(SAMPLE_CLASSES);
    setFavs(SAMPLE_FAVS);
    setHistory(SAMPLE_HISTORY);
    toast("예시 데이터를 불러왔어요");
  }

  function resetAll() {
    setClasses(DEFAULT_CLASSES);
    setFavs(DEFAULT_FAVS);
    setHistory(DEFAULT_HISTORY);
    setSettings(DEFAULT_SETTINGS);
    setAlerts([]);
    setSearches([]);
    setTyped([]);
    toast("처음 상태로 되돌렸어요");
  }

  const value = {
    classes, saveClass, deleteClass, loadSampleClasses,
    favs, isFav, toggleFav,
    history, addHistory, removeHistory, clearHistory,
    searches, addSearch, removeSearch, clearSearches,
    typed, addTyped,
    settings, setSetting,
    alerts, pushAlert, setAlerts,
    tab, stack, nav,
    mapFocus, showOnMap,
    route, startRoute, endRoute,
    toast, toastMsg,
    resetAll,
  };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
