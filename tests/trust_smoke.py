"""Trust suite: Help everywhere (more added per step). Run: python3 tests/trust_smoke.py   Synthetic data only."""
import functools, os, http.server, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("KINK_PORT", "8779"))
KEY = 'synapse_v4_vault'


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{PORT}/index.html"
    errors, steps = [], []

    def ok(name, cond):
        steps.append(("PASS" if cond else "FAIL", name))

    def open_page(browser, hash_part="", ctx=None):
        context = ctx or browser.new_context(viewport={"width": 390, "height": 844}, accept_downloads=True)
        page = context.new_page()
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("http://127.0.0.1", "blob:", "data:")) else r.abort())
        page.goto(url + hash_part)
        page.wait_for_function("window.app && app.view")
        return page

    def enter(page, route="home"):
        if page.locator("#adultCheck").count():
            page.check("#adultCheck")
            page.evaluate("app.confirmAdult()")
        page.evaluate(f"app.openBeta('{route}')")
        page.wait_for_function("app.view === 'beta'")

    def help_check(page, name):
        page.locator("#helpBtn").click()
        page.wait_for_timeout(60)
        good = page.locator("#helpModal").is_visible() and page.locator('#helpModal a[href="tel:911"]').is_visible()
        page.keyboard.press("Escape")
        page.wait_for_timeout(60)
        ok(f"help in one tap: {name}", good and not page.locator("#helpModal").is_visible())

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = open_page(browser)

        # ---- Help everywhere ------------------------------------------------
        help_check(page, "first screen, before any 18+ check")

        # ---- One version at a time: every script and stylesheet is asked for with the version of this page
        asked = []
        fresh = browser.new_context().new_page()
        fresh.on("request", lambda r: asked.append(r.url))
        fresh.goto(url); fresh.wait_for_function("window.app && app.view")
        version = fresh.evaluate("async () => (await import('./js/config.js')).APP_VERSION")
        code_files = [u for u in asked if u.split("?")[0].endswith((".js", ".css"))]
        ok("every js/css file carries this version", len(code_files) > 60 and all(u.endswith(f"?v={version}") for u in code_files))
        ok("the Notes page is hidden even without our stylesheet", fresh.evaluate("document.getElementById('hideCover').hidden"))

        # ---- Front door -------------------------------------------------------
        door = lambda pg: pg.locator("[data-front-door]").count() == 1 and pg.locator("#headerControls button").count() == 0
        ok("front door first", door(page))
        for js in ["app.startQuiz('quick')", "app.loadDemoProfile(true)", "app.betaOpenDemo('sub')", "app.openBeta('checklist')", "app.goHome()", "app.confirmAdult()"]:
            page.evaluate(js)
            page.wait_for_timeout(80)
            ok(f"nothing opens before it: {js}", door(page))
        code = "eyJzdXJyZW5kZXIiOls5MCwwLDAsOTAsMjAsMF19"
        shared = open_page(browser, f"#synapse={code}")
        ok("shared link waits behind the front door", door(shared) and "shared partner map was opened" not in shared.locator("#appRoot").inner_text())
        shared.check("#adultCheck"); shared.evaluate("app.confirmAdult()")
        ok("shared link opens after it", "shared partner map was opened" in shared.locator("#appRoot").inner_text())
        shared.reload(); shared.wait_for_function("window.app && app.view")
        ok("asked once per browser, stores no answers", shared.locator("[data-front-door]").count() == 0 and shared.evaluate(f"localStorage.getItem('{KEY}')") is None)
        for f in ["privacy.html", "terms.html"]:
            shared.goto(url.replace("index.html", f))
            ok(f"{f} is marked as a draft", "Not yet checked by a lawyer" in shared.locator("main").inner_text())
        page = open_page(browser)
        page.locator("#helpBtn").click()
        page.evaluate("app.helpGo('body')")
        ok("help shows all emergency cards", page.locator("#helpModal [data-emergency]").count() >= 14)
        page.evaluate("app.helpGo('distress')")
        ok("distress: 9-8-8 by call and text, other countries", page.locator('#helpModal a[href="tel:988"]').count() == 1
           and page.locator('#helpModal a[href="sms:988"]').count() == 1 and page.locator('#helpModal a[href="https://findahelpline.com"]').count() == 1)
        page.evaluate("app.helpGo('unsafe')")
        ok("not safe with someone: lines + phone warning", page.locator('#helpModal a[href="tel:18003639010"]').count() == 1
           and "check your phone" in page.locator("#helpModal").inner_text())
        ok("opening help stores nothing", page.evaluate(f"localStorage.getItem('{KEY}')") is None)
        page.keyboard.press("Escape")
        enter(page)
        for r in ["home", "snapshot", "deep", "checklist", "archetypes", "negotiate", "toolkit", "library", "journeys", "tutorial", "map", "data"]:
            page.evaluate(f"app.betaGo('{r}')")
            help_check(page, r)
        ok("no sideways scroll at 320 px", (page.set_viewport_size({"width": 320, "height": 640}), page.evaluate("app.goHome()"),
           page.evaluate("document.documentElement.scrollWidth <= innerWidth"))[-1])

        # ---- Backup and restore ---------------------------------------------
        page = open_page(browser)
        page.evaluate("app.privatePromptEnabled = false")
        enter(page)
        page.evaluate('''() => { const ids = app.betaContent.checklistItems ? app.betaContent.checklistItems.slice(0, 3).map(i => i.id) : Object.keys(app.betaContent.checklistById).slice(0, 3);
            ids.forEach(id => { app.beta.checklist[id] = { interest: 'yes', roles: [], updated_at: '2026-01-01T00:00:00.000Z' }; });
            app.betaPrivate.notebook = { ...(app.betaPrivate.notebook || {}) }; app.betaPrivate.conceptBoundaries.ACT_IMPACT_PLAY = { status: 'not_disclosed', details: 'synthetic limit', shareable: false, updated_at: '2026-01-01T00:00:00.000Z' };
            app.beta.tutorial = app.beta.tutorial || { done: [] }; // loading always adds this empty default
            app.betaSave(); }''')
        page.wait_for_function(f"localStorage.getItem('{KEY}')")
        page.evaluate("app.goHome()")
        page.wait_for_function("document.getElementById('inpageDialog') && !document.getElementById('inpageDialog').classList.contains('hidden')", timeout=6000)
        ok("a pop-up suggests a backup when there is data and none was made", "Keep your map safe" in page.inner_text("#inpageDialog") and "Keep your map safe" not in page.inner_text("#appRoot"))
        page.get_by_role("button", name="Later", exact=True).click()
        page.evaluate("app.render()"); page.wait_for_timeout(1500)
        ok("'Later' is respected", not page.locator("#inpageDialog").is_visible())
        ok("the start page offers to continue the map", page.locator("[data-continue]").count() == 1)
        page.evaluate("app.openVaultModal()")
        page.fill("#backupPass", "short")
        page.evaluate("app.backupSave('short')")
        page.wait_for_timeout(100)
        ok("short passphrase refused", page.evaluate("!JSON.parse(localStorage.getItem('ks_device_prefs')).lastBackupAt"))
        with page.expect_download() as dl:
            page.evaluate("app.backupSave('synthetic-backup-pass')")
        path = dl.value.path()
        raw = Path(path).read_text()
        ok("backup file is unreadable and has a neutral name", "synthetic limit" not in raw and "checklist" not in raw and dl.value.suggested_filename.startswith("synapses-backup-"))
        before = page.evaluate("(() => { const p = JSON.parse(JSON.stringify(app.vaultPayload())); delete p.updatedAt; return JSON.stringify(p); })()")
        page.evaluate("() => { app.askWipe(); }")
        page.wait_for_selector('#inpageDialog [data-choice="cancel"]')
        page.click('#inpageDialog [data-choice="cancel"]')
        ok("wipe asks first", page.evaluate(f"localStorage.getItem('{KEY}') !== null"))
        page.evaluate("() => { app.askWipe(); }")
        page.click('#inpageDialog [data-choice="wipe"]')
        page.wait_for_timeout(300)
        ok("wipe then removes everything", page.evaluate(f"localStorage.getItem('{KEY}') === null && localStorage.getItem('ks_device_prefs') === null"))
        page.evaluate("app.openVaultModal(); document.querySelectorAll('#backupSection details').forEach(d => d.open = true)")
        page.set_input_files("#restoreFile", path)
        page.fill("#restorePass", "wrong-passphrase")
        page.evaluate("() => { app.backupCheck(); }")
        page.wait_for_function("/Wrong passphrase/.test(document.getElementById('restoreMsg').textContent)")
        ok("wrong passphrase changes nothing", page.evaluate(f"localStorage.getItem('{KEY}') === null"))
        page.fill("#restorePass", "synthetic-backup-pass")
        page.evaluate("() => { app.backupCheck(); }")
        page.wait_for_selector('#inpageDialog [data-choice="go"]')
        page.click('#inpageDialog [data-choice="go"]')
        page.wait_for_function(f"localStorage.getItem('{KEY}') && app.view === 'landing' && app.vaultPassphrase")
        after = page.evaluate("(() => { const p = JSON.parse(JSON.stringify(app.vaultPayload())); delete p.updatedAt; return JSON.stringify(p); })()")
        ok("backup, erase, restore gives identical data", before == after)
        ok("restored vault is encrypted with 600,000 rounds", page.evaluate(f"(e => e.encrypted && e.iter === 600000)(JSON.parse(localStorage.getItem('{KEY}')))"))

        # Vault written by 0.9.x (100,000 rounds, no iter field) opens and is upgraded.
        page.evaluate('''async () => { const { vaultCrypto, bytesToBase64 } = await import('./js/core/crypto.js');
            const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
            const key = await vaultCrypto.deriveKey('old-pass', salt, 100000);
            const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(app.vaultPayload())));
            localStorage.setItem('%s', JSON.stringify({ encrypted: true, salt: bytesToBase64(salt), iv: bytesToBase64(iv), cipher: bytesToBase64(new Uint8Array(c)) })); }''' % KEY)
        page.reload()
        page.wait_for_function("window.app && app.vaultStatus === 'locked'")
        with page.expect_download() as dl:
            page.evaluate("app.backupSave()")
        ok("a locked vault can be backed up as it is", '"envelope"' in Path(dl.value.path()).read_text())
        page.evaluate("() => { app.unlockVaultWithPassphrase('old-pass'); }")
        page.wait_for_function(f"JSON.parse(localStorage.getItem('{KEY}')).iter === 600000")
        ok("old vault opens and is upgraded", page.evaluate("Object.keys(app.beta.checklist).length === 3"))

        # ---- Quick hide and auto-lock -----------------------------------------
        def covered(pg):
            return pg.evaluate("[...document.body.children].filter(e => e.offsetParent !== null || getComputedStyle(e).display !== 'none').map(e => e.id).join()") == "hideCover" and pg.title() == "Notes"
        page = open_page(browser)
        page.evaluate("app.privatePromptEnabled = false")
        enter(page)
        page.evaluate("app.beta.checklist.CHK_001 = { interest: 'yes', roles: [] }; app.betaSave(); app.openVaultModal()")
        page.wait_for_function(f"localStorage.getItem('{KEY}')")
        page.keyboard.press("Escape")
        page.click("#hideBtn")
        ok("hide: only the plain page shows, over everything", covered(page))
        page.reload(); page.wait_for_function("window.app && app.view")
        ok("still hidden after a reload", covered(page))
        page.click("#hideBack")
        ok("New note brings the app back", not page.locator("#hideCover").is_visible() and page.locator("#helpBtn").is_visible())
        ok("no auto-lock without a passphrase", page.evaluate("app.idleCheck(Date.now() + 9e6)") is False)
        page.evaluate("async () => { await app.persistVault('synthetic-pass'); }")
        page.evaluate("app.openBeta('toolkit')")
        page.wait_for_function("app.view === 'beta'")
        page.evaluate("app.tkOpen('TL_SIGNALS')")
        ok("signals card never locks by itself", page.evaluate("app.idleCheck(Date.now() + 9e6)") is False)
        page.evaluate("app.betaGo('home')")
        ok("not before the pause is over", page.evaluate("app.idleCheck(Date.now() + 60000)") is False)
        with page.expect_navigation():
            page.evaluate("() => { setTimeout(() => app.idleCheck(Date.now() + 6 * 60000), 0); }")
        page.wait_for_function("window.app && app.vaultStatus === 'locked'")
        ok("auto-lock: hidden, locked, passphrase and answers gone from memory", covered(page) and page.evaluate("app.vaultPassphrase === null && !Object.keys(app.beta.checklist).length"))
        page.click("#hideBack")
        page.evaluate("() => { app.unlockVaultWithPassphrase('synthetic-pass'); }")
        page.wait_for_function("app.vaultStatus === 'unlocked'")
        ok("nothing lost after a lock", page.evaluate("app.beta.checklist.CHK_001.interest") == "yes")

        browser.close()
    httpd.shutdown()
    for s, n in steps:
        if s == "FAIL":
            print("FAIL", n)
    for e in errors:
        print("ERROR", e)
    bad = [s for s in steps if s[0] == "FAIL"]
    print(f"RESULT: {'OK' if not bad and not errors else 'FAIL'} ({len(steps)} checks, {len(errors)} errors)")
    sys.exit(1 if bad or errors else 0)


if __name__ == "__main__":
    main()
