# Architecture & data model

## Boot & views
`main.js` → `app.init()` (`ui/shell.js`):
1. `checkLocalVaultOnBoot()` reads `localStorage[VAULT_STORAGE_KEY]`:
   `{encrypted:false, data}` → hydrate + `unlocked`; `{encrypted:true, salt, iv, cipher}` → `locked`; none → `empty`.
2. If URL hash has `#synapse=…`: decoded map becomes `app.profile` if none exists, else `app.partnerProfile`.
3. `app.view` ∈ `landing | quiz | graph` → `app.render()` swaps `#appRoot` innerHTML and re-renders header.
   Graph view also calls `renderInsightPanel()` and creates a `NeuralGraphEngine` on the next frame.

## Profile shape (`app.profile`)
```js
{
  nodes: {                       // 18 keys: 'core' + DRIVERS ids + ACTIVITIES ids
    [id]: {
      id, score,                 // 0–100, overlay strength
      receivingScore, givingScore,
      fantasyRatio,              // % of earned points that came from "Fantasy Only"
      isPrimarilyFantasy,        // fantasyRatio >= 55 && score > 0
      polarity,                  // 'Receive (Sub / Bottom)' | 'Give (Dom / Top)' | 'Switch / Both'
      statusTag                  // 'Embodied Reality' | 'Fantasy-Leaning' | 'Hard Limit' | 'Neutral / No Charge' | 'Scoped / Hidden'
    }
  },
  baselineSummary: { cognitiveRest, sensoryFocus, containmentNeed, aftercareNeed },  // labels from q1,q2,q3,q24
  trackMode: 'quick'|'full', answeredCount, totalQuestions, timestamp
}
```
`app.answers = { q1: { resonance: 'core'|'curious'|'fantasy'|'neutral'|'limit', polarity: 0|1|2 } }`
(polarity 0 = receive, 1 = give, 2 = switch).

## Scoring (`computeProfile`)
For each answered question, for each `weights[nodeId] = factor`:
- `maxPossible += factor`; `earned = max(0, resonance.weight) * factor` (core 1.0, curious .65, fantasy .55, neutral 0, limit -0.8 → 0).
- Receiving/giving: polarity 0 → all to receiving, 1 → all to giving, 2 or no-polarity question → 0.9 to each.
- `score = round(total / maxPossible * 100)`; same for rec/give.
- Polarity label: receive if rec > give×1.3 and ≥ switch, etc.
- **Hard Limit**: a node answered `limit` on a question where its factor is 1.0 (its own question) is always
  Hard Limit with scores zeroed. Otherwise Hard Limit only if score is 0 and limit weight ≥ neutral weight.

Live edits (`updateLiveNodeState`) bypass the quiz: fixed scores core 92 / curious 65 / fantasy 58 / neutral 0 / limit 0,
and the off-polarity side = 22 % of score (switch = 92 % each).

## Share links (`encodeProfile` / `decodeProfile`)
`#synapse=` + base64(JSON) of `{ nodeId: [score, fantasyRatio, polCode, rec, give, isLimit] }`, core omitted.
Scope `vibe` keeps only top-3 drivers + Hard Limit nodes; missing nodes decode as `statusTag: 'Scoped / Hidden'`.
Not encrypted: anyone holding the link can read it (the fragment never reaches a server).
`decodeProfile` treats links as untrusted: ≤ 4000 chars, must be an object with ≥ 1 known node array, every number
clamped to 0–100 (`Number.isFinite`, else 0), polarity code ∈ {0,1,2} (else 2). On boot (`shell.js init`) the hash is
removed with `history.replaceState` before decoding. With an own profile the link becomes `partnerProfile`; without
one (or with a locked vault) it is held in `sharedPartnerPending` (memory only) — landing offers "Take the quiz to
compare" (becomes the overlay in `startQuiz`) or "Preview their map" (temporary profile, below); unlock also adopts it
as the overlay.

## Vault payload (`persistVault`)
`{ profile, snapshots[≤15], journalEntries[], savedPartners[≤8], updatedAt }`, stored plain or as
AES-GCM envelope (`PBKDF2-SHA256, 100k iterations, 16-byte salt, 12-byte IV`). Passphrase kept in memory only.
`computeProfile` and every edit autosave; with no passphrase that means **plaintext localStorage**.

**Write serialisation + generation counter (night build).** `persistVault` runs one `writeVaultNow` at a time and
coalesces (`persistPending` / `persistAgain`). `writeVaultNow` captures `vaultGeneration` before encrypting and drops
its result if the counter changed meanwhile. `cancelPendingVaultWrites()` bumps the counter, clears queued writes and
awaits the running one. `wipeLocalVault` (async) and `betaDeleteAll` (async): clear memory → cancel → `removeItem` →
await → `removeItem` again (or re-save legacy data). `resetBetaViewState()` clears map/checklist view state too.

**Temporary profiles.** `enterEphemeralProfile(kind)` / `exitEphemeralProfile()` (shell.js): the demo (when a saved
map exists) and the shared-map preview replace `app.profile` on screen only; the real one sits in
`ephemeralProfile.stash` and `vaultProfile()` is what every write saves. Exited by `goHome`, `startQuiz`,
`hydrateVaultData`.

**Vault modal.** The passphrase is never rendered into HTML. `vaultSaveFromModal()`: empty field = keep current mode;
typed value = (re)encrypt. `vaultRemoveEncryption()` asks in-page, then `persistVault('')`. `#vaultModalStatus` shows
the real state. Base64 for the envelope is chunked (`bytesToBase64` / `base64ToBytes` in `crypto.js`).

**Modals + in-page dialogs (shell.js).** `initModalA11y()` (called from `init`): the 4 static modals carry
`role="dialog" aria-modal aria-labelledby` in `index.html`; a MutationObserver on their `class` moves focus in on
open and back to the trigger on close (found again by its `onclick` if re-rendered); one `keydown` handler does
Escape + Tab trap; backdrop click closes. `askInPage({title, text, buttons})` → `Promise<id|null>` is the in-page
replacement for `window.confirm` (text set via `textContent`); used by demo, quiz exit, remove encryption, private-write
prompt.

## Dyad matching (`renderDyadSynthesisHTML`)
- Any node Hard Limit on either side is excluded.
- Shared drivers: both ≥ 40, ranked by average.
- Pathways: both ≥ 55 → "green"; both ≥ 30 → "curious". Fit label from rec/give ≥ 50 cross-check.
- Scenes = top pathway starter, second pathway deeper, top shared driver aftercare; 3 deduped resources; tools list.
- Graph "mutual gold": your effective score ≥ 45 and partner score ≥ 45.

## Graph engine
Rings: core at 0, drivers radius 132, activities radius ~242 ±15 (alternating). Node radius grows with effective
score for the active lens. Filter `active` = effective ≥ 25, `fantasy` = primarily fantasy. Lit threshold 25.
Overlay colour: both rec & give ≥ 35 → fuchsia "dual"; give-leaning → rose; receive-leaning → indigo.

## Beta model v1 — parallel profile schema

The beta questionnaire package lives in `js/data/questionnaire-beta-v1.json`. It defines:
- 11 broad taxonomy domains and 36 concept nodes (concepts can belong to multiple domains).
- Snapshot and modular Deep Map question content.
- Multi-select relationship states, direction preferences and optional context fields.
- An optional highly sensitive boundaries notebook, private by default.

This model is intentionally separate from the legacy `app.profile.nodes[*].score` model. Do not convert beta answers into the legacy 0–100 score or pass them into legacy archetypes/Dyad matching. Use a separate versioned beta response collection (e.g. `betaProfiles`) and add it to the vault with backwards-compatible defaults. Existing vaults and `#synapse=` share links must continue to work.

Suggested concept response record:
```json
{
  "concept_id": "ACT_POWER_EXCHANGE",
  "relationship_states": ["curious", "fantasy_only"],
  "action_directions": ["receiving"],
  "time_context": "unspecified",
  "experience": "not_answered",
  "enjoyment": null,
  "conditions": [],
  "note": null,
  "boundary": {
    "status": "not_disclosed",
    "details": null,
    "shareable": false
  },
  "item_version": "1.0",
  "updated_at": null
}
```

Important: unanswered is not the same as `not_interested`; relationship states are not an ordinal scale. Boundary details must be isolated from graph nodes, exports and Dyad/share data. See `docs/beta/NEURAL_NODE_MAP_SPEC.md` for graph semantics and `docs/beta/BETA_IMPLEMENTATION_BRIEF.md` for acceptance criteria.

## Beta implementation (0.3.0-beta)

### Entry and routing
Landing "Beta" card → `app.openBeta(route)`. If the vault is **locked** it opens the unlock modal instead (and
`pendingViewAfterUnlock = 'beta'`), because saving would otherwise overwrite the encrypted vault. Content is fetched once
(`loadBetaContent`, validated + indexed). `app.view = 'beta'`, sub-route `app.betaRoute` ∈
`gate | home | snapshot | deep | map | data`. The 18+ gate (`beta.ageConfirmedAt`) is required before any route.
`renderBeta()` re-renders the view on every answer, keeping scroll and map pan/zoom; the enter animation only plays
when the screen changes.

### Stored data (vault payload `schemaVersion: 2`)
```js
{
  schemaVersion: 2,
  profile, snapshots, journalEntries, savedPartners,   // legacy, unchanged
  ...unknownFields,                                     // kept verbatim (vaultExtras) on every re-save
  beta: {
    schema_version: 1, content_version: '1.0.0', ageConfirmedAt,
    snapshot: { answers: { SNAP_01: { values: [...] }, SNAP_02: { value }, SNAP_03: { value, text } }, step, completedAt },
    domainResponses: { DOM_X: { relationship_states: [...], updated_at } },   // from SNAP_05 / Deep Map B
    deep: { answers: { DEEP_A1: { values }, ... }, lastModule },
    responses: { ACT_X: <concept record, see above> },                           // only non-empty records
    updatedAt
  },
  betaPrivate: {                                        // HIGHLY SENSITIVE — isolated
    notebook: { DEEP_H1: { values }, DEEP_H2: { text } },
    conceptBoundaries: { ACT_X: { status, details, shareable: false, updated_at } },
    toolkit: {                                          // 0.8.0 — js/beta/toolkit/store.js (normalizeToolkit = migration + import sanitiser)
      cards: { TL_x: { fields, updated_at } },          // signals, health, aftercare, agreement, safe call, flags
      logs: { TL_x: [ { id, at, fields } ] },           // plans (id plan_…), readiness, drop, debrief, repair, who-for
      bodyMap: { zones: { Z_x: 'ok'|'ask'|'no'|'injury' }, note }, kit: { source, checked }, skills: { CHK_x: [step] },
      reviewed: { CHK_x: iso }, lastReview, myLines, rootJournal: { ROOT_x: text }   // 0.9.0 root notes
    }
  }
}
```
- Inline-option answers store the option **text** (stable per content version); `source` questions store ids.
- A concept record with nothing left in it is deleted → the node is "unanswered" again. `not_interested` is a state.
- `record.boundary` is always the non-disclosing stub; real boundary data is only in `betaPrivate.conceptBoundaries`.
- Migration: `hydrateVaultData` runs `normalizeBeta/normalizeBetaPrivate` (defaults for pre-beta vaults, unknown
  fields kept). Tested for unencrypted and encrypted legacy vaults.
- `persistVault` now: refuses while locked; saves when there is a legacy profile **or** beta data; serialises and
  coalesces writes (async encryption could otherwise land out of order).
- Without a passphrase everything (legacy and beta, including the private notebook) is plaintext in localStorage. The
  UI says so on the gate, the notebook gate and the "Your data" page.

### Privacy isolation (enforced by structure + tests)
- `buildBetaGraphModel(content, beta)` has no private argument; node view models exclude notes and boundaries.
- The map-context editor renders no boundary controls; conflict hints involving boundaries only show in Deep Map B.
- Beta data is not read by `encodeProfile`, Dyad, PNG export or `computeProfile`.
- Export (`buildBetaExport`) leaves `betaPrivate` out unless the user ticks "include".
- `betaDeleteAll` clears beta + betaPrivate; keeps legacy data (or removes the key if nothing legacy remains).
- `wipeLocalVault` now also clears in-memory profile/beta so nothing is re-saved after a wipe.

### Map rendering
SVG (not canvas) so nodes are focusable (`tabindex`, `role=button`, `aria-label` with states) and testable.
Domains: fixed ring (R=420). Concepts: deterministic force pass (springs to their domains, pairwise repulsion).
Node radius is fixed by type (domain 24 / concept 11). Each state adds its own cue (see `STATE_CUES`), so several
states combine and no state relies on colour alone. Edges are uniform (`belongs_to`; `related_to` would render dashed
if the content ever adds `related_ids`). Filters (areas, states, unanswered, collapse, search) only change what is
drawn. The map starts filtered to the areas picked in Snapshot SNAP_04 ("Show all areas" resets). A list view
carries the same information grouped by area.

## Beta round 2 (0.4.0-beta): checklist + data views

### Traditional checklist
Content: `js/data/checklist-beta-v1.json` (provisional, 122 items, each tied to one concept id; risk
`standard | elevated | high`). Interest options reuse content **state ids** and role options reuse **direction ids**,
so checklist answers speak the same vocabulary as the concept model. Storage:
```js
beta.checklist        = { CHK_023: { interest: 'appealing'|null, roles: ['receiving'], experience: 'tried'|null, updated_at } }
betaPrivate.checklistLimits = { CHK_028: true }   // private hard-limit column, isolated like other boundaries
```
Single choices clear when tapped again; an item with nothing left is deleted (= unanswered). Checklist answers never
rewrite concept answers (no inference); they appear in the concept detail panel, the wheel's outer ring and the grid.
Old vaults normalise to empty `checklist` / `checklistLimits`.

### Views page (`betaRoute = 'map'`, `betaMap.mode`)
| Mode | Renderer | Notes |
|---|---|---|
| `graph` | `map-view.js` + `map-controller.js` | 2D SVG, pan/zoom/pinch |
| `brain` | `data-views.js renderBeta3D` + `brain3d.js` | `compute3DLayout`: areas on a brain-like ellipsoid (fibonacci points, axes 1.25/0.92/1.05), concepts inside toward their areas, fixed relaxation. `project3D`: yaw→pitch rotation + perspective. Frames run only while auto-spinning (and the tab is visible); otherwise one redraw per interaction (drag, pinch, wheel, keys, zoom buttons via `app.beta3dKick`). Attribute writes are skipped when unchanged; painter's-order re-sorting is frozen while a node has keyboard focus. Loop stops when its SVG is removed. Respects `prefers-reduced-motion` (no auto-spin). |
| `wheel` | `wheel-radar.js renderBetaWheel` | Two-ring wheel in the style of community "feeling wheels" (0.4.1): curved bold area names (inner ring, `<textPath>`), radial concept labels (outer ring), black hub, thick separators; optional checklist ring (off by default). Area zoom: `betaMap.wheelArea` (tap/Enter on an area, `betaWheelZoom`). Four non-ordered kinds (`wheelKind`): interest (bright) / not interested (hatched) / other — unsure, unfamiliar, tried-only, private (dotted) / not answered (muted area tone). `tried_before` alone is experience, not interest. |
| `radar` | `wheel-radar.js renderBetaRadar` | Radargram (0.4.1) after the classic "BDSM radargram": one wedge per **answered checklist item**, in checklist order, coloured by area with an area band. `radarLength`: Yes → outer ring, Maybe / Fantasy only (striped) → middle, No → inward of the baseline (hatched), Don't know / Prefer not → diamond on the baseline. No numbers, no totals; hard limits never read. Area filter + search apply; "Show unanswered items" draws label guides. `betaMap.radarSplit`: half-wedges per side (`splitWedges`, `roleSides`: giving/watching vs receiving/being watched). `betaMap.radarArea`: one area at a time (default < 640 px, `radarAreaMode`) + item list. |
| `grid` | `renderBetaGrid` | Concepts × 12 states (dots), directions, checklist progress (answered / items, no per-answer tallies). Sticky first column. |
| `list` | `renderBetaMapList` | Accessible alternative with the same information. |
| `reference` | `renderBetaReference` | Glossary of areas → concepts → checklist items with risk marks; search; print CSS. |

Image export (`js/beta/export-image.js`, mixed into the wheel/radar view object): warning step first
(`app.betaExportUi`), then `XMLSerializer` → `sanitizeSvgMarkup` (drops ids-bearing `data-*`, handlers, roles, classes,
`<title>`; with `neutral` also `data-brand` texts) → `buildExportSvg` (dark background, footer unless neutral) →
canvas → PNG data URL → download link, or shown in-page ("Open image"). Leaving the view or Close drops the data URL.

Checklist extras (`checklist-view.js` + pure `js/beta/checklist-text.js`): per-item `note`, "Copy my list"
(`buildChecklistCopyText`), print view (`buildChecklistPrintModel`, `.beta-noprint` + print CSS). Both builders take
an `exclude` list (hard-limit ids from `betaPrivate`, passed by the view) and never output anything about limits.

All views read `this.beta` and content only. Search and filters are view state; `renderBeta()` now restores focus and
caret of the active element after re-rendering.

## Archetypes "find yours" (beta, night build)

- **Content:** `js/data/archetypes-beta-v1.json` (`release_status: beta_draft`). Each archetype: `id` (`ARC_*`), `label`,
  `aka[]`, `definition`, `often_involves[]` (concept ids), `directions[]` (direction ids), `pairs_with[]` (archetype ids),
  `misconceptions[]`, `safety_notes[]`, `resources[]`, `suggestion_rules[]`, `status`. Loaded and validated by
  `loadBetaContent` (`content.archetypes`, `content.archetypeById`); `validateArchetypes` rejects unknown ids, `%`
  and score-like fields.
- **Rules** (`js/beta/archetypes.js`, pure): a rule is either `{concept_id, states_any?, directions_any?}` (matches
  `beta.responses[concept_id]`; default states = every non-negative state) or `{checklist_ids[], interest_any?, roles_any?}`
  (matches `beta.checklist`; default interest = Yes / Maybe / Fantasy only). An archetype is suggested if any rule
  matches. `suggestArchetypes(content, archetypes, beta)` → `[{id, reasons[]}]`, library order, `[]` unless
  `beta.archetypeSettings.suggest === true`, skips archetypes the user already chose. No private argument by design.
- **Storage:** `beta.archetypes = { ARC_X: { choice: 'me'|'maybe'|'not_me', updated_at } }`,
  `beta.archetypeSettings = { suggest: false }`. `normalizeBeta` defaults both for old vaults and drops invalid
  choices; `hasBetaData` counts them; `buildBetaExport` includes `archetypes` with me / maybe only.
- **UI:** `betaRoute = 'archetypes'` → `renderBetaArchetypes` (summary, suggestion strip with *Why?*, library with search +
  area filter). View-only UI state in `app.betaArchetypeUi`. Map detail panel calls `renderBetaArchetypeBadges(conceptId)`
  (me / maybe only). "Not me" renders only on the archetype's own library card.
- Never used by classic `getArchetypeTitle`, Dyad, share links or the PNG one-pager.

## Hardening (night build)

### Focus restore (`flow.js renderBeta`)
Before re-rendering, the focused control is remembered by `id`, else `data-focus-key` (ui-kit `chip`/`button`
add it; default = the onclick string, override via `{ focusKey }` / 5th arg), else its `onclick`/`onchange`/`oninput`
string — plus its index among equal values. Afterwards the same element is focused again (caret kept for inputs).
Views not using ui-kit (e.g. checklist `mini()`) are covered by the onclick fallback.

### Private-write guard (`flow.js betaEnsurePrivateOk(next)`)
Returns `true` if a passphrase is set or the user chose "Continue without encryption" this session
(`betaPrivateOkSession`, memory only). Otherwise shows the in-page prompt and returns `false`; "Continue" runs
`next()`, "Set a passphrase" opens the vault modal and `next()` runs after a save with a passphrase
(`betaRunPendingPrivateWrite`, called by `vaultSaveFromModal`). Called from `betaOpenNotebook`, private-module
answer handlers, `betaBoundarySet`, `betaBoundaryDetails`, and import with private boundaries.

### Import (`js/beta/import.js`, pure)
`parseBetaImport(textOrObj, content)` → `{ ok, data, private, counts, dropped, truncated }` or `{ ok:false, error }`.
Requires `export_type: kinksyn_beta_self_reflection`, ≤ 2 MB. Keeps only known concept / domain / checklist /
question / module ids (own-property lookups) and known option values; free text ≤ 2000 chars; dates must parse;
DEEP_H answers only via `private_boundaries.notebook`; concept `boundary` is always the stub.
`applyBetaImport(beta, priv, parsed, { mode: 'merge'|'replace', includePrivate })`: merge = file wins per id;
replace = beta answers become the file's (age confirmation kept). Private data changes only with `includePrivate`.
UI: "Import / restore" card in `renderBetaData` (file or paste → preview → Apply). Everything rendered is counts or
escaped.

### Checklist conflicts (`js/beta/conflicts.js`, pure)
`checklistConflicts(beta, betaPrivate)` → sorted item ids with interest Yes/Maybe (`appealing`/`curious`) **and** a
private hard limit. Reads private data: for the private checklist column only.

## Negotiation module (0.5.0-beta)

Route `app.betaRoute = 'negotiate'`. Content `js/data/negotiation-v1.js`; logic `js/beta/negotiation/engine.js` (pure);
UI `js/beta/views/negotiation-view.js` + `js/beta/negotiation/actions.js`.

**State** `app.nego` (session only): `{ version, names{a,b}, step, demoId, checklistA, checklistB, showAll, search,
answers }`. `answers[qid]` is `{a,b}` for pair questions or `{shared}`; free text under `qid + '_note'`;
`answers.activities = { CHK_x: {a,b} }` (`yes|maybe|no`); `answers.safety = { CHK_x: [done_before|learned|gear|skip] }`.

**Steps** = `buildSteps(nego, content)`: setup → questions for the version → follow-ups whose `when.concepts` match a
Yes/Maybe activity → safety (only if an elevated/high item has Yes/Maybe and no No) → summary.

**Zones** (`classifyItem`): danger if anyone said no, a limit/health/media cross-check says danger, a high-risk item
lacks done_before + gear + learned (or anyone had a drink / asked for gentle), "skip" was chosen, "not today", or
impairment. Otherwise grey for maybe, one-sided answers, grey cross-checks, elevated items without done_before + gear,
low intensity / gentle with elevated items, or both checklists wanting only the same role. Otherwise fun.
Scene-wide `sceneFlags`: option flags, same role, intensity gap ≥ 2, one-sided degrading words, no stop signal
(danger), non-verbal-risk items without a non-verbal signal, safer-sex gaps, latex + barriers.

**Flash cards** (`cards.js`, pure): `flashCard(nego, content, who)` → `{ name, role, blocked, stop, feel, never, careful,
loves, after }`; each list is `{ shown (≤6), more }`. Never = person's limits (`CARD_LIMITS`), limit note, never-level
health (`CARD_HEALTH`), "no marks", words to avoid, their No items (unless a limit already covers them). Careful =
today's state (`CARD_STATE`), careful-level health + note, triggers, their Maybe items. Loves = own words (`loves`
question) first, their Yes items in fun (or grey "slowly", unless the partner said no), liked words. Rebuilt on every
render, so they follow the answers. Scene mode state: `app.negoCardFullWho`.

**Privacy / consent design** (first partner use of beta data):
- In person, one screen. Person A's checklist is used only if A leaves the box ticked; B's only if B's export is
  imported in this tab. `cleanChecklist` keeps `interest` + `roles`; anything else (incl. `private_boundaries` in an
  export) is dropped. `betaPrivate.checklistLimits` and the notebook are never read.
- Items someone marked No on their checklist are hidden from the targeted list and only counted, not named.
- Nothing is stored unless both tick consent on the summary; then `savedRecord` (names + answers, no checklists) is
  prepended to `betaPrivate.negotiations` (max 50) and persisted with the vault (encrypted only with a passphrase).
  Included in JSON export only with the "private" box; removed by "Delete beta answers". Demos are never saved.
- Never reaches the map model, views, share links, PNG or Dyad.
