# Changelog — older releases (0.6 and earlier)

Moved out of `CHANGELOG.md` on 2026-11-30 to keep it short. Newest first.

## 0.12.1-beta — 2026-12-24 (Black, and only synapses)
- Home and start page are black again. The brain is no longer drawn: only firing synapses, whose winding paths suggest it. White at first, then your colours.
- Cleaner moon circle: one thin orbit with a light travelling along it, softly lit moons, labels outside. Pause stops both. 0.12.1: smaller brain; Hide and Help stay reachable while a window is open.

## 0.11.1-beta — 2026-12-24 (Rope logo)
- New logo, picked by the owner: an infinity of rope with neurons. Full emblem on large sizes; the rope alone (`assets/mark.png`) in the header, tab and phone icon.

## 0.11.0-beta — 2026-12-24 (Moon home)
- **Home** is a cycle of six moons: Map, Learn, Negotiate, Play, Care and After, Reflect. Each opens a space with its own tools; the menu went from 12 items to these six.
- **3D brain** in the middle: turns, fires synapses, starts white and takes the colours of your own answers (never private limits). Can be paused.
- **Guide** ("Show me around"). Start page: "From first spark to aftercare".
- The phone's **Back** button stays in the app. Radar labels no longer cut; the map refits when the phone turns; demos warn that a negotiation is not kept.

## 0.10.0-beta — 2026-12-23 (Simple flow)
- **Start page**: Short questionnaire, Longer questionnaire, demos. Classic buttons gone (an older map opens from Your data). Backup reminder is a pop-up.
- **One answer per kink**: Love it, Yes, Want to try, Maybe, Fantasy only, Not for me, Not sure. "Have you done it?" is its own question.
  Old answers are kept; where they disagreed (yes + no) the app asks (`js/beta/answers.js`).
- **Views**: same "Show" slider and filters on all 8, all tabs visible on a phone, Grid is now coloured tiles.
- **Demos** use every answer and differ clearly; they open on the map.

## 0.9.7-beta — 2026-12-23 (Clean updates)
- After an update, a browser could mix new and cached old files for some minutes. Every file is now asked for by version
  (`tools/stamp.mjs`: import map + `?v=`; checked by CI).

## 0.9.6-beta — 2026-12-23 (Quick hide)
- **Hide** on every screen: one tap to a plain "Notes" page; with a passphrase it locks the vault too. Still hidden after a reload.
- Auto-lock after 5 minutes (1, 15 or never), but never while a signals, health or emergency card is open. Blank page in the app switcher.

## 0.9.5-beta — 2026-12-23 (Front door + new name)
- One **18+ screen** for the whole app, shared links included; Help, Privacy and Terms stay open. It replaces the beta-only gate.
- The app is now **Kinky Synapses** everywhere (saved data and old exports keep working).
- Draft `privacy.html` and `terms.html` (waiting for a lawyer). Charter: prices for things that don't exist removed.

## 0.9.4-beta — 2026-12-23 (Never lose your map)
- **Backup file** of everything, locked with a passphrase; bring it back here or on another device. Home reminds you (30 days, "Later" = 14).
  Plain warning on iPhone, "add to home screen" (icon named "Synapses"), and the browser is asked not to clear the data.
- Encryption uses 600,000 rounds (was 100,000); old vaults open and upgrade themselves. "Wipe" now asks first.
- New `js/features/backup.js`, `tests/backup.test.mjs`, `manifest.webmanifest`.

## 0.9.3-beta — 2026-12-23 (Help everywhere)
- **Help** button on every screen, before the 18+ check and with a locked vault: something wrong with a body (14 cards), "I'm not okay",
  "I don't feel safe with someone". Numbers checked 2026-12-23. New `js/features/help.js`, new suite `tests/trust_smoke.py`.

## 0.9.2-beta — 2026-12-23 (Emergency content)
- "Something's wrong" rewritten: 14 cards (6 new: after neck pressure, allergic reaction, alcohol or drugs, fall, stuck ring, stuck object), each with
  sources opened 2026-12-23. CPR no longer waits for training; leg-raising removed from fainting. All wait for clinician review.
- Breath-play article: warning signs after neck pressure. Data moved to `js/data/emergency-v1.js`.

## 0.9.1-beta — 2026-12-23 (Honest sharing)
- Links and the one-pager image now ask "Include my hard limits?" every time; nothing is made before you answer.
- Left out = the link holds no limits and no zero answers, and the other person reads "Limits were not included. Ask before you play."
- Home page and image wording corrected ("Hard limits stay on your device", "ZERO-KNOWLEDGE" were not true). Old links still open.

## 0.9.0-beta — 2026-12-11 (Examples, tutorial, tree, 31 more articles)
- **Example journeys**: 10 fictional people (newcomer, rope pair, D/s couple, brat, organiser, older sensual top,
  wheelchair-using pup, CNC-as-fantasy…) to follow step by step; each step opens the real page with their data. Never saved.
- **Tutorial**: 16 chapters with "try it" buttons and examples; progress kept (non-sensitive). Home nudge.
- **Tree view** rebuilt: trunk, 11 branches, 36 leaves (your words), 12 "why" roots lit by selection only; root pages with
  research, study searches and a private note. **Library**: 55 articles (+ research & history, practices in depth).
- Owner decisions: PR #8 merged; rope safety note fixed (radial nerve); encryption prompt ON (not in demos/examples).
- Tests: +3 unit files, new `journeys_smoke.py` (all 10 journeys, tutorial, tree, prompt).

## 0.8.0-beta — 2026-12-10 (Toolkit + Library: the scene cycle)
- **Toolkit**: 20 private tools on one cycle (learn → meet → talk → prepare → play → care → reflect): search everything,
  risk lens, skill path, who-is-it-for, green & red flags, safe call, signals card (full screen), body map, health card,
  words to say, dynamic agreement, scene plan (+ kit, risks), ready-to-play check, safety kit, "something's wrong",
  aftercare plan, drop watch, debrief, limits review, repair log. Data in `betaPrivate.toolkit`; no scores.
- **Library**: 24 short sourced articles (consent frameworks, drop research, rope/impact/breath safety, kink vs abuse,
  consent violations, Canadian law, first aid, community, privacy, disability…), linked to tools, concepts and acts.
- Connected: checklist "learn" → risk lens; map detail → articles; Negotiate → "Plan this scene"; SNAP_08 "Prepare a
  conversation" / "Explore community" now have destinations. Import/export/delete include the toolkit.
- Research + gap analysis: `docs/TOOLKIT.md`. Tests: +16 unit, new `toolkit_smoke.py` (38 checks).

## 0.7.4-beta — 2026-11-30 (2D graph + 3D brain review)
- **Areas first**: the graph and brain open on the 11 areas only; tap one to open its branches (tap again to close),
  the map glides there (and zooms out just enough on a phone). Fewer than 10 branches visible → all shown. "All branches" button to see everything.
- **Show slider** (words, no numbers): Everything → Any interest → Want to try and up → Clear yes → Love it only.
  Order confirmed by the owner: Love it > Yes / Do it now > Want to try > Curious / Fantasy / Maybe / Tried.
- **Stronger difference** between warm and cool answers: glow size/brightness and path width follow the words picked.
- **Smoother**: no more jump after a pinch, proportional wheel/trackpad zoom, one redraw per frame, cheaper glow.
- Demos are now **Sub / Dom / Switch** (leaning, not "very"): ~3 "Love it" each, so maps are about half lit.
- Graph code split into its own files + `docs/modules/graph.md` (one card to read for graph questions).

## 0.7.3-beta — 2026-11-30 (repo cleanup, no app change)
- Backup branch `archive/backups`: main at 0.7.2 + the 5 old branches' tips (nothing lost).
- Removed from `main` (kept on the backup branch): `archive/` (v0.1 prototype, old reviews), `docs/beta/HANDOFF.md`,
  stray `tests/hardening_smoke.py.patch` and `tools/.shot.css`. Older changelog moved to `docs/history/`.
- `CLAUDE.md`: one preview link, "small" vs "feature" finish, backup notes.

## 0.7.2-beta — 2026-11-29 (Negotiate flash cards; first built as 0.5.1-beta)
- **Flash cards** in Negotiate: one short pocket card per person — stop signal, Never / not today, Careful, Loves,
  Aftercare (max 6 lines each, "+N more"). Built live from the answers: open them on any step with "Flash cards",
  they're on the summary, and **Scene mode** shows one card full screen (switch person, large text) to keep during
  play. "Copy cards" copies them as text. A person's own words come first; something the partner refused is never
  listed under their Loves; limits already covering an item aren't repeated.
- New question in both versions: **Remember this** — one or two things you love, in your own words (goes on your card).
- The three demos now include these, so each demo shows both cards.
- Tests: +1 unit test, +14 browser checks (50 in `negotiation_smoke.py`).

## 0.7.1-beta — 2026-11-29 (lighter + more private)
- **No third-party requests any more**: styling is a prebuilt CSS file and the fonts (Inter, JetBrains Mono,
  SIL Open Font License) are part of the app. The Tailwind CDN script and Google Fonts are gone, so nothing
  outside the app runs inside the page. "Your data" wording updated. Faster first load, no unstyled flash.
- Code: wheel and radargram split into `wheel-view.js` / `radar-view.js` (+ shared helpers); map detail panel
  moved to `map-detail.js`. `CLAUDE.md` slimmed to ~5 KB (details in `docs/CODEMAP.md`); new `tools/test-all.sh`,
  `tools/shot.py`, `tools/build-css.sh`; CI checks the CSS is up to date.

## 0.7.0-beta — 2026-11-29 (owner review round + Negotiate merged)

One line again: the night build, the owner review round and the Negotiate module are now together.
Negotiate gained a Beta-nav tab next to Archetypes; demo profiles carry an empty saved-negotiations list.

### Negotiate (first shipped on `main` as 0.5.0-beta)
- **Negotiate** (beta → Negotiate): a scene negotiation done **together on one screen**. Short (~10 min) or long
  (~30 min) version. "Pair" questions show one column per person; "shared" ones are decided together.
  - Covers check-in, substances, mood, time, roles, activities (Yes / Maybe / No each, for today), limits, stop
    signals, aftercare; the long version adds relationship context, other partners, body & health, feelings,
    intensity, marks, words, triggers, safer sex, photos, debrief.
  - **Dynamic**: if Person A's checklist (this device) and/or Person B's checklist (imported from their beta JSON
    export) are available, the activity list starts from items marked Yes/Maybe, both-Yes first; items someone
    marked No are left out without being shown. Follow-up questions appear for what you pick (impact, restraint,
    role-play, power exchange), and a **safety step** appears for elevated / high-risk items.
  - **Zones**: fun (both yes), grey (maybe, one-sided, needs care, role or intensity mismatch), danger (any no, a
    limit or health cross-check, high-risk without training + plan, "not today", impairment). Every item shows why.
  - **Examples of play**: a scene sketch from your answers, ideas for the fun zone, gentle ways to try grey items,
    and safer swaps for risky wishes (never for something someone refused).
  - **Three demos**: first time together (short), long-term couple with both checklists (long), mismatched rope night (long).
  - Copy as text; save only when both tick consent → stored with private boundaries (`betaPrivate.negotiations`),
    without the imported checklists. Private hard limits and the notebook are never read.
- Tests: `tests/negotiation.test.mjs` (9 unit tests), `tests/negotiation_smoke.py` (36 browser checks); CI runs both.

### Questions
- Reviewed every Snapshot and Deep Map question for wording and answer options (stable ids kept).
- **SNAP_03 "Do you use any labels for yourself?"** now offers real labels (Dominant, Submissive, Switch, Top,
  Bottom, Brat, Rigger, Rope bunny, Little, Caregiver, Pet, …) plus "I don't use labels", "Not sure yet" and
  "Other (write below)" with a text box. Picking more labels keeps what you wrote.
- Answer states renamed so there is a simple yes: **Yes, I'm into it**, Want to try, Maybe, under conditions,
  Tried it, Do it now, Love it, Not for me, Don't know what it is, Not sure, Skip / private.
- Sides renamed: Giving / doing, Receiving, Watching, Being watched, Together equally, Either / switch.
- All 36 concepts have real one-line definitions (the "Neutral beta label…" placeholders are gone).
- Deep Map: shorter prompts, kink-specific options (munches, play parties, safewords, aftercare), more roles,
  own-words box on roles and "what is kink to you", "How do you want to use this map?" is now pick-any.
  Old answers using a renamed option still show (as the text you picked).
- `docs/questionnaires/beta-v1.md` is now generated from the data.

### Views
- **2D graph redone** in the style of the first (classic) map: a central "You" core, the 11 areas on an inner ring,
  the 36 concepts on an outer ring next to their area, curved neural links, a starfield, and a glow on everything
  you're into. Labels sit outside the ring, so they no longer overlap. Short area names on the map.
- **Wheel**: everything relevant lights up — lit segments glow, an area lights up when anything inside it does,
  and selecting a concept lights its areas and its checklist items (the rest dims). Hover lights a segment.
- **Radar**: two versions — **From my answers** (one spoke per concept, from the questionnaire; split by side
  works too) and **From the checklist** (as before). Defaults to your answers.
- **Grid**: two versions — **From my answers** (as before) and **From the checklist** (one row per act with
  interest, side and experience). Hard limits never appear.

### Demo profiles
- Three fully answered demos — **Very sub**, **Very dom**, **Very switch** — every concept, area, question,
  checklist item and archetype answered (plus sample private limits and notes). Open them from the landing page
  ("Try a demo") or Beta home; switch between them from the demo bar. Your own answers are kept aside and the
  demo is never saved.

### Landing page
- New headline "Map your kinks." with one short line; the "Desire & Polarity Engine" tagline is gone (header now
  says "map your kinks"); shorter cards; the four feature boxes are now: Know what you like · Find your role ·
  Keep limits private · Talk with a partner.

## 0.5.0-beta — 2026-11-29 (night build)

### Owner decision (2026-11-29)
- The "set a passphrase?" prompt before private notes, boundaries and hard limits is **off for now** to make testing
  easier (`PRIVATE_WRITE_PROMPT = false` in `js/config.js`). Encryption remains optional in the Vault, and the
  "Your data" page still says plainly when data is stored unencrypted.

### Verification fixes
- An abandoned private write (chose "Set a passphrase", then closed the vault) can no longer be replayed after
  "Delete beta answers" or "Wipe Local Data"; the "continue without encryption" choice is asked again after a delete,
  wipe or "Remove encryption".
- "Capture Snapshot" is disabled while a demo / preview map is shown.
- Import now carries archetype choices (validated; "Not me" never imported) and keeps the suggestions setting on replace.

### Archetypes
- New beta tab **Archetypes — find yours**: a library of 25 community words (Dominant, submissive, Switch, Top,
  bottom, Rigger, Rope bottom, Brat, Service submissive, M/s roles, adult Caregiver / Little, Handler / Pet, Primal,
  Voyeur, Exhibitionist, Fetishist, Edge player, Sensualist, Explorer …), each with definition, aliases, related
  concepts (links open the map), common pairings, misconceptions and consent / safety notes. Draft wording.
- Per archetype: **This is me / Maybe / Not me** (tap again to clear). "Not me" only shows on that card.
- **Suggested for you** — opt-in toggle ("Suggest archetypes from my answers"), off by default. Rule-based on Deep Map
  and checklist answers only; each suggestion shows the exact answers behind it (*Why?*). No score, percentage,
  ranking or single type. Private boundaries / hard limits are never read.
- "Your archetypes" summary (This is me / Maybe), search + area filter, beta home tile, small badges in the Views
  detail panel for concepts linked to a chosen archetype.
- Stored in `beta.archetypes` / `beta.archetypeSettings` (old vaults migrate to empty / off); JSON export includes
  This is me / Maybe only; "Delete beta answers" clears them.
- Tests: `tests/archetypes.test.mjs` (11 unit tests), `tests/archetypes_smoke.py` (38 browser checks, in CI).

### Views & checklist
- **Save wheel / radargram as an image** (PNG). A sensitive-content warning always comes first (Cancel / Save image /
  Open image). Optional **neutral image** (no app name, title or footer, neutral file name). "Open image" shows the PNG
  on the page for long-press / right-click saving where downloads are blocked (artifact host). The exported SVG is
  stripped of data attributes, handlers, classes and tooltips (only structural pattern/text-path ids remain, no answer data); private boundaries, hard limits and notes are never in it.
- **Checklist notes** per item (stored in `beta.checklist[id].note`, included in the JSON export). Shown only on that
  item and in the concept detail panel, never on wheel / radar / grid / 3D / graph / list. An item with only a note counts
  as answered.
- **Copy my list**: Yes / Maybe / Fantasy-only items as plain text (clipboard, with a selectable-text fallback and a
  clipboard warning). Never includes hard limits; notes only when "Include my notes" is ticked.
- **Printable checklist**: print-friendly page of answered items (hard limits never printed; notes optional).
- Checklist: "Yes + hard limit" now shows a clarification hint in the private column (never auto-resolved);
  answer buttons name their item for screen readers (`aria-describedby`) and carry `data-focus-key`s.
- **Radargram giving / receiving split** (optional toggle, off by default): spokes with roles become two half-wedges (solid = giving / watching, dotted =
  receiving / being watched, dashed outline = side not picked); same length, still no numbers.
- **Radargram on phones**: one area at a time (< 640 px) with previous / next buttons, an "All areas" toggle and a
  readable item list under the chart.
- **Wheel zoom**: tap (or Enter on) an area to zoom into its concepts with bigger labels; "Back to full wheel" and a
  "Zoom into" selector.
- **3D brain**: the render loop now stops when idle (no spin, no drag) and redraws only on interaction; pauses while
  the tab is hidden; skips unchanged attribute writes; never moves a focused node in the DOM (keyboard focus stays).
- Views: "Nothing answered yet" now counts checklist answers (checklist-only users get a pointer to the Radargram);
  the legend remembers being closed; phones under 400 px get a "List view" shortcut on the 2D graph; the grid no
  longer shows per-answer tallies.

### Hardening
- **Delete can no longer be undone by a running encrypted save.** "Wipe Local Data" and "Delete beta answers" now
  invalidate in-flight vault writes (generation counter) and wait for them before removing the vault.
- **Demo no longer replaces a saved classic map.** With a saved map, Demo asks in-page first and is then shown
  *unsaved* ("Demo map — not saved"); leaving it brings your map back. Without a saved map it behaves as before.
- **Vault modal:** the passphrase is never written into the page; an empty field keeps the current setting; turning
  encryption off is a separate "Remove encryption…" action with a confirmation; the header says "Encrypted" only when
  it is. Snapshot labels/ids are escaped.
- **Encrypted saves on iPhone:** base64 encoding is chunked (no `String.fromCharCode(...bigArray)`), tested > 200 KB.
- **Share links:** decoded numbers are clamped (scores 0–100, polarity 0–2), garbage links are rejected. A link
  opened without an own profile (or with a locked vault) is **never adopted as your profile**: it waits as a partner
  map (take the quiz to compare, or "Preview their map", unsaved). The `#synapse=` hash is cleared after loading, so
  reloads don't re-import it.
- **Accessibility:** all four modals are real dialogs (`role="dialog"`, `aria-modal`, label), close on Escape and
  backdrop click, trap Tab, move focus in and back to the trigger. Beta answers keep keyboard focus on the control you
  pressed after re-rendering (`data-focus-key`). Pinch-zoom is allowed again (viewport). Charter is in the mobile header.
- **Passphrase prompt before private notes:** the first write to private boundaries / the notebook in a session,
  with no passphrase set, asks "Set a passphrase (recommended)" or "Continue without encryption".
- **Beta JSON import / restore** ("Your data"): the file is validated (unknown ids and values dropped, long text
  shortened), a preview shows counts, then merge or replace. Private boundaries are imported only if you tick the box.
- **Honest privacy wording:** the beta gate and "Your data" page now say that a third-party script
  (cdn.tailwindcss.com) and Google Fonts load inside the page; this app's own code sends answers nowhere.
- Snapshot "What would you like to do next?" now decides where "Save & see my map" goes (map, vocabulary reference,
  Deep Map, private notebook or beta home). Classic quiz Back on question 1 / Exit asks before discarding answers.
- Tests: `tests/hardening_smoke.py` (70 browser checks), `tests/hardening.test.mjs` (6 unit tests); in CI.

## 0.4.1-beta — 2026-11-28
### Added
- **Radargram** view (Views → Radargram): one spoke per answered checklist item, grouped and coloured by area.
  Yes reaches the outer ring, Maybe / Fantasy only the middle, No points inward. No numbers or totals; private hard
  limits never appear. Area filter, search and "show unanswered items".
- **Roadmap** (`docs/ROADMAP.md`) with the **Archetypes — "find yours"** spec: self-chosen community labels with
  explained, dismissable suggestions; never a percentage or a single computed type.

### Changed
- **Wheel restyled** after community "feeling wheel" layouts: two rings (areas, concepts), bold curved area names,
  large radial concept labels, black hub and separators. The checklist ring is now optional (off by default).
- Tests: +1 unit test, 9 more browser checks (53 in `beta_views_smoke.py`).

## 0.4.0-beta — 2026-11-28
### Added
- **Traditional checklist** (beta → "Checklist"): 122 specific acts grouped by area and concept, with the classic
  columns — interest (Yes / Maybe / Fantasy only / No / Don't know / Prefer not to say), role (Giving / Receiving /
  Watching / Being watched) and experience (Never / Tried / Regularly). Higher-risk practices carry ▲ / ▲▲ warnings.
  Optional **private hard-limit column** (hidden by default; stored with private boundaries). Search, area filter,
  "unanswered only". Readable copy: `docs/questionnaires/checklist-beta-v1.md`.
- **Views page** with six ways to look at your data: 2D graph, **3D brain** (drag/arrow keys to rotate, wheel/pinch
  zoom, auto-spin, depth shading), **Wheel** (areas → concepts → checklist ring), **Grid** (concepts × answers),
  List, and **Reference** (printable glossary of every area, concept and checklist item).
- Concept detail panel shows that concept's checklist answers, with a link into the checklist.
- Tests: 5 new unit tests, `tests/beta_views_smoke.py` (44 browser checks); CI runs it.

### Changed
- Beta nav: "Node map" → "Views"; new "Checklist" tab and home tile.
- Re-renders keep keyboard focus and caret (search boxes no longer lose focus).
- "Your data", export and delete now cover checklist answers and checklist hard limits.

## 0.3.0-beta — 2026-11-27 (implementation)
Beta is reachable from the landing page ("New · Beta"). The classic quiz, 18-node graph, journal, PNG, share links
and Dyad are unchanged.

### Added
- **18+ gate**, privacy and storage explanation before any beta question.
- **Snapshot** (9 steps, every question skippable, resume where you left off, review with per-answer edit).
- **Deep Map** in 9 modules, any order; module B is a concept inventory with a full concept editor
  (multi-select relationship states, directions, time context, experience, enjoyment, conditions, note);
  Snapshot answers are reused as context, never overwritten.
- **Private boundaries notebook** (module H) behind a privacy explanation, plus optional private boundary per concept.
- **Neural Node Map**: 11 areas + 36 concepts as an accessible SVG graph — one visual cue per answer state, neutral
  grey for unanswered, fixed node sizes, legend, search, area/state filters, hide unanswered, collapse areas,
  pan/zoom/pinch, keyboard navigation, detail panel with edit/clear, and a list view with the same information.
- **Your data** page: exact storage/encryption status, JSON export (private data only if ticked), delete beta answers.
- Tests: `tests/beta.test.mjs` (11 unit tests) and `tests/beta_smoke.py` (45 browser checks); CI runs both.

### Changed / fixed
- Vault payload is now `schemaVersion: 2` with `beta` + `betaPrivate`; older vaults (plain or encrypted) load with
  empty beta data and unknown fields are preserved.
- Saving is refused while an encrypted vault is locked (previously a quiz result could overwrite the encrypted vault).
- Vault writes are serialised so fast edits with encryption can't save an older state last.
- "Wipe Local Data" also clears in-memory data and returns to the landing page.
- Unlocking the vault no longer jumps to an empty graph when there is no classic profile.

## 0.2.1 — 2026-11-27
- Renamed to **KINKSYS** (display name only; `#synapse=` links and saved vaults still work).
- Questionnaires exported as Markdown in `docs/questionnaires/` (generated from the app data).
- New logo on the landing page and header, plus favicon (`assets/`).

## 0.2.0 — 2026-11-27
Restructured from the single-file prototype (`kinksyn_v0.1`, now on branch `archive/backups`).

### Structure
- Split into native ES modules: `js/data`, `js/core`, `js/features`, `js/views`, `js/ui`, `js/graph`; CSS in `css/`.
- Added `CLAUDE.md` (context map), `docs/ARCHITECTURE.md`, `docs/BACKLOG.md`, headless smoke test, CI.

### Fixes
- Modal close buttons did nothing: `app.closeModal` was called everywhere but never defined.
- Answering **Hard Limit** on a node's own question is now always respected (scores zeroed). Before, points from
  other questions could override it, so the limit didn't show on the one-pager or in Dyad filtering.
- "Load Demo" after a Quick Pulse only scored 10 of the 24 demo answers; it now always uses the full track.
- User-typed text (journal notes, aliases, snapshot labels, partner names) is HTML-escaped.
- Copy-link uses the Clipboard API with a fallback.
- Charter header button used a non-existent `xs:` breakpoint and never showed.
- Tailwind config no longer throws if the CDN fails to load.

## 0.1.0
- Single-file prototype.

## 0.3.0-beta — 2026-11-27
- Added a separate beta questionnaire content package: KINKSYN Snapshot and modular Deep Map.
- Added an 11-domain, 36-concept faceted taxonomy and a multi-state response schema.
- Added Neural Node Map specification and implementation handoff for Claude.
- The beta model is explicitly separate from legacy 18-node scores and Dyad matching; no validated assessment or compatibility claims.
- No application behavior changed in this commit; this is content, documentation and implementation instruction only.
