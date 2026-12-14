// 화면 맨 위 빈 공간 (PC 미리보기 폰 프레임의 둥근 모서리 아래 여백)
//  - 예전에는 아이폰 상태바(9:41·신호·와이파이·배터리)를 그렸는데 지웠어요.
//  - 실제 휴대폰 화면(폭 500px 이하)에서는 CSS로 아예 숨겨요.
function StatusBar() {
  return <div className="statusbar" aria-hidden="true" />;
}
