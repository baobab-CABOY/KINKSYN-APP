# Night build — 2026-11-29 (v0.5.0-beta)

Branch **`night-build`** (not merged to `main`; the live site is unchanged until you merge).
Preview: claude.ai artifact "KINKSYS night build" (link in the PR / chat).

## How it was built
1. **Independent review** — a fresh agent audited the whole app → [`REVIEW_2026-11-29.md`](REVIEW_2026-11-29.md)
   (bugs, privacy, accessibility, mobile, roadmap gaps, a 3-workstream plan).
2. **Three build agents in parallel**, each in its own git worktree with its own tests:
   A **Archetypes**, B **privacy & UX hardening**, C **views & checklist**.
3. **Merge + integration** on `night-build` (conflicts were docs/CI only; integration fixes for import ↔ archetypes,
   view-state reset, test seams).
4. **Independent verification** — another fresh agent checked 42 claims against code and browser, swept every screen
   for private-data leaks and scores → [`VERIFICATION_2026-11-29.md`](VERIFICATION_2026-11-29.md). 40/42 held;
   the 1 medium + small issues it found are fixed (see CHANGELOG → "Verification fixes").

## What's new for users
**Archetypes — "find yours"** (beta tab): 25 draft community archetypes (definition, other names, related concepts,
pairings, misconceptions, consent/safety notes). "This is me / Maybe / Not me". Opt-in **Suggested for you** with the
exact answers behind each suggestion. No scores, rankings or single "type"; "Not me" never leaves its card.

**Views & checklist**
- Save **wheel / radargram as an image**, always behind a sensitive-content warning; optional neutral image.
- **Checklist notes**, **Copy my list** (Yes / Maybe / Fantasy), **printable checklist** — hard limits never included.
- Radargram **giving / receiving split** (toggle) and **one area at a time on phones**; **wheel area zoom**.
- 3D brain: idle loop stops (battery), keyboard focus kept while spinning.

**Privacy & reliability (hardening)**
- Deleting/wiping can no longer be undone by an in-flight encrypted save; abandoned private writes are dropped.
- **Passphrase prompt** before the first private note / boundary / hard limit — built and tested, currently switched off.
- **JSON import / restore** (validated, preview first; private boundaries only when ticked).
- Demo never overwrites your saved map; shared links are validated, cleared from the URL and never become your
  own profile; vault modal never puts the passphrase in the page; chunked encryption encoding for large vaults.
- Accessible pop-ups (Escape, focus trap/return), focus kept after every answer tap, pinch-zoom re-enabled,
  honest wording about third-party CDNs.

## Tests (all green on `night-build`)
| Suite | Result |
|---|---|
| `node --test tests/*.test.mjs` | 41 unit tests |
| `tests/smoke.py` (classic) | 20 checks |
| `tests/beta_smoke.py` | 46 checks |
| `tests/beta_views_smoke.py` | 110 checks |
| `tests/archetypes_smoke.py` | 38 checks |
| `tests/hardening_smoke.py` | 72 checks |

## Decisions I made for you (change any)
- Archetype suggestions are **opt-in** (off by default).
- Private notes without a passphrase: the prompt exists but is **switched off for now** (owner, 2026-11-29) —
  flip `PRIVATE_WRITE_PROMPT` in `js/config.js` to bring it back.
- Checklist notes are ordinary (not private) answers: never in views, but included in the JSON export.
- An item marked both **Yes and hard limit** is left out of copied/printed lists.
- Tailwind stays on the CDN for now; the privacy text now says so plainly.

## Still open (owner / next)
- **Content review**: archetype wording (25 drafts), checklist items (122 drafts), 36 concept definitions,
  breath-play item warning, four ambiguous classic scenarios (see review §6).
- **Real iPhone test** of encrypted saves (WebKit not available in the sandbox).
- Review items not done: unlock replacing unsaved in-memory work (#12), PBKDF2 iterations/caching (#21),
  classic canvas keyboard path (#22), per-item roles UX (#25), image export for 2D/3D views.

## To ship it
Merge the PR from `night-build` into `main` → GitHub Pages updates the live site automatically.
