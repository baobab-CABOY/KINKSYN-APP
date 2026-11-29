# Independent verification — 2026-11-29 (branch `night-build`, HEAD `cc61a4e`)

Scope: the "Unreleased — night build" claims in `CHANGELOG.md`, the fixes for `docs/REVIEW_2026-11-29.md`, and the rules in `docs/BETA_IMPLEMENTATION_BRIEF.md`. I did not change any app code. I wrote throwaway probes in `/tmp/verif/`, ran them in headless Chromium against `python3 -m http.server`, and injected the Tailwind CSS from `/home/claude/tools/tw/out.css` after rebuilding it.

**Verdict:** every suite passes. 40 of the 42 claims I checked hold. The privacy and no-score sweeps are clean. Mobile has no overflow. No console errors or page errors appeared. I found **1 medium bug** (a deleted or abandoned private note comes back), **1 inaccurate claim** (ids in the exported SVG), and several low or documentation issues.

## 1. Test results

| Suite | Result |
|---|---|
| `node --test tests/*.test.mjs` | **41/41 pass** (beta 17, archetypes 11, hardening 7, views 6) |
| `KINK_PORT=9601 python3 tests/smoke.py` | OK, 20 checks, 0 errors |
| `tests/beta_smoke.py` | OK, 46 checks, 0 errors |
| `tests/beta_views_smoke.py` | OK, 110 checks, 0 errors |
| `tests/archetypes_smoke.py` | OK, 38 checks, 0 errors |
| `tests/hardening_smoke.py` | OK, 70 checks, 0 errors. Also re-run without its `"Vault save error"` console filter: still 0 errors |
| `node tools/gen-questionnaires.mjs` + `git status --porcelain docs/questionnaires` | empty (docs are up to date) |
| CI (`.github/workflows/ci.yml`) | runs all 5 Python suites, the Node tests, the syntax check and the generated-docs check |

## 2. Claims checked (browser probes + code)

| # | Claim | Result | Evidence |
|---|---|---|---|
| 1 | Beta delete during an encrypted save can't resurrect data | **verified** | Encrypted vault → toggle (save starts) → `betaDeleteAll` after 5 ms: key ABSENT, status `empty` |
| 2 | Wipe Local Data during an encrypted save | **verified** | Same probe with `wipeLocalVault`: ABSENT, `empty`, no passphrase |
| 3 | Beta delete with classic data present rewrites the vault | **verified** | Vault still encrypted; decrypted it has a profile and 0 beta responses |
| 4 | Demo asks first with a saved map, is shown unsaved, and leaving restores your map | **verified** | In-page dialog `['Show the demo (not saved)','Cancel']`; banner "Demo map — not saved"; stored profile unchanged after `persistVault`; `goHome` restores the `quick` map; a quiz finished after the demo is saved as your own map |
| 5 | Share links: numbers clamped | **verified** | `[1e9,-50,99,'x',null,1e308]` → score 100, receiving/giving 0, no NaN in the drawer |
| 6 | A share link opened without your own profile is never adopted; hash cleared; no re-import on reload | **verified** | `location.hash==''`, `profile=null`, `sharedPartnerPending` set; preview banner shown; preview not saved (storage null); after reload nothing is pending |
| 7 | Garbage links rejected | **verified** | `%%%garbage`, `{"a":1}`, `[1,2,3]` and a 50 kB string: nothing adopted, hash cleared |
| 8 | Focus restored after chip taps | **verified** | Snapshot chip Enter → focus stays and `aria-pressed=true`; Space → `false`, focus stays; checklist `chk:CHK_001:interest:appealing`; archetype choice; map concept editor |
| 9 | Modals are dialogs: Escape, focus in, Tab trap, focus back | **verified** | vault + ethics modals: `role=dialog`, `aria-modal=true`, labelled; focus moves inside; 25×Tab stays inside; Esc closes; focus returns to the header trigger |
| 10 | Vault modal: passphrase never in the DOM | **verified** | Passphrase `pw"><img onerror…>` set; not in `outerHTML`; `__pwned` unset |
| 11 | An empty field keeps encryption; "Remove encryption…" confirms first; the header is honest | **verified** | After saving an empty field the vault is still `encrypted:true`; remove asks `['Keep encryption','Remove encryption']`; then plaintext and the status reads "Device storage · Not encrypted" |
| 12 | Passphrase prompt before private writes | **verified** | `betaChecklistLimit` without a passphrase → prompt, nothing written. "Set a passphrase" → vault modal → save → the pending limit is applied and the vault is encrypted. Notebook: Esc = not opened; "Continue without encryption" opens it |
| 13 | JSON import with hostile input | **verified** | Preview with counts (16 dropped, 1 truncated) and nothing applied before you confirm. Dropped: `ACT_FAKE`, `__proto__`, `constructor`, `CHK_999`, `DOM_X`, bogus states and roles, archetype `not_me` and `ARC_<script>`. `snapshot.step:1e308` is clamped; 5000-char text is cut to 2000; no prototype pollution; XSS strings render inert in the checklist, the map detail and Snapshot review. Private data is imported only with the box ticked (and goes through the passphrase prompt); `checklistLimits:"yes"` is dropped. `not json`, wrong type and `[]` show friendly errors; wrong field types don't throw |
| 14 | Archetypes: "Not me" isolated; no percentages | **verified** | `ARC_SWITCH=not_me`: absent from the summary, beta home, map and badges (badges show only "Dominant · This is me"), and from the export. No `%` anywhere (sweep §3). `suggestArchetypes(content, archetypes, beta)` takes no private argument; suggestions are off by default |
| 15 | Image export: warning first; neutral mode | **verified** | The warning "Before you save: this image shows private interests" comes before any download. Neutral file name `image-2026-11-29.png`; neutral SVG has no KINKSYS/KINKSYN. The rendered PNGs look correct (wheel and radar inspected) |
| 16 | Exported SVG stripped of ids, data attributes, handlers and tooltips; no private data | **partly** | 0 `data-*`, 0 `on*`, 0 `<title>`, no CHK_/ACT_ ids, no markers, no hard-limit labels. **But `id` attributes remain**: wheel 12 (`wHatch`, `wa-0…`), radar 3 (`rHatch`, `rFant`, `rDots`). These are structural ids for patterns and text paths and hold no answer data, but the claim "stripped of ids" is false (see bug B2) |
| 17 | Checklist notes never in views | **verified** | The note marker appears only in the concept detail panel (`ASIDE#betaMapDetail`, which also stays visible beside the wheel/radar), the checklist item, the copy list (only when ticked) and the JSON export. Never in graph, brain, wheel, radar, grid, list, reference or archetypes |
| 18 | Copy list never includes hard limits | **verified** | `CHK_001` = Yes + hard limit + note: neither its label nor its note is in the copy text, even with "Include my notes" ticked; `CHK_002`'s note is included |
| 19 | Printable list excludes hard limits | **verified** | The `CHK_001` label and its note are absent from the print view |
| 20 | "Yes + hard limit" hint only in the private column | **verified** | `checklist-view.js:94`: `clash = ui.showPrivate && …` |
| 21 | 3D idle loop really idle | **verified** | With auto-spin off: 0 mutations and 0 rAF calls in 2 s (also after zoom, drag and node select). Spinning: ~17k mutations/s. Hidden tab: 0. A focused node keeps focus while spinning. Reduced-motion defaults auto-spin off |
| 22 | Wheel zoom / radar on phones / radar split | **verified** | `betaWheelZoom` → "Back to full wheel"; at 390 px the radar has "All areas" and prev/next; split renders dashed outlines. Split is a toggle that is off by default (the CHANGELOG wording implies it's always on) |
| 23 | Checklist-only users: no "Nothing answered yet" | **verified** | "Only checklist answers so far — see them in the Radargram…" |
| 24 | Legend remembers being closed | **verified** | Still closed after an answer re-render |
| 25 | List-view shortcut under 400 px | **verified** | Shown at 390 px |
| 26 | Grid shows no per-answer tallies | **verified** (note) | No yes/maybe counts. It still shows per-area coverage "2/5 answered", which is acceptable |
| 27 | Honest third-party wording | **verified** | The gate and "Your data" name `cdn.tailwindcss.com` |
| 28 | Pinch-zoom allowed | **verified** | `index.html:5` `width=device-width, initial-scale=1.0` |
| 29 | Chunked base64 | **verified** (code + unit test) | `crypto.js:8-11` uses `0x8000` chunks; >200 KB round-trip unit test passes (not tested on real iOS) |
| 30 | Delete clears archetypes and view state | **verified** | `resetBetaViewState` (`actions.js:191-206`) resets `betaMap`, checklist, archetype and export UI, the 3D layout and the import preview |
| 31 | JSON export: This is me / Maybe only; notes included; private excluded by default | **verified** | Export keys contain no `private_boundaries`; `archetypes={ARC_DOMINANT: me}`; `CHK_002.note` present |

## 3. Privacy invariant sweep

Markers: `PRIVNBMK7` (notebook DEEP_H2), `PRIVBDMK7` (concept boundary details ×2), hard limits on CHK_001 (also Yes) and CHK_050 (limit only), `NOTECMK7` (concept note), `NOTEKMK7` (checklist note) and `SNAPTMK7` (SNAP_03 text). I visited 43 screens per viewport (desktop 1280 and phone 390):

- every Snapshot step 0–8
- the Deep hub and all 9 modules, plus Deep B with a concept open and Deep H with the notebook open
- all 7 map modes, plus the wheel checklist ring and the radar split
- map detail for 3 concepts, including edit mode
- the checklist with the private column hidden and shown
- the copy panel and the print view
- archetypes
- the data page
- the image export warning for wheel and radar

I also checked the export SVGs, the default JSON export, `encodeProfile`, the PNG one-pager modal and the URL.

| Marker | Appears only in | OK? |
|---|---|---|
| notebook | Deep H with the notebook open | yes |
| boundary details | Deep B concept editor (not in the map editor, even in edit mode) | yes |
| concept note | Deep B editor, map concept detail | yes |
| checklist note | map concept detail (`#betaMapDetail` checklist summary, which also stays visible beside the wheel/radar), checklist item, export (by design), copy list when ticked | yes |
| SNAP_03 text | Snapshot step 3 and review | yes |
| CHK_050 (limit-only) label | only the `reference` view, which lists all 122 items identically (no limit marker) | yes |
| any marker in share link / PNG modal / URL / export SVG | none | yes |
| default JSON export | concept note, checklist note and SNAP_03 text only (all ordinary answers); no private data | yes |

The plaintext vault in `localStorage` contains all markers. This is expected without a passphrase, and the app says so.

## 4. No-score sweep

I searched the visible text of every screen above for `%`, score, match, compatib, rank and percent:

- **0 occurrences of `%`.**
- All 9 distinct hits are disclaimers, for example "not … a compatibility score", "not a score", "Nothing is added up or scored" and "not used for matching".

## 5. Mobile 390 px (Tailwind CSS injected)

`scrollWidth == innerWidth (390)` on all 43 screens, plus an open archetype card, the zoomed wheel, the radar area mode and the import preview. **No horizontal overflow.**

The labels in the area ring of the full wheel are still small: about 6–8 px by bounding box, measured on rotated text, so the figures are approximate. With pinch-zoom back this is tolerable.

## 6. Console / page errors

None in any of my probes (about 15 page sessions), nor in the 5 suites.

## 7. Merge-seam review

- **`js/app.js`:** I checked the 22 mixins for name collisions in the browser. The only overlap is `betaExportImageMethods`, which `wheel-radar.js` spreads deliberately, so the functions are identical. State fields are consistent. `betaExportUi` and `betaImportPreview` are not declared in `app.js` (they are lazily created); this is cosmetic.
- **`js/beta/import.js`:** the archetypes integration is clean. It uses `content.archetypeById` when the library is loaded and falls back to an `ARC_` regex otherwise. Only `me`/`maybe` choices are imported, and `archetypeSettings` is kept on replace. Checklist notes are capped at 2000, the same as `CHECKLIST_NOTE_MAX`. Note: "replace" mode drops existing "Not me" choices, because exports never carry them. That is acceptable but undocumented.
- **`js/beta/actions.js resetBetaViewState`:** it covers all three workstreams' UI state. It does **not** clear `betaPrivatePendingNext` or `betaPrivateOkSession` (see B1, B3).
- **`js/beta/store.js`:** `normalizeBeta` handles `archetypes`, `archetypeSettings` and `checklist` notes, and `hasBetaData` counts archetypes and limits. No contradictions.
- **`js/beta/views/shell-view.js`:** the routing includes `archetypes`; `afterBetaRender` only attaches the graph and 3D views. Fine.
- **`CLAUDE.md`:** the merge left duplicates (see B5).

## 8. Bugs found

| ID | Sev | File:line | Issue / repro | Suggested fix |
|---|---|---|---|---|
| B1 | **medium** (privacy) | `js/beta/flow.js:158,168-173`; `js/features/vault.js:167`; `js/beta/actions.js:191-206`; `vault.js:185-214` | **A private write you abandoned or deleted runs later.** Repro: no passphrase; type a boundary detail → prompt → "Set a passphrase" → close the vault modal without saving. Then "Delete beta answers" (or "Wipe Local Data") and confirm the age gate again. Later set a passphrase from the vault modal: `betaRunPendingPrivateWrite` runs the old closure, and the deleted text `STALEMK private detail` is written back into `betaPrivate.conceptBoundaries` and saved. Reproduced for both delete paths. Without a delete, the same thing happens hours later on any passphrase save | Clear `betaPrivatePendingNext` in `resetBetaViewState`, in `wipeLocalVault` and when `vaultModal` closes without a passphrase being set. Consider expiring it after one modal session. Add a smoke check |
| B2 | low (claim accuracy) | `js/beta/export-image.js:16` | The sanitizer doesn't strip `id`. The exported SVG keeps `wHatch`, `wa-0…wa-N`, `rHatch`, `rFant` and `rDots`. They hold no answer data, but the CHANGELOG says "stripped of ids" | Rename to neutral ids at export (`p0`, `t1`…), or reword the CHANGELOG to "stripped of data ids" |
| B3 | low | `js/beta/flow.js:145,155` | `betaPrivateOkSession` ("continue without encryption") survives "Delete beta answers", wipe and "Remove encryption". The next private write in that session doesn't prompt | Reset it in `resetBetaViewState`/wipe and in `vaultRemoveEncryption` |
| B4 | low | `js/features/vault.js` `captureSnapshot` / `restoreSnapshot` | While the demo is shown, "Capture Snapshot" saves the **demo** nodes as a permanent user snapshot (reproduced: archetype "Receptive Nurturance × Devotion Blueprint" saved). "Restore" during the demo changes only the unsaved demo but toasts "Restored map" | Disable capture/restore while `ephemeralProfile` is set, or make them act on the stash |
| B5 | low (docs) | `CLAUDE.md:12-13, 77-95` | Merge duplicates: two "After a change" lines, and stale second rows for `wheel-radar.js`, `checklist-view.js`, `ui-kit.js` and `beta_views_smoke.py` ("53 checks"). Counts have drifted: beta_views 110 (rows say 109/53), beta_smoke 46 (says 45), hardening.test 7 (CHANGELOG says 6) | Delete the stale rows, merge into one "After a change" line, and update the counts |
| B6 | low (tests) | `tests/hardening_smoke.py:50` | Silently ignores `"Vault save error"` console errors. None happen today, so the filter only hides future regressions | Remove the filter, or scope it to the one check that expects an error |
| B7 | info | `js/beta/views/wheel-radar.js` | "Radargram giving/receiving split" is an opt-in toggle that is off by default; the CHANGELOG reads as if it were always on | Reword the CHANGELOG |

**Review items still open (not claimed as fixed):**

- #12: unlock still replaces an unsaved in-memory result; separate try blocks are done.
- #17: `role="radiogroup"` around `aria-pressed` buttons, `question-view.js:41`.
- #21: PBKDF2 100k, re-derived on every save.
- #22: classic canvas has no keyboard path and no reduced-motion handling.
- #25: per-item `roles:false`.
