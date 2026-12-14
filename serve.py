"""하냥맵 로컬 실행용 서버

사용법 (모앱개 폴더에서):
    python serve.py          → http://localhost:5510
    python serve.py 5500     → 포트 바꾸기 (카카오에 등록한 5510/5500/5501 중 하나)

python -m http.server 와 같지만, 브라우저가 옛날 파일을 캐시하지 않게 해서
코드를 고친 뒤 그냥 새로고침(F5)만 해도 바로 반영돼요.
끄기: Ctrl + C
"""
import http.server
import os
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5510
os.chdir(os.path.dirname(os.path.abspath(__file__)))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    print(f"하냥맵 실행 중: http://localhost:{PORT}  (끄려면 Ctrl + C)", flush=True)
    http.server.ThreadingHTTPServer(("", PORT), NoCacheHandler).serve_forever()
