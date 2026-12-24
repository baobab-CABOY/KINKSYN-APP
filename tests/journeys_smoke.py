"""Full-flow browser test (0.9.0): each of the 10 fictional people walked through their whole journey,
plus the tutorial and the Tree view. Synthetic data only. Run: python3 tests/journeys_smoke.py
"""
import functools, http.server, os, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("KINK_PORT", "8773"))
KEY = 'synapse_v4_vault'
NO_PROMPT = "Object.defineProperty(window, 'app', { configurable: true, get() { return this.__app; }, set(v) { if (v && v.privatePromptEnabled === undefined) v.privatePromptEnabled = false; this.__app = v; } })"


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def boot(page, prompt_off=True):
    if prompt_off:
        page.add_init_script(NO_PROMPT)
    page.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url else r.continue_())
    page.add_init_script("""localStorage.getItem('ks_device_prefs') || localStorage.setItem('ks_device_prefs', JSON.stringify({ adultAt: 1, backupLaterAt: Date.now() }))""")
    page.goto(f"http://127.0.0.1:{PORT}/index.html")
    page.wait_for_function("window.app && app.view")
    page.evaluate("app.openBeta('home')"); page.wait_for_function("app.view === 'beta'")


def where(page):
    return page.evaluate("""({ route: app.betaRoute, tool: app.tkUi && app.tkUi.tool, article: app.libUi && app.libUi.article,
      root: app.libUi && app.libUi.root, mode: app.betaMap.mode, nego: Boolean(app.nego), risk: app.tkUi && app.tkUi.riskItem,
      journey: app.betaDemo && app.betaDemo.journey })""")


def matches(go, w):
    if 'route' in go: return w['route'] == go['route']
    if 'tool' in go: return w['route'] == 'toolkit' and w['tool'] == go['tool']
    if 'article' in go: return w['route'] == 'library' and w['article'] == go['article']
    if 'root' in go: return w['route'] == 'library' and w['root'] == go['root']
    if 'risk' in go: return w['route'] == 'toolkit' and w['tool'] == 'TL_RISK' and w['risk'] == go['risk']
    if 'view' in go: return w['route'] == 'map' and w['mode'] == go['view']
    if 'nego' in go: return w['route'] == 'negotiate' and w['nego']
    return False


def main():
    httpd = serve()
    errors, steps = [], []

    def ok(name, cond):
        steps.append(("PASS" if cond else "FAIL", name))

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_context(viewport={"width": 1280, "height": 900}).new_page()
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and errors.append(f"console: {m.text}"))
        boot(page)

        # Own data with a marker, to prove examples never overwrite or save over it.
        page.evaluate("app.betaChecklistChoice('CHK_048','interest','appealing')")
        page.evaluate("app.tkText('TL_SIGNALS','red','MY_OWN_STOPWORD')")
        page.wait_for_timeout(200)
        own = page.evaluate(f"localStorage.getItem('{KEY}')")
        ok("own data saved before examples", 'MY_OWN_STOPWORD' in own)

        page.evaluate("app.journeyOpen(null)")
        ok("journeys page lists 10 people", page.get_attribute("[data-journey-count]", "data-journey-count") == "10")
        journeys = page.evaluate("import('./js/data/journeys-v1.js').then(m => m.JOURNEYS.map(j => ({ id: j.id, name: j.name, story: j.story.map(s => s.go) })))")
        markers = page.evaluate("import('./js/data/journeys-v1.js').then(m => m.JOURNEYS.flatMap(j => Object.values(j.toolkit.cards || {}).flatMap(c => Object.values(c.fields).filter(v => typeof v === 'string' && v.length > 12))))")

        total, wrong = 0, []
        for j in journeys:
            page.evaluate(f"app.journeyOpen('{j['id']}')")
            n = page.locator("[data-journey-step]").count()
            for i, go in enumerate(j['story']):
                page.evaluate(f"app.journeyOpen('{j['id']}')")
                page.locator(f'[data-journey-go="{i}"]').click()
                page.wait_for_timeout(60)
                w = where(page)
                total += 1
                if not (matches(go, w) and w['journey'] == j['id'] and page.locator("[data-journey-bar]").count() == 1):
                    wrong.append(f"{j['id']}#{i} {go} -> {w}")
            ok(f"{j['name']}: all {n} steps open the right page with their data", n == len(j['story']) and not [x for x in wrong if x.startswith(j['id'] + '#')])
        ok(f"every story step ({total}) lands correctly", not wrong)
        for x in wrong[:5]: print("WRONG", x)

        # Content checks inside examples.
        page.evaluate("app.journeyLoad('jules'); app.journeyOpenTool('TL_DEBRIEF')")
        ok("Jules: latest debrief opens with their words", "Theo noticed my hand" in page.input_value("#tk-TL_DEBRIEF-good"))
        page.evaluate("app.journeyLoad('theo'); app.journeyOpenNegotiation()")
        ok("Theo: saved negotiation opens on the summary", page.locator("[data-nego-zone]").count() == 3)
        page.get_by_role("button", name="Plan this scene →").click()
        ok("Theo: negotiation → scene plan carries agreed acts", 'CHK_040' in page.evaluate("app.tkUi.draft.items || []"))
        page.evaluate("app.journeyLoad('kai'); app.journeyOpenTool('TL_READY')")
        ok("Kai: readiness shows the substances note", "not tonight" in page.inner_text("[data-tk-notes]"))
        page.evaluate("app.journeyLoad('lou'); app.tkOpen('TL_BODYMAP')")
        ok("Lou: body map shows their zones", page.evaluate("Object.keys(app.betaPrivate.toolkit.bodyMap.zones).length") == 6)
        page.evaluate("app.journeyLoad('maya'); app.betaGo('archetypes')")
        ok("Maya: archetype Explorer chosen", page.evaluate("app.beta.archetypes.ARC_EXPLORER.choice") == "me")
        page.evaluate("app.tkText('TL_SIGNALS','red','EXAMPLE_EDIT_MARKER')")
        page.wait_for_timeout(200)
        stored = page.evaluate(f"localStorage.getItem('{KEY}')")
        ok("examples are never saved (no example text in the vault)", not any(m in stored for m in markers) and 'EXAMPLE_EDIT_MARKER' not in stored)
        ok("own data still in the vault while an example is loaded", 'MY_OWN_STOPWORD' in stored)
        page.evaluate("app.betaExitDemo()")
        ok("exit restores own answers", page.evaluate("app.betaPrivate.toolkit.cards.TL_SIGNALS.fields.red") == "MY_OWN_STOPWORD" and not page.evaluate("app.betaDemo"))

        # Tree view: roots light by selection only, never by answers.
        page.evaluate("app.betaMap.mode='tree'; app.betaGo('map')")
        ok("tree renders 36 leaves and 12 roots", page.locator("[data-leaf]").count() == 36 and page.locator("[data-root]").count() == 12)
        ok("no roots lit before a selection", page.locator('[data-root][data-lit="true"]').count() == 0)
        page.locator('[data-leaf="ACT_IMPACT_PLAY"]').click()
        lit_own = page.evaluate("[...document.querySelectorAll('[data-root][data-lit=true]')].map(e => e.dataset.root).sort()")
        ok("tapping a leaf lights its roots", 'ROOT_SENSATION' in lit_own)
        page.evaluate("app.journeyLoad('kai', true); app.betaMap.mode='tree'; app.betaMap.treeSel='ACT_IMPACT_PLAY'; app.betaGo('map')")
        lit_kai = page.evaluate("[...document.querySelectorAll('[data-root][data-lit=true]')].map(e => e.dataset.root).sort()")
        ok("roots are the same whatever the answers", lit_own == lit_kai)
        ok("leaves show the person's warmth", page.get_attribute('[data-leaf="ACT_IMPACT_PLAY"]', 'data-warmth') == '4')
        page.evaluate("app.betaExitDemo()")
        page.locator('[data-root="ROOT_TRUST"]').click()
        ok("tapping a root opens its page", page.locator('[data-lib-root="ROOT_TRUST"]').count() == 1)
        page.fill("#libRootNote", "ROOT_NOTE_PRIVATE_MARKER"); page.locator("#libRootNote").dispatch_event("change")
        page.wait_for_timeout(150)
        ok("root note saved privately", page.evaluate("app.betaPrivate.toolkit.rootJournal.ROOT_TRUST") == "ROOT_NOTE_PRIVATE_MARKER")
        page.evaluate("app.betaMap.mode='tree'; app.betaGo('map')")
        ok("root note never on the tree/map", "ROOT_NOTE_PRIVATE_MARKER" not in page.content())

        # Tutorial: every chapter, every try button, progress persists (also when finished inside an example).
        page.evaluate("app.tutorialGo(null)")
        ok("tutorial lists 16 chapters", page.get_attribute("[data-tutorial-count]", "data-tutorial-count") == "16")
        bad_try = []
        for i in range(16):
            page.evaluate(f"app.tutorialGo({i})")
            n_try = page.locator("[data-tutorial-chapter] .glass-panel button").count()
            for b in range(n_try):
                page.evaluate(f"app.tutorialGo({i})")
                btns = page.locator("[data-tutorial-chapter] .glass-panel button")
                if b >= btns.count(): break
                label = btns.nth(b).inner_text()
                if 'passphrase' in label.lower():
                    continue
                btns.nth(b).click(); page.wait_for_timeout(40)
                if page.evaluate("app.view") != 'beta': bad_try.append(f"{i}:{label}")
                if page.evaluate("app.betaDemo"): page.evaluate("app.betaExitDemo()")
            page.evaluate(f"app.tutorialGo({i})")
            if i == 15:
                page.evaluate("app.journeyLoad('maya', true); app.tutorialGo(15)")
            page.get_by_role("button", name="Mark done & next").click()
        ok("every tutorial button works", not bad_try)
        page.evaluate("app.betaDemo && app.betaExitDemo()")
        ok("all 16 chapters marked done (incl. one inside an example)", page.evaluate("app.beta.tutorial.done.length") == 16)
        page.reload(); page.wait_for_function("window.app && app.view")
        page.evaluate("app.openBeta('home')"); page.wait_for_function("app.view === 'beta'")
        ok("tutorial progress survives reload", page.evaluate("app.beta.tutorial.done.length") == 16)
        ok("home nudge hidden when the tutorial is done", page.locator("[data-tutorial-nudge]").count() == 0)

        # Encryption prompt is ON by default (owner decision 2026-12-10).
        q = browser.new_context(viewport={"width": 390, "height": 844}).new_page()
        q.on("pageerror", lambda e: errors.append(f"prompt pageerror: {e}"))
        boot(q, prompt_off=False)
        q.evaluate("app.tkOpen('TL_HEALTH')")
        q.get_by_role("button", name="Asthma / breathing condition").click()
        ok("private write asks to encrypt first", q.get_by_text("Encrypt your private notes first?").count() >= 1)
        q.get_by_role("button", name="Continue without encryption").click()
        q.wait_for_timeout(150)
        ok("continue without encryption then saves", q.evaluate("(app.betaPrivate.toolkit.cards.TL_HEALTH || {fields:{}}).fields.flags || []") == ['asthma'])

        # Mobile: no overflow on journeys, a story, tree, tutorial.
        m = browser.new_context(viewport={"width": 375, "height": 800}, has_touch=True, is_mobile=True).new_page()
        m.on("pageerror", lambda e: errors.append(f"mobile pageerror: {e}"))
        boot(m)
        over = []
        for js in ["app.journeyOpen(null)", "app.journeyOpen('lou')", "app.betaMap.mode='tree'; app.betaGo('map')", "app.tutorialGo(11)", "app.libOpenRoot('ROOT_PLAY')", "app.libOpen('LIB_EVENTS_ORG')"]:
            m.evaluate(js)
            if not m.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"): over.append(js)
        ok("mobile: no horizontal overflow", not over)
        for x in over: print("OVERFLOW", x)
        browser.close()
    httpd.shutdown()
    for s, n in steps: print(f"{s}  {n}")
    for e in errors: print("ERR ", e)
    fails = [s for s in steps if s[0] == "FAIL"]
    print(f"\n{len(steps) - len(fails)}/{len(steps)} passed, {len(errors)} page errors")
    sys.exit(1 if fails or errors else 0)


if __name__ == "__main__":
    main()
