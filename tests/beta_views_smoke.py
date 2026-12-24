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

NO_PROMPT = "Object.defineProperty(window, 'app', { configurable: true, get() { return this.__app; }, set(v) { if (v && v.privatePromptEnabled === undefined) v.privatePromptEnabled = false; this.__app = v; } })"  # these suites test flows, not the encryption prompt (hardening_smoke does)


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
        page.add_init_script(NO_PROMPT)
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and errors.append(f"console: {m.text}"))
        page.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url else r.continue_())
        page.add_init_script("""localStorage.getItem('ks_device_prefs') || localStorage.setItem('ks_device_prefs', JSON.stringify({ adultAt: 1, backupLaterAt: Date.now() }))""")
        page.goto(f"http://127.0.0.1:{PORT}/index.html")
        page.wait_for_function("window.app && app.view")
        page.add_style_tag(content=SIZE_CSS)
        page.evaluate("app.openBeta('checklist')"); page.wait_for_function("app.view === 'beta'")
        pass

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
        # PRIVATE_WRITE_PROMPT is off (owner decision 2026-11-29): the hard limit saves straight away.
        ok("hard limit saves without an encryption prompt", page.get_by_role("button", name="Continue without encryption").count() == 0)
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
        page.evaluate("app.betaGo('map'); app.betaMap.allBranches = true")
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
        page.evaluate("app.betaMap.radarSource='checklist'; app.betaMapSetMode('radar')")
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
        page.evaluate("app.betaMap.filtersOpen || app.betaMapToggleFilters()")
        page.fill("#betaMapSearch", "safeword")
        page.dispatch_event("#betaMapSearch", "input")
        ok("reference search filters + keeps focus", page.locator("#betaReference", has_text="Suspension").count() == 0
           and page.evaluate("document.activeElement.id") == "betaMapSearch")
        page.evaluate("app.betaSelectNode('ACT_SENSATION_PLAY')")
        ok("detail shows non-private checklist answers", page.locator("#betaMapDetail", has_text="Checklist items (2/").count() == 1)
        page.evaluate("app.betaSelectNode('ACT_IMPACT_PLAY')")
        ok("detail never counts private hard limits", page.locator("#betaMapDetail", has_text="Checklist items (0/").count() == 1)

        # ---------- Workstream C: checklist notes, copy list, print ----------
        page.evaluate("app.betaMap.search = ''; app.betaMap.selected = null; app.betaGo('checklist')")
        page.evaluate("app.betaChecklistGroup('DOM_SENSATION_IMPACT', true)")
        NOTE = "NOTEMARK-zq7 <b>only with care</b>"
        btn(item("CHK_024"), "Add note").click()
        ok("note field opens and gets focus", page.evaluate("document.activeElement.id") == "chkNote-CHK_024")
        page.fill("#chkNote-CHK_024", NOTE); page.dispatch_event("#chkNote-CHK_024", "change")
        ok("checklist note saved in beta.checklist", page.evaluate("app.beta.checklist.CHK_024.note") == NOTE)
        page.evaluate("app.renderBeta()")
        ok("note visible (escaped) in its checklist item", page.input_value("#chkNote-CHK_024") == NOTE and "<b>only" not in page.inner_html('[data-check-item="CHK_024"]'))
        ok("checklist buttons name their item for screen readers", btn(item("CHK_024"), "Yes").get_attribute("aria-describedby") == "chkl-CHK_024"
           and btn(item("CHK_024"), "Yes").get_attribute("data-focus-key") == "chk:CHK_024:interest:appealing")
        # Yes + hard limit: copy/print leave it out; a clarification hint shows only in the private column
        page.evaluate("app.betaChecklistChoice('CHK_028','interest','appealing'); app.betaChecklistChoice('CHK_029','interest','curious')")
        ok("Yes + hard limit shows a clarification hint in the private column", page.locator('[data-check-clash="CHK_028"]').count() == 1)
        page.evaluate("app.betaChecklistSet('showPrivate', false)")
        ok("clash hint hidden with the private column", page.locator('[data-check-clash]').count() == 0)
        page.get_by_role("button", name=re.compile(r"^(✓ )?Copy my list$")).click()
        ok("copy panel warns about the clipboard", page.locator("#betaChecklistCopy", has_text="other apps").count() == 1)
        page.get_by_role("button", name=re.compile(r"^(✓ )?Show text$")).click()
        copy = page.input_value("#betaCopyText")
        ok("copy list has Yes/Maybe items", "Paddles" in copy and "Maybe / curious:" in copy)
        ok("copy list excludes hard limits and No", "Spanking with a hand" not in copy and "Knife or blade" not in copy)
        ok("copy list excludes notes unless ticked", "NOTEMARK" not in copy)
        page.evaluate("app.betaChecklistChoice('CHK_029','interest','appealing'); app.betaChecklistNote('CHK_029','NOTE29-mark')")
        page.check("#betaCopyNotes")
        ok("copy list includes notes when ticked", "NOTE29-mark" in page.evaluate("app.betaChecklistCopyText()")
           and "Spanking with a hand" not in page.evaluate("app.betaChecklistCopyText()"))
        page.get_by_role("button", name=re.compile(r"^(✓ )?Copy to clipboard$")).click()
        page.wait_for_timeout(200)
        ok("copy to clipboard succeeds or falls back to selectable text", page.locator("#betaCopyText").count() == 1 or page.locator("#toastContainer", has_text="Copied").count() >= 1)
        page.uncheck("#betaCopyNotes")
        page.get_by_role("button", name=re.compile(r"^(✓ )?Print answered items$")).click()
        ok("print view lists answered items only", page.locator('#betaChecklistPrint [data-print-item="CHK_024"]').count() == 1
           and page.locator('#betaChecklistPrint [data-print-item="CHK_001"]').count() == 0)
        ok("print view never shows hard limits or unticked notes", page.locator('#betaChecklistPrint [data-print-item="CHK_028"]').count() == 0
           and "NOTEMARK" not in page.inner_text("#betaChecklistPrint"))
        page.get_by_role("button", name=re.compile(r"^(✓ )?Back to checklist$")).click()
        ok("print view returns to checklist", page.locator("[data-check-item]").count() > 0)
        page.evaluate("app.betaChecklistChoice('CHK_028','interest','appealing')")  # clear again (keeps later checks valid)
        # B's encrypt-first guard is honoured when present
        page.evaluate("window.__g = 0; app.betaEnsurePrivateOk = () => { window.__g++; return false; }; app.betaChecklistLimit('CHK_029')")
        ok("hard-limit toggle defers to betaEnsurePrivateOk", page.evaluate("window.__g") == 1 and page.evaluate("app.betaPrivate.checklistLimits.CHK_029") is None)
        page.evaluate("delete app.betaEnsurePrivateOk")

        # note: only checklist + detail panel
        page.evaluate("app.betaGo('map'); app.betaMap.wheelChecklist = true")
        page.evaluate("app.betaSelectNode('ACT_SENSATION_PLAY')")
        ok("note visible in concept detail panel", page.locator("#betaMapDetail", has_text="NOTEMARK-zq7").count() == 1)
        page.evaluate("app.betaMap.selected = null")
        for mode in ["wheel", "radar", "grid", "brain", "list", "graph", "reference"]:
            page.evaluate(f"app.betaMapSetMode('{mode}')"); page.wait_for_timeout(80)
            ok(f"{mode}: note absent from view DOM", "NOTEMARK" not in page.content() and "NOTE29" not in page.content())

        # ---------- Image export ----------
        page.evaluate("app.betaMapSetMode('wheel')")
        page.get_by_role("button", name="Save as image…").click()
        ok("export shows the sensitive-content warning first", page.locator('#betaExportPanel[data-export-step="warn"]', has_text="private interests").count() == 1
           and page.evaluate("app.betaExportUi.dataUrl") is None)
        page.get_by_role("button", name="Cancel").click()
        ok("export cancel closes the warning, nothing created", page.locator("#betaExportPanel").count() == 0 and page.evaluate("app.betaExportUi") is None)
        page.get_by_role("button", name="Save as image…").click()
        svg = page.evaluate("app.betaExportSvgMarkup('wheel').svg")
        ok("export SVG has no item ids, hard-limit ids or handlers", "CHK_" not in svg and "onclick" not in svg and "NOTEMARK" not in svg and "YOUR WHEEL" in svg)
        page.check("#betaExportNeutral")
        ok("neutral export drops branding", "kinksys" not in page.evaluate("app.betaExportSvgMarkup('wheel').svg").lower())
        with page.expect_download() as dl:
            page.get_by_role("button", name="Save image").click()
        d = dl.value
        ok("Save image downloads a PNG with a neutral name", d.suggested_filename.startswith("image-") and d.suggested_filename.endswith(".png"))
        ok("generated data URL is a PNG", page.evaluate("app.betaExportUi.dataUrl.startsWith('data:image/png;base64,') && app.betaExportUi.dataUrl.length > 5000"))
        page.get_by_role("button", name="Open image").click()
        page.wait_for_function("document.getElementById('betaExportImg')?.complete")
        ok("Open image shows the PNG in-page", page.evaluate("document.getElementById('betaExportImg').naturalWidth") >= 1000)
        page.locator("#betaExportPanel").get_by_role("button", name="Close").click()
        ok("closing drops the image from memory", page.evaluate("app.betaExportUi") is None)
        page.evaluate("app.betaMap.radarSource='checklist'; app.betaMapSetMode('radar')")
        page.get_by_role("button", name="Save as image…").click()
        rsvg = page.evaluate("app.betaExportSvgMarkup('radar').svg")
        ok("radar export SVG has no ids or hard-limit item", "CHK_" not in rsvg and "Spanking with a hand" not in rsvg)
        page.get_by_role("button", name="Open image").click()
        page.wait_for_function("document.getElementById('betaExportImg')?.complete")
        ok("radar image opens in-page", page.evaluate("document.getElementById('betaExportImg').naturalWidth") >= 1000)
        page.evaluate("app.betaMapSetMode('grid')")
        ok("leaving the view drops the pending image", page.evaluate("app.betaExportUi") is None)

        # ---------- Radar giving/receiving split ----------
        page.evaluate("app.betaChecklistChoice('CHK_023','interest','appealing'); app.betaChecklistRole('CHK_023','doing_or_giving'); app.betaChecklistRole('CHK_029','being_observed'); app.betaMap.radarSource='checklist'; app.betaMapSetMode('radar')")
        page.check("#betaRadarSplit")
        halves = page.locator('#betaRadar [data-radar-id="CHK_023"][data-split="1"] [data-half][data-on="1"]')
        ok("split radar: two filled half-wedges for an item with both roles", halves.count() == 2)
        ok("split radar: one-sided item has one empty half", page.locator('#betaRadar [data-radar-id="CHK_029"] [data-half="active"][data-on="0"]').count() == 1
           and page.locator('#betaRadar [data-radar-id="CHK_029"] [data-half="receptive"][data-on="1"]').count() == 1)
        ok("split radar: items without roles keep a whole spoke", page.locator('#betaRadar path[data-radar-id="CHK_024"]').count() == 1)
        ok("split legend explains halves", page.locator("#betaRadarSplitLegend", has_text="receiving or being watched").count() == 1)
        ok("split radar still has no numbers", not any(ch.isdigit() for ch in page.evaluate("document.getElementById('betaRadar').textContent")))
        page.uncheck("#betaRadarSplit")

        # ---------- Wheel area zoom ----------
        page.evaluate("app.betaMapSetMode('wheel'); app.betaMap.wheelChecklist = false; app.renderBeta()")
        page.locator('#betaWheel [data-wheel-id="DOM_POWER_EXCHANGE"]').click()
        n_pe = page.evaluate("app.betaContent.conceptsByPrimaryDomain.DOM_POWER_EXCHANGE.length")
        ok("wheel: tap an area zooms into it", page.get_attribute("#betaWheel", "data-wheel-zoom") == "DOM_POWER_EXCHANGE"
           and page.locator("#betaWheel [data-wheel-id]").count() == n_pe + 1)
        ok("wheel zoom: back button focused", page.evaluate("document.activeElement.id") == "betaWheelBack")
        page.keyboard.press("Enter")
        ok("wheel zoom: back to full wheel", page.locator("#betaWheel [data-wheel-id]").count() == 47)
        page.locator('#betaWheel [data-wheel-id="DOM_SENSATION_IMPACT"]').focus(); page.keyboard.press("Enter")
        ok("wheel zoom is keyboard accessible", page.get_attribute("#betaWheel", "data-wheel-zoom") == "DOM_SENSATION_IMPACT")
        page.evaluate("app.betaWheelZoom(null)")

        # ---------- 3D idle + focus ----------
        page.evaluate("app.betaMapSetMode('brain'); app.betaMap.rot.auto = false; app.renderBeta()")
        page.wait_for_timeout(300)
        muts = page.evaluate("""() => new Promise(res => { let n = 0; const o = new MutationObserver(l => { n += l.length; });
            o.observe(document.getElementById('beta3dSvg'), { attributes: true, subtree: true, childList: true });
            setTimeout(() => { o.disconnect(); res(n); }, 1000); })""")
        ok(f"3D idle: no DOM writes when not spinning ({muts})", muts <= 2)
        tz = page.locator('#beta3dSvg .beta-node[data-id="DOM_POWER_EXCHANGE"]').get_attribute("transform")
        page.get_by_role("button", name="Zoom in").click(); page.wait_for_timeout(100)
        ok("3D idle: zoom button still redraws", page.locator('#beta3dSvg .beta-node[data-id="DOM_POWER_EXCHANGE"]').get_attribute("transform") != tz)
        page.evaluate("app.betaBrain('auto')")  # spin on
        page.wait_for_timeout(200)
        page.locator('#beta3dSvg .beta-node[data-id="ACT_ROLEPLAY"]').focus()
        t0 = page.locator('#beta3dSvg .beta-node[data-id="ACT_ROLEPLAY"]').get_attribute("transform")
        page.wait_for_timeout(900)
        ok("3D: focus stays on a node while spinning", page.evaluate("document.activeElement?.dataset?.id") == "ACT_ROLEPLAY"
           and page.locator('#beta3dSvg .beta-node[data-id="ACT_ROLEPLAY"]').get_attribute("transform") != t0)
        page.evaluate("app.betaBrain('auto')")  # spin off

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
        m.add_init_script(NO_PROMPT)
        m.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        m.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url else r.continue_())
        m.add_init_script("""localStorage.getItem('ks_device_prefs') || localStorage.setItem('ks_device_prefs', JSON.stringify({ adultAt: 1, backupLaterAt: Date.now() }))""")
        m.goto(f"http://127.0.0.1:{PORT}/index.html"); m.wait_for_function("window.app && app.view")
        m.add_style_tag(content=SIZE_CSS)
        m.evaluate("app.openBeta('map')"); m.wait_for_function("app.view === 'beta'")
        pass
        m.evaluate("app.betaMapSetMode('brain'); app.betaMap.rot.auto = false; app.betaBrain('reset')")
        m.wait_for_timeout(300)
        m.locator('#beta3dSvg .beta-node[data-id="DOM_POWER_EXCHANGE"]').tap()
        ok("mobile tap on 3D node opens detail", m.evaluate("app.betaMap.selected") == "DOM_POWER_EXCHANGE")
        ok("mobile 3D has no horizontal overflow", m.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"))
        # empty state counts checklist answers (review #18)
        m.evaluate("app.betaMapSetMode('wheel')")
        ok("mobile: empty state shown with nothing answered", m.locator("#betaMapEmpty").count() == 1)
        m.evaluate("app.betaChecklistChoice('CHK_028','interest','appealing'); app.betaChecklistChoice('CHK_001','interest','curious'); app.betaChecklistRole('CHK_001','receiving')")
        ok("empty state counts checklist answers", m.locator("#betaMapEmpty").count() == 0 and m.locator("#betaMapHint").count() == 1)
        # wheel tap-to-zoom on a phone
        m.locator('#betaWheel [data-wheel-id="DOM_POWER_EXCHANGE"]').tap()
        ok("mobile wheel: tap zooms into area", m.get_attribute("#betaWheel", "data-wheel-zoom") == "DOM_POWER_EXCHANGE")
        ok("mobile wheel zoom: no horizontal overflow", m.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"))
        m.locator("#betaWheelBack").tap()
        ok("mobile wheel: back to full wheel", m.locator("#betaWheel [data-wheel-id]").count() == 47)
        # radar one area at a time on phones
        m.evaluate("app.betaMap.radarSource='checklist'; app.betaMapSetMode('radar')")
        first = m.get_attribute("#betaRadar", "data-area")
        ok("mobile radar defaults to one area", bool(first) and m.locator("#betaRadarList li").count() >= 1)
        m.locator("#betaRadarNext").tap()
        ok("mobile radar next area", m.get_attribute("#betaRadar", "data-area") != first)
        m.locator("#betaRadarAreasToggle").tap()
        ok("mobile radar 'All areas' toggle", m.get_attribute("#betaRadar", "data-area") == "" and m.locator("#betaRadarList").count() == 0)
        ok("mobile radar: no horizontal overflow", m.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"))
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
