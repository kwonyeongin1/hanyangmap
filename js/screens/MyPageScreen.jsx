// 마이페이지 · 길찾기 이력 · 설정 · 알림 (Figma "07 · 마이페이지 및 설정")

// 길찾기 이력 한 줄: 장소 / 수업 · [⋯ 삭제] · [› 다시 길찾기]
function HistoryRow({ item, onMore }) {
  const { startRoute } = useApp();
  const room = item.roomId && DB.room(item.roomId);
  const t = DB.target(item.kind, item.id);
  if (!t) return null;
  const title = room ? DB.roomLabel(room) : t.name;
  const go = () => startRoute({ kind: item.kind, id: item.id, roomId: item.roomId });
  return (
    <div className="history-row">
      {/* 건물 사진 44px (Figma "길찾기 이력 · 건물 사진 영역") */}
      <button className="history-photo" onClick={go} tabIndex={-1} aria-hidden="true">
        {t.photo ? <img src={t.photo} alt="" /> : <span className="empty"><IconFavBuilding /></span>}
      </button>
      <button className="history-text" onClick={go}>
        <strong>{title}</strong>
        <span>{item.note}</span>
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

        <h2 className="my-section">알림</h2>
        <button className="my-card alert-shortcut" onClick={() => nav.push("settings")}>
          <span className="alert-icon"><IconAlertBell /></span>
          <span className="setting-text">
            <strong>알림 설정</strong>
            <span>수업 시작 · 저장한 행사</span>
          </span>
          <span className="alert-chev">›</span>
        </button>
      </div>
      {del.sheet}
    </div>
  );
}

// 길찾기 이력 전체 (Figma "길찾기 이력 · 전체 목록")
function HistoryScreen() {
  const { history, nav } = useApp();
  const del = useHistoryDelete();
  return (
    <div className="screen mypage my-home">
      <Header title="길찾기 이력" onBack={nav.pop} />
      <div className="list-page my-list">
        {history.length === 0 && <EmptyState>아직 길찾기 기록이 없어요</EmptyState>}
        {history.length > 0 && (
          <div className="my-card history-card">
            {history.map((h) => <HistoryRow key={h.key} item={h} onMore={del.ask} />)}
          </div>
        )}
      </div>
      {del.sheet}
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

// 설정 (Figma "설정 · 수업 알림 켬/끔", "휴대폰 알림 권한 꺼짐")
function SettingsScreen() {
  const { settings, setSetting, nav, toast, resetAll, loadSampleClasses } = useApp();
  const [perm, setPerm] = React.useState(notifPermission);

  async function change(name, value) {
    setSetting(name, value);
    // 알림을 켤 때 아직 권한을 안 물어봤으면 물어보기
    if (value && perm === "default") {
      try { setPerm(await Notification.requestPermission()); } catch (e) { /* 무시 */ }
    }
  }
  const blocked = (perm === "denied" || perm === "unsupported") && (settings.classAlert || settings.eventAlert);

  return (
    <div className="screen mypage">
      <Header title="설정" onBack={nav.pop} />
      <div className="list-page my-list">
        <h2 className="my-section">알림</h2>
        <div className="toggle-row">
          <span className="setting-text">
            <strong>수업 시작 알림</strong>
            <span>수업 시작 전에 알림을 받아요</span>
          </span>
          <Toggle label="수업 시작 알림" on={settings.classAlert} onChange={(v) => change("classAlert", v)} />
        </div>
        <div className="toggle-row">
          <span className="setting-text">
            <strong>저장한 행사 알림</strong>
            <span>저장한 행사의 소식을 받아요</span>
          </span>
          <Toggle label="저장한 행사 알림" on={settings.eventAlert} onChange={(v) => change("eventAlert", v)} />
        </div>
        <p className="setting-help">휴대폰의 알림 권한이 허용되어 있어야<br />설정한 알림을 받을 수 있어요.</p>

        {blocked && (
          <div className="perm-card">
            <strong>휴대폰 알림이 꺼져 있어요</strong>
            <p>앱에서 알림을 켜도 받을 수 없어요.<br />휴대폰 설정에서 알림을 허용해 주세요.</p>
            <button
              className="text-btn primary"
              onClick={() => toast(perm === "unsupported"
                ? "https 주소에서만 휴대폰 알림을 받을 수 있어요"
                : "주소창의 자물쇠 → 알림 → 허용으로 바꿔 주세요")}
            >
              휴대폰 설정 열기
            </button>
          </div>
        )}

        <h2 className="my-section">데이터</h2>
        <button className="setting-row" onClick={loadSampleClasses}>
          <span className="setting-text">
            <strong>예시 시간표 불러오기</strong>
            <span>모바일앱개발 등 예시 수업 {SAMPLE_CLASSES.length}개로 시간표를 채워요</span>
          </span>
        </button>
        <button className="setting-row" onClick={resetAll}>
          <span className="setting-text">
            <strong>처음 상태로 되돌리기</strong>
            <span>시간표 비우기, 즐겨찾기·길찾기 이력·알림 설정은 기본값으로</span>
          </span>
        </button>
      </div>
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
        <div className="alerts-empty">
          <span className="bell"><IconBell size={28} /></span>
          <strong>아직 도착한 알림이 없어요</strong>
          <p>수업과 저장한 행사 알림을<br />이곳에서 확인할 수 있어요.</p>
          <button className="btn soft" onClick={() => nav.push("settings")}>알림 설정하기</button>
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

// 수업 시작 10분 전 알림 (앱이 열려 있는 동안 1분마다 확인)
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
        if (left > 0 && left <= 10) {
          const alert = {
            key: `class-${c.id}-${now.toDateString()}`,
            title: `${c.title} 수업이 곧 시작해요`,
            body: `${c.start} · ${DB.roomLabel(DB.room(c.roomId))}`,
          };
          pushAlert(alert);
          let shown = false;
          try { shown = !!sessionStorage.getItem(alert.key); } catch (e) { /* 무시 */ }
          if (notifPermission() === "granted" && !shown) {
            try { new Notification(alert.title, { body: alert.body, icon: "assets/logo.png" }); } catch (e) { /* 무시 */ }
            try { sessionStorage.setItem(alert.key, "1"); } catch (e) { /* 무시 */ }
          }
        }
      });
    }
    check();
    const t = setInterval(check, 60000);
    return () => clearInterval(t);
  }, [classes, settings.classAlert]);
}
