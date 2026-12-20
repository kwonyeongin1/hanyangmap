// 카카오 지도 도우미: SDK 불러오기, 지도 만들기, 핀(오버레이) 올리기, 내 위치, 거리/시간 계산
// SDK는 처음 한 번만 불러오고 이후에는 재사용해요. 키는 js/config.js의 CONFIG.KAKAO_JS_KEY.

let kakaoPromise = null;
function loadKakao() {
  if (kakaoPromise) return kakaoPromise;
  kakaoPromise = new Promise((resolve, reject) => {
    const done = () => window.kakao.maps.load(() => resolve(window.kakao));
    if (window.kakao && window.kakao.maps) return done();
    const s = document.createElement("script");
    s.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${CONFIG.KAKAO_JS_KEY}&autoload=false`;
    s.onload = done;
    s.onerror = () => { kakaoPromise = null; reject(new Error("카카오 지도 SDK를 불러오지 못했어요")); };
    document.head.appendChild(s);
  });
  return kakaoPromise;
}

// 지도 만들기. 반환: { map, error }
function useKakaoMap(ref, center, level = 3) {
  const [map, setMap] = React.useState(null);
  const [error, setError] = React.useState(null);
  React.useEffect(() => {
    let alive = true;
    loadKakao()
      .then((kakao) => {
        if (!alive || !ref.current) return;
        const m = new kakao.maps.Map(ref.current, {
          center: new kakao.maps.LatLng(center.lat, center.lng),
          level,
        });
        setMap(m);
      })
      .catch((e) => alive && setError(e));
    return () => { alive = false; };
  }, []);
  return { map, error };
}

// 핀 목록을 지도에 올리고, 목록이 바뀌면 다시 그림
// pins: [{ key, lat, lng, html, onClick, z }]
// onClick(e)에는 클릭 이벤트가 넘어가요 → 카드 안의 여러 버튼(data-*)을 구분할 때 사용
function useOverlays(map, pins) {
  const sig = pins.map((p) => p.key).join("|");
  React.useEffect(() => {
    if (!map) return;
    const list = pins.map((p) => {
      const el = document.createElement("div");
      el.innerHTML = p.html;
      if (p.onClick) {
        el.style.cursor = "pointer";
        el.addEventListener("click", (e) => { e.stopPropagation(); p.onClick(e); });
      }
      return new kakao.maps.CustomOverlay({
        map,
        position: new kakao.maps.LatLng(p.lat, p.lng),
        content: el,
        xAnchor: 0, yAnchor: 0,   // 위치 맞춤은 CSS(transform)로
        zIndex: p.z || 1,
        clickable: true,
      });
    });
    return () => list.forEach((o) => o.setMap(null));
  }, [map, sig]);
}

// 요소 높이 재기 (작은 화면에서 시트 높이를 줄이려고)
function useBoxHeight(ref) {
  const [h, setH] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setH(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return h;
}
// 시트 높이: 원하는 높이와 화면의 55% 중 작은 값
function fitSheet(want, boxH) {
  return boxH ? Math.min(want, Math.round(boxH * 0.55)) : want;
}

// 숨겨진 탭에서 다시 보일 때 지도 크기 다시 계산
function relayoutSoon(map, after) {
  if (!map) return;
  setTimeout(() => { map.relayout(); after && after(); }, 30);
}

// 지도 가운데를 (lat,lng)로 옮기되, 아래 시트에 가리지 않게 위쪽으로 살짝 올려 보여줌
//  - 검색창(위 ~100px)과 시트 사이 공간의 가운데, 핀 높이(사진 핀 ~60px)만큼 아래로 → 핀이 통째로 보여요
function panToAboveSheet(map, lat, lng, sheetPx) {
  if (!map) return;
  const H = map.getNode().clientHeight;
  const W = map.getNode().clientWidth;
  const targetY = Math.round((100 + (H - sheetPx)) / 2 + 30);
  // 지금 화면에서 그 점이 어디 있는지 재서, 목표 자리까지 부드럽게 이동 (가까우면 스르륵, 멀면 바로)
  const p = map.getProjection().containerPointFromCoords(new kakao.maps.LatLng(lat, lng));
  map.panBy(Math.round(p.x - W / 2), Math.round(p.y - targetY));
}

// 두 지점이 다 보이게 맞추기 (아래 시트 높이만큼 여백)
function fitPoints(map, points, sheetPx) {
  if (!map || !points.length) return;
  const bounds = new kakao.maps.LatLngBounds();
  points.forEach((p) => bounds.extend(new kakao.maps.LatLng(p.lat, p.lng)));
  const h = map.getNode().clientHeight;
  // 화면이 너무 낮으면 여백 없이 맞춤 (여백이 지도보다 크면 지도가 엄청 축소됨)
  if (h > sheetPx + 200) map.setBounds(bounds, 90, 50, sheetPx + 40, 50);
  else map.setBounds(bounds, 20, 20, 20, 20);
}

// ---- 내 위치 ----
// - 움직이면 따라가요 (watchPosition)
// - 반환값 lat/lng = 길찾기 출발점: 캠퍼스 3km 안이면 GPS, 멀거나 못 받으면 정문
// - gps = 실제 GPS 위치 (지도 빨간 점·내 위치 버튼은 멀리 있어도 이 위치를 보여줘요)
function useMyLocation() {
  const [gps, setGps] = React.useState(null);
  const { settings } = useApp();
  const allowed = settings.geoAllowed !== false; // 설정에서 "위치 허용 안 함"이면 위치를 안 받아요
  React.useEffect(() => {
    if (!allowed) { setGps(null); return; }
    if (!navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        // 몇 m 안 되는 흔들림은 무시 (지도를 계속 다시 그리지 않게)
        setGps((old) => (old && distanceM(old, p) < 5 ? old : p));
      },
      () => {},
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [allowed]);
  if (gps && distanceM(gps, MAP_PLACES.campusCenter) < 3000) return { ...gps, source: "gps", gps };
  return { ...MAP_PLACES.mainGate, source: "default", gps };
}

// ---- 거리, 도보 시간 ----
function distanceM(a, b) {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
// ---- 도보 길찾기 (OpenStreetMap 길 그래프 + A*) ----
// 출발/도착을 가장 가까운 길 지점에 붙이고, 그 사이 최단 경로를 찾아요.
let pathAdj = null;
function graph() {
  if (pathAdj) return pathAdj;
  const n = CAMPUS_PATHS.n.map(([lat, lng]) => ({ lat, lng }));
  const adj = n.map(() => []);
  CAMPUS_PATHS.e.forEach(([a, b]) => {
    const d = distanceM(n[a], n[b]);
    adj[a].push([b, d]);
    adj[b].push([a, d]);
  });
  pathAdj = { n, adj };
  return pathAdj;
}
function nearestNode(p) {
  const { n } = graph();
  let best = 0, bd = Infinity;
  n.forEach((q, i) => {
    const d = distanceM(p, q);
    if (d < bd) { bd = d; best = i; }
  });
  return best;
}
const routeCache = {};
function findWalkRoute(from, to) {
  if (typeof CAMPUS_PATHS === "undefined") return null;
  const key = [from.lat, from.lng, to.lat, to.lng].map((v) => v.toFixed(6)).join(",");
  if (routeCache[key]) return routeCache[key];
  const { n, adj } = graph();
  const s = nearestNode(from), t = nearestNode(to);
  // A* (지점이 1300개 정도라 단순한 배열 탐색으로 충분)
  const g = new Map([[s, 0]]), prev = new Map(), open = new Set([s]), done = new Set();
  while (open.size) {
    let u = null, uf = Infinity;
    open.forEach((i) => {
      const f = g.get(i) + distanceM(n[i], n[t]);
      if (f < uf) { uf = f; u = i; }
    });
    if (u === t) break;
    open.delete(u); done.add(u);
    adj[u].forEach(([v, w]) => {
      if (done.has(v)) return;
      const ng = g.get(u) + w;
      if (ng < (g.has(v) ? g.get(v) : Infinity)) { g.set(v, ng); prev.set(v, u); open.add(v); }
    });
  }
  if (!g.has(t)) return null;
  const nodes = [];
  for (let i = t; i !== undefined; i = prev.get(i)) nodes.unshift(n[i]);
  const path = [from, ...nodes, to];
  let meters = 0;
  for (let i = 1; i < path.length; i++) meters += distanceM(path[i - 1], path[i]);
  return (routeCache[key] = { path, meters: Math.round(meters) });
}

// 도보 거리·시간: 길 그래프 경로가 있으면 그 길이로, 없으면 직선거리 × 1.3
// 걷는 속도: 분당 70m (약 4.2km/h)
function walkInfo(from, to) {
  const r = findWalkRoute(from, to);
  const meters = r ? r.meters : Math.round(distanceM(from, to) * 1.3);
  return { meters, minutes: Math.max(1, Math.round(meters / 70)), path: r ? r.path : [from, to], onPaths: !!r };
}

// 카카오맵 앱/웹에서 실제 도보 길찾기 열기
function kakaoRouteUrl(to, from) {
  const t = `${encodeURIComponent(to.name)},${to.lat},${to.lng}`;
  if (from && from.source === "gps") {
    return `https://map.kakao.com/link/from/${encodeURIComponent("내 위치")},${from.lat},${from.lng}/to/${t}`;
  }
  return `https://map.kakao.com/link/to/${t}`;
}

// ---- 핀 모양 (건물 / 선택된 건물 / 행사 / 목적지 / 내 위치) ----
const PIN_SVG = {
  building: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V9l7-5 7 5v12M9 13v4M12 13v4M15 13v4"/></svg>',
  calendar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  flag: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
};
function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
const pinHtml = {
  // 내부도 있는 건물: 파란 원 + 이름표
  building: (name, sub) =>
    `<div class="mpin mpin-building"><span class="mpin-dot">${PIN_SVG.building}</span><span class="mpin-label">${esc(name)}<small>${esc(sub)}</small></span></div>`,
  // 내부도 없는 건물(선택했을 때만): 회색 원
  campus: (name, sub) =>
    `<div class="mpin mpin-building gray"><span class="mpin-dot">${PIN_SVG.building}</span><span class="mpin-label">${esc(name)}<small>${esc(sub)}</small></span></div>`,
  // 선택된 건물: 사진 핀
  photo: (src, name) =>
    `<div class="mpin mpin-photo"><span class="mpin-photo-box">${src ? `<img src="${src}" alt="">` : PIN_SVG.building}</span><span class="mpin-photo-name">${esc(name)}</span></div>`,
  // 행사: 물방울 + 달력 (색은 행사 종류별 EVENT_CATEGORIES), 같은 위치에 여러 개면 개수 배지
  // label을 주면 핀 아래 이름표 (길 찾기 도착지에서 사용)
  event: (color, count, title, label) =>
    `<div class="mpin mpin-drop event" title="${esc(title || "")}">
      <span style="background:${color}">${PIN_SVG.calendar}</span>
      ${count > 1 ? `<b class="mpin-ev-count">${count}</b>` : ""}
      ${label ? `<em>${esc(label)}</em>` : ""}
    </div>`,
  // 선택된 행사: 건물처럼 사진 핀 (카드뉴스 첫 장 + 카테고리 색 테두리·이름표)
  // more > 0 이면 같은 위치에 행사가 더 있다는 뜻 → 뒤에 카드 한 장이 비스듬히 겹치고 "+N" 배지
  eventPhoto: (src, name, color, more) =>
    `<div class="mpin mpin-photo ev" style="--ev:${color}">
      <span class="mpin-photo-frame">
        ${more > 0 ? `<i class="mpin-photo-stack"></i>` : ""}
        <span class="mpin-photo-box">${src ? `<img src="${src}" alt="">` : PIN_SVG.calendar}</span>
        ${more > 0 ? `<b class="mpin-photo-more">+${more}</b>` : ""}
      </span>
      <span class="mpin-photo-name">${esc(name)}</span>
    </div>`,
  // 같은 위치 행사 목록 카드 (Figma "메인 (지도 + 행사) · 핀 눌렀을 때")
  eventGroup: (place, events) =>
    `<div class="ev-pop">
      <div class="ev-pop-head"><strong>${esc(place)}</strong><span>행사 ${events.length}개</span><button data-close aria-label="닫기">✕</button></div>
      ${events.map((e) => `<button class="ev-pop-row" data-ev="${e.id}">
        <i style="background:${eventColor(e)}"></i>
        <span><b>${esc(e.title)}</b><small>${esc(e.when)}</small></span><em>›</em>
      </button>`).join("")}
    </div>`,
  // 길찾기 목적지: 파란 물방울 + 깃발
  dest: (name) =>
    `<div class="mpin mpin-drop dest"><span>${PIN_SVG.flag}</span><em>${esc(name)}</em></div>`,
  // 내 위치
  me: (label) => `<div class="mpin mpin-me"><span></span>${label ? `<em>${esc(label)}</em>` : ""}</div>`,
};

// 지도 영역 (불러오는 동안 로딩 표시, SDK 실패 시 안내 문구)
function MapView({ mapRef, error, ready }) {
  return (
    <div className="kmap-wrap">
      <div className="kmap" ref={mapRef} />
      {!ready && !error && (
        <div className="kmap-loading" role="status">
          <span className="spinner" />
          <span>지도를 불러오는 중이에요</span>
        </div>
      )}
      {error && (
        <div className="kmap-error">
          <strong>지도를 불러오지 못했어요</strong>
          <span>인터넷 연결과 실행 주소(localhost:5510 등 카카오에 등록한 주소)를 확인해 주세요</span>
        </div>
      )}
    </div>
  );
}
