// 건물 층별 내부도 (Figma "솔성관 · 3층 · 내부도 + 전체 호실")
// props: buildingId, floor(선택), roomId(선택 — 해당 호실 핀 강조)
// 층 탭 아래 "오픈스페이스 →", "프린트기 →" 버튼: 이 건물의 해당 시설 목록 → 고르면 그 층으로 이동 + 핀
// 크게 보기: 두 손가락으로 확대·축소 (PC는 Ctrl+휠 또는 +/− 버튼)
//  - 한 손가락은 브라우저 기본 스크롤로 상하좌우 이동
//  - 확대할 때 손가락 사이 지점이 그 자리에 머물도록 스크롤을 맞춰요
function PinchZoom({ baseW, children }) {
  const boxRef = React.useRef(null);
  const cur = React.useRef(1);          // 제스처 도중에도 최신 배율
  const anchor = React.useRef(null);
  const [scale, setScale] = React.useState(1);
  const MAX = 3;

  const zoomTo = React.useCallback((next, cx, cy) => {
    const box = boxRef.current; if (!box) return;
    const min = Math.min(1, box.clientWidth / baseW);   // 화면 폭에 딱 맞는 크기까지 축소
    const old = cur.current;
    const s = Math.max(min, Math.min(MAX, next));
    if (Math.abs(s - old) < 0.001) return;
    const r = box.getBoundingClientRect();
    const px = (cx == null ? r.left + r.width / 2 : cx) - r.left;
    const py = (cy == null ? r.top + r.height / 2 : cy) - r.top;
    anchor.current = { x: (box.scrollLeft + px) / old, y: (box.scrollTop + py) / old, px, py, s };
    cur.current = s;
    setScale(s);
  }, [baseW]);

  // 처음 열 때: 내부도가 화면 폭을 꽉 채우는 크기로 시작
  React.useLayoutEffect(() => {
    const box = boxRef.current; if (!box) return;
    const fit = box.clientWidth / baseW;
    cur.current = fit;
    setScale(fit);
  }, [baseW]);

  React.useLayoutEffect(() => {
    const a = anchor.current, box = boxRef.current;
    if (!a || !box) return;
    box.scrollLeft = a.x * a.s - a.px;
    box.scrollTop = a.y * a.s - a.py;
    anchor.current = null;
  }, [scale]);

  React.useEffect(() => {
    const box = boxRef.current;
    let g = null;
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const start = (e) => { if (e.touches.length === 2) { g = { d: dist(e.touches), s: cur.current }; e.preventDefault(); } };
    const move = (e) => {
      if (!g || e.touches.length !== 2) return;
      e.preventDefault();
      const t = e.touches;
      zoomTo(g.s * dist(t) / g.d, (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
    };
    const end = (e) => { if (e.touches.length < 2) g = null; };
    const wheel = (e) => {
      if (!e.ctrlKey) return;           // 트랙패드 핀치도 ctrlKey 휠로 들어와요
      e.preventDefault();
      zoomTo(cur.current * Math.exp(-e.deltaY / 300), e.clientX, e.clientY);
    };
    box.addEventListener("touchstart", start, { passive: false });
    box.addEventListener("touchmove", move, { passive: false });
    box.addEventListener("touchend", end);
    box.addEventListener("touchcancel", end);
    box.addEventListener("wheel", wheel, { passive: false });
    return () => {
      box.removeEventListener("touchstart", start);
      box.removeEventListener("touchmove", move);
      box.removeEventListener("touchend", end);
      box.removeEventListener("touchcancel", end);
      box.removeEventListener("wheel", wheel);
    };
  }, [zoomTo]);

  return (
    <div className="zoom-wrap" onClick={(e) => e.stopPropagation()}>
      <div className="zoom-scroll" ref={boxRef}>
        <div className="zoom-inner" style={{ width: Math.round(baseW * scale) }}>{children}</div>
      </div>
      <div className="zoom-ctrls">
        <button aria-label="축소" onClick={() => zoomTo(cur.current / 1.4)}>−</button>
        <span>{Math.round(scale * 100)}%</span>
        <button aria-label="확대" onClick={() => zoomTo(cur.current * 1.4)}>+</button>
      </div>
    </div>
  );
}

function FloorScreen({ buildingId, floor: initialFloor, roomId }) {
  const { nav, toast, showOnMap } = useApp();
  const building = DB.building(buildingId);
  const startRoom = roomId && DB.room(roomId);
  const [floorId, setFloorId] = React.useState(
    (startRoom && startRoom.floor) || initialFloor || building.floors[0].floor
  );
  const [selectedId, setSelectedId] = React.useState(roomId || null);
  const [printer, setPrinter] = React.useState(null);     // 선택한 프린트기
  const [facility, setFacility] = React.useState(null);   // "open" | "print" (목록 시트)
  const [zoom, setZoom] = React.useState(false);
  useBackHandler(zoom, () => setZoom(false));   // 휴대폰 뒤로가기 = 크게 보기 닫기
  const scrollRef = React.useRef(null);

  const floor = DB.floor(buildingId, floorId);
  const rooms = DB.roomsOn(buildingId, floorId);
  const selected = selectedId && DB.room(selectedId);
  const openSpaces = DB.openSpaces(buildingId);
  const printers = DB.printers(buildingId);
  const extraPin = printer && printer.floor === floorId ? { x: printer.x, y: printer.y, label: "프린트기" } : null;

  function scrollTop() {
    if (scrollRef.current) scrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
  }
  function pickFloor(f) {
    setFloorId(f);
    setSelectedId(null);
    setPrinter(null);
  }
  function pickRoom(r) {
    setSelectedId(r.id);
    setPrinter(null);
    scrollTop();
  }
  function openFacility(kind) {
    const list = kind === "open" ? openSpaces : printers;
    if (!list.length) {
      toast(kind === "open" ? "이 건물에는 등록된 오픈스페이스가 없어요" : "이 건물에는 등록된 프린트기가 없어요");
      return;
    }
    setFacility(kind);
  }
  function goOpenSpace(r) {
    setFacility(null);
    setFloorId(r.floor);
    pickRoom(r);
  }
  function goPrinter(p) {
    setFacility(null);
    setFloorId(p.floor);
    setSelectedId(null);
    setPrinter(p);
    scrollTop();
  }

  return (
    <div className="screen">
      <Header
        title={building.name}
        sub={`${building.name} · ${DB.floorLabel(floorId)} · 평면도`}
        onBack={nav.pop}
        wide
        right={
          <>
            {/* 지도에서 보기: 홈 지도로 가서 이 건물(고른 호실 포함) 시트 열기 → 거기서 길 찾기 */}
            <button className="icon-btn map-view" onClick={() => showOnMap("campus", building.code, selectedId)} aria-label="지도에서 보기">
              <IconMapView size={23} />
            </button>
            <StarButton kind="buildings" id={building.code} />
          </>
        }
      />

      <div className="floor-tabs">
        {building.floors.map((f) => (
          <button key={f.floor} className={"floor-tab" + (f.floor === floorId ? " active" : "")} onClick={() => pickFloor(f.floor)}>
            {DB.floorLabel(f.floor)}
          </button>
        ))}
      </div>

      {/* 편의시설 바로가기 (Figma "오픈스페이스 →", "프린트기 →") */}
      <div className="facility-btns">
        <button onClick={() => openFacility("open")}>오픈스페이스 →</button>
        <button onClick={() => openFacility("print")}>프린트기 →</button>
      </div>

      <div className="floor-scroll" ref={scrollRef}>
        <div className="plan-card">
          <FloorPlan floor={floor} rooms={rooms} selectedId={selectedId} onPinClick={pickRoom} extraPin={extraPin} />
          <button className="zoom-btn" onClick={() => setZoom(true)}>
            <IconExpand /> 크게 보기
          </button>
        </div>

        {selected && (
          <div className="selected-room">
            <div>
              <strong>{selected.number}호 · {selected.name}</strong>
              {selected.x == null && <span>평면도에 위치 표시가 없는 호실이에요</span>}
            </div>
            <StarButton kind="rooms" id={selected.id} />
          </div>
        )}
        {printer && (
          <div className="selected-room">
            <div>
              <strong>🖨 {printer.name}</strong>
              {!printer.verified && <span>평면도의 기기 아이콘 기준 위치예요 (확인 전)</span>}
            </div>
          </div>
        )}

        <SectionTitle count={rooms.length}>{DB.floorLabel(floorId)} 호실</SectionTitle>
        <ul className="room-list">
          {rooms.map((r) => (
            <li key={r.id} className={"room-item" + (r.id === selectedId ? " active" : "")}>
              <button className="room-row" onClick={() => pickRoom(r)}>
                <span className="room-no">{r.number}</span>
                <span className="room-name">{r.name}</span>
              </button>
              <StarButton kind="rooms" id={r.id} />
              <button className="room-chev" onClick={() => pickRoom(r)} aria-label={`${r.number}호 보기`} tabIndex={-1}>
                <IconChevron size={16} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {facility && (
        <BottomSheet title={`${building.name} ${facility === "open" ? "오픈스페이스" : "프린트기"}`} onClose={() => setFacility(null)}>
          {facility === "open"
            ? openSpaces.map((r) => (
                <ListRow
                  key={r.id}
                  title={`${DB.floorLabel(r.floor)} · ${r.name}`}
                  sub={`${r.number}호`}
                  onClick={() => goOpenSpace(r)}
                />
              ))
            : printers.map((p) => (
                <ListRow
                  key={p.floor + p.name}
                  icon={<span className="emoji-icon">🖨</span>}
                  title={p.name}
                  sub={p.verified ? DB.floorLabel(p.floor) : `${DB.floorLabel(p.floor)} · 위치 확인 전`}
                  onClick={() => goPrinter(p)}
                />
              ))}
        </BottomSheet>
      )}

      {zoom && (
        <div className="zoom-view" onClick={() => setZoom(false)}>
          <div className="zoom-head">
            <span>{building.name} {DB.floorLabel(floorId)}</span>
            <button className="icon-btn round light" aria-label="닫기"><IconClose /></button>
          </div>
          <PinchZoom baseW={860}>
            <FloorPlan floor={floor} rooms={rooms} selectedId={selectedId} onPinClick={pickRoom} extraPin={extraPin} />
          </PinchZoom>
        </div>
      )}
    </div>
  );
}
