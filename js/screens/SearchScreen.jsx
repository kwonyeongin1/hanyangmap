// 검색 (Figma "02 · 검색": 입력 전 / 전체 호실 / 강의실 결과 / 건물 결과)
// 입력 전: 위 동그란 버튼 = 내가 친 검색어 그대로(없으면 예시), 아래 목록 = 검색 결과에서 골라 본 곳
const SEARCH_EXAMPLES = ["융합교육관 303", "솔성관", "컨퍼런스홀 1", "PC실"];

// 가로로 넘기는 줄: 휴대폰은 손가락으로 밀면 되고, PC는 마우스로 잡아끌어도 넘어가게 해요.
// 끌다가 손을 뗄 때는 칩이 눌리지 않게 막아요.
function useDragScroll() {
  const drag = React.useRef(null);
  return {
    onPointerDown(e) {
      if (e.pointerType !== "mouse") return; // 터치는 브라우저 기본 스크롤 그대로
      drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
    },
    onPointerMove(e) {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.x;
      if (Math.abs(dx) > 4) d.moved = true;
      e.currentTarget.scrollLeft = d.left - dx;
    },
    onPointerUp() { setTimeout(() => { drag.current = null; }, 0); },
    onPointerLeave() { drag.current = null; },
    onClickCapture(e) {
      if (drag.current && drag.current.moved) { e.stopPropagation(); e.preventDefault(); }
    },
  };
}

function SearchScreen() {
  // "전체 삭제"는 바로 지우지 않고 아래에서 올라오는 선택지로 한 번 더 물어봐요 (ActionSheet는 MyPageScreen.jsx)
  const [askClear, setAskClear] = React.useState(false);
  const app = useApp();
  const chipDrag = useDragScroll();
  const [q, setQ] = React.useState("");
  const { buildings, rooms } = DB.search(q);
  const has = q.trim().length > 0;

  // 검색 결과 → 홈 지도에서 그 건물 선택(사진·도보 시간·길 찾기/내부도 보기) → 거기서 건물 내부도
  // label: 최근 검색에 남길 이름 — 입력 중이던 글자(예: "융합교") 대신 고른 결과의 전체 이름
  function openRoute(code, roomId, label) {
    app.addTyped(q);              // 위 버튼: 친 글자 그대로
    app.addSearch(label || q);    // 아래 목록: 고른 결과 이름
    if (!DB.coordsOf(code)) {
      // 지도 위치는 없지만 내부도가 있으면 바로 내부도로
      const b = DB.buildingByCode(code);
      if (b) app.nav.push("floor", { buildingId: b.id, roomId });
      else app.toast("아직 위치 정보가 없는 건물이에요");
      return;
    }
    app.showOnMap("campus", code, roomId);
  }

  return (
    <div className="screen">
      <div className="search-head">
        <button className="icon-btn" onClick={app.nav.pop} aria-label="뒤로"><IconBack /></button>
        <div className="search-input">
          <IconSearch />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && has) { app.addTyped(q); e.target.blur(); } }}
            placeholder="건물, 강의실 검색"
            enterKeyHint="search"
          />
          {has && (
            <button className="clear-btn" onClick={() => setQ("")} aria-label="지우기"><IconClose size={14} /></button>
          )}
        </div>
      </div>

      <div className="list-page">
        {!has && (
          <div className="search-empty">
            <div className="chips one-line" {...chipDrag}>
              {/* 내가 친 검색어가 앞에 붙고, 예시는 하나씩 밀려나 사라져요 (예시 4칸 → 친 검색어가 4개 넘으면 최대 8개) */}
              {[...app.typed, ...SEARCH_EXAMPLES.filter((ex) => !app.typed.includes(ex))]
                .slice(0, Math.max(SEARCH_EXAMPLES.length, app.typed.length))
                .map((ex) => (
                <button key={ex} className="chip" onClick={() => setQ(ex)}>{ex}</button>
              ))}
            </div>
          </div>
        )}

        {!has && app.searches.length > 0 && (
          <div className="recent-search">
            <div className="recent-head">
              <strong>최근 본 장소</strong>
              <button className="text-btn" onClick={() => setAskClear(true)}>전체 삭제</button>
            </div>
            {app.searches.map((s) => (
              <div key={s} className="recent-row">
                <button className="recent-text" onClick={() => setQ(s)}><IconClock size={16} /> {s}</button>
                <button className="recent-del" onClick={() => app.removeSearch(s)} aria-label={`${s} 삭제`}><IconClose size={14} /></button>
              </div>
            ))}
          </div>
        )}

        {has && buildings.length === 0 && rooms.length === 0 && <EmptyState>"{q}" 검색 결과가 없어요</EmptyState>}

        {buildings.length > 0 && (
          <>
            <SectionTitle count={buildings.length}>건물</SectionTitle>
            {buildings.map((c) => (
              <ListRow
                key={c.code}
                title={c.name}
                sub={campusSub(c)}
                badge={DB.buildingByCode(c.code) ? "내부도" : null}
                onClick={() => openRoute(c.code, null, c.name)}
              />
            ))}
          </>
        )}

        {rooms.length > 0 && (
          <>
            <SectionTitle count={rooms.length}>강의실</SectionTitle>
            {rooms.slice(0, 80).map((r) => (
              <ListRow
                key={r.id}
                title={`${r.number}호 · ${r.name}`}
                sub={`${DB.building(r.buildingId).name} · ${DB.floorLabel(r.floor)}`}
                onClick={() => openRoute(DB.building(r.buildingId).code, r.id, `${DB.building(r.buildingId).name} ${r.number}`)}
              />
            ))}
          </>
        )}
      </div>
      {askClear && (
        <ActionSheet
          onClose={() => setAskClear(false)}
          actions={[{ label: "최근 본 장소 전체 삭제", danger: true, onClick: () => { app.clearSearches(); app.toast("최근 본 장소를 지웠어요"); } }]}
        />
      )}
    </div>
  );
}
