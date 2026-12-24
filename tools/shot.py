"""Screenshots for checking UI changes (styling is local: css/tailwind.css — run tools/build-css.sh first if you added classes).
Usage:  python3 tools/shot.py [--mob] name=JS [name!=JS ...]
  Each step runs JS (async allowed, `app` is global) then saves /tmp/s-<name>.png ("!" = full page).
  --mob = 390x844 phone viewport. --door = start at the 18+ screen. Prints page errors.
Example: python3 tools/shot.py "map=await app.betaOpenDemo('sub')"
"""
import functools, http.server, os, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get('KINK_PORT', '8791'))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    args = sys.argv[1:]
    mob = '--mob' in args
    steps = [a for a in args if a not in ('--mob', '--door')]
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    errs = []

    def route(r):
        u = r.request.url
        if '127.0.0.1' in u:
            return r.continue_()
        return r.abort()

    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 390, 'height': 844} if mob else {'width': 1366, 'height': 900})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('**/*', route)
        if '--door' not in args:  # skip the 18+ screen
            pg.add_init_script("localStorage.getItem('ks_device_prefs') || localStorage.setItem('ks_device_prefs', JSON.stringify({adultAt: 1}))")
        pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        pg.wait_for_function('window.app')
        for st in steps:
            name, _, js = st.partition('=')
            if js:
                pg.evaluate(f'(async()=>{{ {js} }})()')
                pg.wait_for_timeout(600)
            pg.screenshot(path=f'/tmp/s-{name.rstrip("!")}.png', full_page=name.endswith('!'))
            print(f'/tmp/s-{name.rstrip("!")}.png')
        b.close()
    srv.shutdown()
    print('page errors:', errs or 'none')


if __name__ == '__main__':
    main()
