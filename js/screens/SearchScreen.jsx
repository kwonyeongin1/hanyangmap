// 검색 (Figma "02 · 검색": 입력 전 / 전체 호실 / 강의실 결과 / 건물 결과)
const SEARCH_EXAMPLES = ["융합교육관 303", "솔성관", "컨퍼런스홀 1", "PC실"];

function SearchScreen() {
  const app = useApp();
  const [q, setQ] = React.useState("");
  const { buildings, rooms } = DB.search(q);
  const has = q.trim().length > 0;

  // 검색 결과 → 홈 지도에서 그 건물 선택(사진·도보 시간·길 찾기/내부도 보기) → 거기서 건물 내부도
  function openRoute(code, roomId) {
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
            <p>이렇게 검색해 보세요</p>
            <div className="chips wrap">
              {SEARCH_EXAMPLES.map((ex) => (
                <button key={ex} className="chip" onClick={() => setQ(ex)}>{ex}</button>
              ))}
            </div>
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
                onClick={() => openRoute(c.code)}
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
                onClick={() => openRoute(DB.building(r.buildingId).code, r.id)}
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
