"""Start page, demo tour, tiers, older maps, Your voice, books, reading size. Run:  python3 tests/smoke.py"""
import functools, http.server, json, os, socketserver, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("KINK_PORT", "8765"))
KEY = "synapse_v4_vault"
OLD = json.loads((ROOT / "tests/fixtures/old-vault.json").read_text())
steps, errors, sent = [], [], []


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def ok(name, cond): steps.append(("PASS" if cond else "FAIL", name))


def main():
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{PORT}/index.html"
    with sync_playwright() as p:
        browser = p.chromium.launch()

        def fresh(part="", vault=None, w=390, h=844):
            pg = browser.new_context(viewport={"width": w, "height": h}).new_page()
            pg.on("pageerror", lambda e: errors.append(str(e)))
            def route(r):
                if "127.0.0.1" in r.request.url: r.continue_()
                else: sent.append(r.request.url); r.abort()
            pg.route("**/*", route)
            pg.add_init_script("localStorage.getItem('ks_device_prefs') || localStorage.setItem('ks_device_prefs', JSON.stringify({ adultAt: 1, backupLaterAt: Date.now() }))")
            if vault: pg.add_init_script(f"localStorage.getItem('{KEY}') || localStorage.setItem('{KEY}', {json.dumps(json.dumps(vault))})")
            pg.goto(url + part); pg.wait_for_function("window.app && app.view")
            return pg
        text = lambda pg: pg.inner_text("#appRoot")

        # ---- Start page + tour ----
        page = fresh()
        ok("start page: line, demos before the questionnaires", "map, negotiate, play, land softly" in text(page) and text(page).index("See it in action") < text(page).index("Short questionnaire"))
        ok("three demos", page.locator("[data-demo]").count() == 3)
        for kind in ["sub", "dom", "switch"]:
            page.evaluate("app.goHome()"); page.locator(f'[data-demo="{kind}"]').click(); page.wait_for_selector("[data-tour-step]")
            seen, bad = [], []
            for _ in range(12):
                s = page.get_attribute("[data-tour-step]", "data-tour-step"); seen.append(s); page.wait_for_timeout(120)
                box = page.evaluate("""() => { const t = document.querySelector('.tour-lit')?.getBoundingClientRect(), c = document.querySelector('.tour-card').getBoundingClientRect(), h = document.querySelector('header').getBoundingClientRect();
                  return t && t.top >= h.bottom - 6 && t.top < c.top - 40 && h.top === 0 && c.top > h.bottom && c.bottom <= innerHeight; }""")
                if not box: bad.append(s)
                if s in ("plan", "signals", "care") and "Nothing" in page.inner_text("[data-tool-page]"): bad.append(s + " empty")
                if s == "plan" and page.locator("[data-tk-saved]").count() != 1: bad.append("no plan")
                if page.locator("[data-tour-mine]").count(): break
                page.locator("#tourNext").click()
            ok(f"{kind} tour: 10 steps, target seen above the card, Hide and Help free", len(seen) == 10 and not bad)
        ok("nothing saved by demos", page.evaluate(f"localStorage.getItem('{KEY}')") is None)
        page.locator("[data-tour-mine]").click()
        ok("tour ends in your own questionnaire", page.evaluate("[app.betaRoute, app.betaDemo, app.nego, Object.keys(app.betaPrivate.toolkit?.cards || {}).length]") == ["snapshot", None, None, 0])
        page.go_back(); page.wait_for_timeout(80)
        ok("Back after the tour: no demo comes back", page.evaluate("app.betaDemo") is None)
        page.close()
        page = fresh(); page.locator('[data-demo="sub"]').click(); page.wait_for_selector("[data-tour-step]"); page.locator("#tourNext").click(); page.locator("#tourNext").click()
        page.go_back(); ok("phone Back = one tour step back", page.get_attribute("[data-tour-step]", "data-tour-step") == "views")
        page.go_back(); page.go_back(); page.wait_for_timeout(80)
        ok("Back from the first step = start page, demo gone", page.evaluate("[app.view, app.betaDemo]") == ["landing", None])
        page.locator('[data-demo="dom"]').click(); page.wait_for_selector("[data-tour-step]"); page.evaluate("app.tourGo(4)"); page.locator(".tour-x").click()
        ok("closing the tour keeps the demo, drops its example talk", page.evaluate("[Boolean(app.betaDemo), app.nego, app.demoTour]") == [True, None, None])
        page.close()

        # ---- Tiers ----
        page = fresh()
        page.evaluate("""async () => { await app.openBeta('map'); app.betaPrivateOkSession = true; const ids = app.betaContent.concepts.map(c => c.id);
          [['enjoy_or_would_choose_again',0],['enjoy_or_would_choose_again',1],['appealing',2],['curious',3],['fantasy_only',4],['not_interested',5]].forEach(([s,i]) => app.betaConceptToggle(ids[i],'relationship_states',s)); app.betaMapSetMode('tiers'); }""")
        ids = page.evaluate("app.betaContent.concepts.map(c => c.id)")
        row = lambda s: page.evaluate(f"[...document.querySelectorAll('[data-tier=\"{s}\"] [data-tier-item]')].map(e => e.dataset.tierItem)")
        ok("tiers follow the answers", row("enjoy_or_would_choose_again") == ids[0:2] and row("appealing") == [ids[2]])
        ok("No and Fantasy sit outside, folded", page.evaluate("['not_interested','fantasy_only'].every(s => { const d = document.querySelector(`[data-tier=\"${s}\"]`); return d.tagName === 'DETAILS' && !d.open; })"))
        ok("no number, no letters by default", page.locator(".tier-letter").count() == 0 and not any(ch.isdigit() for ch in page.inner_text("#betaTiers")))
        page.locator(f'[data-tier-item="{ids[1]}"]').click(); page.locator(f'[data-tier-edit="{ids[1]}"] button', has_text="Put first").click()
        ok("put first", row("enjoy_or_would_choose_again") == [ids[1], ids[0]])
        page.locator(f'[data-tier-item="{ids[2]}"]').click(); page.locator(f'[data-tier-edit="{ids[2]}"] button', has_text="Maybe").click()
        ok("moving it changes the answer", page.evaluate(f"app.beta.responses.{ids[2]}.relationship_states[0]") == "curious")
        page.evaluate("app.betaMapWarmth(4)"); ok("the Show slider works on tiers", row("curious") == [] and len(row("enjoy_or_would_choose_again")) == 2); page.evaluate("app.betaMapWarmth(0)")
        page.evaluate("app.betaExportImageStart('tiers')")
        labels = page.evaluate("app.betaContent.concepts.slice(0,6).map(c => c.label)")
        svg = page.evaluate("app.betaExportSvgMarkup('tiers').svg")
        ok("picture leaves Fantasy and No out", labels[0] in svg and labels[4] not in svg and labels[5] not in svg)
        page.check('[data-tier-aside="fantasy_only"]'); svg = page.evaluate("app.betaExportSvgMarkup('tiers').svg")
        ok("…unless ticked, one by one", labels[4] in svg and labels[5] not in svg)
        page.evaluate("app.betaExportSetNeutral(true)"); ok("neutral picture has no name or title", "Kinky" not in page.evaluate("app.betaExportSvgMarkup('tiers').svg") and "My tiers" not in page.evaluate("app.betaExportSvgMarkup('tiers').svg"))
        page.evaluate("app.betaExportImageSave(true)"); page.wait_for_selector("#betaExportImg"); ok("picture is made", True)
        ok("supporter look is not offered", page.evaluate("async () => (await import('./js/config.js')).SUPPORTER_LOOK") is False and "upporter" not in text(page))
        page.wait_for_timeout(200); page.reload(); page.wait_for_function("window.app && app.view")
        ok("order survives a reload", page.evaluate("app.beta.tierOrder") == [ids[1]])
        page.close()

        # ---- Older maps (first version) ----
        page = fresh(vault={"encrypted": False, "data": {"schemaVersion": 2, **{k: OLD[k] for k in ["profile", "snapshots", "journalEntries", "savedPartners"]}}})
        ok("old map: starts on the start page", page.evaluate("app.view") == "landing")
        page.evaluate("app.openBeta('data')"); page.wait_for_function("app.betaRoute === 'data'"); page.locator("#appRoot button", has_text="Open my older map").click()
        t = text(page)
        ok("old map, date, note and partner are readable", page.locator("[data-old-node]").count() > 5 and page.locator("[data-old-date]").count() == 1 and "old note" in t and "River" in t)
        ok("words, never a score", "Strong" in t and "%" not in t and "score" not in t.lower())
        ok("old note is shown as plain text", page.evaluate("!window.__xss") and page.locator("#appRoot img[src=x]").count() == 0)
        page.evaluate("app.persistVault()"); page.wait_for_timeout(200)
        d = page.evaluate(f"JSON.parse(localStorage.getItem('{KEY}')).data")
        ok("saving keeps every old thing", d["profile"] == OLD["profile"] and d["snapshots"] == OLD["snapshots"] and d["savedPartners"] == OLD["savedPartners"] and d["journalEntries"] == OLD["journalEntries"])
        page.locator("button", has_text="Delete my older map").click(); page.locator('#inpageDialog [data-choice="cancel"]').click()
        ok("delete asks first", page.evaluate("Boolean(app.profile)"))
        page.evaluate("void app.deleteOlderData()"); page.locator('#inpageDialog [data-choice="delete"]').click(); page.wait_for_timeout(300)
        ok("deleted for good", not any(w in (page.evaluate(f"localStorage.getItem('{KEY}')") or "") for w in ["River", "old note", "surrender"]) and page.evaluate("app.hasOlderData()") is False)
        page.close()
        for link, withheld in [(OLD["link"], False), (OLD["linkNoLimits"], True)]:
            page = fresh(f"#synapse={link}")
            ok(f"old shared link opens, read only (limits left out: {withheld})", "shared with you" in text(page) and page.locator("[data-old-node]").count() > 3 and ("Limits were not included" in text(page)) == withheld)
            ok("…never saved or adopted, address cleaned", page.evaluate(f"[app.profile, localStorage.getItem('{KEY}'), location.hash]") == [None, None, ""])
            page.close()

        # ---- Your voice ----
        page = fresh(); page.evaluate("app.openBeta('home')"); page.wait_for_selector(".moon-stage"); before = len(sent)
        page.locator("[data-open-voice]").click()
        ok("says it is not connected", page.locator("[data-voice-example]").count() == 1)
        page.locator("#voiceNext").click(); ok("empty text is caught", page.locator("[role=alert]").count() == 1)
        page.fill("#voiceBody", "<img src=x onerror=window.__v=1> hello"); page.fill("#voiceEmail", "nope"); page.locator("#voiceNext").click()
        ok("bad email is caught, text kept", page.locator("[role=alert]").count() == 1 and "hello" in page.input_value("#voiceBody"))
        page.fill("#voiceEmail", ""); page.locator("#voiceNext").click()
        ok("shows exactly what goes, as plain text", "<img src=x" in page.inner_text("[data-voice-check]") and page.evaluate("!window.__v"))
        page.locator("#voiceSend").click(); page.wait_for_selector("[data-voice-sent]"); ok("honest when not connected", "nothing was sent" in text(page))
        page.evaluate("app.voiceOpen('polls')"); page.wait_for_selector("[data-poll]"); ok("results wait for a vote", "Results show after" in text(page))
        page.locator(".poll-opt").nth(1).click(); page.wait_for_function("document.querySelector('.poll-opt[aria-pressed=true]')")
        page.evaluate("app.voiceOpen('ideas')"); page.wait_for_selector("[data-idea]"); ok("ideas can be voted on", page.locator(".voice-up").count() == 2)
        ok("nothing left the page", len(sent) == before)
        src = (ROOT / "js/features/voice-api.js").read_text() + (ROOT / "js/features/voice.js").read_text()
        ok("the form's code never touches answers or private notes", not any(w in src for w in ["this.beta.", "betaPrivate", "this.profile", "persistVault"]))
        page.goto(url.replace("index.html", "desk.html")); page.wait_for_selector('[data-act="tab:ideas"]')
        page.locator('[data-act="from:ex-2"]').click(); ok("desk: rewrite before anything is public", "never published" in page.inner_text("#desk"))
        page.fill("[name=title]", "Scene timer"); page.locator('[data-act="save"]').click(); page.wait_for_selector("text=Scene timer")
        ok("desk: a new idea starts hidden", "Hidden" in page.inner_text("#desk"))
        page.close()

        # ---- Your voice, connected: the live address, served from here, with a stand-in database ----
        LIVE, DB, calls = "https://baobab-caboy.github.io/KINKSYN-APP/", "https://qhsghvlyudalvcfkpyno.supabase.co", []
        page = browser.new_context(viewport={"width": 390, "height": 844}).new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("location.protocol === 'https:' && localStorage.setItem('ks_device_prefs', JSON.stringify({ adultAt: 1, backupLaterAt: Date.now() }))")
        state = {"down": 1}
        def live(r):
            u = r.request.url.split("#")[0].split("?")[0]
            if u.startswith(LIVE):
                f = ROOT / (u[len(LIVE):] or "index.html")
                return r.fulfill(path=str(f), content_type={".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".png": "image/png"}.get(f.suffix, "font/woff2"))
            if not u.startswith(DB): return r.abort()
            cors = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
            if r.request.method == "OPTIONS": return r.fulfill(status=204, headers=cors)
            name, body = u.rsplit("/", 1)[1], json.loads(r.request.post_data or "{}")
            calls.append((name, body, r.request.headers))
            if name == "voice_board" and state["down"]: state["down"] -= 1; return r.fulfill(status=503, headers=cors, body="{}")
            if name == "desk_all" and "authorization" in r.request.headers and "good" not in r.request.headers["authorization"]: return r.fulfill(status=403, headers=cors, body='{"message":"not allowed"}')
            out = {"voice_send": True, "voice_board": {"ideas": [], "polls": []}, "desk_all": {"messages": [], "ideas": [], "polls": []}}.get(name, {})
            return r.fulfill(status=200, headers={**cors, "content-type": "application/json"}, body=json.dumps(out))
        page.route("**/*", live)
        page.goto(LIVE + "index.html"); page.wait_for_function("window.app && app.view")
        page.evaluate("async () => { await app.openBeta('map'); app.betaConceptToggle(app.betaContent.concepts[0].id, 'relationship_states', 'appealing'); app.betaGo('home'); }")
        ok("live: the link shows, nothing is asked of the server before", page.locator("[data-open-voice]").count() == 1 and not calls)
        page.locator("[data-open-voice]").click(); ok("live: no example banner", page.locator("[data-voice-example]").count() == 0)
        page.fill("#voiceBody", "Lovely wheel"); page.locator("#voiceNext").click(); ok("live: nothing sent before the yes", not calls)
        page.locator("#voiceSend").click(); page.wait_for_selector("[data-voice-sent]")
        ok("live: sends the typed words and nothing else", len(calls) == 1 and calls[0][0] == "voice_send" and set(calls[0][1]) == {"p_kind", "p_topic", "p_body", "p_email", "p_version", "p_trap", "p_ms"} and calls[0][1]["p_body"] == "Lovely wheel" and calls[0][1]["p_email"] is None and "referer" not in calls[0][2])
        page.evaluate("app.voiceOpen('polls')"); page.wait_for_selector("text=No poll right now", timeout=12000); ok("live: a sleeping database gets a second try", [c[0] for c in calls].count("voice_board") == 2)
        page.goto(LIVE + "desk.html"); page.wait_for_selector("#deskEmail"); page.fill("#deskEmail", "o@example.com"); page.locator('[data-act="link"]').click(); page.wait_for_selector("[role=alert]")
        ok("desk: asks for a link, never makes an account", calls[-1][0] == "otp" and calls[-1][1] == {"email": "o@example.com", "create_user": False})
        page.goto("about:blank"); page.goto(LIVE + "desk.html#access_token=bad&type=magiclink"); page.wait_for_selector("#deskEmail"); ok("desk: a stranger's sign-in opens nothing", "not the owner" in page.inner_text("#desk"))
        page.goto("about:blank"); page.goto(LIVE + "desk.html#access_token=good&type=magiclink"); page.wait_for_selector('[data-act="out"]'); ok("desk: the owner gets in, the key leaves the address", "good" not in page.url)
        page.close()

        # ---- Books, reading size, buttons ----
        page = fresh()
        page.evaluate("async () => { await app.openBeta('home'); app.libOpen('BOOKS'); }"); ok("12 books, each with a source", page.locator("[data-book] a[href^=https]").count() == 12)
        page.evaluate("app.betaWords()"); ok("every kink explained: no map tabs, Learn is lit", page.locator(".view-tabs").count() == 0 and "Learn" in page.inner_text('.moon-nav [aria-current="page"]'))
        page.evaluate("app.betaGo('map')"); ok("the map is the map again", page.locator('.view-tab[aria-pressed="true"]').inner_text() == "Map")
        page.evaluate("app.betaOpenDemo('sub')"); page.wait_for_function("app.betaDemo")
        small, tiny = {}, {}
        CHECK = """() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden'; };
          const s = [...document.querySelectorAll('#appRoot *')].filter(e => !e.closest('svg') && vis(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map(e => e.textContent.trim().slice(0, 30));
          const b = [...document.querySelectorAll('#appRoot button, header button')].filter(e => vis(e) && !e.closest('svg') && !e.classList.contains('underline') && e.getBoundingClientRect().height < 43.5).map(e => e.textContent.trim().slice(0, 30)); return [s.slice(0, 3), b.slice(0, 3)]; }"""
        pages = {r: f"app.betaGo('{r}')" for r in ["home", "map", "checklist", "archetypes", "negotiate", "library", "journeys", "tutorial", "data", "snapshot", "deep"]}
        pages |= {m: f"app.betaGo('map'); app.betaMapSetMode('{m}')" for m in ["brain", "wheel", "tiers", "radar", "tree", "grid", "list"]}
        pages |= {t: f"app.tkOpen('{t}')" for t in page.evaluate("async () => (await import('./js/data/toolkit-v1.js')).TOOLS.map(t => t.id)")}
        pages |= {"article": "app.libOpen('LIB_ROPE')", "voice": "app.voiceOpen()", "words": "app.betaWords()", "result": "app.negoLoadDemo('first_date')"}
        wide = []
        for name, js in pages.items():
            page.evaluate(js); page.wait_for_timeout(20); s, b = page.evaluate(CHECK)
            if s: small[name] = s
            if b: tiny[name] = b
            if page.evaluate("document.documentElement.scrollWidth > innerWidth"): wide.append(name)
        if small or tiny or wide: print("small text:", small, "\nsmall buttons:", tiny, "\nsideways:", wide)
        ok(f"no text under 12 px on {len(pages)} pages", not small)
        ok("every button is at least 44 px high", not tiny)
        ok("no page scrolls sideways on a phone", not wide)
        page.evaluate("app.betaGo('checklist')"); page.evaluate("window.scrollTo(0, 3000)"); page.wait_for_timeout(50)
        ok("Hide and Help stay on screen on long pages", page.evaluate("document.getElementById('helpBtn').getBoundingClientRect().top >= 0"))
        browser.close()
    srv.shutdown()
    for s, n in steps: print(f"[{s}] {n}")
    for e in errors: print("ERROR", e)
    bad = [s for s in steps if s[0] == "FAIL"]
    print(f"\nRESULT: {'OK' if not bad and not errors else 'FAILED'} ({len(steps)} checks, {len(errors)} errors)")
    sys.exit(1 if bad or errors else 0)


if __name__ == "__main__":
    main()
