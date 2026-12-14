// 편의시설 (층별 내부도의 "오픈스페이스 →", "프린트기 →" 버튼)
//
// 프린트기: 목록에 없는 건물은 버튼을 누르면 "등록된 프린트기가 없어요"라고 나와요.
//   추가하려면 아래 목록에 한 줄씩 넣으면 돼요. x, y = 평면도 위 위치(%, 왼쪽 위 기준)
//   예: { buildingId: "sol", floor: "3", name: "3층 복도 프린트기", x: 50.2, y: 65.5, verified: true },
//   buildingId: sol(솔성관) / conf(컨퍼런스홀) / design(디자인교육관) / fusion(융합교육관)
const PRINTERS = [
  // 융합교육관 5층 507호(휴게실) — 위치는 507호 핀과 같은 곳
  { buildingId: "fusion", floor: "5", name: "507호 휴게실 프린트기", x: 24.1, y: 76.8, verified: true },
];

// 오픈스페이스: 호실 이름에 "오픈스페이스" 또는 "OPEN SPACE"가 들어간 곳을 자동으로 모아요.
// 따로 추가하고 싶은 호실이 있으면 아래 목록에 호실 id를 넣으세요. (예: "fusion-212" 스터디룸1)
const EXTRA_OPEN_SPACES = [];
