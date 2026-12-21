// 평면도 + 강의실 핀
// - selectedId: 빨간 핀으로 강조할 호실
// - showAll: 모든 호실에 작은 점 표시 (데이터 확인용)
// - extraPin: 호실이 아닌 위치에 핀 하나 더 (예: 프린트기) { x, y, label }
function FloorPlan({ floor, rooms, selectedId, showAll, onPinClick, big, extraPin }) {
  if (!floor) return null;
  const pinned = rooms.filter((r) => r.x != null);
  return (
    <div key={floor.plan} className={"floorplan plan-fade" + (big ? " big" : "")} style={{ aspectRatio: `${floor.w} / ${floor.h}` }}>
      <Img src={floor.plan} alt="평면도" draggable="false" />
      {pinned.map((r) => {
        const selected = r.id === selectedId;
        if (!selected && !showAll) return null;
        return (
          <React.Fragment key={r.id}>
          {selected && <span key={"pulse-" + r.id} className="room-pin-pulse" style={{ left: r.x + "%", top: r.y + "%" }} />}
          <button
            key={r.id}
            className={"room-pin" + (selected ? " selected" : "")}
            style={{ left: r.x + "%", top: r.y + "%" }}
            onClick={() => onPinClick && onPinClick(r)}
            aria-label={`${r.number}호 ${r.name}`}
          >
            {selected && <span className="room-pin-label">{r.number}</span>}
          </button>
          </React.Fragment>
        );
      })}
      {extraPin && <span className="room-pin-pulse" style={{ left: extraPin.x + "%", top: extraPin.y + "%" }} />}
      {extraPin && (
        <span className="room-pin selected" style={{ left: extraPin.x + "%", top: extraPin.y + "%" }} aria-label={extraPin.label}>
          <span className="room-pin-label">{extraPin.label}</span>
        </span>
      )}
    </div>
  );
}
