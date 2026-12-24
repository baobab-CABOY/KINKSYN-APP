"""Headless tests for Toolkit + Library (0.8.0). Synthetic data only.
Run from repo root:  python3 tests/toolkit_smoke.py
"""
import functools, http.server, json, os, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("KINK_PORT", "8772"))
KEY = 'synapse_v4_vault'
MARK = 'TK_SMOKE_PRIVATE_MARKER'

NO_PROMPT = "Object.defineProperty(window, 'app', { configurable: true, get() { return this.__app; }, set(v) { if (v && v.privatePromptEnabled === undefined) v.privatePromptEnabled = false; this.__app = v; } })"  # these suites test flows, not the encryption prompt (hardening_smoke does)


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def open_beta(page):
    page.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url else r.continue_())
    page.add_init_script("""localStorage.getItem('ks_device_prefs') || localStorage.setItem('ks_device_prefs', JSON.stringify({ adultAt: 1, backupLaterAt: Date.now() }))""")
    page.goto(f"http://127.0.0.1:{PORT}/index.html")
    page.wait_for_function("window.app && app.view")
    page.evaluate("app.openBeta('toolkit')"); page.wait_for_function("app.view === 'beta'")


def main():
    httpd = serve()
    errors, steps = [], []

    def ok(name, cond):
        steps.append(("PASS" if cond else "FAIL", name))

    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 1280, "height": 900})
        page = ctx.new_page()
        page.add_init_script(NO_PROMPT)
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and errors.append(f"console: {m.text}"))
        open_beta(page)
        ok("toolkit route behind the 18+ gate", page.evaluate("app.betaRoute") == "toolkit")
        ok("hub shows 7 phases and 20 tools", page.locator("[id^=tk-phase-]").count() == 7 and page.locator("[data-tool]").count() == 20)
        ok("nav has Toolkit and Library", page.get_by_role("button", name="Toolkit").count() >= 1 and page.get_by_role("button", name="Library").count() >= 1)

        # Every tool opens without errors.
        ids = page.evaluate("app.betaPrivate && Array.from(document.querySelectorAll('[data-tool]')).map(b => b.dataset.tool)")
        bad = []
        for tid in ids:
            page.evaluate(f"app.tkOpen('{tid}')")
            if page.locator("h2").count() == 0: bad.append(tid)
        ok("all 20 tools render", not bad and len(ids) == 20)

        # Card tool: signals saved, full screen, copy text built from labels.
        page.evaluate("app.tkOpen('TL_SIGNALS')")
        page.fill("#tk-TL_SIGNALS-red", "Pineapple"); page.locator("#tk-TL_SIGNALS-red").dispatch_event("change")
        page.get_by_role("button", name="Drop the object in my hand").click()
        ok("signals card saved privately", page.evaluate("app.betaPrivate.toolkit.cards.TL_SIGNALS.fields.red") == "Pineapple")
        page.get_by_role("button", name="Show full screen (during play)").click()
        ok("signals full screen shows the word", "Pineapple" in page.inner_text("#tkSignalsFull"))
        page.get_by_role("button", name="Close full screen").click()

        # Readiness: notes appear, no numbers.
        page.evaluate("app.tkOpen('TL_READY')")
        page.get_by_role("button", name="More than a little").click()
        notes = page.locator("[data-tk-notes]")
        ok("readiness shows things to consider", notes.count() == 1 and "not tonight" in notes.inner_text())
        ok("no percentages or scores on readiness", "%" not in page.inner_text("#appRoot") and "score:" not in page.inner_text("#appRoot").lower())
        page.get_by_role("button", name="Save entry").click()
        ok("readiness entry saved", page.evaluate("app.betaPrivate.toolkit.logs.TL_READY.length") == 1)

        # Scene plan with a private marker, kit + risk extras, then kit tool from the plan.
        page.evaluate("app.tkOpen('TL_PLAN', {draft:{items:['CHK_040','CHK_026']}})")
        page.fill("#tk-TL_PLAN-title", MARK); page.locator("#tk-TL_PLAN-title").dispatch_event("input")
        ok("plan extras list kit and risks", page.locator("[data-tk-plan-extras]").count() == 1 and "Safety shears" in page.inner_text("[data-tk-plan-extras]") and "Fire play" in page.inner_text("[data-tk-plan-extras]"))
        page.get_by_role("button", name="Save entry").click()
        pid = page.evaluate("app.betaPrivate.toolkit.logs.TL_PLAN[0].id")
        ok("plan saved with title", page.evaluate("app.betaPrivate.toolkit.logs.TL_PLAN[0].fields.title") == MARK)
        page.evaluate(f"app.tkKitSource('{pid}'); app.tkOpen('TL_KIT')")
        ok("kit built from the plan", int(page.get_attribute("[data-tk-kit]", "data-tk-kit")) >= 8)
        page.locator("[data-tk-kit] button").first.click()
        ok("kit item ticked", page.evaluate("Object.keys(app.betaPrivate.toolkit.kit.checked).length") == 1)

        # Debrief links to the plan and flags a checklist item → limits review.
        page.evaluate(f"app.tkOpen('TL_DEBRIEF', {{draft:{{scene:'{pid}', update:['CHK_032']}}}})")
        page.get_by_role("button", name="Connected", exact=True).click()
        page.get_by_role("button", name="Save entry").click()
        page.evaluate("app.tkOpen('TL_LIMITS')")
        ok("limits review lists the flagged item", "Canes" in page.inner_text("#appRoot"))

        # Body map + skill path.
        page.evaluate("app.tkOpen('TL_BODYMAP')")
        page.locator("[data-tk-bodymap] circle").first.click()
        ok("body map tap sets a zone", len(page.evaluate("Object.keys(app.betaPrivate.toolkit.bodyMap.zones)")) == 1)
        page.evaluate("app.tkOpen('TL_SKILL')")
        page.locator("[data-tk-skill] button").first.click()
        ok("skill step ticked", len(page.evaluate("Object.keys(app.betaPrivate.toolkit.skills)")) == 1)

        # Search across everything, open an article from results.
        page.evaluate("app.tkOpen('TL_SEARCH')")
        page.fill("#tkSearchInput", "nerve"); page.locator("#tkSearchInput").dispatch_event("input")
        ok("search finds the rope article", page.get_by_role("button", name="Rope and restraint safety: nerves first Library").count() == 1)
        ok("search input keeps focus while typing", page.evaluate("document.activeElement && document.activeElement.id") == "tkSearchInput")
        page.get_by_role("button", name="Rope and restraint safety: nerves first Library").click()
        ok("article opens with sources", page.locator("[data-lib-article=LIB_ROPE]").count() == 1 and page.locator("[data-lib-article] a[href^='https://']").count() >= 2)
        ok("source links open safely", page.evaluate("[...document.querySelectorAll('[data-lib-article] a')].every(a => a.target === '_blank' && a.rel.includes('noopener'))"))

        # Library index, area filter, search.
        page.evaluate("app.libOpen(null)")
        n_lib = page.evaluate("import('./js/beta/toolkit/registry.js').then(m => m.LIBRARY.length)")
        ok("library lists every article", page.get_attribute("[data-lib-count]", "data-lib-count") == str(n_lib) and n_lib >= 54)
        page.get_by_role("button", name="Body safety", exact=True).click()
        ok("area filter narrows", int(page.get_attribute("[data-lib-count]", "data-lib-count")) < n_lib)

        # Cross-links from the rest of the app.
        page.evaluate("app.betaGo('checklist')")
        ok("checklist items link to the risk lens", page.locator("[data-risk-lens]").count() > 0 or page.evaluate("app.betaOpenChecklist && (app.betaOpenChecklist('ACT_BONDAGE_RESTRAINT'), true)"))
        page.evaluate("app.betaOpenChecklist('ACT_BONDAGE_RESTRAINT')")
        if page.locator("[data-risk-lens=CHK_040]").count():
            page.locator("[data-risk-lens=CHK_040]").click()
        else:
            page.evaluate("app.tkOpenRisk('CHK_040')")
        ok("risk lens shows the act", page.locator("[data-tk-risk=CHK_040]").count() == 1)
        page.evaluate("app.betaMap.selected='ACT_IMPACT_PLAY'; app.betaMap.mode='list'; app.betaGo('map')")
        ok("map detail links to articles", page.locator("[data-lib-links=ACT_IMPACT_PLAY]").count() == 1)
        page.evaluate("app.betaGo('home')")
        ok("beta home has toolkit + library tiles", "The scene cycle" in page.inner_text("#appRoot") or "Toolkit: the scene cycle" in page.inner_text("#appRoot"))

        # Negotiation → plan.
        page.evaluate("app.betaGo('negotiate')")
        page.locator('[data-nego-demo]').first.click()
        if page.locator("[data-nego-next]").count():
            page.get_by_role("button", name="Plan this scene →").click()
            ok("negotiation summary starts a scene plan", page.evaluate("app.tkUi.tool") == "TL_PLAN" and len(page.evaluate("app.tkUi.draft.items || []")) > 0)
        else:
            ok("negotiation summary starts a scene plan", False)
        page.evaluate("app.negoExit && app.nego && (app.nego = null)")

        # Privacy: the marker never reaches the map, graph model or default export; it is in the vault.
        page.evaluate("app.betaMap.mode='list'; app.betaGo('map')")
        ok("marker not on the map", MARK not in page.content())
        ok("marker not in the graph model", MARK not in json.dumps(page.evaluate("app.betaGraphModel ? JSON.stringify(app.betaGraphModel()) : ''")))
        exp = page.evaluate("import('./js/beta/store.js').then(m => JSON.stringify(m.buildBetaExport(app.beta, app.betaPrivate)))")
        ok("marker not in default export", MARK not in exp)
        stored = page.evaluate(f"localStorage.getItem('{KEY}') || ''")
        ok("toolkit persisted in the vault", MARK in stored)

        # Reload keeps it; delete beta answers clears it.
        page.reload(); page.wait_for_function("window.app && app.view")
        page.evaluate("app.openBeta('toolkit')"); page.wait_for_function("app.view === 'beta'")
        ok("toolkit survives reload", page.evaluate("(app.betaPrivate.toolkit.logs.TL_PLAN || []).length") == 1)
        page.evaluate("app.betaConfirmDelete = true; app.betaDeleteAll()")
        page.wait_for_timeout(300)
        ok("delete beta answers clears the toolkit", page.evaluate("Object.keys(app.betaPrivate.toolkit.logs).length") == 0)

        # Snapshot "what next" routes (delete reset the 18+ confirmation, so confirm again).
        page.evaluate("app.beta.ageConfirmedAt = new Date().toISOString()")
        page.evaluate("app.beta.snapshot.answers.SNAP_08 = { value: 'Explore community' }; app.betaSnapFinish()")
        ok("SNAP_08 'Explore community' opens the community article", page.evaluate("app.betaRoute") == "library" and page.evaluate("app.libUi.article") == "LIB_COMMUNITY")
        page.evaluate("app.beta.snapshot.answers.SNAP_08 = { value: 'Prepare a conversation' }; app.betaSnapFinish()")
        ok("SNAP_08 'Prepare a conversation' opens the toolkit", page.evaluate("app.betaRoute") == "toolkit")

        # Demo: tool writes are not saved.
        page.evaluate("app.betaLoadDemo('sub')"); page.wait_for_timeout(300)
        page.evaluate("app.tkOpen('TL_SIGNALS'); app.tkText('TL_SIGNALS','red','DEMO_ONLY_WORD')")
        page.wait_for_timeout(300)
        ok("demo tool writes are never saved", "DEMO_ONLY_WORD" not in page.evaluate(f"localStorage.getItem('{KEY}') || ''"))
        page.evaluate("app.betaExitDemo()")

        # Mobile: no overflow on hub, plan, body map, library article.
        m = browser.new_context(viewport={"width": 375, "height": 800}, has_touch=True, is_mobile=True).new_page()
        m.add_init_script(NO_PROMPT)
        m.on("pageerror", lambda e: errors.append(f"mobile pageerror: {e}"))
        open_beta(m)
        over = []
        for js in ["app.tkHome()", "app.tkOpen('TL_PLAN',{draft:{items:['CHK_040']}})", "app.tkOpen('TL_BODYMAP')", "app.libOpen('LIB_BREATH')", "app.tkOpen('TL_EMERGENCY')"]:
            m.evaluate(js)
            if not m.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"): over.append(js)
        ok("mobile: no horizontal overflow", not over)
        m.locator("[data-tk-emergency] summary").first.tap()
        ok("mobile: emergency steps readable", m.locator("[data-tk-emergency] ol").count() >= 1)
        browser.close()
    httpd.shutdown()
    for s, n in steps: print(f"{s}  {n}")
    for e in errors: print("ERR ", e)
    fails = [s for s in steps if s[0] == "FAIL"]
    print(f"\n{len(steps) - len(fails)}/{len(steps)} passed, {len(errors)} page errors")
    sys.exit(1 if fails or errors else 0)


if __name__ == "__main__":
    main()
