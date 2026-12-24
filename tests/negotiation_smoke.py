"""Headless tests for the negotiation module (beta → Negotiate). Synthetic data only.
Run from repo root:  python3 tests/negotiation_smoke.py
"""
import functools, http.server, json, re, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = 8768
KEY = 'synapse_v4_vault'


def btn(scope, label):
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

    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 1280, "height": 900})
        page = ctx.new_page()
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and errors.append(f"console: {m.text}"))
        page.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url else r.continue_())
        page.add_init_script("""localStorage.getItem('ks_device_prefs') || localStorage.setItem('ks_device_prefs', JSON.stringify({ adultAt: 1, backupLaterAt: Date.now() }))""")
        page.goto(f"http://127.0.0.1:{PORT}/index.html")
        page.wait_for_function("window.app && app.view")
        page.evaluate("app.openBeta('negotiate')"); page.wait_for_function("app.view === 'beta'")
        pass
        ok("negotiate route behind the 18+ gate", page.evaluate("app.betaRoute") == "negotiate")
        ok("start page shows short + long and 3 demos", page.locator("[data-nego-demo]").count() == 3
           and page.get_by_text("Ten questions").count() == 1)

        # Own checklist + a private hard limit with a marker: the limit must never show up.
        page.evaluate("app.betaChecklistChoice('CHK_048','interest','appealing')")
        page.evaluate("app.betaChecklistChoice('CHK_030','interest','not_interested')")
        page.evaluate("app.betaPrivate.checklistLimits.CHK_090 = true; app.betaPrivate.notebook.x = 'NEGO_PRIVATE_MARKER'")
        page.evaluate("app.betaGo('negotiate')")
        ok("own checklist offered for person A", page.locator("#negoUseA").count() == 1 and page.is_checked("#negoUseA"))

        # Partner import (with a private section that must be ignored).
        partner = {"export_type": "kinksyn_beta_self_reflection", "checklist": {"CHK_048": {"interest": "appealing", "roles": []}, "CHK_034": {"interest": "curious", "roles": []}},
                   "private_boundaries": {"notebook": {"y": "NEGO_PRIVATE_MARKER"}}}
        page.locator("summary", has_text="checklist (their beta JSON export)").click()
        page.fill("#negoImportText", json.dumps(partner))
        page.get_by_role("button", name="Load pasted JSON").click()
        ok("partner checklist imported", page.evaluate("Object.keys(app.negoDraft.checklistB).length") == 2)
        page.fill("#negoNameA", "Robin"); page.dispatch_event("#negoNameA", "input")
        page.fill("#negoNameB", "<b>Kit</b>"); page.dispatch_event("#negoNameB", "input")
        page.get_by_role("button", name="Start together").click()
        ok("negotiation started (short)", page.evaluate("app.nego && app.nego.version") == "short")
        ok("names are escaped", page.locator("b", has_text="Kit").count() == 0 and page.get_by_text("<b>Kit</b>").count() >= 1)
        btn(page.locator('[data-nego-col="a"]'), "I'm in").click()
        btn(page.locator('[data-nego-col="b"]'), "I'm in").click()
        ok("both confirm ground rules", page.evaluate("app.nego.answers.ready") == {"a": "yes", "b": "yes"})

        # Walk to the check-in question and answer in both columns.
        page.get_by_role("button", name="Next →").click()
        ok("pair question shows two columns", page.locator('[data-nego-q="checkin"] [data-nego-col]').count() == 2)
        btn(page.locator('[data-nego-col="a"]'), "Grounded and up for it").click()
        btn(page.locator('[data-nego-col="b"]'), "Okay — gentle please").click()
        ok("pair answers stored per person", page.evaluate("app.nego.answers.checkin") == {"a": "grounded", "b": "gentle"})

        # Flash cards: live panel updates as you answer.
        page.get_by_role("button", name="Flash cards").click()
        ok("flash card panel shows one card per person", page.locator("[data-nego-card]").count() == 2)
        ok("card warns when no stop signal yet", page.locator('[data-nego-card="a"]', has_text="No stop signal yet").count() == 1)
        ok("card shows today's state", page.locator('[data-nego-card="b"] [data-card-sec="careful"]', has_text="Gentle today").count() == 1)

        # Jump to activities.
        page.evaluate("""(() => { const b=[...document.querySelectorAll('[aria-label=Steps] button')].find(x=>x.textContent.trim()==='What to play with'); b.click(); })()""")
        ok("activities targeted from checklists", page.get_by_text("Targeted from your checklists").count() == 1)
        ok("declined item hidden, both-yes first", page.locator('[data-nego-item="CHK_030"]').count() == 0
           and page.locator('[data-nego-item]').first.get_attribute("data-nego-item") == "CHK_048")
        row = lambda i: page.locator(f'[data-nego-item="{i}"]')
        row("CHK_048").get_by_role("group", name="Robin").get_by_role("button", name=re.compile("Yes")).click()
        row("CHK_048").get_by_role("group", name="<b>Kit</b>").get_by_role("button", name=re.compile("Yes")).click()
        row("CHK_034").get_by_role("group", name="Robin").get_by_role("button", name=re.compile("Yes")).click()
        row("CHK_034").get_by_role("group", name="<b>Kit</b>").get_by_role("button", name=re.compile("Maybe")).click()
        page.get_by_role("button", name="Show all items").click()
        row("CHK_043").get_by_role("group", name="Robin").get_by_role("button", name=re.compile("Yes")).click()
        row("CHK_043").get_by_role("group", name="<b>Kit</b>").get_by_role("button", name=re.compile("Yes")).click()
        row("CHK_028").get_by_role("group", name="Robin").get_by_role("button", name=re.compile("Yes")).click()
        row("CHK_028").get_by_role("group", name="<b>Kit</b>").get_by_role("button", name=re.compile("^(✓ )?No$")).click()
        ok("safety step appears for a high-risk pick", page.locator('[aria-label=Steps] button', has_text="Safety for riskier items").count() == 1)
        page.get_by_role("button", name="Next →").click()
        ok("safety step lists suspension", page.locator('[data-nego-safety="CHK_043"]').count() == 1)

        # Summary
        page.evaluate("app.negoGoStep(999)")
        ok("summary shows three zones", page.locator("[data-nego-zone]").count() == 3)
        ok("summary shows flash cards", page.locator("[data-nego-cards] [data-nego-card]").count() == 2)
        ok("card: both-yes item under Loves", page.locator('[data-nego-card="a"] [data-card-sec="loves"]', has_text="Blindfolds").count() == 1)
        ok("card: a person's no under their Never", page.locator('[data-nego-card="b"] [data-card-sec="never"]', has_text="No spanking with a hand").count() == 1)
        ok("card: refused item not under the other's Loves", page.locator('[data-nego-card="a"] [data-card-sec="loves"]', has_text="Spanking").count() == 0)
        page.get_by_role("button", name="Scene mode").click()
        ok("scene mode opens partner card full screen", page.locator('[data-nego-fullcard="b"]').count() == 1)
        page.get_by_role("button", name="Show Robin's card").click()
        ok("scene mode switches card", page.locator('[data-nego-fullcard="a"]').count() == 1)
        page.locator('[data-nego-fullcard] button', has_text="Close").click()
        ok("scene mode closes", page.locator("[data-nego-fullcard]").count() == 0)
        z = lambda zone, item: page.locator(f'[data-nego-zone="{zone}"] [data-nego-result="{item}"]').count() == 1
        ok("both yes → fun", z("fun", "CHK_048"))
        ok("yes + maybe → grey", z("grey", "CHK_034"))
        ok("a no → danger", z("danger", "CHK_028"))
        ok("high risk without plan → danger", z("danger", "CHK_043"))
        ok("missing stop signal flagged", page.locator('[data-nego-flag="danger"]', has_text="No stop signal").count() == 1)
        ok("play examples shown", page.get_by_text("Examples of play").count() == 1 and page.get_by_text("Floor rope").count() == 1)
        html = page.content()
        ok("private limits / notebook never shown", "NEGO_PRIVATE_MARKER" not in html)
        ok("private hard limit not used for targeting", page.evaluate("JSON.stringify(app.nego).includes('NEGO_PRIVATE_MARKER')") is False)

        # Save needs consent; saved data lives in betaPrivate only.
        page.get_by_role("button", name="Save privately").click()
        ok("save refused without consent", page.evaluate("app.betaPrivate.negotiations.length") == 0)
        page.check("#negoSaveConsent"); page.get_by_role("button", name="Save privately").click()
        ok("saved into betaPrivate", page.evaluate("app.betaPrivate.negotiations.length") == 1)
        ok("imported checklists not saved", page.evaluate("'checklistB' in app.betaPrivate.negotiations[0]") is False)
        stored = page.evaluate(f"localStorage.getItem('{KEY}')") or ""
        ok("persisted to the vault", "neg_" in stored)
        ok("not in the shareable beta object", "Robin" not in json.dumps(page.evaluate("app.beta")))

        # Reload: saved negotiation survives and reopens.
        page.reload(); page.wait_for_function("window.app && app.view")
        page.evaluate("app.openBeta('negotiate')"); page.wait_for_function("app.view === 'beta'")
        ok("saved negotiation listed after reload", page.get_by_text("Saved on this device").count() == 1)
        page.get_by_role("button", name="Open").first.click()
        ok("reopened at summary", page.locator("[data-nego-zone]").count() == 3)
        page.get_by_role("button", name="Leave negotiation").click()

        # Demos
        for d in ["first_date", "impact_couple", "rope_switches"]:
            page.locator(f'[data-nego-demo="{d}"]').click()
            counts = [page.locator(f'[data-nego-zone="{zz}"] [data-nego-result]').count() for zz in ["fun", "grey", "danger"]]
            ok(f"demo {d}: all three zones filled", all(c > 0 for c in counts))
            ok(f"demo {d}: both flash cards have loves + aftercare", page.locator('[data-nego-card] [data-card-sec="loves"]').count() == 2
               and page.locator('[data-nego-card] [data-card-sec="after"]').count() == 2)
            page.get_by_role("button", name="Leave negotiation").click()
        page.locator('[data-nego-demo="impact_couple"]').click()
        page.evaluate("app.negoGoStep(0)")
        page.evaluate("""(() => { const b=[...document.querySelectorAll('[aria-label=Steps] button')].find(x=>x.textContent.trim()==='Impact: how'); b.click(); })()""")
        ok("demo with checklists has impact follow-up", page.locator('[data-nego-q="impact_detail"]').count() == 1)
        page.get_by_role("button", name="Leave negotiation").click()
        ok("demos are never saved", page.evaluate("app.betaPrivate.negotiations.length") == 1)

        # Mobile layout: columns stack, no horizontal overflow.
        m = browser.new_context(viewport={"width": 375, "height": 800}, has_touch=True, is_mobile=True).new_page()
        m.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url else r.continue_())
        m.add_init_script("""localStorage.getItem('ks_device_prefs') || localStorage.setItem('ks_device_prefs', JSON.stringify({ adultAt: 1, backupLaterAt: Date.now() }))""")
        m.goto(f"http://127.0.0.1:{PORT}/index.html"); m.wait_for_function("window.app && app.view")
        m.evaluate("app.openBeta('negotiate')"); m.wait_for_function("app.view === 'beta'")
        pass
        m.locator('[data-nego-demo="first_date"]').tap()
        ok("mobile: summary renders", m.locator("[data-nego-zone]").count() == 3)
        m.get_by_role("button", name="Scene mode").tap()
        ok("mobile: scene mode card readable", m.locator('[data-nego-fullcard="b"]').count() == 1)
        ok("mobile: no horizontal overflow", m.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"))
        browser.close()
    httpd.shutdown()
    for s, n in steps: print(f"{s}  {n}")
    for e in errors: print("ERR ", e)
    fails = [s for s in steps if s[0] == "FAIL"]
    print(f"\n{len(steps) - len(fails)}/{len(steps)} passed, {len(errors)} page errors")
    sys.exit(1 if fails or errors else 0)


if __name__ == "__main__":
    main()
