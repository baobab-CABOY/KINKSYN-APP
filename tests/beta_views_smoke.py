"""Headless tests for beta round 2: traditional checklist, 3D brain, Wheel, Grid, Reference.
Run from repo root:  python3 tests/beta_views_smoke.py      Synthetic data only.
"""
import functools, os, http.server, re, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("KINK_PORT", "8767"))  # override to run suites in parallel
KEY = 'synapse_v4_vault'
# Tests run without the Tailwind CDN: give the SVGs the size Tailwind would.
SIZE_CSS = "#beta3dSvg,#betaSvg{display:block;width:100%;height:480px}"


def btn(scope, label):
    """Button by label whether or not it is currently selected (selected labels get a ✓ prefix)."""
    return scope.get_by_role("button", name=re.compile(rf"^(✓ )?{re.escape(label)}$"))


def serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    handler.log_message = lambda *a: None
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main():
    httpd = serve()
    errors, steps = [], []

    def ok(name, cond):
        steps.append(("PASS" if cond else "FAIL", name))

    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 1280, "height": 900})
        page = ctx.new_page()
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and errors.append(f"console: {m.text}"))
        page.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url else r.continue_())
        page.goto(f"http://127.0.0.1:{PORT}/index.html")
        page.wait_for_function("window.app && app.view")
        page.add_style_tag(content=SIZE_CSS)
        page.evaluate("app.openBeta('checklist')"); page.wait_for_function("app.view === 'beta'")
        page.check("#betaAgeCheck"); page.evaluate("app.betaConfirmAge()")

        # ---------- Checklist ----------
        ok("checklist route opens", page.evaluate("app.betaRoute") == "checklist")
        ok("checklist loads 100+ items", page.evaluate("app.betaContent.checklist.items.length") >= 100)
        ok("private hard-limit column hidden by default", page.locator("text=Hard limit (private)").count() == 0)
        page.evaluate("app.betaChecklistGroup('DOM_SENSATION_IMPACT', true)")
        item = lambda i: page.locator(f'[data-check-item="{i}"]')  # CHK_023 electrical toys, CHK_024 knife play, CHK_028 spanking
        btn(item("CHK_023"), "Yes").click()
        btn(item("CHK_023"), "Receiving").click()
        btn(item("CHK_023"), "Tried").click()
        a = page.evaluate("app.beta.checklist.CHK_023")
        ok("checklist stores interest, role, experience", a["interest"] == "appealing" and a["roles"] == ["receiving"] and a["experience"] == "tried")
        btn(item("CHK_023"), "Yes").click()
        ok("tapping a choice again clears it", page.evaluate("app.beta.checklist.CHK_023.interest") is None)
        btn(item("CHK_024"), "No").click()
        ok("high-risk items carry a visible warning", item("CHK_024").filter(has_text="higher risk").count() == 1)
        page.get_by_role("button", name="Show private hard-limit column").click()
        btn(item("CHK_028"), "Hard limit (private)").click()
        ok("checklist hard limit stored only privately", page.evaluate("app.betaPrivate.checklistLimits.CHK_028") is True
           and page.evaluate("app.beta.checklist.CHK_028") is None)
        page.fill("#betaChecklistSearch", "rope")
        page.dispatch_event("#betaChecklistSearch", "input")
        ok("checklist search keeps focus and filters", page.evaluate("document.activeElement.id") == "betaChecklistSearch"
           and page.locator("[data-check-item]").count() >= 2 and page.locator('[data-check-item="CHK_023"]').count() == 0)
        page.evaluate("app.betaChecklistSet('search','')")

        # ---------- Views: nothing private leaks ----------
        page.evaluate("app.betaConceptToggle('ACT_ROLEPLAY','relationship_states','appealing')")
        page.evaluate("app.betaConceptToggle('ACT_TICKLING','relationship_states','not_interested')")
        page.evaluate("app.betaGo('map')")
        for mode in ["graph", "brain", "wheel", "radar", "grid", "list", "reference"]:
            page.evaluate(f"app.betaMapSetMode('{mode}')")
            page.wait_for_timeout(150)
            text = page.inner_text("#appRoot")
            ok(f"{mode}: renders without private data", "Hard limit (private)" not in text and "checklistLimits" not in page.content())
            ok(f"{mode}: no scores or percentages", "%" not in text)

        # ---------- 3D brain ----------
        page.evaluate("app.betaMapSetMode('brain')")
        page.wait_for_timeout(300)
        ok("3D renders all 47 nodes", page.locator("#beta3dSvg .beta-node").count() == 47)
        before = page.locator('#beta3dSvg .beta-node[data-id="DOM_POWER_EXCHANGE"]').get_attribute("transform")
        page.evaluate("app.betaMap.rot.auto = false")
        box = page.locator("#beta3dSvg").bounding_box()
        page.mouse.move(box["x"] + 40, box["y"] + 40)
        page.mouse.down(); page.mouse.move(box["x"] + 240, box["y"] + 90, steps=8); page.mouse.up()
        page.wait_for_timeout(120)
        after = page.locator('#beta3dSvg .beta-node[data-id="DOM_POWER_EXCHANGE"]').get_attribute("transform")
        ok("dragging rotates the 3D map", before != after and page.evaluate("app.betaMap.selected") is None)
        yaw = page.evaluate("app.betaMap.rot.yaw")
        page.locator("#beta3dSvg").focus(); page.keyboard.press("ArrowLeft"); page.wait_for_timeout(50)
        ok("arrow keys rotate", page.evaluate("app.betaMap.rot.yaw") < yaw)
        z = page.evaluate("app.betaMap.rot.zoom")
        page.get_by_role("button", name="Zoom in").click()
        ok("zoom control works", page.evaluate("app.betaMap.rot.zoom") > z)
        page.evaluate("app.betaSelectNode('ACT_ROLEPLAY')")
        ok("3D node opens detail and keeps rotation", page.locator("#betaMapDetail h3", has_text="Role-play and scenarios").count() == 1
           and abs(page.evaluate("app.betaMap.rot.yaw") - (yaw - 0.15)) < 1e-6)
        page.locator('#beta3dSvg .beta-node[data-id="ACT_TICKLING"]').focus(); page.keyboard.press("Enter")
        ok("keyboard opens a 3D node", page.evaluate("app.betaMap.selected") == "ACT_TICKLING")
        ok("3D keeps unanswered vs not interested", page.locator('#beta3dSvg .beta-node[data-id="ACT_TICKLING"]').get_attribute("data-states") == "not_interested"
           and page.locator('#beta3dSvg .beta-node[data-id="ACT_IMPACT_PLAY"]').get_attribute("data-status") == "unanswered")

        # ---------- Wheel ----------
        page.evaluate("app.betaMapSetMode('wheel')")
        ok("wheel has 11 areas + 36 concepts", page.locator("#betaWheel [data-wheel-id]").count() == 47)
        ok("checklist ring is opt-in", page.locator("#betaWheel [data-check-id]").count() == 0)
        page.evaluate("app.betaMap.wheelChecklist = true; app.renderBeta()")
        ok("wheel checklist ring has every item", page.locator("#betaWheel [data-check-id]").count() == page.evaluate("app.betaContent.checklist.items.length"))
        ok("wheel shows interest / not interested", page.locator('#betaWheel [data-wheel-id="ACT_ROLEPLAY"]').get_attribute("data-kind") == "interest"
           and page.locator('#betaWheel [data-wheel-id="ACT_TICKLING"]').get_attribute("data-kind") == "no")
        ok("private hard limit invisible on wheel", page.locator('#betaWheel [data-check-id="CHK_028"]').get_attribute("data-kind") == "none")
        ok("checklist answers on wheel", page.locator('#betaWheel [data-check-id="CHK_024"]').get_attribute("data-kind") == "no")
        page.locator('#betaWheel [data-wheel-id="ACT_SERVICE"]').click()
        ok("wheel segment opens detail", page.evaluate("app.betaMap.selected") == "ACT_SERVICE")

        # ---------- Radargram ----------
        page.evaluate("app.betaMapSetMode('radar')")
        answered = page.evaluate("Object.values(app.beta.checklist).filter(a => a.interest).length")
        ok("radar draws one spoke per answered item", page.locator("#betaRadar [data-radar-id]").count() == answered)
        ok("radar 'No' points inward (hatched)", page.locator('#betaRadar [data-radar-id="CHK_024"]').get_attribute("data-kind") == "no")
        ok("radar never shows private hard limits", page.locator('#betaRadar [data-radar-id="CHK_028"]').count() == 0)
        ok("radar shows no numeric scale", not any(ch.isdigit() for ch in page.evaluate("document.getElementById('betaRadar').textContent")))
        page.evaluate("app.betaMap.radarAll = true; app.renderBeta()")
        ok("radar can show unanswered items as guides", page.locator("#betaRadar text").count() >= 100)
        page.evaluate("app.betaMap.radarAll = false; app.renderBeta()")
        page.locator('#betaRadar [data-radar-id="CHK_024"]').click()
        ok("radar spoke opens its concept", page.evaluate("app.betaMap.selected") == "ACT_SENSATION_PLAY")

                # ---------- Grid / Reference / detail ----------
        page.evaluate("app.betaMapSetMode('grid')")
        ok("grid lists all 36 concepts", page.locator("#betaGrid [data-grid-id]").count() == 36)
        page.evaluate("app.betaMapSetMode('reference')")
        ok("reference lists all checklist items", all(page.locator("#betaReference", has_text=t).count() == 1 for t in ["Spanking with a hand", "Safewords", "Suspension"]))
        page.fill("#betaMapSearch", "safeword")
        page.dispatch_event("#betaMapSearch", "input")
        ok("reference search filters + keeps focus", page.locator("#betaReference", has_text="Suspension").count() == 0
           and page.evaluate("document.activeElement.id") == "betaMapSearch")
        page.evaluate("app.betaSelectNode('ACT_SENSATION_PLAY')")
        ok("detail shows non-private checklist answers", page.locator("#betaMapDetail", has_text="Checklist items (2/").count() == 1)
        page.evaluate("app.betaSelectNode('ACT_IMPACT_PLAY')")
        ok("detail never counts private hard limits", page.locator("#betaMapDetail", has_text="Checklist items (0/").count() == 1)

        # ---------- Export + persistence ----------
        page.evaluate("app.betaGo('data')")
        default_export = page.evaluate("app.betaBuildExportText()")
        ok("export includes checklist, not limits", "CHK_024" in default_export and "CHK_028" not in default_export)
        page.check("#betaExportPrivate")
        ok("limits exported only on opt-in", "CHK_028" in page.evaluate("app.betaBuildExportText()"))
        page.evaluate("app.persistVault('synthetic-pass')")
        page.wait_for_function("!app.persistPending")
        page.reload(); page.wait_for_function("window.app && app.view")
        page.evaluate("app.unlockVaultWithPassphrase('synthetic-pass')")
        page.wait_for_timeout(700)
        ok("checklist + limits survive encrypted reload", page.evaluate("app.beta.checklist.CHK_024.interest") == "not_interested"
           and page.evaluate("app.betaPrivate.checklistLimits.CHK_028") is True)
        share = page.evaluate("(app.loadDemoProfile(), atob(app.encodeProfile(app.profile,'full')))")
        ok("classic share link has no checklist data", "CHK_" not in share)
        ctx.close()

        # ---------- Mobile 3D tap ----------
        mctx = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
        m = mctx.new_page()
        m.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        m.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url else r.continue_())
        m.goto(f"http://127.0.0.1:{PORT}/index.html"); m.wait_for_function("window.app && app.view")
        m.add_style_tag(content=SIZE_CSS)
        m.evaluate("app.openBeta('map')"); m.wait_for_function("app.view === 'beta'")
        m.check("#betaAgeCheck"); m.evaluate("app.betaConfirmAge()")
        m.evaluate("app.betaMapSetMode('brain'); app.betaMap.rot.auto = false; app.betaBrain('reset')")
        m.wait_for_timeout(300)
        m.locator('#beta3dSvg .beta-node[data-id="DOM_POWER_EXCHANGE"]').tap()
        ok("mobile tap on 3D node opens detail", m.evaluate("app.betaMap.selected") == "DOM_POWER_EXCHANGE")
        ok("mobile 3D has no horizontal overflow", m.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"))
        mctx.close()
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
