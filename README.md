# 하냥맵 — 한양대 ERICA 캠퍼스 길찾기

React 18 + Babel standalone으로 만든 모바일 웹앱이에요. (빌드 없이 실행)

## 실행하기
이 폴더(`하냥맵`)에서:

```powershell
python serve.py
```

크롬에서 **http://localhost:5510** 열기 · 끄기: `Ctrl + C`

> `index.html`을 더블클릭하면 화면이 하얗게 나와요. 꼭 위처럼 서버로 열어주세요.

### 핸드폰으로 보기 (같은 와이파이)
1. PC에서 `python serve.py` 실행
2. `ipconfig`로 PC의 IPv4 주소 확인 (예: 192.168.45.226)
3. 핸드폰 브라우저에서 `http://그주소:5510`
4. 주소가 바뀌면 카카오 디벨로퍼스 > 하냥맵 > 플랫폼 키 > JavaScript 키 > 수정에서 도메인 추가

## 폴더 구조
```
하냥맵/
├─ index.html            스크립트 불러오는 순서가 여기 있어요
├─ serve.py              실행용 서버 (캐시 없이 → 고치고 F5만 하면 반영)
├─ css/style.css         디자인 색(맨 위 :root)과 모든 스타일
├─ assets/
│  ├─ logo.png, splash_logo.png
│  ├─ buildings/         건물 사진 4장
│  ├─ plans/             층별 평면도 21장
│  └─ events/            행사 카드뉴스 12장
└─ js/
   ├─ config.js          카카오 JavaScript 키
   ├─ store.jsx          시간표·즐겨찾기 저장, 화면 이동
   ├─ kakao.jsx          지도·핀·내 위치·도보 길찾기
   ├─ App.jsx            앱 시작점
   ├─ data/              데이터 (DB 역할)
   │  ├─ buildings.js    건물 4곳: 사진, 좌표, 층·평면도
   │  ├─ rooms.js        호실 285개: 번호, 이름, 평면도 핀 좌표(x, y %)
   │  ├─ classes.js      기본 시간표
   │  ├─ events.js       학교 행사 + 카드뉴스
   │  ├─ campus.js       ERICA 전체 건물 목록과 좌표
   │  ├─ paths.js        캠퍼스 걷는 길 (OpenStreetMap)
   │  ├─ facilities.js   프린트기 위치(아직 비어 있음), 오픈스페이스 추가 목록
   │  └─ db.js           데이터 조회·검색 함수
   ├─ components/        공통 UI (아이콘, 하단 탭, 평면도, 시트 등)
   └─ screens/           화면들 (홈, 시간표, 내부도, 검색, 즐겨찾기, 행사…)
                         길찾기는 따로 화면이 없고 홈 지도의 "길찾기 모드"예요 (ClassLocationScreen.jsx)
```

## 자주 고칠 곳
- **호실 핀 위치**: `js/data/rooms.js`에서 해당 호실의 `x`, `y`
- **프린트기 위치**: `js/data/facilities.js`의 `PRINTERS` (아직 비어 있음, 한 줄씩 추가)
- **기본 시간표**: `js/data/classes.js` (앱에서 편집한 내용은 브라우저에 따로 저장돼요 → 마이페이지 > 처음 상태로)
- **주요 색**: `css/style.css` 맨 위 `--blue` 등

## 주의
- Babel standalone은 파일마다 따로 변환해서 `{ a, ...rest } = obj` 같은 **객체 나머지 문법을 쓰면 오류**가 나요.
- 카카오 **REST API 키, 어드민 키는 코드에 넣지 마세요.** (JavaScript 키만 공개용)
- 경로 데이터 © OpenStreetMap contributors (ODbL)

## 배포 (GitHub Pages)
- 사이트: https://kwonyeongin1.github.io/hanyangmap/
- GitHub Pages는 파일을 10분 동안 캐시해서, 휴대폰 크롬이 예전 파일을 계속 쓸 수 있어요.
  그래서 index.html의 js/css 주소 뒤에 `?v=버전`을 붙여 뒀어요. **수정해서 올릴 때마다 이 버전을 바꿔 주세요.**
