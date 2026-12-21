// 건물내부도 탭: ERICA 전체 건물 목록 (Figma "건물 내부도 보기 · ERICA 전체 목록")
// 목록의 건물(모두 내부도 있음)을 누르면 층별 평면도로 이동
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

// 건물 한 줄 (Figma "1001" · 건물내부도 / 동 번호와 시설)
// [301동] 제1공학관 [오픈스페이스][프린터기]  ›   — 시설 배지는 그 건물에 데이터가 있을 때만 떠요
// 시설 배지 [오픈스페이스][프린터기] — 데이터가 있는 건물만 (건물 목록·즐겨찾기 건물 줄에서 같이 써요)
function FacilBadges({ code }) {
  const b = DB.buildingByCode(code);
  const hasOpen = b && DB.openSpaces(b.id).length > 0;
  const hasPrinter = b && DB.printers(b.id).length > 0;
  if (!hasOpen && !hasPrinter) return null;
  return (
    <span className="bld-facils">
      {hasOpen && <span className="facil-badge open">오픈스페이스</span>}
      {hasPrinter && <span className="facil-badge printer">프린터기</span>}
    </span>
  );
}

function BuildingRow({ c, onClick }) {
  return (
    <div className="bld-item">
      <button className="bld-row" onClick={onClick}>
        <span className="bld-dong">{c.code}{/^\d/.test(c.code) ? "동" : ""}</span>
        <span className="bld-main">
          <span className="bld-name">{c.name}</span>
          <FacilBadges code={c.code} />
        </span>
      </button>
      <StarButton kind="buildings" id={c.code} />
      <button className="bld-chev" onClick={onClick} aria-label={`${c.name} 보기`} tabIndex={-1}><IconRowChevron /></button>
    </div>
  );
}

function BuildingsScreen() {
  const app = useApp();
  const favBuildings = app.favs.buildings.map(DB.campus).filter(Boolean);
  const [favOpen, setFavOpen] = React.useState(false);   // 즐겨찾기 건물: 처음엔 3개만, "전체 보기"로 펼침
  const favMore = favBuildings.length > FAV_PREVIEW;

  const row = (c) => <BuildingRow key={c.code} c={c} onClick={() => openBuilding(app, c.code)} />;

  // 즐겨찾기한 건물은 건물 사진으로 (즐겨찾기 탭의 건물 줄과 같은 모양)
  const favRow = (c) => {
    const b = DB.buildingByCode(c.code);
    return (
      <FavRow
        key={c.code}
        mark={b ? <Img className="fav-mark photo" src={b.photo} /> : <span className="fav-mark photo empty"><IconFavBuilding /></span>}
        title={c.name}
        badges={<FacilBadges code={c.code} />}
        sub={campusSub(c)}
        onOpen={() => openBuilding(app, c.code)}
      />
    );
  };

  // Figma "건물 내부도 보기 · ERICA 전체 목록": 회색 배경 + 흰 카드
  return (
    <div className="screen bld-page">
      <div className="fav-head"><h1>건물 내부도 보기</h1></div>
      <div className="list-page bld-list">
        {favBuildings.length > 0 && (
          <section className="fav-card bld-fav">
            <h2 className="fav-card-title"><span className="bld-fav-star"><IconStar size={18} solid /></span>즐겨찾기한 건물</h2>
            {(favOpen || !favMore ? favBuildings : favBuildings.slice(0, FAV_PREVIEW)).map(favRow)}
            {favMore && (
              <button className="fav-more" onClick={() => setFavOpen(!favOpen)} aria-expanded={favOpen}>
                {favOpen ? "접기" : `전체 보기 (${favBuildings.length})`}
                <span className={"fav-more-arrow" + (favOpen ? " up" : "")}><IconChevron size={14} /></span>
              </button>
            )}
          </section>
        )}
        {CAMPUS_GROUPS.map((g) => (
          <React.Fragment key={g.title}>
            <h2 className="bld-group-title">{g.title}<span>{g.items.length}곳</span></h2>
            <div className="bld-card">{g.items.map(row)}</div>
          </React.Fragment>
        ))}
        <p className="source-note">출처 · 한양대학교 ERICA 캠퍼스 안내도</p>
      </div>
    </div>
  );
}
