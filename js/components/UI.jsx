// 여러 화면에서 같이 쓰는 작은 컴포넌트들

// 상단 헤더: 뒤로가기 + 가운데 제목(+부제) + 오른쪽 버튼
function Header({ title, sub, onBack, right, wide }) {
  // wide: 오른쪽에 버튼이 2개일 때 양쪽 칸을 넓혀서 제목이 가운데 그대로 있게
  return (
    <header className={"header" + (wide ? " wide" : "")}>
      <div className="header-side">
        {onBack && (
          <button className="icon-btn" onClick={onBack} aria-label="뒤로">
            <IconBack />
          </button>
        )}
      </div>
      <div className="header-title">
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      <div className="header-side right">{right}</div>
    </header>
  );
}

// 목록 한 줄: 왼쪽 아이콘 타일 + 제목/부제 + 오른쪽(기본: 꺾쇠)
function ListRow({ icon, title, sub, right, onClick, badge }) {
  return (
    <button className="list-row" onClick={onClick}>
      <span className="row-icon">{icon || <IconPin />}</span>
      <span className="row-text">
        <span className="row-title">
          {title}
          {badge && <span className="badge">{badge}</span>}
        </span>
        {sub && <span className="row-sub">{sub}</span>}
      </span>
      <span className="row-right">{right === undefined ? <IconChevron /> : right}</span>
    </button>
  );
}

function SectionTitle({ children, count, icon }) {
  return (
    <h2 className="section-title">
      {icon}
      {children}
      {count != null && <span className="count">{count}</span>}
    </h2>
  );
}

// 즐겨찾기 별 버튼
function StarButton({ kind, id }) {
  const { isFav, toggleFav } = useApp();
  const on = isFav(kind, id);
  return (
    <button
      className={"icon-btn star" + (on ? " on" : "")}
      onClick={(e) => { e.stopPropagation(); toggleFav(kind, id); }}
      aria-label={on ? "즐겨찾기 해제" : "즐겨찾기 추가"}
    >
      <IconStar size={22} solid={on} />
    </button>
  );
}

// 아래에서 올라오는 시트 (수업 수정, 강의실 선택 등)
// (스크롤 영역 안에서 열려도 잘리지 않도록 폰 화면(.phone) 위에 portal로 띄움)
function BottomSheet({ title, onClose, children, tall }) {
  useBackHandler(true, onClose);   // 휴대폰 뒤로가기 = 시트 닫기
  const host = document.querySelector(".phone") || document.body;
  return ReactDOM.createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div className={"modal-sheet" + (tall ? " tall" : "")} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn round" onClick={onClose} aria-label="닫기"><IconClose /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>,
    host
  );
}

// 끌어서 올리고 내리는 시트 (Figma: 내림 / 기본 / 펼침 3단계)
// snaps: { min, mid, full } 높이(px)
//  - 시트 높이는 위쪽 회색 손잡이(와 페이지 점 •• 줄)로만 바꿔요.
//      · 손잡이를 위아래로 끌기: 40px 넘게 밀면 한 단계, 250px 넘게 세게 밀면 두 단계
//      · 손잡이를 누르기: 내림 → 기본 → 펼침 → 기본 … 순서로 바뀜
//  - 그 아래 내용(시간표 카드 등)은 끌면 그냥 목록이 스크롤돼요.
const SHEET_ORDER = ["min", "mid", "full"];

// PC 마우스로 목록을 위아래로 끌면 휴대폰처럼 스크롤 (끌었으면 놓을 때 클릭은 무시)
function mouseDragScroll(e) {
  let scroller = null;
  for (let el = e.target; el && el !== e.currentTarget; el = el.parentElement) {
    const oy = getComputedStyle(el).overflowY;
    if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) { scroller = el; break; }
  }
  if (!scroller || e.target.closest("input, textarea")) return;
  const y0 = e.clientY, top0 = scroller.scrollTop;
  let moved = false;
  const move = (ev) => {
    const dy = ev.clientY - y0;
    if (!moved && Math.abs(dy) < 6) return;
    moved = true;
    scroller.scrollTop = top0 - dy;
  };
  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    if (!moved) return;
    const block = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    window.addEventListener("click", block, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", block, { capture: true }), 0);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
}

function useDragSheet(snaps) {
  const [state, setState] = React.useState("mid");
  const [dragH, setDragH] = React.useState(null);
  const [pressed, setPressed] = React.useState(false); // 손잡이를 누르고 있는 중 (진한 회색 표시)
  const start = React.useRef(null);
  const blockClick = React.useRef(false);
  // 창(window)에 붙인 이벤트에서 최신 값을 읽으려고 ref에 보관
  const live = React.useRef({ state, snaps });
  live.current = { state, snaps };

  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (!e.target.closest("[data-sheet-handle]")) {          // 손잡이가 아니면 목록 스크롤에 맡김
      if (e.pointerType === "mouse") mouseDragScroll(e);     // (PC 마우스는 끌어도 스크롤이 안 돼서 직접 스크롤)
      return;
    }
    if (e.pointerType === "mouse") e.preventDefault();       // 마우스로 끌 때 글자 선택 방지
    const onGrip = !!e.target.closest(".sheet-grip") && !e.target.closest("button");
    start.current = { x: e.clientX, y: e.clientY, h: snaps[state], moved: false, onGrip };
    setPressed(true);
    // 손가락/마우스가 시트 밖으로 나가도 계속 따라가도록 창 전체에서 추적
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }
  function stop() {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
  }
  function onMove(e) {
    const s = start.current;
    if (!s) return stop();
    const { snaps: sn } = live.current;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.moved) {
      if (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(dx)) return; // 아직 작거나 좌우로 미는 중
      s.moved = true;
    }
    s.lastY = e.clientY;
    setDragH(Math.max(sn.min, Math.min(sn.full, s.h - dy)));
  }
  function onUp(e) {
    stop();
    const s = start.current;
    start.current = null;
    setDragH(null);
    setPressed(false);
    if (!s || e.type === "pointercancel" && !s.moved) return;
    const { state: st } = live.current;
    if (!s.moved) {
      // 회색 손잡이 누르기: 내림 → 기본 → 펼침 → 기본
      if (s.onGrip) setState(st === "mid" ? "full" : "mid");
      return;
    }
    blockClick.current = true; // 끌기가 끝난 자리의 버튼이 눌리지 않게
    setTimeout(() => { blockClick.current = false; }, 50);
    // pointercancel은 좌표가 0으로 올 수 있어서 마지막으로 끈 위치를 써요
    const dy = (e.type === "pointercancel" ? s.lastY : e.clientY) - s.y;
    let i = SHEET_ORDER.indexOf(st);
    if (dy > 40) i -= dy > 250 ? 2 : 1;
    else if (dy < -40) i += dy < -250 ? 2 : 1;
    setState(SHEET_ORDER[Math.max(0, Math.min(2, i))]);
  }
  function onClickCapture(e) {
    if (blockClick.current) {
      blockClick.current = false;
      e.stopPropagation();
      e.preventDefault();
    }
  }

  return {
    state, setState,
    height: dragH !== null ? dragH : snaps[state],
    dragging: dragH !== null,
    pressed,
    // 시트(section)에 붙이는 이벤트
    handlers: { onPointerDown, onClickCapture },
  };
}

function Toast() {
  const { toastMsg } = useApp();
  if (!toastMsg) return null;
  return <div className="toast" role="status">{toastMsg}</div>;
}

function EmptyState({ children }) {
  return <p className="empty">{children}</p>;
}

// 사진·평면도: 불러오는 동안 회색 반짝이는 자리를 보여주고, 다 받으면 살짝 나타나요
function Img({ src, alt, className, draggable }) {
  const [done, setDone] = React.useState(null); // 다 불러온 src
  const ok = done === src;
  return (
    <img
      src={src}
      alt={alt || ""}
      draggable={draggable}
      className={(className ? className + " " : "") + "img-load" + (ok ? " loaded" : "")}
      onLoad={() => setDone(src)}
      onError={() => setDone(src)}
    />
  );
}
