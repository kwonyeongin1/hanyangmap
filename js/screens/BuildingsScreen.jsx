// 건물내부도 탭: ERICA 전체 건물 목록 (Figma "건물 내부도 보기 · ERICA 전체 목록")
// 내부도가 있는 건물(솔성관·컨퍼런스홀·디자인교육관·융합교육관)을 누르면 층별 평면도로 이동
function openBuilding(app, code, extra = {}) {
  const b = DB.buildingByCode(code);
  if (b) {
    app.nav.push("floor", { buildingId: b.id, ...extra });
    return;
  }
  // 내부도가 없는 건물은 홈 지도에서 위치를 보여줌
  if (DB.coordsOf(code)) {
    app.showOnMap("campus", code);
  } else {
    app.toast("아직 위치 정보가 없는 건물이에요");
  }
}

const campusSub = campusSubText;

function BuildingsScreen() {
  const app = useApp();
  const favBuildings = app.favs.buildings.map(DB.campus).filter(Boolean);

  const row = (c) => (
    <ListRow
      key={c.code}
      title={c.name}
      sub={campusSub(c)}
      badge={DB.buildingByCode(c.code) ? "내부도" : null}
      onClick={() => openBuilding(app, c.code)}
    />
  );

  return (
    <div className="screen">
      <Header title="건물 내부도 보기" />
      <div className="list-page">
        {favBuildings.length > 0 && (
          <>
            <SectionTitle icon={<IconStar size={18} />}>
              <span className="fav-title">즐겨찾기한 건물</span>
            </SectionTitle>
            {favBuildings.map(row)}
          </>
        )}
        {CAMPUS_GROUPS.map((g) => (
          <React.Fragment key={g.title}>
            <SectionTitle>{g.title} · {g.items.length}곳</SectionTitle>
            {g.items.map(row)}
          </React.Fragment>
        ))}
        <p className="source-note">출처 · 한양대학교 ERICA 캠퍼스 안내도</p>
      </div>
    </div>
  );
}
