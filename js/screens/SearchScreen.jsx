// 검색 (Figma "02 · 검색": 입력 전 / 전체 호실 / 강의실 결과 / 건물 결과)
// 입력 전: 검색 예시 버튼 + 최근 검색어 (결과를 눌렀거나 검색 버튼을 누른 검색어만 저장)
const SEARCH_EXAMPLES = ["융합교육관 303", "솔성관", "컨퍼런스홀 1", "PC실"];

function SearchScreen() {
  const app = useApp();
  const [q, setQ] = React.useState("");
  const { buildings, rooms } = DB.search(q);
  const has = q.trim().length > 0;

  // 검색 결과 → 홈 지도에서 그 건물 선택(사진·도보 시간·길 찾기/내부도 보기) → 거기서 건물 내부도
  // label: 최근 검색에 남길 이름 — 입력 중이던 글자(예: "융합교") 대신 고른 결과의 전체 이름
  function openRoute(code, roomId, label) {
    app.addSearch(label || q);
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
            onKeyDown={(e) => { if (e.key === "Enter" && has && (buildings.length || rooms.length)) { app.addSearch(q); e.target.blur(); } }}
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
            <div className="chips wrap">
              {SEARCH_EXAMPLES.map((ex) => (
                <button key={ex} className="chip" onClick={() => setQ(ex)}>{ex}</button>
              ))}
            </div>
          </div>
        )}

        {!has && app.searches.length > 0 && (
          <div className="recent-search">
            <div className="recent-head">
              <strong>최근 검색</strong>
              <button className="text-btn" onClick={app.clearSearches}>전체 삭제</button>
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
    </div>
  );
}
