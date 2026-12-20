// 편의시설 (층별 내부도의 "오픈스페이스 →", "프린트기 →" 버튼)
//
// 프린트기: 목록에 없는 건물은 버튼을 누르면 "등록된 프린트기가 없어요"라고 나와요.
//   추가하려면 아래 목록에 한 줄씩 넣으면 돼요. x, y = 평면도 위 위치(%, 왼쪽 위 기준)
//   예: { buildingId: "sol", floor: "3", name: "3층 복도 프린트기", x: 50.2, y: 65.5, verified: true },
//   buildingId는 js/data/buildings.js, more_buildings*.js의 id
const PRINTERS = [
  // 융합교육관 5층 507호(휴게실) — 위치는 507호 핀과 같은 곳
  { buildingId: "fusion", floor: "5", name: "507호 휴게실 프린트기", x: 24.1, y: 76.8, verified: true },
  // 2026-12-20 건물별 프린트기 목록 (위치는 해당 호실 핀과 같은 곳)
  { buildingId: "eng2", floor: "1", name: "103-1호 PC실 프린트기", x: 48.6, y: 81.8, verified: true },
  { buildingId: "dcult", floor: "1", name: "107호 IC-PBL Open Space 프린트기", x: 47.9, y: 65.1, verified: true },
  { buildingId: "design", floor: "1", name: "102호 공동PC실 프린트기", x: 29.1, y: 57.1, verified: true },
  { buildingId: "biz", floor: "1", name: "101호 IC-PBL 중형 컨퍼런스 홀 프린트기", x: 77.6, y: 86.6, verified: true },
  { buildingId: "sol", floor: "1", name: "112호 IC-PBL 꿈의 둥지(OPEN SPACE) 프린트기", x: 17.3, y: 84.9, verified: true },
  { buildingId: "sci1", floor: "1", name: "129호 해초배양실 프린트기", x: 56, y: 33, verified: true },
  { buildingId: "acad1", floor: "2", name: "203호 복사실 프린트기", x: 39.5, y: 71.9, verified: true },
  { buildingId: "eng1", floor: "1", name: "104호 해동학술정보실(Open Space) 프린트기", x: 24.4, y: 20.7, verified: true },
  { buildingId: "eng4", floor: "B1", name: "B02-1호 IC-PBL 프린트기", x: 50.6, y: 62.7, verified: true },
  { buildingId: "eng5", floor: "1", name: "130호 해동학술정보관(열람실) 프린트기", x: 12.3, y: 46.7, verified: true },
  { buildingId: "pharm", floor: "1", name: "101호 학생라운지 프린트기", x: 53.8, y: 39, verified: true },
  { buildingId: "lib", floor: "2", name: "205-1호 복사실 프린트기", x: 73.4, y: 22.5, verified: true },
  { buildingId: "muse", floor: "2", name: "203호 프린트기", x: 36.1, y: 51.7, verified: true },
];

// 오픈스페이스: 호실 이름에 "오픈스페이스" 또는 "OPEN SPACE"가 들어간 곳을 자동으로 모아요.
// 따로 추가하고 싶은 호실이 있으면 아래 목록에 호실 id를 넣으세요. (예: "fusion-212" 스터디룸1)
// 2026-12-20 건물별 오픈스페이스 목록에서 추가
const EXTRA_OPEN_SPACES = ["eng4-B02-1", "eng5-130", "pharm-101", "eng2-103", "biz-105"];
