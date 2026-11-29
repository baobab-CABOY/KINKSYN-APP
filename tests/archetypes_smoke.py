"""Headless tests for Archetypes "find yours" (beta).
Run from repo root:  python3 tests/archetypes_smoke.py      Synthetic data only.
Optional: ARCH_CSS=/path/to/tailwind.css injects a locally built stylesheet (the CDN is blocked in tests).
"""
import functools, os, http.server, re, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("KINK_PORT", "8768"))  # override to run suites in parallel
EXTRA_CSS = Path(os.environ["ARCH_CSS"]).read_text() if os.environ.get("ARCH_CSS") else ""
MARK = "PRIVATE_MARKER_ARCH_7c1"


def btn(scope, label):
    """Button by label whether or not it is currently selected (selected labels get a ✓ prefix)."""
    return scope.get_by_role("button", name=re.compile(rf"^(✓ )?{re.escape(label)}$"))


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main():
    httpd = serve()
    errors, steps = [], []

    def ok(name, cond):
        steps.append(("PASS" if cond else "FAIL", name))

    def new_page(browser, **ctx):
        context = browser.new_context(**ctx)
        page = context.new_page()
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and errors.append(f"console: {m.text}"))
        page.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url else r.continue_())
        return page

    def boot(page):
        page.goto(f"http://127.0.0.1:{PORT}/index.html")
        page.wait_for_function("window.app && app.view")
        if EXTRA_CSS:
            page.add_style_tag(content=EXTRA_CSS)

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = new_page(browser, viewport={"width": 1280, "height": 900})
        boot(page)
        page.evaluate("app.openBeta('archetypes')"); page.wait_for_function("app.view === 'beta'")
        ok("18+ gate shown first", page.evaluate("app.betaRoute") == "gate")
        page.check("#betaAgeCheck"); page.evaluate("app.betaConfirmAge()")
        ok("Archetypes route opens after the gate", page.evaluate("app.betaRoute") == "archetypes")
        ok("nav has an Archetypes tab", page.get_by_role("navigation", name="Beta sections").get_by_role("button", name="Archetypes").count() == 1)
        n_lib = page.evaluate("app.betaContent.archetypes.archetypes.length")
        ok("library renders every archetype card", page.locator("[data-arc]").count() == n_lib and n_lib >= 22)
        ok("suggestions are off by default", page.evaluate("app.beta.archetypeSettings.suggest") is False
           and page.locator('[role="switch"][aria-checked="false"]').count() == 1
           and page.locator("[data-arc-suggest]").count() == 0)

        # Home tile
        page.evaluate("app.betaGo('home')")
        ok("beta home has an Archetypes tile", page.get_by_role("button", name="Open archetypes").count() == 1)
        page.get_by_role("button", name="Open archetypes").click()
        ok("home tile opens Archetypes", page.evaluate("app.betaRoute") == "archetypes")

        # Choices
        card = lambda i: page.locator(f'[data-arc="{i}"]')
        btn(card("ARC_RIGGER"), "This is me").click()
        btn(card("ARC_SWITCH"), "Maybe").click()
        btn(card("ARC_BRAT"), "Not me").click()
        ok("choices stored", page.evaluate("[app.beta.archetypes.ARC_RIGGER.choice, app.beta.archetypes.ARC_SWITCH.choice, app.beta.archetypes.ARC_BRAT.choice]") == ["me", "maybe", "not_me"])
        ok("selected chip has aria-pressed", btn(card("ARC_RIGGER"), "This is me").get_attribute("aria-pressed") == "true")
        btn(card("ARC_PET"), "Maybe").click(); btn(card("ARC_PET"), "Maybe").click()
        ok("tapping a choice again clears it", page.evaluate("app.beta.archetypes.ARC_PET") is None)
        summary = page.locator("#betaArchSummary")
        ok("summary lists This is me + Maybe", "Rigger" in summary.inner_text() and "Switch" in summary.inner_text())
        ok("'Not me' archetype absent from summary", "Brat" not in summary.inner_text())

        # Search + area filter
        page.fill("#betaArchSearch", "rope")
        page.dispatch_event("#betaArchSearch", "input")
        ok("search keeps focus and filters", page.evaluate("document.activeElement.id") == "betaArchSearch"
           and card("ARC_RIGGER").count() == 1 and card("ARC_VOYEUR").count() == 0)
        page.fill("#betaArchSearch", ""); page.dispatch_event("#betaArchSearch", "input")
        page.evaluate("app.betaArchetypeArea('DOM_OBSERVATION_PERFORMANCE')")
        ok("area filter narrows the library", card("ARC_VOYEUR").count() == 1 and card("ARC_RIGGER").count() == 0)
        page.evaluate("app.betaArchetypeArea('')")

        # Card details
        btn(card("ARC_RIGGER"), "Details: often involves, pairings, safety").click()
        ok("card details show misconceptions + safety notes", "Common misconceptions" in card("ARC_RIGGER").inner_text()
           and "Consent and safety notes" in card("ARC_RIGGER").inner_text())

        # Suggestions with reasons (private data planted to prove isolation)
        page.evaluate("""() => {
          app.betaConceptToggle('ACT_IMPACT_PLAY','relationship_states','appealing');
          app.betaConceptToggle('ACT_IMPACT_PLAY','action_directions','receiving');
          app.betaChecklistChoice('CHK_069','interest','appealing');
          app.betaPrivate.notebook.DEEP_H2 = { text: '%MARK%' };
          app.betaPrivate.conceptBoundaries.ACT_IMPACT_PLAY = { status: 'hard_limit', details: '%MARK%', shareable: false };
          app.betaPrivate.checklistLimits.CHK_040 = true;
          app.betaSave();
        }""".replace("%MARK%", MARK))
        page.evaluate("app.betaGo('archetypes')")
        page.get_by_role("switch", name="Suggest archetypes from my answers").click()
        ok("toggle turns suggestions on and persists the setting", page.evaluate("app.beta.archetypeSettings.suggest") is True
           and page.locator('[role="switch"][aria-checked="true"]').count() == 1)
        sugg = page.locator("#betaArchSuggest")
        ok("Masochist suggested from Impact play + Receiving", page.locator('[data-arc-suggest="ARC_MASOCHIST"]').count() == 1)
        ok("Fetishist suggested from checklist", page.locator('[data-arc-suggest="ARC_FETISHIST"]').count() == 1)
        ok("reason shown inline with the exact answer", "Impact play" in page.locator('[data-arc-suggest="ARC_MASOCHIST"]').inner_text()
           and "Receiving" in page.locator('[data-arc-suggest="ARC_MASOCHIST"]').inner_text())
        ok("chosen archetypes not re-suggested", page.locator('[data-arc-suggest="ARC_RIGGER"]').count() == 0
           and page.locator('[data-arc-suggest="ARC_BRAT"]').count() == 0)
        page.locator('[data-arc-suggest="ARC_MASOCHIST"]').get_by_role("button", name="Why?").click()
        ok("Why? expands all answers", "All answers behind this suggestion" in page.locator('[data-arc-suggest="ARC_MASOCHIST"]').inner_text())
        body = page.inner_text("#appRoot")  # beta view (the classic footer has its own unrelated "100% free" line)
        html = page.content()
        ok("private markers never rendered", MARK not in html)
        ok("no percentage anywhere on the Archetypes page", "%" not in body)
        ok("suggestions carry no score / fit wording", not re.search(r"\b(score|percent|match rate|compatib|best fit)", "\n".join(
            page.locator("[data-arc-suggest]").all_inner_texts()), re.I))
        btn(page.locator('[data-arc-suggest="ARC_FETISHIST"]'), "Maybe").click()
        ok("choosing from the strip stores it and hides it there", page.evaluate("app.beta.archetypes.ARC_FETISHIST.choice") == "maybe"
           and page.locator('[data-arc-suggest="ARC_FETISHIST"]').count() == 0)

        # Map detail badges
        page.evaluate("app.betaArchetypeOpenConcept('ACT_BONDAGE_RESTRAINT')")
        det = page.locator("#betaMapDetail")
        ok("concept link opens the map detail", page.evaluate("app.betaRoute") == "map" and page.evaluate("app.betaMap.selected") == "ACT_BONDAGE_RESTRAINT")
        ok("map detail shows chosen archetype badge", det.locator("[data-arc-badges]").count() == 1 and "Rigger" in det.inner_text())
        page.evaluate("app.betaSelectNode('ACT_ROLEPLAY')")  # Brat lists ACT_ROLEPLAY but is 'Not me'
        ok("'Not me' archetype absent from map detail", "Brat" not in det.inner_text())
        page.evaluate("app.betaSelectNode('ACT_POWER_EXCHANGE')")  # Switch (maybe) lists it; Brat (not me) too
        ok("Maybe badge shown, Not me hidden", "Switch" in det.inner_text() and "Brat" not in det.inner_text())
        ok("no percentage in map detail", "%" not in det.inner_text())

        # Export
        exp = page.evaluate("JSON.parse(app.betaBuildExportText())")
        ok("export includes me / maybe only", sorted(exp["archetypes"].keys()) == ["ARC_FETISHIST", "ARC_RIGGER", "ARC_SWITCH"])
        ok("export never includes not_me", "ARC_BRAT" not in page.evaluate("app.betaBuildExportText()"))

        # Persistence
        page.reload(); page.wait_for_function("window.app && app.view")
        ok("choices + setting survive reload", page.evaluate("app.beta.archetypes.ARC_RIGGER.choice") == "me"
           and page.evaluate("app.beta.archetypes.ARC_BRAT.choice") == "not_me"
           and page.evaluate("app.beta.archetypeSettings.suggest") is True)
        page.evaluate("app.openBeta('archetypes')"); page.wait_for_function("app.view === 'beta' && app.betaRoute === 'archetypes'")
        ok("summary re-renders after reload", "Rigger" in page.locator("#betaArchSummary").inner_text())

        # Delete clears archetypes
        page.evaluate("app.betaGo('data')")
        page.evaluate("app.betaDeleteAll()"); page.evaluate("app.betaDeleteAll()")
        ok("delete beta answers clears archetypes + setting", page.evaluate("Object.keys(app.beta.archetypes).length") == 0
           and page.evaluate("app.beta.archetypeSettings.suggest") is False)

        # Classic untouched
        ok("classic profile not created by archetypes", page.evaluate("app.profile") is None)

        # ---------- Mobile ----------
        m = new_page(browser, viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
        boot(m)
        m.evaluate("app.openBeta('archetypes')"); m.wait_for_function("app.view === 'beta'")
        m.check("#betaAgeCheck"); m.evaluate("app.betaConfirmAge()")
        btn(m.locator('[data-arc="ARC_DOMINANT"]'), "This is me").tap()
        ok("mobile tap stores a choice", m.evaluate("app.beta.archetypes.ARC_DOMINANT.choice") == "me")
        m.evaluate("app.betaArchetypeOpen('ARC_DOMINANT')")
        m.get_by_role("switch", name="Suggest archetypes from my answers").tap()
        ok("mobile archetypes page has no horizontal overflow", m.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"))
        browser.close()
    httpd.shutdown()

    for status, name in steps:
        print(f"{status}  {name}")
    for e in errors:
        print("ERROR ", e)
    failed = [s for s in steps if s[0] == "FAIL"] or errors
    print("\nRESULT:", "FAIL" if failed else "OK", f"({len(steps)} checks, {len(errors)} errors)")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
