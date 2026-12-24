"""Home (moons, brain, guide), space pages, menu and the phone's Back button."""
import functools, http.server, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
steps, errors = [], []
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def ok(name, cond): steps.append(("PASS" if cond else "FAIL", name))
def main():
    srv = socketserver.TCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        def fresh(**kw):
            pg = browser.new_page(viewport={"width": 390, "height": 844}, **kw)
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
            pg.add_init_script("localStorage.getItem('ks_device_prefs') || localStorage.setItem('ks_device_prefs', JSON.stringify({ adultAt: 1, backupLaterAt: Date.now() }))")
            pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_function("window.app && app.view === 'landing'")
            return pg
        page = fresh()
        page.locator("[data-look-inside]").click(); page.wait_for_selector(".moon-stage")
        ok("newcomers can go straight to the toolkit", page.evaluate("app.betaRoute") == "home")
        ok("home: six named moons, no menu on top", page.locator("[data-space]").count() == 6 and page.locator(".moon-nav").count() == 0)
        ok("brain is alive", page.locator("#homeBrain canvas").count() == 1)
        ok("no answers: offers the 5 minutes", "5 minutes" in page.inner_text("[data-home-main]"))
        page.locator("#brainPause").click()
        ok("brain can be paused", page.inner_text("#brainPause") == "Move")
        page.locator("[data-home-guide]").click()
        titles = []
        for _ in range(8):
            titles.append(page.inner_text("[data-guide-step] h2")); page.locator("#guideNext").click()
        ok("guide: you, six moons, help, then closes", titles[1:7] == ["Map", "Learn", "Negotiate", "Play", "Care and After", "Reflect"] and page.locator("[data-guide-step]").count() == 0)
        for s in ["map", "learn", "negotiate", "play", "care", "reflect"]:
            page.evaluate("app.betaGo('home')"); page.locator(f'[data-space="{s}"]').click()
            n = page.locator(".space-row").count()
            broken = []
            for i in range(n):
                page.evaluate(f"app.spaceOpen('{s}')")
                label = page.locator(".space-row").nth(i).inner_text().split("\n")[0]
                page.locator(".space-row").nth(i).click(); page.wait_for_timeout(30)
                if page.evaluate("app.betaRoute === 'space' || app.betaRoute === 'home'") or len(page.inner_text("#appRoot")) < 150: broken.append(label)
            ok(f"{s}: all {n} doors open a real page", n >= 3 and not broken)
        page.evaluate("app.spaceOpen('reflect')"); page.locator(".space-next").click()
        ok("the cycle closes: Reflect leads to Map", page.evaluate("app.betaSpace") == "map")
        for r in ["home", "space", "map", "library"]:
            page.set_viewport_size({"width": 320, "height": 640}); page.evaluate(f"app.betaGo('{r}')")
            ok(f"320 px: no sideways scroll on {r}", page.evaluate("document.documentElement.scrollWidth <= 320"))
        page.close()

        # ---- Back button ----
        page = fresh()
        page.evaluate("app.openBeta('home')"); page.wait_for_selector(".moon-stage")
        page.locator('[data-space="play"]').click(); page.locator('[data-tool="TL_KIT"]').click()
        page.go_back(); ok("Back: tool to its space", page.locator('[data-space-page="play"]').count() == 1)
        page.go_back(); ok("Back: space to home", page.locator(".moon-stage").count() == 1)
        page.go_forward(); ok("Forward works too", page.locator('[data-space-page="play"]').count() == 1)
        page.evaluate("app.openHelp()"); page.go_back(); page.wait_for_timeout(50)
        ok("Back closes an open window first", page.locator("#helpModal").is_hidden() and page.locator('[data-space-page="play"]').count() == 1)
        ok("nothing about the screen in the address or history", "TL_" not in page.evaluate("location.href + JSON.stringify(history.state)"))
        page.evaluate("() => { app.quickHide(); }"); page.wait_for_function("app.isHidden()"); page.go_back(); page.wait_for_timeout(100)
        ok("Back never uncovers a hidden screen", page.evaluate("document.documentElement.classList.contains('ks-hidden')"))
        page.close()
        page = fresh()
        page.evaluate("app.openBeta('snapshot')"); page.wait_for_function("app.view === 'beta'")
        page.evaluate("app.betaSnapGo(1)"); page.evaluate("app.betaSnapGo(2)"); page.go_back()
        ok("Back: previous question", page.evaluate("app.beta.snapshot.step") == 1)
        page.evaluate("app.goHome()"); page.evaluate("app.betaOpenDemo('sub')"); page.wait_for_function("app.betaDemo")
        page.go_back(); page.wait_for_timeout(50)
        ok("Back out of a demo returns to own answers", page.evaluate("app.betaDemo === null && app.view === 'landing'"))
        page.close()
        page = fresh()
        for name, js in [("pop-up", "() => { app.askInPage({ title: 'x', text: 'y', buttons: [{ id: 'a', label: 'A' }] }); }"), ("vault window", "() => { app.openVaultModal(); }"), ("charter", "() => { app.openEthicsModal(); }")]:
            page.evaluate(js); page.wait_for_timeout(60)
            page.locator("#helpBtn").click(timeout=3000); page.wait_for_timeout(60)
            ok(f"Help opens over the {name}", page.locator("#helpModal").is_visible() and page.evaluate("(() => { const r = document.querySelector('#helpModal h3').getBoundingClientRect(); return document.getElementById('helpModal').contains(document.elementFromPoint(r.x + 5, r.y + 5)); })()"))
            page.evaluate("app.closeModal('helpModal')"); page.evaluate(js); page.wait_for_timeout(60)
            page.locator("#hideBtn").click(timeout=3000); page.wait_for_function("app.isHidden()")
            ok(f"Hide works over the {name}", page.locator("#hideCover").is_visible())
            page.locator("#hideBack").click(); page.wait_for_function("window.app && !app.isHidden()")
            page.evaluate("() => { if (app.inpageResolve) app.closeInPage(null); ['vaultModal','ethicsModal'].forEach(m => app.closeModal(m)); }")
        page.close()
        page = fresh(reduced_motion="reduce")
        page.evaluate("app.openBeta('home')"); page.wait_for_selector("#homeBrain canvas")
        ok("reduced motion: the brain stands still", page.inner_text("#brainPause") == "Move")
        browser.close()
    for s, n in steps: print(f"{s}  {n}")
    for e in errors: print("ERROR", e)
    bad = errors or any(s == "FAIL" for s, _ in steps)
    print(f"RESULT: {'FAIL' if bad else 'OK'} ({len(steps)} checks, {len(errors)} errors)"); sys.exit(1 if bad else 0)
main()
