"""Screenshots for checking UI changes, with real styling even where the Tailwind CDN is blocked.
Usage:  python3 tools/shot.py [--mob] name=JS [name!=JS ...]
  Each step runs JS (async allowed, `app` is global) then saves /tmp/s-<name>.png ("!" = full page).
  --mob = 390x844 phone viewport. Prints page errors. Builds tools/.shot.css on first run (npx tailwindcss@3).
Example: python3 tools/shot.py "map=await app.betaOpenDemo('sub'); document.getElementById('betaAgeCheck').checked=true; app.betaConfirmAge()"
"""
import functools, http.server, os, socketserver, subprocess, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
CSS_FILE = ROOT / 'tools' / '.shot.css'
PORT = int(os.environ.get('KINK_PORT', '8791'))


def build_css():
    cfg = ROOT / 'tools' / '.shot.tw.js'
    cfg.write_text("module.exports={darkMode:'class',content:['%s/index.html','%s/js/**/*.js'],theme:{extend:{fontFamily:{sans:['Inter','sans-serif'],mono:['JetBrains Mono','monospace']}}}};" % (ROOT, ROOT))
    src = ROOT / 'tools' / '.shot.in.css'
    src.write_text('@tailwind base;@tailwind components;@tailwind utilities;')
    subprocess.run(['npx', '-y', 'tailwindcss@3', '-c', str(cfg), '-i', str(src), '-o', str(CSS_FILE), '--minify'], check=True, capture_output=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    args = sys.argv[1:]
    mob = '--mob' in args
    steps = [a for a in args if a != '--mob']
    build_css()  # always rebuild: classes change between edits (takes ~1 s)
    css = CSS_FILE.read_text()
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    errs = []

    def route(r):
        u = r.request.url
        if '127.0.0.1' in u:
            return r.continue_()
        if 'cdn.tailwindcss.com' in u:
            return r.fulfill(status=200, content_type='application/javascript', body='window.tailwind={};')
        return r.abort()

    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 390, 'height': 844} if mob else {'width': 1366, 'height': 900})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('**/*', route)
        pg.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=%r;document.head.appendChild(s)})" % css)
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
