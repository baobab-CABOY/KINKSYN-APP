# Changelog

Last 3 releases. Older: `docs/history/CHANGELOG-older.md`.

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

