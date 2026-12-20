// 홈: 카카오 지도 + 아래 시트
//  - 시트 기본: 2페이지 (1: 시간표, 2: 학교 주요 행사)
//  - 건물/행사 핀을 누르면 시트가 그 장소 정보로 바뀜 (Figma "지도에서 건물 선택")
//  - 시트 손잡이를 끌어서 3단계: 내림(지도만 보기) / 기본 / 펼침(Figma "시간표 펼침")
function todayIndex() {
  const d = new Date().getDay(); // 0=일 ... 6=토
  return d >= 1 && d <= 5 ? d - 1 : 0;
}

// 이 확대 단계부터(멀리 볼 때, 축척 250m 이상) 건물 이름표를 숨겨요. 한 번 확대하면(100m) 다시 보여요.
const LABEL_HIDE_LEVEL = 5;
const SHEET_PX = { open: 430, route: 330, min: 34 };

// 같은 좌표의 행사끼리 묶기 → [{ key, lat, lng, place, events }]
// 카드 제목(place)은 묶인 행사들의 장소 이름 중 가장 짧은 것 (예: "학생복지관 앞 민주광장" + "민주광장" → "민주광장")
function eventGroups() {
  const map = {};
  EVENTS.forEach((e) => {
    const key = `${e.lat},${e.lng}`;
    (map[key] = map[key] || { key, lat: e.lat, lng: e.lng, events: [] }).events.push(e);
  });
  return Object.values(map).map((g) => ({
    ...g,
    place: g.events.map((e) => e.place).sort((a, b) => a.length - b.length)[0],
  }));
}

function HomeScreen() {
  const app = useApp();
  const { nav, tab, stack, mapFocus, route, endRoute } = app;
  const mapRef = React.useRef(null);
  const boxRef = React.useRef(null);
  const { map, error } = useKakaoMap(mapRef, MAP_PLACES.campusCenter, 4);
  // 지도 확대 단계 (카카오: 숫자가 클수록 멀리) → 캠퍼스 전체가 보이는 거리에서는 건물 이름표를 숨겨 핀이 덜 겹치게
  const [mapLevel, setMapLevel] = React.useState(4);
  React.useEffect(() => {
    if (!map) return;
    const update = () => setMapLevel(map.getLevel());
    update();
    kakao.maps.event.addListener(map, "zoom_changed", update);
    return () => kakao.maps.event.removeListener(map, "zoom_changed", update);
  }, [map]);
  const labelsHidden = mapLevel >= LABEL_HIDE_LEVEL;
  const me = useMyLocation();
  const boxH = useBoxHeight(boxRef);
  // 길찾기 중에는 시트를 내용(소요 시간·버튼)만큼만 → 지도에 경로가 크게 보이게
  const openPx = fitSheet(app.route ? SHEET_PX.route : SHEET_PX.open, boxH);
  const sheet = useDragSheet({ min: SHEET_PX.min, mid: openPx, full: Math.max(openPx, (boxH || 800) - 8) });

  const [page, setPage] = React.useState(0);
  const [showBuildings, setShowBuildings] = React.useState(true);   // "건물 보기" 토글
  const showEvents = page === 1;   // 행사 핀은 시트를 "학교 주요 행사" 슬라이드로 넘겼을 때만
  const [selected, setSelected] = React.useState(null); // { kind: "campus"|"event", id }
  const [groupOpen, setGroupOpen] = React.useState(null); // 목록 카드를 연 행사 위치 key
  const pagerRef = React.useRef(null);
  const prevSheet = React.useRef(null);   // 장소 시트를 열기 전 시트 높이 ("min" | "mid" | "full")
  // 지도 핀 클릭 함수는 예전 렌더의 값을 들고 있을 수 있어서 최신 값은 ref로 읽어요
  const live = React.useRef({});
  live.current = { sheetState: sheet.state, selected };
  function closeSelected() {
    setSelected(null);
    sheet.setState(prevSheet.current || "mid");
    prevSheet.current = null;
  }
  useBackHandler(!!selected, closeSelected);     // 휴대폰 뒤로가기 = 장소 시트 닫기
  useBackHandler(!!groupOpen, () => setGroupOpen(null));   // = 행사 목록 카드 닫기
  // 장소·길찾기 시트를 닫고 시간표/행사 목록으로 돌아오면 목록이 새로 그려져서 첫 페이지로 가요
  //  → 점(•–)이 가리키는 페이지(page)로 바로 맞춰줘요 (예: 행사 목록에서 행사를 봤다가 닫으면 행사 목록 그대로)
  const showPager = !route && !selected;
  React.useLayoutEffect(() => {
    const el = pagerRef.current;
    if (showPager && el) el.scrollTo({ left: page * el.clientWidth, behavior: "instant" });
  }, [showPager]);

  const visible = tab === "home" && stack.length === 0;
  const sheetPx = sheet.height;
  const target = selected && DB.target(selected.kind, selected.id);

  // 길찾기 모드 (app.startRoute로 시작) — 같은 지도 위에 경로를 그려요
  const routeTarget = route && DB.target(route.kind, route.id);
  const walk = React.useMemo(() => (routeTarget ? walkInfo(me, routeTarget) : null), [route && route.at, me.lat, me.lng]);
  useRouteOnMap(map, route, routeTarget, walk, openPx, visible);
  React.useEffect(() => { if (route) { setGroupOpen(null); sheet.setState("mid"); } }, [route && route.at]);

  // 처음 지도가 뜨면 내부도 있는 건물 4곳이 시트 위에 다 보이게
  React.useEffect(() => {
    if (map && !mapFocus) fitPoints(map, BUILDINGS.filter((b) => b.lat != null), openPx);
  }, [map]);

  // 다른 화면에서 돌아오면 지도 크기 다시 계산
  React.useEffect(() => { if (visible) relayoutSoon(map); }, [visible, map]);

  // 건물 목록·검색 등에서 "지도에서 보기"로 들어온 경우
  React.useEffect(() => {
    if (mapFocus) select(mapFocus.kind, mapFocus.id, mapFocus.roomId);
  }, [mapFocus, map]);

  function select(kind, id, roomId) {
    const t = DB.target(kind, id);
    if (!t) return;
    // 장소 시트를 처음 열 때 원래 시트 높이(내려둔 상태인지 등)를 기억 → 닫으면 그대로 돌려놔요
    if (!live.current.selected) prevSheet.current = live.current.sheetState;
    setSelected({ kind, id, roomId: roomId || null });
    sheet.setState("mid");
    panToAboveSheet(map, t.lat, t.lng, openPx);
  }

  // 같은 위치 행사 목록 카드 열기: 핀을 화면 왼쪽(x≈96)으로 옮겨 오른쪽 카드가 잘리지 않게
  function openGroup(g) {
    setGroupOpen(g.key);
    if (!map) return;
    const p = map.getProjection().containerPointFromCoords(new kakao.maps.LatLng(g.lat, g.lng));
    map.panBy(p.x - 96, p.y - 225);
  }

  // ---- 핀 ---- (길찾기 중에는 출발·도착 핀만)
  const pins = [];
  if (!route) {
  BUILDINGS.filter((b) => b.lat != null).forEach((b) => {   // 좌표 없는 건물은 지도 핀 생략
    const isSel = selected && selected.kind === "campus" && selected.id === b.code;
    if (!showBuildings && !isSel) return;   // 건물 보기를 끄면 건물 핀 숨김 (고른 건물은 예외)
    pins.push({
      key: `b-${b.code}-${isSel}`,
      lat: b.lat, lng: b.lng, z: isSel ? 5 : 2,
      html: isSel ? pinHtml.photo(b.photo, `${b.name} ${b.code}동`) : pinHtml.building(b.name, b.code + "동"),
      onClick: () => select("campus", b.code),
    });
  });
  // 내부도 없는 건물은 선택했을 때만 핀 표시
  if (selected && selected.kind === "campus" && !DB.buildingByCode(selected.id) && target) {
    pins.push({ key: `c-${selected.id}`, lat: target.lat, lng: target.lng, z: 5, html: pinHtml.campus(target.name, target.sub) });
  }
  {
    // 같은 위치 행사는 핀 하나로 묶기 (Figma: 개수 배지 + 누르면 목록 카드)
    // 핀 색 = 그 위치 첫 행사의 종류 색 (EVENT_CATEGORIES)
    // 고른 행사는 사진 핀(포스터)으로 바뀌어요 — 행사 보기를 꺼 둬도 고른 행사는 보여요
    const selEv = selected && selected.kind === "event" ? selected.id : null;
    eventGroups().forEach((g) => {
      const picked = selEv && g.events.find((e) => e.id === selEv);
      if (!showEvents && !picked) return;
      const color = eventColor(picked || g.events[0]);
      const single = g.events.length === 1;
      pins.push({
        key: `eg-${g.key}-${picked ? picked.id : ""}`, lat: g.lat, lng: g.lng, z: picked ? 6 : 4,
        html: picked
          ? pinHtml.eventPhoto(picked.cards[0], picked.title, color, g.events.length - 1)
          : pinHtml.event(color, g.events.length, g.events.map((e) => e.title).join(", ")),
        // 묶음 사진 핀을 다시 누르면 목록 카드 → 다른 행사로 바로 바꿀 수 있어요
        onClick: () => (single ? select("event", g.events[0].id) : openGroup(g)),
      });
      if (groupOpen === g.key) {
        pins.push({
          key: `pop-${g.key}`, lat: g.lat, lng: g.lng, z: 10,
          html: pinHtml.eventGroup(g.place, g.events),
          onClick: (e) => {
            const row = e.target.closest("[data-ev]");
            setGroupOpen(null);
            if (row) select("event", row.dataset.ev);
          },
        });
      }
    });
  }
  const here = me.gps || me;   // 실제 GPS가 있으면 캠퍼스 밖이어도 그 위치에 빨간 점
  pins.push({ key: `me-${here.lat}-${here.lng}`, lat: here.lat, lng: here.lng, z: 3, html: pinHtml.me("") });
  } else {
    pins.push(...routePins(route, routeTarget, me));
  }
  useOverlays(map, pins);

  // ---- 시트 페이지 ----
  function goPage(i) {
    const el = pagerRef.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }
  function onScroll(e) {
    const el = e.currentTarget;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== page) setPage(i);
  }
  function toggleBuildings() {
    setShowBuildings((v) => !v);
  }
  // 시간표 슬라이드로 돌아가면 열려 있던 행사 목록 카드도 닫아요
  React.useEffect(() => { if (page !== 1) setGroupOpen(null); }, [page]);
  function locateMe() {
    if (!map) return;
    const here = me.gps || me;
    panToAboveSheet(map, here.lat, here.lng, sheetPx);
  }

  return (
    <div className={"screen home" + (labelsHidden ? " far" : "")} ref={boxRef}>
      <MapView mapRef={mapRef} error={error} ready={!!map} />

      {route ? (
        <button className="map-back fade-in" onClick={endRoute} aria-label="뒤로"><IconBack /></button>
      ) : (
        <button className="searchbar fade-in" onClick={() => nav.push("search")}>
          <span className="searchbar-icon"><IconSearch /></span>
          <span>건물, 강의실 검색</span>
        </button>
      )}
      {route && walk && walk.onPaths && <span className="osm-credit" style={{ bottom: sheetPx + 6 }}>경로 데이터 © OpenStreetMap</span>}

      <div className="map-floating" style={{ bottom: sheetPx + 12 }} hidden={!!route || (sheet.state === "full" && !sheet.dragging)}>
        <button className={"event-toggle" + (showBuildings ? " on" : "")} onClick={toggleBuildings}>
          <IconBuilding />
          <span>건물 보기</span>
          <span className="switch"><span /></span>
        </button>
        <button className="locate-btn" onClick={locateMe} aria-label="내 위치">
          <IconLocate />
        </button>
      </div>

      <section
        className={"home-sheet sheet-" + sheet.state + (sheet.dragging ? " dragging" : "") + (sheet.pressed ? " pressed" : "")}
        style={{ height: sheetPx }}
        {...sheet.handlers}
      >
        {/* 손잡이 (시트 어디든 위아래로 밀어도 되고, 펼친 뒤에는 여기를 잡고 내려요) */}
        <div className="sheet-grip" data-sheet-handle role="slider" aria-label="시트 높이 조절" aria-valuetext={sheet.state}>
          <span className="sheet-handle" />
        </div>

        {route && routeTarget ? (
          <RouteSheet route={route} target={routeTarget} walk={walk} me={me} onClose={endRoute} />
        ) : target ? (
          <PlaceSheet target={target} roomId={selected.roomId} me={me} onClose={closeSelected} />
        ) : (
          <>
            <div className="dots" data-sheet-handle>
              <button className={page === 0 ? "on" : ""} onClick={() => goPage(0)} aria-label="시간표" />
              <button className={page === 1 ? "on" : ""} onClick={() => goPage(1)} aria-label="학교 주요 행사" />
            </div>
            <div className="pager" ref={pagerRef} onScroll={onScroll}>
              <div className="pager-page"><Timetable /></div>
              <div className="pager-page"><EventList onPick={(id) => select("event", id)} /></div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

// 지도에서 고른 장소 정보 (건물 / 행사)
function PlaceSheet({ target, roomId, me, onClose }) {
  const room = roomId && DB.room(roomId);
  const { nav, startRoute } = useApp();
  const walk = walkInfo(me, target);
  const isEvent = target.kind === "event";
  const ev = isEvent && DB.event(target.eventId);

  return (
    <div className="place-sheet">
      <div className="info-head">
        <div>
          <h2>{target.name}</h2>
          <div className="info-tags">
            <span className="tag">{isEvent ? ev.when : room ? DB.roomLabel(room) : target.sub.split(" · ")[0]}</span>
            <span className="muted"><IconWalk /> {me.source === "gps" ? "내 위치" : "정문"}에서 도보 {walk.minutes}분</span>
          </div>
        </div>
        <div className="info-actions">
          <StarButton kind={isEvent ? "events" : "buildings"} id={isEvent ? target.eventId : target.code} />
          <button className="icon-btn round" onClick={onClose} aria-label="닫기"><IconClose /></button>
        </div>
      </div>

      {target.photo ? (
        <Img className={"info-photo" + (isEvent ? " contain" : "")} src={target.photo} />
      ) : (
        <div className="info-photo empty">{isEvent ? ev.place : "건물 사진이 아직 없어요"}</div>
      )}

      <div className="btn-row">
        <button className="btn primary" onClick={() => startRoute({ kind: target.kind, id: target.kind === "event" ? target.eventId : target.code, roomId })}>
          길 찾기
        </button>
        {isEvent ? (
          <button className="btn soft" onClick={() => nav.push("event", { eventId: target.eventId })}>카드뉴스 보기</button>
        ) : target.buildingId ? (
          <button className="btn soft" onClick={() => nav.push("floor", { buildingId: target.buildingId, roomId: roomId || undefined })}>내부도 보기</button>
        ) : (
          <button className="btn soft disabled" disabled>내부도 준비 중</button>
        )}
      </div>
    </div>
  );
}
