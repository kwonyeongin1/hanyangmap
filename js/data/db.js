// 데이터 조회 함수 모음 (화면에서는 테이블을 직접 뒤지지 말고 이 함수들을 써요)

// "202동 · 글로벌문화통상관"
function campusSubText(c) {
  return c.code + (/^\d/.test(c.code) ? "동" : "") + (c.alias ? " · " + c.alias : "");
}

const DB = {
  building(id) {
    return BUILDINGS.find((b) => b.id === id);
  },

  // 동 번호로 내부도가 있는 건물 찾기 (없으면 undefined)
  buildingByCode(code) {
    return BUILDINGS.find((b) => b.code === code);
  },

  campus(code) {
    return CAMPUS.find((c) => c.code === code);
  },

  room(id) {
    return ROOMS.find((r) => r.id === id);
  },

  event(id) {
    return EVENTS.find((e) => e.id === id);
  },

  // 동 번호 → 지도 좌표 (내부도 건물은 BUILDINGS 좌표 우선)
  coordsOf(code) {
    const b = DB.buildingByCode(code);
    if (b && b.lat != null) return { lat: b.lat, lng: b.lng };
    const c = CAMPUS_COORDS[code];
    return c ? { lat: c[0], lng: c[1] } : null;
  },

  // 지도/길찾기 목적지 하나로 통일: { kind, name, sub, lat, lng, photo, code?, buildingId?, eventId? }
  target(kind, id) {
    if (kind === "campus") {
      const c = DB.campus(id);
      const pos = c && DB.coordsOf(id);
      if (!pos) return null;
      const b = DB.buildingByCode(id);
      return { kind, code: id, name: c.name, sub: campusSubText(c), photo: b ? b.photo : null,
               buildingId: b ? b.id : null, lat: pos.lat, lng: pos.lng };
    }
    if (kind === "event") {
      const e = DB.event(id);
      return e && { kind, eventId: id, name: e.title, sub: e.place, photo: e.cards[0], lat: e.lat, lng: e.lng };
    }
    return null;
  },

  // 특정 건물·층의 평면도 정보
  floor(buildingId, floor) {
    const b = DB.building(buildingId);
    return b && b.floors.find((f) => f.floor === floor);
  },

  // 특정 건물·층의 호실 목록
  roomsOn(buildingId, floor) {
    return ROOMS.filter((r) => r.buildingId === buildingId && r.floor === floor);
  },

  // 건물의 오픈스페이스 (호실 이름 기준 + EXTRA_OPEN_SPACES)
  openSpaces(buildingId) {
    return ROOMS.filter((r) => r.buildingId === buildingId &&
      (/오픈스페이스|OPEN SPACE/i.test(r.name) || EXTRA_OPEN_SPACES.includes(r.id)));
  },

  // 건물의 프린트기
  printers(buildingId) {
    return PRINTERS.filter((p) => p.buildingId === buildingId);
  },

  // 수업 → 강의실·건물까지 한 번에
  classDetail(cls) {
    const room = DB.room(cls.roomId);
    const building = room && DB.building(room.buildingId);
    return { ...cls, room, building };
  },

  // 층 이름 표시용: "B1" → "지하1층", "M3" → "M3층", "3" → "3층"
  floorLabel(floor) {
    if (floor.startsWith("B")) return "지하" + floor.slice(1) + "층";
    return floor + "층";
  },

  // 호실 표시용: "융합교육관 303호"
  roomLabel(room) {
    if (!room) return "강의실 미정";
    return `${DB.building(room.buildingId).name} ${room.number}호`;
  },

  // 검색: 건물 이름/동 번호, 호실 번호, 호실 이름 (예: "융합교육관 303", "303", "솔성관", "PC실")
  // 규칙
  //  - 글자 검색어(융합교육관, PC실)는 건물 이름/호실 이름에 포함되면 맞음
  //  - 숫자 검색어(3, 303, B01, 303호)는 호실 번호 "앞자리"로 맞춤 → "융합교육관 3" = 융합교육관 3층 호실
  //  - "202동"처럼 동 번호만 치면 그 건물
  search(query) {
    const q = query.trim();
    if (!q) return { buildings: [], rooms: [] };
    const words = q.split(/\s+/);
    const isNum = (w) => /^[A-Za-z]?\d[\d-]*(호|동)?$/.test(w);
    const textWords = words.filter((w) => !isNum(w));
    const dongWords = words.filter((w) => /^\w+동$/.test(w)).map((w) => w.slice(0, -1).toUpperCase());
    const numWords = words.filter((w) => isNum(w) && !w.endsWith("동")).map((w) => w.replace(/호$/, "").toUpperCase());
    if (dongWords.length && !numWords.length && !words.some((w) => !isNum(w))) {
      return { buildings: CAMPUS.filter((c) => dongWords.includes(c.code)), rooms: [] };
    }

    const nameHit = (c, w) => c.name.includes(w) || (c.alias && c.alias.includes(w));
    let buildings = textWords.length
      ? CAMPUS.filter((c) => textWords.every((w) => nameHit(c, w)))
      : CAMPUS.filter((c) => numWords.includes(c.code));

    const rooms = ROOMS.filter((r) => {
      const text = `${DB.building(r.buildingId).name} ${r.name}`;
      return textWords.every((w) => text.includes(w)) && numWords.every((n) => r.number.toUpperCase().startsWith(n));
    });

    // 건물 이름 + 숫자 → 호실만 (Figma "융합교육관 3 · 전체 호실")
    if (textWords.length && numWords.length) buildings = [];
    // 건물 이름만 → 건물만 (Figma "융합교육관 · 건물 결과")
    const onlyBuilding = !numWords.length && buildings.length > 0;
    return { buildings, rooms: onlyBuilding ? [] : rooms };
  },
};
