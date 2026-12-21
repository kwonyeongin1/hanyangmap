// 스플래시 (Figma "01 스플래시 · 원본")
// 앱을 열면 1.6초 동안 보여주고 서서히 사라져요. 화면을 누르면 바로 넘어가요.
function Splash({ onDone }) {
  const [leaving, setLeaving] = React.useState(false);

  React.useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 1600);
    return () => clearTimeout(t1);
  }, []);
  React.useEffect(() => {
    if (!leaving) return;
    const t2 = setTimeout(onDone, 400); // 사라지는 애니메이션 시간
    return () => clearTimeout(t2);
  }, [leaving]);

  return (
    <div className={"splash" + (leaving ? " leaving" : "")} onClick={() => setLeaving(true)} role="presentation">
      <div className="splash-mark">
        <span className="splash-ripple" />
        <span className="splash-shadow" />
        <img className="splash-logo" src="assets/splash_logo.png" alt="하냥맵" />
      </div>
      <p className="splash-tagline">한양대 ERICA 캠퍼스 길찾기</p>
    </div>
  );
}
