// 건물 테이블
// - photo: 건물 외관 사진 (Figma "건물 외관")
// - lat, lng: 카카오 지도에 건물 핀을 찍을 위치
//   카카오 장소 검색으로 확인한 실제 좌표예요.
// - floors: 층 목록 (순서 = 층 선택 탭 순서), plan = 평면도 이미지, w/h = 평면도 원본 크기(px)
const BUILDINGS = [
  {
    id: "sol", code: "202",
    name: "솔성관",
    photo: "assets/buildings/sol.jpg",
    lat: 37.299504, lng: 126.835004, coordsVerified: true,
    floors: [
      { floor: "1", plan: "assets/plans/sol_1.png", w: 936, h: 529 },
      { floor: "2", plan: "assets/plans/sol_2.png", w: 936, h: 516 },
      { floor: "3", plan: "assets/plans/sol_3.png", w: 936, h: 509 },
      { floor: "4", plan: "assets/plans/sol_4.png", w: 936, h: 513 },
      { floor: "5", plan: "assets/plans/sol_5.png", w: 936, h: 518 },
    ],
  },
  {
    id: "conf", code: "206",
    name: "컨퍼런스홀",
    photo: "assets/buildings/conf.jpg",
    lat: 37.299092, lng: 126.836863, coordsVerified: true,
    floors: [
      { floor: "B1", plan: "assets/plans/conf_B1.png", w: 800, h: 566 },
      { floor: "1", plan: "assets/plans/conf_1.png", w: 800, h: 566 },
      { floor: "2", plan: "assets/plans/conf_2.png", w: 800, h: 566 },
      { floor: "3", plan: "assets/plans/conf_3.png", w: 800, h: 566 },
      { floor: "M3", plan: "assets/plans/conf_M3.png", w: 800, h: 566 },
      { floor: "5", plan: "assets/plans/conf_5.png", w: 800, h: 566 },
    ],
  },
  {
    id: "design", code: "110",
    name: "디자인교육관",
    photo: "assets/buildings/design.jpg",
    lat: 37.296987, lng: 126.831242, coordsVerified: true,
    floors: [
      { floor: "1", plan: "assets/plans/design_1.png", w: 936, h: 559 },
      { floor: "2", plan: "assets/plans/design_2.png", w: 936, h: 569 },
      { floor: "3", plan: "assets/plans/design_3.png", w: 936, h: 517 },
      { floor: "4", plan: "assets/plans/design_4.png", w: 936, h: 536 },
    ],
  },
  {
    id: "fusion", code: "317",
    name: "융합교육관",
    photo: "assets/buildings/fusion.jpg",
    lat: 37.295704, lng: 126.838442, coordsVerified: true,
    floors: [
      { floor: "1", plan: "assets/plans/fusion_1.png", w: 800, h: 566 },
      { floor: "2", plan: "assets/plans/fusion_2.png", w: 800, h: 566 },
      { floor: "3", plan: "assets/plans/fusion_3.png", w: 800, h: 566 },
      { floor: "4", plan: "assets/plans/fusion_4.png", w: 800, h: 566 },
      { floor: "5", plan: "assets/plans/fusion_5.png", w: 800, h: 566 },
      { floor: "6", plan: "assets/plans/fusion_6.png", w: 800, h: 566 },
    ],
  },
];
