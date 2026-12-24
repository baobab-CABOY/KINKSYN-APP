"""Headless hardening tests (workstream B): delete race, demo guard, focus, modals, viewport, vault modal,
share links, private-write prompt, beta JSON import.
Run from repo root:  python3 tests/hardening_smoke.py      Synthetic data only.
"""
import functools, os, http.server, json, socketserver, sys, threading, base64
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("KINK_PORT", "8767"))  # override to run suites in parallel
KEY = 'synapse_v4_vault'
PASS = 'synthetic-pass-"><img src=x onerror=window.__pwned=1>'
XSS = '<img src=x onerror="window.__pwned=1">'


# Tailwind (CDN) is blocked in tests: the few layout classes the dialogs depend on, so visibility is real.
TEST_CSS = (".hidden{display:none!important}.fixed{position:fixed}.inset-0{top:0;right:0;bottom:0;left:0}"
            ".flex{display:flex}.items-center{align-items:center}.justify-center{justify-content:center}"
            ".z-50{z-index:50}#inpageDialog{z-index:60}.max-h-\\[90vh\\]{max-height:90vh}.overflow-y-auto{overflow-y:auto}"
            ".max-w-2xl{max-width:42rem}.max-w-md{max-width:28rem}.max-w-3xl{max-width:48rem}.max-w-4xl{max-width:56rem}.w-full{width:100%}"
            ".sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main():
    httpd = serve()
    errors, steps = [], []
    url = f"http://127.0.0.1:{PORT}/index.html"

    def ok(name, cond):
        steps.append(("PASS" if cond else "FAIL", name))

    def new_page(browser, hash_part="", **ctx):
        context = browser.new_context(**ctx)
        page = context.new_page()
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and errors.append(f"console: {m.text}"))
        page.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url else r.continue_())
        page.add_init_script(f"document.addEventListener('DOMContentLoaded', () => {{ const s = document.createElement('style'); s.textContent = {json.dumps(TEST_CSS)}; document.head.appendChild(s); }})")
        page.add_init_script("""localStorage.getItem('ks_device_prefs') || localStorage.setItem('ks_device_prefs', JSON.stringify({ adultAt: 1, backupLaterAt: Date.now() }))""")
        page.goto(url + hash_part)
        page.wait_for_function("window.app && app.view")
        return page

    def stored(page):
        return page.evaluate(f"JSON.parse(localStorage.getItem('{KEY}') || 'null')")

    def enter_beta(page, route='home'):
        page.evaluate(f"app.openBeta('{route}')")
        page.wait_for_function("app.view === 'beta' && app.betaContent")

    with sync_playwright() as p:
        browser = p.chromium.launch()
        D = {"viewport": {"width": 1280, "height": 900}}

        # ---------- 1. Delete race: wipe / beta delete during an encrypted save ----------
        page = new_page(browser, **D)
        page.evaluate("app.loadDemoProfile()")  # nothing saved yet -> no confirm needed
        page.evaluate("app.ephemeralProfile = null")  # adopt the demo as a real profile for this test
        page.evaluate("app.persistVault('race-pass')")
        page.wait_for_function(f"JSON.parse(localStorage.getItem('{KEY}')||'{{}}').encrypted === true")
        res = page.evaluate("""async () => {
            app.persistVault();            // encrypted save starts (PBKDF2 + AES are async)
            await app.wipeLocalVault();    // wipe while it is in flight
            await new Promise(r => setTimeout(r, 800));
            return [localStorage.getItem('synapse_v4_vault'), app.vaultStatus, app.vaultPassphrase];
        }""")
        ok("wipe during encrypted save leaves nothing on disk", res[0] is None)
        ok("wipe during encrypted save keeps status empty", res[1] == 'empty' and res[2] is None)
        page.close()

        page = new_page(browser, **D)
        enter_beta(page)
        page.evaluate("app.betaToggleDomainState('DOM_POWER_EXCHANGE', 'curious')")
        page.evaluate("app.persistVault('race-pass')")
        page.wait_for_function(f"JSON.parse(localStorage.getItem('{KEY}')||'{{}}').encrypted === true")
        res = page.evaluate("""async () => {
            app.betaToggleDomainState('DOM_SENSATION_IMPACT', 'curious');  // starts another encrypted save
            app.betaConfirmDelete = true;
            await app.betaDeleteAll();
            await new Promise(r => setTimeout(r, 800));
            return [localStorage.getItem('synapse_v4_vault'), app.vaultStatus];
        }""")
        ok("beta delete during encrypted save leaves nothing on disk", res[0] is None and res[1] == 'empty')
        page.close()

        # beta delete with classic data left: rewrite keeps classic, drops beta, even mid-save
        page = new_page(browser, **D)
        page.evaluate("app.loadDemoProfile(); app.ephemeralProfile = null")
        enter_beta(page)
        page.evaluate("app.betaToggleDomainState('DOM_POWER_EXCHANGE', 'curious')")
        page.evaluate("app.persistVault('race-pass')")
        page.wait_for_function(f"JSON.parse(localStorage.getItem('{KEY}')||'{{}}').encrypted === true")
        res = page.evaluate("""async () => {
            app.betaToggleDomainState('DOM_SENSATION_IMPACT', 'curious');
            app.betaMap.domains = ['DOM_POWER_EXCHANGE']; app.betaMap.search = 'x';
            app.betaConfirmDelete = true;
            await app.betaDeleteAll();
            await new Promise(r => setTimeout(r, 800));
            const env = JSON.parse(localStorage.getItem('synapse_v4_vault'));
            const { vaultCrypto } = await import('./js/core/crypto.js');
            const data = await vaultCrypto.decryptPayload(env, 'race-pass');
            return [Boolean(data.profile), Object.keys(data.beta.domainResponses).length, app.betaMap.domains || app.betaMap.search || null];
        }""")
        ok("beta delete mid-save keeps classic profile, no beta answers", res[0] is True and res[1] == 0)
        ok("beta delete resets map view state", res[2] is None)
        page.close()

        # ---------- 2. Demo guard ----------
        page = new_page(browser, **D)
        page.evaluate("app.startQuiz('quick')")
        page.evaluate("""() => { app.getActiveQuestions().forEach(q => app.answers[q.id] = { resonance: 'curious', polarity: 1 }); app.finishEarlyAndViewMap(); }""")
        page.wait_for_timeout(300)
        before = stored(page)
        ok("own quick profile saved", before and before['data']['profile']['trackMode'] == 'quick')
        page.evaluate("app.goHome()")
        page.evaluate("app.loadDemoProfile()")
        ok("demo with a saved profile asks in-page first", page.locator("#inpageDialog[role=dialog]").is_visible()
           and page.evaluate("app.view") == 'landing')
        page.get_by_role("button", name="Cancel").click()
        ok("cancel keeps own profile", page.evaluate("app.profile.trackMode") == 'quick' and not page.locator("#inpageDialog").is_visible())
        page.evaluate("app.loadDemoProfile()")
        page.get_by_role("button", name="Show the demo (not saved)").click()
        page.wait_for_timeout(300)
        ok("demo shows the demo map", page.evaluate("app.view") == 'graph' and page.evaluate("app.profile.trackMode") == 'full')
        ok("demo banner says not saved", page.locator("text=Demo map — not saved").count() >= 1)
        page.evaluate("app.updateLiveNodeState && app.persistVault()")
        page.wait_for_timeout(300)
        ok("saved profile unchanged by demo", stored(page)['data']['profile']['trackMode'] == 'quick')
        page.evaluate("app.goHome()")
        ok("leaving the demo restores own profile", page.evaluate("app.profile.trackMode") == 'quick')
        page.close()

        # ---------- 3. Viewport + Charter on mobile ----------
        page = new_page(browser, viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        vp = page.evaluate("document.querySelector('meta[name=viewport]').content")
        ok("viewport allows pinch-zoom", "user-scalable=no" not in vp and "maximum-scale" not in vp)
        ok("Charter reachable from mobile header", page.locator("#headerControls button", has_text="Charter").is_visible())
        page.close()

        # ---------- 4. Modals: dialog semantics, Escape, backdrop, focus return ----------
        page = new_page(browser, **D)
        for mid in ['vaultModal', 'ethicsModal', 'pngModal', 'shareModal']:
            attrs = page.evaluate(f"(() => {{ const m = document.getElementById('{mid}'); const l = document.getElementById(m.getAttribute('aria-labelledby')); return [m.getAttribute('role'), m.getAttribute('aria-modal'), Boolean(l && l.textContent.trim())]; }})()")
            ok(f"{mid} has dialog role, aria-modal, label", attrs == ['dialog', 'true', True])
        page.locator("#headerControls button", has_text="Charter").focus()
        page.keyboard.press("Enter")
        page.wait_for_timeout(100)
        ok("focus moves into the dialog", page.evaluate("document.getElementById('ethicsModal').contains(document.activeElement)"))
        page.keyboard.press("Escape")
        page.wait_for_timeout(100)
        ok("Escape closes modal", page.locator("#ethicsModal").is_hidden())
        ok("focus returns to the trigger", page.evaluate("document.activeElement && document.activeElement.textContent.trim()") == "Charter")
        page.evaluate("app.openEthicsModal()")
        page.evaluate("(() => { const m = document.getElementById('ethicsModal'); m.dispatchEvent(new MouseEvent('mousedown', {bubbles: true})); m.click(); })()")
        page.wait_for_timeout(100)
        ok("backdrop click closes modal", page.locator("#ethicsModal").is_hidden())
        page.close()

        # ---------- 5. Vault modal: passphrase never in HTML, explicit encryption removal, honest header ----------
        page = new_page(browser, **D)
        page.evaluate("app.loadDemoProfile(); app.ephemeralProfile = null")
        page.evaluate(f"app.persistVault({json.dumps(PASS)})")
        page.wait_for_function(f"JSON.parse(localStorage.getItem('{KEY}')||'{{}}').encrypted === true")
        page.evaluate("app.openVaultModal()")
        html = page.evaluate("document.getElementById('vaultModal').outerHTML")
        ok("vault modal HTML never contains the passphrase", "synthetic-pass" not in html
           and page.evaluate("document.getElementById('setVaultPassInput').value") == '')
        ok("no injected element from passphrase", page.evaluate("window.__pwned") is None)
        ok("vault header says encrypted when it is", "Encrypted" in page.text_content("#vaultModalStatus"))
        page.get_by_role("button", name="Save to vault").click()
        page.wait_for_timeout(600)
        ok("empty field while encrypted keeps encryption", stored(page)['encrypted'] is True)
        page.get_by_role("button", name="Remove encryption…").click()
        ok("removing encryption asks in-page", page.locator("#inpageDialog").is_visible() and stored(page)['encrypted'] is True)
        page.get_by_role("button", name="Remove encryption", exact=True).click()
        page.wait_for_timeout(400)
        ok("explicit removal writes plaintext", stored(page)['encrypted'] is False)
        page.evaluate("app.openVaultModal()")
        ok("vault header says not encrypted when it is not", "not encrypted" in page.inner_text("#vaultModalStatus").lower())
        page.close()

        # ---------- 6. Share links: clamp, hash cleared, not adopted as own profile ----------
        crafted = base64.b64encode(json.dumps({"surrender": [1e9, -5, 7, "x", 1e9, 1], "control": [55, 10, 1]}).encode()).decode()
        page = new_page(browser, hash_part=f"#synapse={crafted}", **D)
        page.wait_for_timeout(300)
        ok("shared link with no profile is not adopted as own", page.evaluate("app.vaultProfile()") is None)
        ok("shared link loaded as partner", page.evaluate("Boolean(app.partnerProfile || app.sharedPartnerPending)"))
        ok("hash cleared after loading", "synapse" not in page.evaluate("location.href"))
        node = page.evaluate("(app.partnerProfile || app.sharedPartnerPending).nodes.surrender")
        ok("decoded score clamped to 0-100", node['score'] == 100 and node['givingScore'] == 100 and node['receivingScore'] == 0)
        ok("decoded fantasy ratio clamped", node['fantasyRatio'] == 0)
        ok("garbage link rejected", page.evaluate("app.decodeProfile('#synapse=@@@notbase64')") is None
           and page.evaluate("app.decodeProfile(btoa('[1,2,3]'))") is None)
        page.evaluate("app.persistVault()")
        page.wait_for_timeout(200)
        ok("nothing saved from a shared link", stored(page) is None)
        page.reload()
        page.wait_for_function("window.app && app.view")
        ok("reload does not re-import", page.evaluate("app.partnerProfile") is None and page.evaluate("app.sharedPartnerPending || null") is None)
        page.close()

        # ---------- 7. Focus kept after a chip tap; quiz Back on Q1 ----------
        page = new_page(browser, **D)
        enter_beta(page, 'snapshot')
        page.evaluate("app.betaSnapGo(3)")
        chip = page.get_by_role("button", name="Sensation & impact")
        chip.focus()
        page.keyboard.press("Enter")
        page.wait_for_timeout(100)
        ok("chip keeps focus after re-render", page.evaluate("document.activeElement && document.activeElement.textContent.includes('Sensation & impact')"))
        ok("focused chip shows new state", page.evaluate("document.activeElement.getAttribute('aria-pressed')") == 'true')
        page.keyboard.press("Space")
        page.wait_for_timeout(100)
        ok("second keypress toggles same chip", page.evaluate("document.activeElement.getAttribute('aria-pressed')") == 'false')
        ok("chips carry a focus key", page.evaluate("document.activeElement.dataset.focusKey || ''").startswith("app.betaToggleOption("))
        page.evaluate("app.goHome(); app.startQuiz('quick'); app.selectAnswer('curious')")
        page.evaluate("app.prevQuestion()")
        ok("quiz Back on Q1 asks before discarding", page.evaluate("app.view") == 'quiz' and page.locator("#inpageDialog").is_visible())
        page.get_by_role("button", name="Keep answering").click()
        ok("keep answering keeps answers", page.evaluate("Object.keys(app.answers).length") == 1)
        page.close()

        # ---------- 8. Passphrase prompt before first private write ----------
        # The prompt is switched off by default (config PRIVATE_WRITE_PROMPT); this section turns it on to test it.
        page = new_page(browser, **D)
        enter_beta(page)
        page.evaluate("app.privatePromptEnabled = true")
        page.evaluate("app.betaGo('deep', 'DEEP_H')")
        page.evaluate("app.betaOpenNotebook()")
        ok("private-write prompt shown before notebook", page.locator("#inpageDialog").is_visible()
           and not page.evaluate("app.betaNotebookOpen"))
        page.get_by_role("button", name="Continue without encryption").click()
        ok("continue opens notebook", page.evaluate("app.betaNotebookOpen") is True)
        ok("choice remembered for the session", page.evaluate("app.betaEnsurePrivateOk(() => {})") is True)
        page.close()
        page = new_page(browser, **D)
        enter_beta(page)
        page.evaluate("app.privatePromptEnabled = true")
        page.evaluate("app.betaGo('deep', 'DEEP_B'); app.betaOpenConcept = 'ACT_TICKLING'; app.renderBeta()")
        ed = page.locator('[data-concept-editor="ACT_TICKLING"]')
        sel = ed.locator("select#bb-ACT_TICKLING")
        if sel.count():
            ed.locator("summary").click()
            sel.select_option("hard_limit")
            ok("prompt before first concept boundary", page.locator("#inpageDialog").is_visible()
               and page.evaluate("Object.keys(app.betaPrivate.conceptBoundaries).length") == 0)
            page.get_by_role("button", name="Set a passphrase (recommended)").click()
            ok("set passphrase opens the vault modal", page.locator("#vaultModal").is_visible())
        else:
            ok("boundary select present", False)
        page.close()
        page = new_page(browser, **D)
        page.evaluate("app.vaultPassphrase = 'x'")
        enter_beta(page)
        ok("no prompt when a passphrase is set", page.evaluate("app.betaEnsurePrivateOk(() => {})") is True)
        page.close()

        # ---------- 9. Import round trip, hostile JSON ----------
        page = new_page(browser, **D)
        enter_beta(page)
        page.evaluate("app.betaToggleDomainState('DOM_POWER_EXCHANGE', 'curious')")
        page.evaluate("app.betaConceptToggle('ACT_TICKLING', 'relationship_states', 'curious')")
        page.evaluate("app.betaPrivateOkSession = true; app.betaBoundarySet('ACT_TICKLING', { value: 'hard_limit' })")
        page.evaluate("app.betaGo('data')")
        page.check("#betaExportPrivate")
        export = json.loads(page.evaluate("app.betaBuildExportText()"))
        page.evaluate("app.betaConfirmDelete = true; app.betaDeleteAll()")
        page.wait_for_timeout(300)
        ok("delete asks about encryption again next time", page.evaluate("app.betaPrivateOkSession") is False)
        enter_beta(page)
        page.evaluate("app.betaPrivateOkSession = true")  # user chooses 'continue without encryption' again
        page.evaluate("app.betaGo('data')")
        page.evaluate("(t) => app.betaImportText(t)", json.dumps(export))
        ok("import shows a preview before applying", page.locator("#betaImportPreview").is_visible()
           and page.evaluate("Object.keys(app.beta.responses).length") == 0)
        ok("preview counts private entries, box unticked", page.locator("#betaImportPreview", has_text="private boundary entries").count() == 1
           and not page.is_checked("#betaImportPrivate"))
        page.get_by_role("button", name="Apply import").click()
        ok("import restores answers", page.evaluate("app.beta.responses.ACT_TICKLING.relationship_states") == ['curious']
           and page.evaluate("app.beta.domainResponses.DOM_POWER_EXCHANGE.relationship_states") == ['curious'])
        ok("private boundaries skipped without the box", page.evaluate("Object.keys(app.betaPrivate.conceptBoundaries).length") == 0)
        page.evaluate("(t) => app.betaImportText(t)", json.dumps(export))
        page.check("#betaImportPrivate")
        page.get_by_role("button", name="Apply import").click()
        ok("private boundaries imported when ticked", page.evaluate("app.betaPrivate.conceptBoundaries.ACT_TICKLING && app.betaPrivate.conceptBoundaries.ACT_TICKLING.status") == 'hard_limit')

        hostile = {
            "export_type": "kinksyn_beta_self_reflection",
            "responses": [
                {"concept_id": "ACT_TICKLING", "relationship_states": ["curious", XSS, "not_a_state"], "note": XSS * 300},
                {"concept_id": XSS, "relationship_states": ["curious"]},
                {"concept_id": "NOPE_123", "relationship_states": ["curious"]}
            ],
            "domain_responses": {XSS: {"relationship_states": ["curious"]}, "DOM_SENSATION_IMPACT": {"relationship_states": ["curious", XSS]}},
            "checklist": {XSS: {"interest": "appealing"}, "CHK_001": {"interest": XSS, "roles": [XSS], "experience": XSS}},
            "snapshot": {"answers": {XSS: {"values": [XSS]}, "SNAP_01": {"values": [XSS], "text": XSS}}},
            "private_boundaries": {"notebook": {XSS: {"text": XSS}}}
        }
        page.evaluate("(t) => app.betaImportText(t)", json.dumps(hostile))
        ok("hostile preview rendered escaped", page.evaluate("window.__pwned") is None)
        page.locator("input[name=betaImportMode][value=replace]").check()
        page.get_by_role("button", name="Apply import").click()
        page.wait_for_timeout(200)
        b = page.evaluate("app.beta")
        ok("unknown concept ids dropped", list(b['responses'].keys()) == ['ACT_TICKLING'])
        ok("unknown state values dropped", b['responses']['ACT_TICKLING']['relationship_states'] == ['curious'])
        ok("unknown domain ids dropped", list(b['domainResponses'].keys()) == ['DOM_SENSATION_IMPACT'])
        ok("unknown checklist ids/values dropped", XSS not in json.dumps(b['checklist']))
        ok("imported strings length-capped", len(b['responses']['ACT_TICKLING'].get('note') or '') <= 2000)
        ok("replace mode dropped earlier answers", 'DOM_POWER_EXCHANGE' not in b['domainResponses'])
        for route in ['home', 'map', 'checklist', 'data', 'deep']:
            page.evaluate(f"app.betaGo('{route}')")
            page.wait_for_timeout(100)
        ok("no script ran from hostile import in any view", page.evaluate("window.__pwned") is None
           and page.locator("#appRoot img[src=x]").count() == 0)
        page.evaluate("app.betaGo('data')")
        page.evaluate("(t) => app.betaImportText(t)", "{not json")
        ok("broken JSON rejected gracefully", page.locator("text=not a valid").count() >= 1)
        page.close()

        # ---------- 10. Snapshot SNAP_08 routing + privacy wording ----------
        page = new_page(browser, **D)
        enter_beta(page)
        opts = page.evaluate("app.betaContent.snapshotQuestionById.SNAP_08 && (app.betaContent.snapshotQuestionById.SNAP_08.options || []).map(o => o.value || o)")
        page.evaluate("app.betaGo('data')")
        txt = page.inner_text("#appRoot")
        ok("data page says nothing loads from other websites", "loads nothing from other websites" in txt and "cdn.tailwindcss.com" not in txt)
        ok("betaHasAnyAnswers counts checklist", page.evaluate("app.betaHasAnyAnswers()") is False
           and page.evaluate("app.beta.checklist.CHK_001 = { interest: 'appealing', roles: [] }; app.betaHasAnyAnswers()") is True)
        ok("SNAP_08 has options", bool(opts))
        for choice, route, extra in [("Complete the Deep Map", "deep", None), ("Learn vocabulary", "map", "reference"),
                                     ("Stop here for now", "home", None), ("Reflect privately", "deep", "DEEP_H")]:
            page.evaluate(f"app.beta.snapshot.answers.SNAP_08 = {{ value: {json.dumps(choice)}, item_version: '1.0' }}; app.betaSnapFinish()")
            r = page.evaluate("[app.betaRoute, app.betaMap.mode, app.betaDeepModule]")
            ok(f"SNAP_08 '{choice}' routes to {route}", r[0] == route and (extra is None or extra in r[1:]))
            page.evaluate("app.betaMap.mode = 'graph'")
        # Verification B1/B3: an abandoned private write is never replayed after delete; consent is asked again.
        page.evaluate("app.betaPrivateOkSession = true; app.betaPrivatePendingNext = () => { app.betaPrivate.notebook.DEEP_H2 = { text: 'ABANDONED_7781' }; }")
        page.evaluate("app.betaConfirmDelete = true; app.betaDeleteAll()")
        page.wait_for_timeout(300)
        ok("delete drops a pending private write and session consent",
           page.evaluate("app.betaPrivatePendingNext === null && app.betaPrivateOkSession === false"))
        page.close()

        browser.close()
    httpd.shutdown()

    for status, name in steps:
        print(f"[{status}] {name}")
    for e in errors:
        print("ERROR", e)
    failed = [s for s in steps if s[0] == "FAIL"]
    print(f"\nRESULT: {'OK' if not failed and not errors else 'FAILED'} ({len(steps)} checks, {len(errors)} errors)")
    sys.exit(1 if failed or errors else 0)


if __name__ == "__main__":
    main()
