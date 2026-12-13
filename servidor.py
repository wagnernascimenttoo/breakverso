"""Inicia a cópia local do BreakVerso e abre o navegador padrão."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
import webbrowser

HOST = "127.0.0.1"
PORT = 8765
URL = f"http://{HOST}:{PORT}/"
DIST = Path(__file__).resolve().parent / "dist"
# Todo arquivo novo colocado em dist precisa ser listado aqui.
ROUTES = {"/", "/index.html", "/app.js", "/dados.js", "/i18n.js", "/style.css", "/hero.webp",
          "/peerjs.min.js", "/sw.js", "/manifest.webmanifest",
          "/icon-192.png", "/icon-512.png", "/icon-512-maskable.png",
          "/privacidade.html", "/og.jpg", "/leaflet.js", "/leaflet.css"}
HOSTS = {f"{HOST}:{PORT}", f"localhost:{PORT}"}

class SiteHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".webmanifest": "application/manifest+json",
                      ".webp": "image/webp", ".png": "image/png"}

    def send_head(self):
        if self.headers.get("Host") not in HOSTS:
            self.send_error(400)
            return None
        if urlsplit(self.path).path not in ROUTES:
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--sem-navegador", action="store_true")
    options = parser.parse_args()
    if not (DIST / "index.html").is_file():
        raise SystemExit("Extraia o ZIP completo e mantenha a pasta dist ao lado do iniciador.")
    try:
        server = ThreadingHTTPServer((HOST, PORT), partial(SiteHandler, directory=str(DIST)))
    except OSError as error:
        raise SystemExit(f"Não foi possível iniciar em {URL} ({error}).") from error
    with server:
        print(f"BreakVerso em {URL}  |  Ctrl+C para encerrar.", flush=True)
        if not options.sem_navegador:
            Thread(target=webbrowser.open_new_tab, args=(URL,), daemon=True).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == "__main__":
    main()
