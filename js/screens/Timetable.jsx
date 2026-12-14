// 시간표 (홈 시트 1페이지) — 요일 탭, 수업 카드, 편집 모드, 수업 추가/수정
function Timetable() {
  const { classes, saveClass, deleteClass, nav, toast, startRoute, showOnMap } = useApp();

  // 수업 카드(회색 부분)를 누르면 홈 지도에서 그 강의실 건물을 강조 (건물 사진 핀 + 건물 정보 시트)
  function showClassOnMap(c) {
    const r = classRoute(c);
    if (r.id) showOnMap("campus", r.id, r.roomId);
  }
  const [day, setDay] = React.useState(todayIndex);
  const [editing, setEditing] = React.useState(false);
  const [form, setForm] = React.useState(null); // null | { cls } (cls 없으면 새 수업)
  useBackHandler(editing, () => setEditing(false));   // 휴대폰 뒤로가기 = 편집 끝

  const list = classes
    .filter((c) => c.days.includes(day))
    .sort((a, b) => a.start.localeCompare(b.start))
    .map(DB.classDetail);

  function remove(c) {
    // 여러 요일 수업이면 이 요일만 빼고, 마지막 요일이면 수업 자체를 삭제
    if (c.days.length > 1) {
      // 화면용으로 붙인 room/building은 빼고 저장 (객체 나머지 문법은 Babel standalone에서 충돌 → 직접 나열)
      saveClass({ id: c.id, title: c.title, type: c.type, start: c.start, end: c.end, roomId: c.roomId,
                  days: c.days.filter((d) => d !== day) });
    } else {
      deleteClass(c.id);
    }
    toast(`${c.title} 수업을 지웠어요`);
  }

  return (
    <div className="timetable">
      <div className="sheet-title-row">
        <h2>{editing ? "시간표 편집" : "시간표"}</h2>
        <button className={"text-btn" + (editing ? " primary" : "")} onClick={() => setEditing(!editing)}>
          {editing ? "완료" : "편집"}
        </button>
      </div>

      <div className="day-tabs">
        {DAY_NAMES.map((n, i) => (
          <button key={n} className={"chip" + (i === day ? " active" : "")} onClick={() => setDay(i)}>
            {n}요일
          </button>
        ))}
      </div>

      <div className="class-list">
        {classes.length === 0 && !editing && (
          <EmptyState>
            아직 등록한 수업이 없어요<br />
            오른쪽 위 편집에서 수업을 추가하거나<br />
            마이페이지 › 설정에서 예시 시간표를 불러올 수 있어요
          </EmptyState>
        )}
        {list.length === 0 && (classes.length > 0 || editing) && <EmptyState>{DAY_NAMES[day]}요일에는 수업이 없어요</EmptyState>}
        {list.map((c) => (
          <div key={c.id} className="class-row">
            {editing && (
              <button className="icon-btn" onClick={() => remove(c)} aria-label={`${c.title} 삭제`}>
                <IconMinusCircle />
              </button>
            )}
            <div
              className={"class-card" + (editing ? " editable" : "")}
              onClick={() => (editing ? setForm({ cls: c }) : showClassOnMap(c))}
            >
              <ClassTypeIcon type={c.type} />
              <div className="class-info">
                <strong>{c.title}</strong>
                <span className="class-time">{c.start} ~ {c.end}</span>
                <span className="class-room">{DB.roomLabel(c.room)}</span>
              </div>
              {editing ? (
                <span className="edit-hint">수정</span>
              ) : (
                <button
                  className="route-btn"
                  onClick={(e) => { e.stopPropagation(); startRoute(classRoute(c)); }}
                >
                  길 찾기 <IconChevron size={14} />
                </button>
              )}
            </div>
          </div>
        ))}

        {editing && (
          <button className="add-class" onClick={() => setForm({ cls: null })}>
            <IconPlus /> 수업 추가
          </button>
        )}
      </div>

      {form && <ClassForm cls={form.cls} defaultDay={day} onClose={() => setForm(null)} />}
    </div>
  );
}
