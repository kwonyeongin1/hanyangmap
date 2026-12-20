// 학교 주요 행사 목록 (홈 시트 2페이지) + 행사 상세(카드뉴스)

// onPick이 있으면(홈 시트) 지도에서 그 행사를 선택 → 행사 핀이 가운데로 오고 "길 찾기 / 카드뉴스 보기" 시트가 떠요
function EventList({ onPick }) {
  const { nav } = useApp();
  return (
    <div className="event-list">
      <div className="sheet-title-row">
        <h2>학교 주요 행사</h2>
      </div>
      {EVENTS.map((ev) => (
        <button key={ev.id} className="event-row" onClick={() => (onPick ? onPick(ev.id) : nav.push("event", { eventId: ev.id }))}>
          {/* 지도에 있는 행사 핀과 같은 모양 (행사 종류 색 + 흰 달력), 칸 배경은 같은 색을 연하게(18%) */}
          <span className="row-icon ev-row-pin" style={{ background: eventColor(ev) + "2E" }}>
            <span className="ev-drop" style={{ background: eventColor(ev) }} dangerouslySetInnerHTML={{ __html: PIN_SVG.calendar }} />
          </span>
          <span className="row-text">
            <span className="row-title">{ev.title}</span>
            <span className="row-sub">{ev.when}</span>
            <span className="row-sub">{ev.place}</span>
          </span>
          <span className="row-right"><IconChevron /></span>
        </button>
      ))}
    </div>
  );
}

// 행사 상세: 카드뉴스 넘겨보기 + 설명 + 길 찾기 (Figma "카드뉴스 1~6")
function EventScreen({ eventId }) {
  const { nav, toast, startRoute } = useApp();
  const ev = DB.event(eventId);
  const [idx, setIdx] = React.useState(0);
  const trackRef = React.useRef(null);
  if (!ev) return null;

  function go(i) {
    const n = Math.max(0, Math.min(ev.cards.length - 1, i));
    const el = trackRef.current;
    if (el) el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  }
  function onScroll(e) {
    const el = e.currentTarget;
    setIdx(Math.round(el.scrollLeft / el.clientWidth));
  }

  return (
    <div className="screen">
      <Header title="학교 주요 행사" onBack={nav.pop} right={<StarButton kind="events" id={ev.id} />} />
      <div className="event-scroll">
        <div className="carousel">
          <div className="carousel-track" ref={trackRef} onScroll={onScroll}>
            {ev.cards.map((src, i) => (
              <Img key={src} src={src} alt={`${ev.title} 카드뉴스 ${i + 1}`} draggable="false" />
            ))}
          </div>
          {ev.cards.length > 1 && (
            <>
              {idx > 0 && <button className="carousel-arrow left" onClick={() => go(idx - 1)} aria-label="이전"><IconBack /></button>}
              {idx < ev.cards.length - 1 && (
                <button className="carousel-arrow right" onClick={() => go(idx + 1)} aria-label="다음"><IconChevron size={24} /></button>
              )}
            </>
          )}
        </div>
        {ev.cards.length > 1 && (
          <div className="dots dark">
            {ev.cards.map((_, i) => (
              <button key={i} className={i === idx ? "on" : ""} onClick={() => go(i)} aria-label={`${i + 1}번째 카드`} />
            ))}
          </div>
        )}

        <div className="event-body">
          <h2>{ev.title}</h2>
          <dl className="event-meta">
            <div><dt>일시</dt><dd>{ev.when}</dd></div>
            <div><dt>장소</dt><dd>{ev.place}</dd></div>
            <div><dt>주최</dt><dd>{ev.host}</dd></div>
          </dl>
          <p className="event-summary">{ev.summary}</p>
        </div>
      </div>
      <div className="bottom-cta">
        <button className="btn primary block" onClick={() => startRoute({ kind: "event", id: ev.id })}>길 찾기</button>
      </div>
    </div>
  );
}
