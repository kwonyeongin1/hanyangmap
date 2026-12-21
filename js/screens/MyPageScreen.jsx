// 마이페이지 · 길찾기 이력 · 설정 · 알림 (Figma "07 · 마이페이지 및 설정")

// 길찾기 이력 한 줄: 장소 / 강의실 이름 · [⋯ 삭제] · [› 다시 길찾기]
function HistoryRow({ item, onMore }) {
  const { startRoute } = useApp();
  const room = item.roomId && DB.room(item.roomId);
  const t = DB.target(item.kind, item.id);
  if (!t) return null;
  const title = room ? DB.roomLabel(room) : t.name;
  // 아래 작은 글씨: 호실이면 강의실 이름(예: 소극장), 아니면 저장된 설명(103동, 행사 날짜 등) — 시간표 과목명은 안 써요
  const sub = room ? room.name : item.note;
  const go = () => startRoute({ kind: item.kind, id: item.id, roomId: item.roomId });
  return (
    <div className="history-row">
      {/* 건물 사진 44px (Figma "길찾기 이력 · 건물 사진 영역") */}
      <button className="history-photo" onClick={go} tabIndex={-1} aria-hidden="true">
        {t.photo ? <Img src={t.photo} /> : <span className="empty"><IconFavBuilding /></span>}
      </button>
      <button className="history-text" onClick={go}>
        <strong>{title}</strong>
        <span>{sub}</span>
      </button>
      <button className="icon-btn more" onClick={() => onMore(item)} aria-label={`${title} 더보기`}>⋯</button>
      <button className="icon-btn chev" onClick={go} aria-label={`${title} 길찾기`}><IconChevron /></button>
    </div>
  );
}

// 아래에서 올라오는 선택지 (Figma "길찾기 이력 · 장소 삭제 확인")
function ActionSheet({ actions, onClose }) {
  useBackHandler(true, onClose);
  const host = document.querySelector(".phone") || document.body;
  return ReactDOM.createPortal(
    <div className="sheet-backdrop action" onClick={onClose}>
      <div className="action-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="action-group">
          {actions.map((a) => (
            <button key={a.label} className={a.danger ? "danger" : ""} onClick={() => { a.onClick(); onClose(); }}>
              {a.label}
            </button>
          ))}
        </div>
        <button className="action-cancel" onClick={onClose}>취소</button>
      </div>
    </div>,
    host
  );
}

function useHistoryDelete() {
  const { removeHistory, toast } = useApp();
  const [target, setTarget] = React.useState(null);
  const sheet = target && (
    <ActionSheet
      onClose={() => setTarget(null)}
      actions={[{
        label: "이 장소의 지도 기록 삭제",
        danger: true,
        onClick: () => { removeHistory(target.key); toast("길찾기 기록을 지웠어요"); },
      }]}
    />
  );
  return { ask: setTarget, sheet };
}

function MyPageScreen() {
  const { history, nav, alerts } = useApp();
  const del = useHistoryDelete();
  const recent = history.slice(0, 3);
  const unread = alerts.filter((a) => !a.read).length;

  return (
    <div className="screen mypage my-home">
      {/* Figma "07 · 마이페이지 · 최근 길찾기": 왼쪽 큰 제목 + 오른쪽 종 (톱니바퀴는 예전에 빼기로 해서 안 넣음) */}
      <div className="fav-head my-head">
        <h1>마이페이지</h1>
        <button className="icon-btn" onClick={() => nav.push("alerts")} aria-label="알림">
          <IconMyBell />
          {unread > 0 && <span className="dot-badge" />}
        </button>
      </div>
      <div className="list-page my-list">
        <div className="my-section-row">
          <h2 className="my-section">최근 길찾기</h2>
          {history.length > 0 && (
            <button className="my-more" onClick={() => nav.push("history")}>전체 보기 <span>›</span></button>
          )}
        </div>
        {recent.length === 0 && <EmptyState>아직 길찾기 기록이 없어요</EmptyState>}
        {recent.length > 0 && (
          <div className="my-card history-card">
            {recent.map((h) => <HistoryRow key={h.key} item={h} onMore={del.ask} />)}
          </div>
        )}

        <h2 className="my-section">설정</h2>
        <div className="my-card my-menu">
          <MenuRow title="설정" onClick={() => nav.push("settings")} />
          <MenuRow title="문의하기" onClick={() => nav.push("contact")} />
          <MenuRow title="앱 정보" value={`버전 ${APP_VERSION}`} onClick={() => nav.push("appinfo")} />
        </div>
      </div>
      {del.sheet}
    </div>
  );
}

// 길찾기 이력 전체 (Figma "길찾기 이력 · 전체 목록")
function HistoryScreen() {
  const { history, nav, clearHistory, toast } = useApp();
  const del = useHistoryDelete();
  // "전체 삭제"는 검색 화면처럼 아래 선택지로 한 번 더 물어봐요
  const [askClear, setAskClear] = React.useState(false);
  return (
    <div className="screen mypage my-home">
      <Header title="길찾기 이력" onBack={nav.pop} />
      <div className="list-page my-list">
        {history.length === 0 && (
          <div className="empty-page-in">
            <EmptyCard
              icon={<IconClock size={28} />}
              title="아직 길찾기 기록이 없어요"
              desc={<>건물이나 강의실로 길찾기를 시작하면<br />최근 기록을 이곳에서 볼 수 있어요.</>}
              button="길찾기 시작하기"
              onClick={() => nav.replace("search")}
            />
          </div>
        )}
        {history.length > 0 && (
          <>
            <div className="recent-head history-head">
              <strong>최근 길찾기</strong>
              <button className="text-btn" onClick={() => setAskClear(true)}>전체 삭제</button>
            </div>
            <div className="my-card history-card">
              {history.map((h) => <HistoryRow key={h.key} item={h} onMore={del.ask} />)}
            </div>
          </>
        )}
      </div>
      {del.sheet}
      {askClear && (
        <ActionSheet
          onClose={() => setAskClear(false)}
          actions={[{ label: "길찾기 이력 전체 삭제", danger: true, onClick: () => { clearHistory(); toast("길찾기 이력을 지웠어요"); } }]}
        />
      )}
    </div>
  );
}

// 켜기/끄기 스위치
function Toggle({ on, onChange, label }) {
  return (
    <button className={"toggle" + (on ? " on" : "")} role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}>
      <span />
    </button>
  );
}

// 브라우저(휴대폰) 알림 권한: "granted" | "denied" | "default" | "unsupported"
// (알림 기능은 https 또는 localhost 주소에서만 쓸 수 있어요)
function notifPermission() {
  if (!("Notification" in window) || !window.isSecureContext) return "unsupported";
  return Notification.permission;
}

// 휴대폰 시스템 알림 띄우기
// 서비스 워커(sw.js)가 있으면 그걸로 (안드로이드 크롬은 이 방법만 돼요), 없으면 new Notification()
async function showSystemNotification(title, body) {
  if (notifPermission() !== "granted") return false;
  const opts = { body, icon: "assets/icon/app-icon.png", badge: "assets/icon/app-icon.png" };
  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) { await reg.showNotification(title, opts); return true; }
    }
    new Notification(title, opts);
    return true;
  } catch (e) {
    return false;
  }
}

// 시연용 테스트 알림 내용: 시간표에 수업이 있으면 그 수업으로, 없으면 예시 수업으로
function testAlertContent(classes) {
  const c = classes[0];
  if (c) {
    const room = DB.room(c.roomId);
    return { title: `${c.title} 수업이 곧 시작해요`, body: `${c.start} · ${room ? DB.roomLabel(room) : "강의실 미정"}` };
  }
  return { title: "모바일앱개발 수업이 곧 시작해요", body: "10:30 · 융합교육관 303호" };
}

// 가운데 확인 창 (Figma "공통 / 작업 확인창"): 제목, 설명, [취소][확인]
function ConfirmDialog({ title, desc, confirmLabel, onConfirm, onClose, cancelLabel = "취소", onCancel, primary }) {
  useBackHandler(true, onClose);
  const host = document.querySelector(".phone") || document.body;
  return ReactDOM.createPortal(
    <div className="sheet-backdrop confirm" onClick={onClose}>
      <div className="confirm-box" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <strong>{title}</strong>
        <p>{desc}</p>
        <div className="confirm-btns">
          <button className="confirm-cancel" onClick={() => { if (onCancel) onCancel(); onClose(); }}>{cancelLabel}</button>
          <button className={"confirm-ok" + (primary ? " primary" : "")} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
        </div>
      </div>
    </div>,
    host
  );
}

// 빈 상태 카드 (Figma "공통 / 빈 상태 안내")
function EmptyCard({ icon, title, desc, button, onClick }) {
  return (
    <div className="empty-card">
      <span className="empty-card-icon">{icon}</span>
      <strong>{title}</strong>
      <p>{desc}</p>
      {button && <button className="empty-card-btn" onClick={onClick}>{button}</button>}
    </div>
  );
}

// 휴대폰 종류 (권한 안내 문구를 다르게 보여 주려고)
function phoneKind() {
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "pc";
}
// 차단된 권한을 다시 켜는 방법 (웹은 휴대폰 설정 화면을 직접 열 수 없어서 안내만 해요)
function permGuide(what) {
  const k = phoneKind();
  if (k === "ios") return `아이폰 설정 → ${what === "알림" ? "알림" : "개인정보 보호 → 위치 서비스"} → 하냥맵(또는 Safari)에서 허용해 주세요`;
  if (k === "android") return `주소창 왼쪽 아이콘 → 권한 → ${what} → 허용으로 바꿔 주세요`;
  return `주소창의 자물쇠 → ${what} → 허용으로 바꿔 주세요`;
}

// 위치 권한 상태: "granted" | "denied" | "prompt" | "unsupported"
function useGeoPermission() {
  const [state, setState] = React.useState("prompt");
  React.useEffect(() => {
    if (!navigator.geolocation) { setState("unsupported"); return; }
    if (!navigator.permissions) return;
    let status;
    navigator.permissions.query({ name: "geolocation" }).then((st) => {
      status = st;
      setState(st.state);
      st.onchange = () => setState(st.state);
    }).catch(() => {});
    return () => { if (status) status.onchange = null; };
  }, []);
  return [state, setState];
}

const NOTIF_LABEL = { granted: "허용", denied: "허용 안 함", default: "설정 안 함", unsupported: "지원 안 됨" };
// 알림·위치 권한 상태는 같은 말로 보여줘요
const GEO_LABEL = { granted: "허용", denied: "허용 안 함", prompt: "설정 안 함", unsupported: "지원 안 됨" };
const ALERT_MINUTES = [5, 10, 15];

// 설정 메뉴 한 줄 (Figma "설정 / 메뉴 행"): 이름 ··· 상태 ›
function MenuRow({ title, value, onClick, disabled }) {
  return (
    <button className="menu-row" onClick={onClick} disabled={disabled}>
      <span className="menu-row-title">{title}</span>
      {value && <span className="menu-row-value">{value}</span>}
      <span className="menu-row-chev"><IconRowChevron /></span>
    </button>
  );
}

// 설정 (Figma "하냥맵 · 마이페이지 개편안" · 설정)
function SettingsScreen() {
  const { settings, setSetting, nav, toast, resetAll, loadSampleClasses, classes, pushAlert } = useApp();
  const [perm, setPerm] = React.useState(notifPermission);
  const [geo, setGeo] = useGeoPermission();
  const [testing, setTesting] = React.useState(false);
  const [askReset, setAskReset] = React.useState(false);
  const minutes = settings.classAlertMin || 10;

  async function askNotif() {
    if (perm !== "default") return perm;
    let p = perm;
    try { p = await Notification.requestPermission(); } catch (e) { /* 무시 */ }
    setPerm(p);
    return p;
  }
  async function change(name, value) {
    setSetting(name, value);
    // 알림을 켤 때 아직 권한을 안 물어봤으면 물어보기
    if (value) askNotif();
  }
  // 권한 줄을 누르면 "허용 / 허용 안 함"을 고르는 창이 떠요.
  //  - 허용: 앱에서 다시 쓰고, 브라우저가 아직 안 물어봤으면 브라우저 권한 창도 바로 떠요
  //          (이미 브라우저에서 "차단"했으면 브라우저가 창을 막아서 휴대폰 설정 안내를 보여줘요)
  //  - 허용 안 함: 앱에서 그 기능을 꺼요 (웹은 브라우저 권한 자체를 끌 수는 없어서 앱이 안 쓰게 해요)
  const [askPerm, setAskPerm] = React.useState(null); // "notif" | "geo"
  const notifOn = settings.notifAllowed !== false;
  const geoOn = settings.geoAllowed !== false;

  async function allowNotif() {
    setSetting("notifAllowed", true);
    if (perm === "unsupported") return toast(phoneKind() === "ios" ? "아이폰은 홈 화면에 추가한 하냥맵에서만 알림을 받을 수 있어요" : "https 주소에서만 알림을 받을 수 있어요");
    let p = perm;
    try { p = await Notification.requestPermission(); } catch (e) { /* 무시 */ }
    setPerm(p);
    if (p === "granted") toast("알림을 허용했어요");
    else if (p === "denied") toast(permGuide("알림"));
  }
  function denyNotif() {
    setSetting("notifAllowed", false);
    toast("알림을 껐어요. 휴대폰 알림을 보내지 않아요");
  }
  function allowGeo() {
    setSetting("geoAllowed", true);
    if (geo === "unsupported") return toast("이 브라우저는 위치를 지원하지 않아요");
    navigator.geolocation.getCurrentPosition(
      () => { setGeo("granted"); toast("위치를 허용했어요"); },
      (e) => {
        if (e.code === 1) { setGeo("denied"); toast(permGuide("위치")); }
        else toast("위치를 아직 못 찾았어요. 잠시 뒤에 다시 눌러 주세요");
      },
      { timeout: 10000 }
    );
  }
  function denyGeo() {
    setSetting("geoAllowed", false);
    toast("위치를 껐어요. 길찾기는 정문에서 출발해요");
  }
  // 휴대폰 설정에서 권한을 바꾸고 돌아오면 상태 다시 읽기
  React.useEffect(() => {
    function refresh() { if (!document.hidden) setPerm(notifPermission()); }
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => { document.removeEventListener("visibilitychange", refresh); window.removeEventListener("focus", refresh); };
  }, []);

  // 테스트 알림: 5초 뒤에 보내요 (그 사이 홈 화면으로 나가면 휴대폰 알림이 뜨는 걸 볼 수 있어요)
  async function sendTest() {
    if (testing) return;
    const p = await askNotif();
    const a = testAlertContent(classes);
    setTesting(true);
    toast(p === "granted" ? "5초 뒤에 테스트 알림이 와요" : "5초 뒤에 알림 목록에 테스트 알림이 와요");
    setTimeout(async () => {
      pushAlert({ key: "test-" + Date.now(), title: a.title, body: a.body + " (테스트)" });
      if (settings.notifAllowed !== false) await showSystemNotification(a.title, a.body);
      setTesting(false);
    }, 5000);
  }

  return (
    <div className="screen mypage settings-page">
      <Header title="설정" onBack={nav.pop} />
      <div className="list-page set-list">
        <h2 className="set-section">알림</h2>
        <div className="set-card">
          <div className="toggle-row">
            <span className="setting-text">
              <strong>수업 시작 알림</strong>
            </span>
            <Toggle label="수업 시작 알림" on={settings.classAlert} onChange={(v) => change("classAlert", v)} />
          </div>
          {settings.classAlert && (
            <div className="alert-min" role="radiogroup" aria-label="수업 알림 시간">
              {ALERT_MINUTES.map((m) => (
                <button key={m} role="radio" aria-checked={minutes === m} className={minutes === m ? "on" : ""} onClick={() => setSetting("classAlertMin", m)}>
                  {m}분 전
                </button>
              ))}
            </div>
          )}
          <div className="set-divider" />
          <div className="toggle-row">
            <span className="setting-text">
              <strong>저장한 행사 알림</strong>
            </span>
            <Toggle label="저장한 행사 알림" on={settings.eventAlert} onChange={(v) => change("eventAlert", v)} />
          </div>
        </div>
        <div className="set-card set-gap">
          <MenuRow title={testing ? "테스트 알림 보내는 중…" : "테스트 알림 보내기"} value="5초 뒤" onClick={sendTest} disabled={testing} />
        </div>

        <h2 className="set-section">기록 및 권한</h2>
        <div className="set-card">
          <MenuRow title="알림 권한" value={notifOn ? NOTIF_LABEL[perm] : "허용 안 함"} onClick={() => setAskPerm("notif")} />
          <MenuRow title="위치 권한" value={geoOn ? GEO_LABEL[geo] : "허용 안 함"} onClick={() => setAskPerm("geo")} />
        </div>

        <h2 className="set-section">데이터 관리</h2>
        <div className="set-card set-gap">
          <MenuRow title="예시 데이터 불러오기" value="시간표·즐겨찾기·기록" onClick={loadSampleClasses} />
        </div>
        <button className="set-card reset-btn" onClick={() => setAskReset(true)}>초기화</button>
      </div>
      {askPerm && (
        <ConfirmDialog
          title={askPerm === "notif" ? "알림을 허용할까요?" : "위치를 허용할까요?"}
          desc={askPerm === "notif"
            ? <>수업 시작과 저장한 행사 소식을<br />휴대폰 알림으로 보내 드려요.</>
            : <>지도에 내 위치를 표시하고<br />내 위치에서 길찾기를 시작해요.</>}
          cancelLabel="허용 안 함"
          confirmLabel="허용"
          primary
          onCancel={askPerm === "notif" ? denyNotif : denyGeo}
          onConfirm={askPerm === "notif" ? allowNotif : allowGeo}
          onClose={() => setAskPerm(null)}
        />
      )}
      {askReset && (
        <ConfirmDialog
          title="초기화할까요?"
          desc={<>이 기기에서 초기화합니다.<br />기존 마이 데이터가 삭제됩니다.</>}
          confirmLabel="초기화"
          onConfirm={resetAll}
          onClose={() => setAskReset(false)}
        />
      )}
    </div>
  );
}

// 알림 (Figma "알림 없음")
function AlertsScreen() {
  const { alerts, setAlerts, nav } = useApp();
  // 화면을 열면 읽음 처리
  React.useEffect(() => {
    if (alerts.some((a) => !a.read)) setAlerts((list) => list.map((a) => ({ ...a, read: true })));
  }, []);

  return (
    <div className="screen mypage">
      <Header title="알림" onBack={nav.pop} />
      {alerts.length === 0 ? (
        <div className="list-page empty-page">
          <EmptyCard
            icon={<IconAlertBell />}
            title="아직 도착한 알림이 없어요"
            desc={<>수업과 저장한 행사 알림을<br />이곳에서 확인할 수 있어요.</>}
            button="알림 설정하기"
            onClick={() => nav.push("settings")}
          />
        </div>
      ) : (
        <div className="list-page my-list">
          {alerts.map((a) => (
            <div key={a.key} className="alert-row">
              <span className="row-icon"><IconBell size={20} /></span>
              <span className="setting-text">
                <strong>{a.title}</strong>
                <span>{a.body}</span>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// 수업 시작 N분 전 알림 (설정에서 5·10·15분 고르기, 앱이 열려 있는 동안 1분마다 확인)
function useClassAlerts() {
  const { classes, settings, pushAlert } = useApp();
  React.useEffect(() => {
    function check() {
      if (!settings.classAlert) return;
      const now = new Date();
      const day = now.getDay() - 1; // 0=월
      if (day < 0 || day > 4) return;
      const mins = now.getHours() * 60 + now.getMinutes();
      classes.filter((c) => c.days.includes(day)).forEach((c) => {
        const [h, m] = c.start.split(":").map(Number);
        const left = h * 60 + m - mins;
        if (left > 0 && left <= (settings.classAlertMin || 10)) {
          const alert = {
            key: `class-${c.id}-${now.toDateString()}`,
            title: `${c.title} 수업이 곧 시작해요`,
            body: `${c.start} · ${DB.roomLabel(DB.room(c.roomId))}`,
          };
          pushAlert(alert);
          let shown = false;
          try { shown = !!sessionStorage.getItem(alert.key); } catch (e) { /* 무시 */ }
          if (notifPermission() === "granted" && settings.notifAllowed !== false && !shown) {
            showSystemNotification(alert.title, alert.body);
            try { sessionStorage.setItem(alert.key, "1"); } catch (e) { /* 무시 */ }
          }
        }
      });
    }
    check();
    const t = setInterval(check, 60000);
    return () => clearInterval(t);
  }, [classes, settings.classAlert, settings.classAlertMin, settings.notifAllowed]);
}

// ---- 저장한 행사 알림 ----
// 즐겨찾기한 행사가 있으면, 앱이 열려 있는 동안 1분마다 확인해서
//  - 행사 전날: "내일 ○○ 행사가 있어요"
//  - 시작 1시간 전: "○○ 행사가 곧 시작해요"
// 행사 날짜는 when 글자에서 읽어요: "10.14(수) 13:00–15:00", "10.27(화)–28(수) 12:00–16:00"(이틀이면 날마다)
const EVENT_YEAR = 2026;   // 행사 데이터에 연도가 없어서 (모두 2026년 2학기 행사)
function eventStarts(ev) {
  const m = /^(\d+)\.(\d+)\([^)]*\)(?:\s*[–-]\s*(?:(\d+)\.)?(\d+)\([^)]*\))?\s+(\d+):(\d+)/.exec(ev.when || "");
  if (!m) return [];
  const [, mo, d1, mo2, d2, hh, mm] = m.map((v) => (v === undefined ? undefined : +v));
  const first = new Date(ev.year || EVENT_YEAR, mo - 1, d1, hh, mm);
  if (!d2) return [first];
  const last = new Date(ev.year || EVENT_YEAR, (mo2 || mo) - 1, d2, hh, mm);
  const days = [];
  for (let t = new Date(first); t <= last && days.length < 14; t.setDate(t.getDate() + 1)) days.push(new Date(t));
  return days;
}
function useEventAlerts() {
  const { favs, settings, pushAlert } = useApp();
  React.useEffect(() => {
    function send(alert) {
      pushAlert(alert);
      let shown = false;
      try { shown = !!sessionStorage.getItem(alert.key); } catch (e) { /* 무시 */ }
      if (notifPermission() === "granted" && settings.notifAllowed !== false && !shown) {
        showSystemNotification(alert.title, alert.body);
        try { sessionStorage.setItem(alert.key, "1"); } catch (e) { /* 무시 */ }
      }
    }
    function check() {
      if (settings.eventAlert === false) return;
      const now = new Date();
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toDateString();
      favs.events.map(DB.event).filter(Boolean).forEach((ev) => {
        eventStarts(ev).forEach((start) => {
          const day = start.toDateString();
          const left = (start - now) / 60000;
          if (day === tomorrow) {
            send({ key: `event-${ev.id}-${day}-eve`, title: `내일 ${ev.title} 행사가 있어요`, body: `${ev.when} · ${ev.place}` });
          }
          if (left > 0 && left <= 60) {
            send({ key: `event-${ev.id}-${day}-soon`, title: `${ev.title} 행사가 곧 시작해요`, body: `${ev.when} · ${ev.place}` });
          }
        });
      });
    }
    check();
    const t = setInterval(check, 60000);
    return () => clearInterval(t);
  }, [favs.events, settings.eventAlert, settings.notifAllowed]);
}

// ---- 문의하기 · 앱 정보 ----
const APP_VERSION = "1.0.0";
const APP_UPDATED = "2026.12.18";
const REPO_URL = "https://github.com/kwonyeongin1/hanyangmap";

// 문의하기: 제목 · 내용 · 파일 첨부 → 문의접수 누르면 GitHub 이슈 작성 창이 열려요 (제목·내용 미리 채움)
//  - 주소창으로는 파일을 넘길 수 없어서, 첨부한 사진은 열린 창에 직접 끌어다 놓아야 해요
// 글자는 카카오 고객센터 문의 화면 문구를 따라 썼어요
const CONTACT_MAX_FILES = 5;    // 첨부파일 최대 5개
const CONTACT_MAX_TOTAL_MB = 30; // 합쳐서 30MB까지
const CONTACT_TITLE_LEN = 20;   // 제목 20자 이내
const CONTACT_MAX_LEN = 300;    // 문의 내용 최대 글자 수
const CONTACT_PREFIX = "- 문의내용 : ";

function ContactScreen() {
  const { nav, toast } = useApp();
  const [title, setTitle] = React.useState("");
  const [text, setText] = React.useState(CONTACT_PREFIX);
  const [files, setFiles] = React.useState([]); // [{ file, url }]
  const fileRef = React.useRef(null);
  const body0 = text.replace(CONTACT_PREFIX, "").trim(); // 미리 적힌 "- 문의내용 :" 빼고 실제 내용
  const ok = title.trim().length > 0 && body0.length > 0;
  const totalMB = files.reduce((n, f) => n + f.file.size, 0) / 1024 / 1024;
  const mbLabel = totalMB === 0 ? "0MB" : totalMB < 0.1 ? "0.1MB" : `${totalMB.toFixed(1)}MB`;

  // 화면을 나가면 미리보기 주소 정리
  React.useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), []);

  function addFiles(list) {
    const picked = Array.from(list || []);
    const room = CONTACT_MAX_FILES - files.length;
    if (picked.length > room) toast(`첨부파일은 최대 ${CONTACT_MAX_FILES}개까지 등록 가능합니다.`);
    let used = files.reduce((n, f) => n + f.file.size, 0);
    const okFiles = picked.slice(0, Math.max(room, 0)).filter((f) => {
      if (used + f.size > CONTACT_MAX_TOTAL_MB * 1024 * 1024) { toast(`첨부파일은 ${CONTACT_MAX_TOTAL_MB}MB까지 등록 가능합니다.`); return false; }
      used += f.size;
      return true;
    });
    setFiles((old) => [...old, ...okFiles.map((f) => ({ file: f, url: URL.createObjectURL(f) }))]);
    if (fileRef.current) fileRef.current.value = "";
  }
  function removeFile(i) {
    setFiles((old) => { URL.revokeObjectURL(old[i].url); return old.filter((_, j) => j !== i); });
  }

  function send() {
    if (!title.trim()) return toast("제목을 입력해 주세요.");
    if (!body0) return toast("문의내용을 입력해 주세요.");
    const names = files.map((f) => f.file.name).join(", ");
    const body = `${text.trim()}\n\n---\n${files.length ? `첨부파일: ${names} (이 아래에 끌어다 놓아 주세요)\n` : ""}앱 버전: ${APP_VERSION}\n기기: ${navigator.userAgent}`;
    const url = `${REPO_URL}/issues/new?title=${encodeURIComponent(title.trim())}&body=${encodeURIComponent(body)}`;
    window.open(url, "_blank", "noopener");
    toast(files.length ? "문의 창을 열었어요. 첨부파일을 그 창에 끌어다 놓고 제출해 주세요" : "문의 창을 열었어요. 거기서 제출하면 접수돼요");
  }

  return (
    <div className="screen mypage settings-page">
      <Header title="문의하기" onBack={nav.pop} />
      <div className="list-page set-list contact-page">
        <h2 className="set-section contact-label">문의 제목 <em>*</em></h2>
        <div className="set-card contact-title">
          <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, CONTACT_TITLE_LEN))} placeholder={`제목을 입력해 주세요.(${CONTACT_TITLE_LEN}자 이내)`} />
          <span className="contact-count-in">{title.length} / {CONTACT_TITLE_LEN}</span>
        </div>

        <h2 className="set-section contact-label">문의 내용 <em>*</em></h2>
        <div className="set-card contact-box">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, CONTACT_MAX_LEN))}
            rows={11}
          />
          <span className="contact-count">{text.length} / {CONTACT_MAX_LEN}</span>
        </div>

        <h2 className="set-section contact-label">파일 첨부</h2>
        {/* 파일 첨부: 얇은 한 줄 버튼 (카카오 문의 화면 느낌) + 아래 작은 미리보기 */}
        <button
          className="contact-attach"
          onClick={() => (files.length < CONTACT_MAX_FILES ? fileRef.current && fileRef.current.click() : toast(`첨부파일은 최대 ${CONTACT_MAX_FILES}개까지 등록 가능합니다.`))}
        >
          <span>+ 파일 첨부</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 7l-6.5 6.5a1.5 1.5 0 0 0 3 3L18 10a3 3 0 0 0-6-6l-6.5 6.5a4.5 4.5 0 0 0 9 9L21 13" />
          </svg>
        </button>
        <div className="contact-files">
          {files.map((f, i) => (
            <div className="contact-thumb" key={f.url}>
              {f.file.type.startsWith("image/")
                ? <img src={f.url} alt={f.file.name} />
                : <span className="contact-ext">{(f.file.name.split(".").pop() || "파일").slice(0, 4).toUpperCase()}</span>}
              <button onClick={() => removeFile(i)} aria-label={`${f.file.name} 빼기`}>×</button>
            </div>
          ))}
          <input ref={fileRef} type="file" multiple hidden onChange={(e) => addFiles(e.target.files)} />
        </div>

        <p className="contact-note contact-file-note">
          <span>첨부파일은 최대 {CONTACT_MAX_FILES}개, {CONTACT_MAX_TOTAL_MB}MB까지 등록 가능합니다.</span>
          <span><b>{mbLabel}</b> / {CONTACT_MAX_TOTAL_MB}MB</span>
        </p>
        <button className="contact-send" disabled={!ok} onClick={send}>문의접수</button>
      </div>
    </div>
  );
}

// 앱 정보: 로고 · 버전 · 팀 · 오픈소스 라이선스
function AppInfoScreen() {
  const { nav } = useApp();
  const open = (url) => window.open(url, "_blank", "noopener");
  return (
    <div className="screen mypage settings-page">
      <Header title="앱 정보" onBack={nav.pop} />
      <div className="list-page set-list">
        <div className="appinfo-head">
          <img src="assets/icon/app-icon.png" alt="" />
          <strong>하냥맵</strong>
          <span>한양대 ERICA 캠퍼스 길찾기</span>
          <span className="appinfo-ver">버전 {APP_VERSION} · {APP_UPDATED} 업데이트</span>
          <span className="appinfo-team">team.빠나나</span>
        </div>

        <h2 className="set-section small">오픈소스 라이선스</h2>
        <div className="set-card">
          <MenuRow title="지도" value="카카오맵" onClick={() => open("https://map.kakao.com")} />
          <MenuRow title="도보 경로" value="OpenStreetMap" onClick={() => open("https://www.openstreetmap.org/copyright")} />
          <MenuRow title="아이콘" value="Tabler Icons" onClick={() => open("https://tabler.io/icons")} />
        </div>
        <p className="contact-note">도보 경로 © OpenStreetMap contributors (ODbL)</p>
      </div>
    </div>
  );
}
