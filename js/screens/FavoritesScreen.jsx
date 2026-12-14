// 즐겨찾기 (Figma "06 · 즐겨찾기 · 건물 / 강의실 / 행사", "편집 및 해제")
// 회색 배경 위 흰 카드 3개(건물·강의실·행사) + 개수 배지
// 왼쪽 표시: 건물 = 사진, 강의실 = 남색 호실 표찰(3F / 303), 행사 = 달력(10월 14, 행사별 색 띠)

// 호실 표찰용 층 표시: "3" → "3F", "B1" → "B1", "M3" → "M3"
function floorTag(floor) {
  return /^\d+$/.test(floor) ? floor + "F" : floor;
}
// 행사 날짜: when "10.14(수) ..." → { month: 10, day: 14 }
function eventDate(ev) {
  const m = /^(\d+)\.(\d+)/.exec(ev.when || "");
  return m ? { month: +m[1], day: +m[2] } : null;
}

function FavCard({ title, count, children }) {
  return (
    <section className="fav-card">
      <h2 className="fav-card-title">
        {title}
        <span className="fav-count">{count}</span>
      </h2>
      {children}
    </section>
  );
}

// 카드 안 한 줄: [표시] 제목/부제 [› 또는 ⊖]
function FavRow({ mark, title, sub, editing, onOpen, onRemove, removeLabel }) {
  return (
    <div className="fav-row">
      <button className="fav-row-main" onClick={onOpen} disabled={editing}>
        {mark}
        <span className="fav-text">
          <strong>{title}</strong>
          <span>{sub}</span>
        </span>
        {!editing && <span className="fav-chev"><IconChevron size={18} /></span>}
      </button>
      {editing && (
        <button className="fav-remove" onClick={onRemove} aria-label={removeLabel}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#EF4444" strokeWidth="1.8" />
            <path d="M7.5 12h9" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}

function FavoritesScreen() {
  const app = useApp();
  const { favs, toggleFav, classes, nav } = app;
  const [editing, setEditing] = React.useState(false);
  useBackHandler(editing, () => setEditing(false));   // 휴대폰 뒤로가기 = 편집 끝

  const buildings = favs.buildings.map(DB.campus).filter(Boolean);
  const rooms = favs.rooms.map(DB.room).filter(Boolean);
  const events = favs.events.map(DB.event).filter(Boolean);
  const empty = !buildings.length && !rooms.length && !events.length;

  // 강의실 부제: 그 강의실에서 듣는 수업 이름이 있으면 수업 이름, 없으면 호실 이름
  function roomSub(r) {
    const c = classes.find((x) => x.roomId === r.id);
    return c ? c.title : r.name;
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
        {empty && <EmptyState>아직 즐겨찾기가 없어요. 건물·강의실·행사에서 ☆를 눌러 추가해 보세요</EmptyState>}

        {buildings.length > 0 && (
          <FavCard title="건물" count={buildings.length}>
            {buildings.map((c) => {
              const b = DB.buildingByCode(c.code);
              return (
                <FavRow
                  key={c.code}
                  editing={editing}
                  mark={b ? (
                    <img className="fav-mark photo" src={b.photo} alt="" />
                  ) : (
                    <span className="fav-mark photo empty"><IconBuilding /></span>
                  )}
                  title={c.name}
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
          <FavCard title="강의실" count={rooms.length}>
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
          <FavCard title="행사" count={events.length}>
            {events.map((ev) => {
              const d = eventDate(ev);
              const tint = ev.tint || { bar: "#1E5BD6", bg: "#EAF1FF" };
              return (
                <FavRow
                  key={ev.id}
                  editing={editing}
                  mark={
                    <span className="fav-mark cal" style={{ background: tint.bg, "--bar": tint.bar }}>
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
