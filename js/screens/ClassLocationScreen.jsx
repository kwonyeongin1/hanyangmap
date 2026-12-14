// 길찾기 (Figma "강의실 위치 확인", "길찾기 지도 펼침", "행사 길찾기")
//  - 새 화면을 띄우지 않고 홈 지도를 "길찾기 모드"로 바꿔요 → 지도가 끊기지 않아 자연스러움
//    (시작: app.startRoute({ kind, id, roomId, classTitle }) / 끝: app.endRoute())
//  - 출발: 내 위치(GPS) — 캠퍼스 밖이거나 위치를 못 받으면 정문
//  - 경로: OpenStreetMap 캠퍼스 길 데이터(js/data/paths.js)로 최단 도보 경로 (없으면 직선 점선)
//  - 움직임: ① 지도가 경로 전체가 보이게 부드럽게 이동·확대 → ② 경로 선이 출발지에서 도착지로 그려짐

// 시간표 수업 → 길찾기 인자
function classRoute(cls) {
  const room = DB.room(cls.roomId);
  const b = room && DB.building(room.buildingId);
  return b
    ? { kind: "campus", id: b.code, roomId: room.id, classTitle: `${cls.title} · ${cls.start}~${cls.end}` }
    : { kind: "campus", id: null };
}

// 경로 전체가 (시트 위 남은 공간에) 보이도록 지도를 부드럽게 옮기고 확대/축소
function flyToPoints(map, points, sheetPx) {
  const node = map.getNode();
  const W = node.clientWidth, H = node.clientHeight;
  const top = 96, side = 56, bottom = sheetPx + 40;   // 위: 뒤로 버튼, 아래: 시트
  const availW = W - side * 2, availH = H - top - bottom;
  if (availW < 80 || availH < 80) return fitPoints(map, points, sheetPx);

  const proj = map.getProjection();
  const px = points.map((p) => proj.containerPointFromCoords(new kakao.maps.LatLng(p.lat, p.lng)));
  const xs = px.map((p) => p.x), ys = px.map((p) => p.y);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const ratio = Math.max(w / availW, h / availH, 1 / 8);
  // 카카오 지도는 레벨이 1 오를 때 2배 축소 → 필요한 만큼 레벨 조정
  const level = Math.min(7, Math.max(1, map.getLevel() + Math.ceil(Math.log2(ratio))));

  // 경로 가운데를 시트 위 공간의 가운데로 (부드럽게 이동)
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const centerLL = proj.coordsFromContainerPoint(new kakao.maps.Point(cx, cy));
  map.panBy(Math.round(cx - W / 2), Math.round(cy - (top + availH / 2)));
  // 이동이 끝나면 그 점을 기준으로 확대/축소 (기준점은 화면에서 그대로 있어요)
  setTimeout(() => {
    if (map.getLevel() !== level) map.setLevel(level, { animate: { duration: 350 }, anchor: centerLL });
  }, 320);
}

// 경로 선을 출발지 → 도착지로 그려지듯 늘리기
function drawLineAnimated(lines, path, duration) {
  const toLL = (p) => new kakao.maps.LatLng(p.lat, p.lng);
  const segs = [0];
  for (let i = 1; i < path.length; i++) segs.push(segs[i - 1] + distanceM(path[i - 1], path[i]));
  const total = segs[segs.length - 1] || 1;
  let raf = 0, start = 0;
  function frame(t) {
    if (!start) start = t;
    const k = Math.min(1, (t - start) / duration);
    const d = total * (1 - Math.pow(1 - k, 3));   // ease-out
    const pts = [path[0]];
    for (let i = 1; i < path.length; i++) {
      if (segs[i] <= d) { pts.push(path[i]); continue; }
      const r = (d - segs[i - 1]) / (segs[i] - segs[i - 1] || 1);
      pts.push({ lat: path[i - 1].lat + (path[i].lat - path[i - 1].lat) * r, lng: path[i - 1].lng + (path[i].lng - path[i - 1].lng) * r });
      break;
    }
    const ll = pts.length > 1 ? pts.map(toLL) : [toLL(path[0]), toLL(path[0])];
    lines.forEach((l) => l.setPath(ll));
    if (k < 1) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

// 홈 지도 위 길찾기: 카메라 이동 + 경로 선 애니메이션
function useRouteOnMap(map, route, target, walk, sheetPx, visible) {
  React.useEffect(() => {
    if (!map || !route || !walk || !visible) return;
    const outline = new kakao.maps.Polyline({   // 흰 테두리 (지도 위에서 잘 보이게)
      map, path: [], strokeWeight: 10, strokeColor: "#FFFFFF", strokeOpacity: 0.9,
    });
    const line = new kakao.maps.Polyline({
      map, path: [], strokeWeight: 6, strokeColor: "#1E5BD6", strokeOpacity: 0.95,
      strokeStyle: walk.onPaths ? "solid" : "shortdash",
    });
    let stopDraw = () => {};
    // 다른 탭에서 왔으면 지도 크기를 다시 잰 다음 움직여요
    const t1 = setTimeout(() => { map.relayout(); flyToPoints(map, walk.path, sheetPx); }, 60);
    const t2 = setTimeout(() => { stopDraw = drawLineAnimated([outline, line], walk.path, 700); }, 650);
    return () => {
      clearTimeout(t1); clearTimeout(t2); stopDraw();
      outline.setMap(null); line.setMap(null);
    };
  }, [map, route && route.at, walk && walk.meters, visible]);
}

// 길찾기 핀: 도착지(행사는 종류별 색 행사 핀) + 출발지
function routePins(route, target, me) {
  if (!route || !target) return [];
  const ev = route.kind === "event" && DB.event(route.id);
  return [
    { key: `dest-${route.at}`, lat: target.lat, lng: target.lng, z: 5,
      html: ev ? pinHtml.event(eventColor(ev), 1, target.name, ev.place)
        : target.photo && route.kind === "campus" ? pinHtml.photo(target.photo, target.name) : pinHtml.dest(target.name) },
    { key: `start-${route.at}-${me.lat}`, lat: me.lat, lng: me.lng, z: 4, html: pinHtml.me(me.source === "gps" ? "내 위치" : "출발: 정문") },
  ];
}

// 길찾기 시트 내용 (홈 시트 안에서 내용만 바뀌어요)
function RouteSheet({ route, target, walk, me, onClose }) {
  const { nav } = useApp();
  const room = route.roomId && DB.room(route.roomId);
  const isEvent = route.kind === "event";
  return (
    <div className="route-sheet" key={route.at}>
      <div className="info-head">
        <div>
          <h2>{target.name}</h2>
          <div className="info-tags">
            <span className="tag">{room ? DB.roomLabel(room) : isEvent ? DB.event(route.id).when : target.sub.split(" · ")[0]}</span>
            <span className="muted">
              <IconWalk /> {route.classTitle ? route.classTitle : me.source === "gps" ? "내 위치에서 출발" : "정문에서 출발"}
            </span>
          </div>
        </div>
        <button className="icon-btn round" onClick={onClose} aria-label="닫기"><IconClose /></button>
      </div>

      <div className="eta-box">
        <div>
          <span>예상 소요 시간</span>
          <small>
            도보 약 {walk.meters.toLocaleString()}m · {me.source === "gps" ? "내 위치" : "정문"} 기준
            {!walk.onPaths && " · 직선 추정"}
          </small>
        </div>
        <strong>{walk.minutes}분</strong>
      </div>

      <div className="btn-col">
        {target.buildingId && (
          <button className="btn primary block" onClick={() => nav.push("floor", { buildingId: target.buildingId, roomId: route.roomId || undefined })}>
            건물 내부도 보기
          </button>
        )}
        {isEvent && (
          <button className="btn primary block" onClick={() => nav.push("event", { eventId: route.id })}>카드뉴스 보기</button>
        )}
      </div>
    </div>
  );
}
