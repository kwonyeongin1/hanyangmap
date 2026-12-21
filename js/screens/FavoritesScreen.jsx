// 즐겨찾기 (Figma "06 · 즐겨찾기 · 건물 / 강의실 / 행사", "편집 및 해제")
// 회색 배경 위 흰 카드 3개(건물·강의실·행사) + 개수 배지
// 왼쪽 표시: 건물 = 사진, 강의실 = 회색 표찰(파란 층 배지 3F + 303), 행사 = 회색 날짜(파란 10월 + 14)
// (Figma "06 · 즐겨찾기" › "1000" 화면: 호실 표찰 C안, 행사 날짜 A안, 개수 배지는 회색)

// 호실 표찰용 층 표시: "3" → "3F", "B1" → "B1", "M3" → "M3"
function floorTag(floor) {
  return /^\d+$/.test(floor) ? floor + "F" : floor;
}
// 행사 날짜: when "10.14(수) ..." → { month: 10, day: 14 }
function eventDate(ev) {
  const m = /^(\d+)\.(\d+)/.exec(ev.when || "");
  return m ? { month: +m[1], day: +m[2] } : null;
}

// 카드 제목 왼쪽 분류 아이콘 (Figma "즐겨찾기 / 분류 아이콘": 건물 파랑, 강의실 초록 책, 행사 보라 달력)
const FAV_KIND_ICON = { building: IconFavBuilding, room: IconFavBook, event: IconFavCalendar };

// 처음엔 FAV_PREVIEW개만 보여주고, 더 있으면 아래 "전체 보기"로 펼쳐요 (편집 중엔 전부)
const FAV_PREVIEW = 3;
function FavCard({ kind, title, count, editing, children }) {
  const KindIcon = FAV_KIND_ICON[kind];
  const [open, setOpen] = React.useState(false);
  const rows = React.Children.toArray(children);
  const more = rows.length > FAV_PREVIEW;
  const showAll = open || editing || !more;
  return (
    <section className={"fav-card " + kind}>
      <h2 className="fav-card-title">
        <span className="fav-kind"><KindIcon /></span>
        {title}
        <span className="fav-count">{count}</span>
      </h2>
      {showAll ? rows : rows.slice(0, FAV_PREVIEW)}
      {more && !editing && (
        <button className="fav-more" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? "접기" : `전체 보기 (${rows.length})`}
          <span className={"fav-more-arrow" + (open ? " up" : "")}><IconChevron size={14} /></span>
        </button>
      )}
    </section>
  );
}

// 카드 안 한 줄: [표시] 제목/부제 [› 또는 ⊖]
function FavRow({ mark, title, badges, sub, editing, onOpen, onRemove, removeLabel }) {
  return (
    <div className="fav-row">
      <button className="fav-row-main" onClick={onOpen} disabled={editing}>
        {mark}
        <span className="fav-text">
          {badges ? <span className="fav-title-line"><strong>{title}</strong>{badges}</span> : <strong>{title}</strong>}
          <span>{sub}</span>
        </span>
        {!editing && <span className="fav-chev"><IconRowChevron /></span>}
      </button>
      {editing && (
        <button className="fav-remove" onClick={onRemove} aria-label={removeLabel}>
          {/* Figma "즐겨찾기 / 행 해제" 32px */}
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="#EF4444" strokeWidth="1.5">
            <circle cx="16" cy="16" r="10" />
            <path d="M11 16H21" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}

function FavoritesScreen() {
  const app = useApp();
  const { favs, toggleFav, nav } = app;
  const [editing, setEditing] = React.useState(false);
  useBackHandler(editing, () => setEditing(false));   // 휴대폰 뒤로가기 = 편집 끝

  const buildings = favs.buildings.map(DB.campus).filter(Boolean);
  const rooms = favs.rooms.map(DB.room).filter(Boolean);
  const events = favs.events.map(DB.event).filter(Boolean);
  const empty = !buildings.length && !rooms.length && !events.length;

  // 강의실 부제: 그 강의실에서 듣는 수업 이름이 있으면 수업 이름, 없으면 호실 이름
  // 강의실 아래 작은 글씨: 시간표 과목명 말고 강의실 이름 (예: 소극장, 강의실)
  function roomSub(r) {
    return r.name;
  }

  return (
    <div className="screen favorites-v2">
      <div className="fav-head">
        <h1>즐겨찾기</h1>
        {!empty && (
          <button className={"fav-edit" + (editing ? " on" : "")} onClick={() => setEditing(!editing)}>
            {editing ? "완료" : "편집"}
          </button>
        )}
      </div>

      <div className="fav-list">
        {/* Figma "08 · 즐겨찾기 없음" */}
        {empty && (
          <div className="fav-empty">
            <span className="fav-empty-icon"><IconStar size={28} /></span>
            <strong>아직 저장한 즐겨찾기가 없어요</strong>
            <p>건물, 강의실, 행사를 저장하면<br />이곳에서 모아 볼 수 있어요.</p>
            <button className="fav-empty-btn" onClick={() => nav.goTab("buildings")}>건물 찾아보기</button>
          </div>
        )}

        {buildings.length > 0 && (
          <FavCard editing={editing} kind="building" title="건물" count={buildings.length}>
            {buildings.map((c) => {
              const b = DB.buildingByCode(c.code);
              return (
                <FavRow
                  key={c.code}
                  editing={editing}
                  mark={b ? (
                    <Img className="fav-mark photo" src={b.photo} />
                  ) : (
                    <span className="fav-mark photo empty"><IconFavBuilding /></span>
                  )}
                  title={c.name}
                  badges={<FacilBadges code={c.code} />}
                  sub={campusSub(c)}
                  onOpen={() => openBuilding(app, c.code)}
                  onRemove={() => toggleFav("buildings", c.code)}
                  removeLabel={`${c.name} 즐겨찾기 해제`}
                />
              );
            })}
          </FavCard>
        )}

        {rooms.length > 0 && (
          <FavCard editing={editing} kind="room" title="강의실" count={rooms.length}>
            {rooms.map((r) => (
              <FavRow
                key={r.id}
                editing={editing}
                mark={
                  <span className="fav-mark room">
                    <small>{floorTag(r.floor)}</small>
                    <b>{r.number}</b>
                  </span>
                }
                title={DB.roomLabel(r)}
                sub={roomSub(r)}
                onOpen={() => nav.push("floor", { buildingId: r.buildingId, roomId: r.id })}
                onRemove={() => toggleFav("rooms", r.id)}
                removeLabel={`${DB.roomLabel(r)} 즐겨찾기 해제`}
              />
            ))}
          </FavCard>
        )}

        {events.length > 0 && (
          <FavCard editing={editing} kind="event" title="행사" count={events.length}>
            {events.map((ev) => {
              const d = eventDate(ev);
              return (
                <FavRow
                  key={ev.id}
                  editing={editing}
                  mark={
                    // 달력 칸: 위쪽 선 색 = 지도 행사 핀 색
                    <span className="fav-mark cal" style={{ "--ev": eventColor(ev) }}>
                      <small>{d ? d.month + "월" : ""}</small>
                      <b>{d ? d.day : "·"}</b>
                    </span>
                  }
                  title={ev.title}
                  sub={ev.when}
                  onOpen={() => nav.push("event", { eventId: ev.id })}
                  onRemove={() => toggleFav("events", ev.id)}
                  removeLabel={`${ev.title} 즐겨찾기 해제`}
                />
              );
            })}
          </FavCard>
        )}
      </div>
    </div>
  );
}
