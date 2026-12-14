// 수업 추가/수정 시트 (Figma "수업 입력/수정")
function ClassForm({ cls, defaultDay, onClose }) {
  const { saveClass, deleteClass, toast } = useApp();
  const isNew = !cls;
  const [title, setTitle] = React.useState(cls ? cls.title : "");
  const [roomId, setRoomId] = React.useState(cls ? cls.roomId : null);
  const [type, setType] = React.useState(cls ? cls.type : "major");
  const [days, setDays] = React.useState(cls ? cls.days : [defaultDay]);
  const [start, setStart] = React.useState(cls ? cls.start : "09:00");
  const [end, setEnd] = React.useState(cls ? cls.end : "12:00");
  const [picking, setPicking] = React.useState(false);
  const [error, setError] = React.useState("");

  const room = roomId && DB.room(roomId);

  function toggleDay(i) {
    setDays((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i].sort()));
  }

  function save() {
    if (!title.trim()) return setError("과목명을 입력해 주세요");
    if (!roomId) return setError("강의실을 선택해 주세요");
    if (days.length === 0) return setError("요일을 하나 이상 골라 주세요");
    if (start >= end) return setError("종료 시간이 시작 시간보다 늦어야 해요");
    saveClass({
      id: cls ? cls.id : "c" + Date.now(),
      title: title.trim(), type, days, start, end, roomId,
    });
    toast(isNew ? "수업을 추가했어요" : "수업을 저장했어요");
    onClose();
  }

  function remove() {
    deleteClass(cls.id);
    toast(`${cls.title} 수업을 지웠어요`);
    onClose();
  }

  if (picking) {
    return (
      <RoomPicker
        onPick={(r) => { setRoomId(r.id); setPicking(false); setError(""); }}
        onClose={() => setPicking(false)}
      />
    );
  }

  return (
    <BottomSheet title={isNew ? "수업 추가" : "수업 수정"} onClose={onClose}>
      <label className="field-label">과목명</label>
      <input
        className="input"
        value={title}
        onChange={(e) => { setTitle(e.target.value); setError(""); }}
        placeholder="예: 모바일앱개발"
      />

      <label className="field-label">강의실</label>
      <button className="input picker" onClick={() => setPicking(true)}>
        <span className="picker-icon"><IconPin size={20} /></span>
        <span className={room ? "" : "placeholder"}>{room ? DB.roomLabel(room) : "강의실 선택"}</span>
        <IconChevron />
      </button>
      <p className="field-help">강의실을 선택하면 길찾기에 바로 연결돼요</p>

      <label className="field-label">구분</label>
      <div className="segmented">
        <button className={type === "general" ? "on general" : ""} onClick={() => setType("general")}>
          <IconBook size={18} /> 교양
        </button>
        <button className={type === "major" ? "on major" : ""} onClick={() => setType("major")}>
          <IconCap size={18} /> 전공
        </button>
      </div>

      <label className="field-label">요일 (여러 개 선택 가능)</label>
      <div className="day-pick">
        {DAY_NAMES.map((n, i) => (
          <button key={n} className={days.includes(i) ? "on" : ""} onClick={() => toggleDay(i)}>{n}</button>
        ))}
      </div>

      <label className="field-label">시간</label>
      <div className="time-row">
        <label className="time-box">
          <IconClock />
          <span>
            <small>시작</small>
            <input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
          </span>
        </label>
        <span className="tilde">~</span>
        <label className="time-box">
          <IconClock />
          <span>
            <small>종료</small>
            <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
          </span>
        </label>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="btn-row">
        <button className="btn secondary" onClick={onClose}>취소</button>
        <button className="btn primary" onClick={save}>저장하기</button>
      </div>
      {!isNew && (
        <button className="text-btn danger center" onClick={remove}>이 수업 삭제</button>
      )}
    </BottomSheet>
  );
}

// 강의실 선택: 건물/호실 검색해서 고르기
function RoomPicker({ onPick, onClose }) {
  const [q, setQ] = React.useState("");
  const { rooms } = DB.search(q);
  // 건물 이름만 쳐도 그 건물 호실이 나오도록
  const list = rooms.length ? rooms : q.trim() ? ROOMS.filter((r) => DB.building(r.buildingId).name.includes(q.trim())) : [];
  return (
    <BottomSheet title="강의실 선택" onClose={onClose} tall>
      <div className="search-input">
        <IconSearch />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="예: 융합교육관 303, 솔성관 415" />
      </div>
      <div className="picker-list">
        {!q.trim() && <EmptyState>건물 이름이나 호실 번호로 찾아보세요</EmptyState>}
        {q.trim() && list.length === 0 && <EmptyState>검색 결과가 없어요</EmptyState>}
        {list.slice(0, 60).map((r) => (
          <ListRow
            key={r.id}
            title={`${r.number}호 · ${r.name}`}
            sub={`${DB.building(r.buildingId).name} · ${DB.floorLabel(r.floor)}`}
            onClick={() => onPick(r)}
          />
        ))}
      </div>
    </BottomSheet>
  );
}
