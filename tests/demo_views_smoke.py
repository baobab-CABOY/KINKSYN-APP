"""Headless tests for round 4: demo profiles, questionnaire radar + checklist grid, wheel lighting,
radial 2D graph, reworded questions, landing copy. Run from repo root:  python3 tests/demo_views_smoke.py
"""
import functools, json, os, http.server, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("KINK_PORT", "8770"))
KEY = 'synapse_v4_vault'
SIZE_CSS = "#beta3dSvg,#betaSvg{display:block;width:100%;height:480px}"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main():
    httpd = serve()
    errors, steps = [], []

    def ok(name, cond):
        steps.append(("PASS" if cond else "FAIL", name))

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1280, "height": 900})
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and errors.append(f"console: {m.text}"))
        page.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url else r.continue_())
        page.add_init_script("""localStorage.getItem('ks_device_prefs') || localStorage.setItem('ks_device_prefs', JSON.stringify({ adultAt: 1, backupLaterAt: Date.now() }))""")
        page.goto(f"http://127.0.0.1:{PORT}/index.html")
        page.wait_for_function("window.app && app.view")
        page.add_style_tag(content=SIZE_CSS)

        # ---------- landing copy ----------
        body = page.inner_text("body")
        ok("landing: old tagline gone", "DESIRE & POLARITY" not in body.upper() and "AES-256 Local Vault" not in body)
        ok("landing: new headline and value props", "From first spark" in body and "kink toolkit" in body and "kink map" in body and "Short questionnaire" in body and "Longer questionnaire" in body and "beta" not in body.lower())
        ok("landing: demo buttons for sub / dom / switch", all(page.get_by_role("button", name=n, exact=True).count() == 1 for n in ["Sub", "Dom", "Switch"]))
        ok("page title rephrased", "Polarity" not in page.title())

        # ---------- real answers first, then a demo must not touch them ----------
        page.evaluate("app.openBeta('home')")
        page.wait_for_function("app.view === 'beta' && app.betaContent")
        page.evaluate("app.betaConceptToggle('ACT_TICKLING','relationship_states','curious')")
        page.wait_for_timeout(300)

        # SNAP_03 now offers labels (a real yes) and a text box for "Other"
        page.evaluate("app.betaGo('snapshot'); app.betaSnapGo(2)")
        ok("SNAP_03 offers label chips incl. Submissive / Switch", page.get_by_role("button", name="Submissive", exact=True).count() == 1
           and page.get_by_role("button", name="Switch", exact=True).count() == 1)
        page.get_by_role("button", name="Submissive", exact=True).click()
        page.get_by_role("button", name="Other (write below)").click()
        ok("SNAP_03 'Other' opens a text box", page.locator("textarea").count() == 1)
        page.fill("textarea", "rope-curious sub")
        page.locator("textarea").blur()
        page.get_by_role("button", name="Brat", exact=True).click()
        a = page.evaluate("app.beta.snapshot.answers.SNAP_03")
        ok("SNAP_03 keeps text when toggling more labels", a["text"] == "rope-curious sub" and "Brat" in a["values"] and "Submissive" in a["values"])
        ok("simple yes state label exists", "|Yes|" in page.evaluate("app.betaContent.relationship_state_options.map(s => s.label).join('|')"))
        ok("concept definitions are real (no placeholder)", page.evaluate("app.betaContent.concepts.every(k => !/Neutral beta label/.test(k.description))"))
        page.wait_for_timeout(400)
        saved_before = page.evaluate(f"localStorage.getItem('{KEY}')")

        # ---------- demo profiles ----------
        page.evaluate("app.goHome()")
        page.get_by_role("button", name="Dom", exact=True).click()
        page.wait_for_function("app.betaDemo")
        ok("demo bar shows", page.locator("#betaDemoBar").is_visible())
        ok("dom demo: every concept answered", page.evaluate("Object.keys(app.beta.responses).length") == 36)
        ok("dom demo: every checklist item answered", page.evaluate("Object.keys(app.beta.checklist).length") == page.evaluate("app.betaContent.checklist.items.length"))
        ok("dom demo: dominant is 'into it', submissive is 'not for me'",
           "enjoy_or_would_choose_again" in page.evaluate("app.beta.responses.ACT_DOMINANCE.relationship_states")
           and page.evaluate("app.beta.responses.ACT_SUBMISSION.relationship_states") == ["not_interested"])
        page.locator("#betaDemoBar").get_by_role("button", name="Sub", exact=True).click()
        ok("switching demo: sub", page.evaluate("app.betaDemo.kind") == "sub"
           and page.evaluate("app.beta.responses.ACT_DOMINANCE.relationship_states") == ["not_interested"])
        page.locator("#betaDemoBar").get_by_role("button", name="Switch", exact=True).click()
        ok("switching demo: switch uses 'Either / switch'", "flexible_or_depends" in page.evaluate("app.beta.responses.ACT_POWER_EXCHANGE.action_directions"))
        page.evaluate("app.persistVault()")
        page.wait_for_timeout(400)
        stored = json.loads(page.evaluate(f"localStorage.getItem('{KEY}')"))["data"]
        ok("demo is never written to the vault", stored["beta"]["responses"].get("ACT_TICKLING") and "ACT_DOMINANCE" not in stored["beta"]["responses"]
           and not stored["beta"].get("demo") and not stored["betaPrivate"]["checklistLimits"])
        ok("vault unchanged by demo", json.loads(saved_before)["data"]["beta"]["responses"] == stored["beta"]["responses"])

        # ---------- one filter on every view ----------
        page.evaluate("app.betaGo('map')")
        page.evaluate("app.betaMap.filtersOpen = false")
        shown = {"graph": "[...document.querySelectorAll('#betaSvg .beta-node')].map(n => n.dataset.id)", "brain": "[...document.querySelectorAll('#beta3dSvg .beta-node')].map(n => n.dataset.id)",
                 "tree": "[...document.querySelectorAll('[data-leaf]')].filter(n => n.getAttribute('opacity') === '1').map(n => n.dataset.leaf)",
                 "wheel": "[...document.querySelectorAll('#betaWheel [data-shown=\"1\"]')].map(n => n.dataset.wheelId)", "radar": "[...document.querySelectorAll('#betaRadar [data-radar-id]')].map(n => n.dataset.radarId)",
                 "grid": "[...document.querySelectorAll('#betaGrid [data-grid-id]')].map(n => n.dataset.gridId)", "list": "[...document.querySelectorAll('[data-list-id]')].map(n => n.dataset.listId)",
                 "reference": "[...document.querySelectorAll('#betaReference button[onclick*=betaSelectNode]')].map(n => n.getAttribute('onclick').match(/ACT_\\w+/)[0])"}
        for want, setup in [("L", "app.betaMap.states = null; app.betaMap.minWarmth = 4"), ("N", "app.betaMap.minWarmth = 0; app.betaMap.states = ['not_interested']")]:
            state = {"L": "enjoy_or_would_choose_again", "N": "not_interested"}[want]
            expect = page.evaluate(f"Object.values(app.beta.responses).filter(r => r.relationship_states[0] === '{state}').map(r => r.concept_id).sort()")
            for mode, js in shown.items():
                page.evaluate(f"{setup}; app.betaMap.radarSource = 'answers'; app.betaMap.gridSource = 'answers'; app.betaMapSetMode('{mode}')")
                got = sorted({x for x in page.evaluate(js) if x.startswith("ACT_")})
                ok(f"filter '{state}' on {mode}: exactly those kinks, slider + Filters present", got == expect and page.locator("#betaWarmth").count() == 1 and page.get_by_role("button", name="Filters").count() == 1)
        page.evaluate("app.betaMapClearFilters()")
        page.evaluate("app.beta.responses.ACT_TICKLING = { ...app.beta.responses.ACT_TICKLING, relationship_states: [], earlier_states: ['appealing', 'not_interested'] }; app.betaGo('deep', 'DEEP_B'); app.betaExpandConcept('ACT_TICKLING')")
        ok("old yes + no: the app asks, nothing is pre-picked", page.locator("[data-needs-choice]").count() == 1 and page.locator('[data-concept-editor="ACT_TICKLING"] .answer-chip[aria-pressed="true"]').count() == 0)
        page.evaluate("app.betaLoadDemo('switch')")

        # ---------- views with the switch demo ----------
        page.evaluate("app.betaGo('map'); app.betaMapSetMode('graph')")
        page.wait_for_selector("#betaSvg .beta-node")
        ok("2D graph: areas first (11 hubs)", page.locator("#betaSvg .beta-node").count() == 11 and page.locator("#betaGraphControls").count() == 1)
        page.evaluate("app.betaMapWarmth(4, true)")
        love = page.locator('#betaSvg .beta-node[data-states*="enjoy_or_would_choose_again"]').count()
        ok("slider 'Love it only': under 10 branches → all shown, no hubs", page.inner_text("#betaWarmthLabel") == "Love it only"
           and 0 < page.evaluate("[...document.querySelectorAll('#betaSvg .beta-node')].filter(n => !n.dataset.id.startsWith('DOM_')).length") < 10
           and page.evaluate("[...document.querySelectorAll('#betaSvg .beta-node')].filter(n => !n.dataset.id.startsWith('DOM_')).every(n => n.dataset.w === '4')"))
        ok("slider hides areas with nothing at that level", page.evaluate("document.querySelectorAll('#betaSvg .beta-node[data-id^=DOM_]').length") < 11)
        ok("no numbers shown for warmth", "%" not in page.inner_text("#betaGraphControls") and not any(ch.isdigit() for ch in page.inner_text("#betaGraphControls")))
        page.evaluate("app.betaMapWarmth(0); app.betaMapAllBranches(true)")
        ok("2D graph: 47 nodes on a radial layout", page.locator("#betaSvg .beta-node").count() == 47)
        ok("2D graph: glow varies with warmth (demo half lit)", 4 <= page.locator('#betaSvg .beta-glow[data-w="4"]').count() < page.locator('#betaSvg .beta-glow[data-w="3"]').count()
           and page.locator("#betaSvg .beta-glow").count() >= 10 and page.locator("#betaSvg .beta-glow").count() < 40)
        jump = page.evaluate("""(async () => {
          const svg = document.getElementById('betaSvg'); const r = svg.getBoundingClientRect();
          const ev = (t, id, x, y) => svg.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: r.left + x, clientY: r.top + y, bubbles: true }));
          const frame = () => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
          ev('pointerdown', 1, 100, 100); ev('pointermove', 1, 160, 100); ev('pointermove', 1, 200, 100);
          ev('pointerdown', 2, 300, 200); ev('pointermove', 2, 340, 220); ev('pointerup', 2, 340, 220);
          await frame(); const before = { ...app.betaMap.view };
          ev('pointermove', 1, 203, 101); await frame(); const after = { ...app.betaMap.view };
          ev('pointerup', 1, 203, 101);
          return Math.hypot(after.x - before.x, after.y - before.y);
        })()""")
        ok("2D graph: lifting one finger after a pinch doesn't jump", jump < 5)
        k0 = page.evaluate("app.betaMap.view.k")
        page.mouse.move(300, 300); page.locator("#betaSvg").dispatch_event("wheel", {"deltaY": -4, "deltaMode": 0, "clientX": 300, "clientY": 300})
        page.wait_for_timeout(50)
        ok("2D graph: small wheel step = small zoom", 1 < page.evaluate("app.betaMap.view.k") / k0 < 1.05)
        ok("2D graph: warmer paths are thicker", page.evaluate("(() => { const w = v => [...document.querySelectorAll(`#betaSvg path[data-w='${v}']:not([stroke-dasharray])`)].map(p => +p.getAttribute('stroke-width')); const a = w(4), b = w(1); return a.length && b.length && Math.min(...a) > Math.max(...b); })()"))
        ok("2D graph: short area labels", page.locator('#betaSvg .beta-node[data-id="DOM_POWER_EXCHANGE"] text').last.text_content() == "Power")

        page.evaluate("app.betaMap.radarSource = undefined; app.betaMapSetMode('radar')")
        ok("radar defaults to questionnaire answers", page.get_attribute("#betaRadar", "data-source") == "answers")
        ok("answers radar: one spoke per concept", page.locator("#betaRadar [data-radar-id]").count() == 36)
        page.locator("#betaRadarSrc-checklist").click()
        ok("radar source switch → checklist", page.get_attribute("#betaRadar", "data-source") == "checklist"
           and page.locator("#betaRadar [data-radar-id]").count() == page.evaluate("Object.keys(app.beta.checklist).length"))
        page.locator("#betaRadarSrc-answers").click()
        page.check("#betaRadarSplit")
        ok("answers radar splits by direction", page.locator('#betaRadar [data-radar-id="ACT_POWER_EXCHANGE"][data-split="1"] [data-on="1"]').count() == 2)

        page.evaluate("app.betaMapSetMode('grid')")
        ok("grid: questionnaire version by default", page.locator("#betaGrid [data-grid-id]").count() == 36)
        page.locator("#betaGridSrc-checklist").click()
        ok("grid: checklist version", page.locator("#betaChecklistGrid [data-grid-id]").count() == page.evaluate("Object.keys(app.beta.checklist).length"))
        ok("checklist grid hides hard limits' privacy", "CHK_027" in page.evaluate("Object.keys(app.betaPrivate.checklistLimits).join()")
           and "hard limit" not in page.inner_text("#betaChecklistGrid").lower())

        page.evaluate("app.betaMap.selected = null; app.betaMapSetMode('wheel')")
        ok("wheel: lit segments glow", page.locator("#betaWheel path[filter]").count() >= 10)
        page.evaluate("app.betaMap.wheelChecklist = true; app.betaSelectNode('ACT_BONDAGE_RESTRAINT')")
        rel = page.evaluate("[...document.querySelectorAll('#betaWheel [data-related]')].map(e => e.dataset.wheelId || e.dataset.checkId)")
        ok("wheel: selecting a concept lights its areas and checklist items",
           "ACT_BONDAGE_RESTRAINT" in rel and "DOM_BONDAGE_RESTRAINT" in rel and "DOM_POWER_EXCHANGE" in rel and "CHK_040" in rel)

        # ---------- exit demo ----------
        page.locator("#betaDemoBar").get_by_role("button", name="Exit demo").click()
        ok("exit demo restores own answers", page.evaluate("app.betaDemo") is None
           and page.evaluate("Object.keys(app.beta.responses)") == ["ACT_TICKLING"])

        # ---------- landing demo button (fresh page, age already confirmed) ----------
        page.evaluate("app.goHome()")
        page.get_by_role("button", name="Switch", exact=True).click()
        page.wait_for_function("app.betaDemo && app.betaDemo.kind === 'switch'")
        ok("landing demo button opens the switch demo on the map", page.evaluate("app.betaRoute") == "map")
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
