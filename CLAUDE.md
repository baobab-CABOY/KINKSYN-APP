# KINKSYS — context map for Claude

Local-first, adult self-discovery web app ("KINKSYS · Map your kinks").
A quiz maps answers onto an 18-node graph (1 core + 7 psychological drivers + 10 erotic pathways),
viewable through Receiving / Giving / Overlay lenses, with an encrypted local vault, journal,
PNG one-pager, and partner "Dyad Synthesis" via share links. No backend, no build step.

## Token rules (read this first)
- **Do not read whole files you don't need.** Use the map below, then `grep -n` for the method and
  `Read` with `offset`/`limit`. Most changes touch 1–2 files.
- `js/data/*` is pure content (long). Only open it to edit content; grep for an `id:` to jump.
- After a change: `node --test tests/*.test.mjs` + `python3 tests/smoke.py` + `tests/beta_smoke.py` + `tests/beta_views_smoke.py` + `tests/archetypes_smoke.py` + `tests/hardening_smoke.py` + `tests/demo_views_smoke.py` + `tests/negotiation_smoke.py` (`KINK_PORT=…` to run suites in parallel). Extend them when adding a flow.
- Log user-visible changes in `CHANGELOG.md`; move done items out of `docs/BACKLOG.md`.
- Deeper detail (profile shape, scoring maths, share format) is in `docs/ARCHITECTURE.md`. Read only when touching those.
- What's planned (incl. the **Archetypes** spec) is in `docs/ROADMAP.md`; small issues in `docs/BACKLOG.md`.

## Stack & conventions
- Plain HTML + native ES modules + Tailwind via CDN (`index.html` head). Serve over HTTP
  (`python3 -m http.server`), modules don't load from `file://`.
- One global `app` object (`js/app.js`): state fields + method mixins merged with `Object.assign`.
  Every method uses `this` (=== `app`). Inline HTML handlers call `app.x()` (`window.app` set in `js/main.js`).
- Views return HTML strings rendered via `innerHTML`. **Always wrap user-typed text in `escapeHtml()`**
  (`js/core/utils.js`): journal notes, aliases, labels, partner names.
- Rendering is coarse: `app.render()` redraws the view, `app.renderInsightPanel()` the drawer,
  `app.updatePartnerModalUI()` the dyad modal. Graph canvas re-reads `app.profile` every frame.
- Any state mutation that should survive reload ends with `this.persistVault()`.
- No frameworks, no build, no npm deps for the app itself. Keep files < ~500 lines; split by feature if bigger.

## File map (lines ≈)
| File | What lives there |
|---|---|
| `index.html` (264) | Head, Tailwind config, header shell, 4 static modals (vault, ethics/charter, PNG, share/dyad) |
| `assets/` | `logo.png` (512px, transparent, light lavender for dark UI), `favicon.png` |
| `css/styles.css` (70) | Scrollbars, glass panel, grid bg, animations, canvas cursor |
| `js/main.js` (23) | Sets `window.app`, boots `app.init()` |
| `js/app.js` (50) | **State fields** + mixin assembly. Add new state/mixins here |
| `js/config.js` | `VAULT_STORAGE_KEY`, `APP_VERSION`, `PRIVATE_WRITE_PROMPT` (false = no passphrase prompt before private writes; tests set `app.privatePromptEnabled = true` to exercise it) |
| `js/core/crypto.js` (~75) | `vaultCrypto`: PBKDF2 (100k) → AES-256-GCM encrypt/decrypt; chunked `bytesToBase64`/`base64ToBytes` |
| `js/core/utils.js` | `escapeHtml` |
| `js/data/nodes.js` (437) | `CORE_NODE`, `DRIVERS` (7), `ACTIVITIES` (10, each lists `drivers`), `ALL_NODES_MAP`. Each node: label, color, definition, possibleDrivers, scenes{starter,deeper,aftercare}, resources[3] |
| `js/data/questions.js` (308) | `CHAPTERS` (4), `QUICK_PULSE_IDS` (10), `QUESTIONS` (24: chapter, scenario, prompt, hasPolarity, polarityLabels, `weights{nodeId:factor}`), `RESONANCE_OPTIONS` (core/curious/fantasy/neutral/limit) |
| `js/data/presets.js` (72) | `PARTNER_PRESETS` alex / sam / river (full node maps) |
| `js/ui/shell.js` (~400) | `init` (vault boot + `#synapse=` hash, cleared; no-profile links → `sharedPartnerPending`), `enterEphemeralProfile`/`exitEphemeralProfile` (demo/preview, never saved), `initModalA11y` (dialog focus/Escape/backdrop), `askInPage` (in-page confirm → Promise), `goHome`, `closeModal`, `openEthicsModal`, `setDrawerTab`, `setFilterMode`, `setPolarityView`, `selectGraphNode`, `showToast`, `destroyGraph`, `renderHeader`, `render`, `initGraphCanvas` |
| `js/features/quiz.js` (140) | `getActiveQuestions`, `startQuiz`, `jumpToChapter`, `finishEarlyAndViewMap`, `loadDemoProfile` (demo answers inline), `selectAnswer`, `selectPolarity`, `prevQuestion`, `nextQuestion` |
| `js/features/profile.js` (319) | `computeProfile` (answers → `app.profile`), `updateLiveNodeState` (Refine Live tab), `getArchetypeTitle`, `encodeProfile`/`decodeProfile` (share links) |
| `js/features/vault.js` (~330) | `checkLocalVaultOnBoot`, `hydrateVaultData`, `persistVault` (+ `vaultGeneration` guard, `cancelPendingVaultWrites`, `vaultProfile`), `vaultSaveFromModal`, `vaultRemoveEncryption`, `unlockVaultWithPassphrase`, `wipeLocalVault`, `captureSnapshot`, `restoreSnapshot`, `openVaultModal`, `renderVaultModal` |
| `js/features/journal.js` (36) | `addJournalEntry`, `deleteJournalEntry` |
| `js/features/export-png.js` (433) | `openPngExportModal`, `renderOnePagerCanvas` (1200×1860 poster), `drawMiniNeuralGraph`, `drawRoundRect`, `truncateText`, `downloadOnePagerPng` |
| `js/features/dyad.js` (339) | `setShareScope`, `openShareModal`, `copyShareLink`, `applyPartnerCode`, `loadSavedPartner`, `loadPartnerPreset`, `clearPartnerProfile`, `updatePartnerModalUI`, `renderDyadSynthesisHTML` (matching rules) |
| `js/views/landing.js` (95) | `renderLandingView` |
| `js/views/quiz-view.js` (140) | `renderQuizView` |
| `js/views/graph-view.js` (68) | `renderGraphView` (canvas wrapper, filter pills, lens switcher, empty drawer) |
| `js/views/insight-panel.js` (365) | `renderInsightPanel`: Guide & Scenes / Refine Live / Journal tabs |
| `js/graph/engine.js` (527) | `class NeuralGraphEngine`: layout, physics float, pan/zoom/drag, hitTest, draw (edges, pulses, glows, partner rings, "mutual gold") |
| `tests/smoke.py` | Playwright smoke test of every main flow |
| `tools/gen-questionnaires.mjs` | Writes `docs/questionnaires/quick-pulse.md`, `full-deep-dive.md`, `checklist-beta-v1.md`, `beta-v1.md` from the data (generated, don't hand-edit) |
| **Beta (separate model)** | Everything below is `js/beta/`. Never feeds legacy `computeProfile`, archetypes or Dyad. |
| `js/data/checklist-beta-v1.json` | PROVISIONAL traditional checklist (122 acts → concept ids, risk standard/elevated/high, interest/role/experience options). Readable copy generated to `docs/questionnaires/checklist-beta-v1.md` |
| `js/data/questionnaire-beta-v1.json` (963) | **Owner's content source of truth**: 11 domains, 36 concepts, 12 states, 7 directions, Snapshot (9 q), Deep Map (9 modules). Don't edit for UI reasons |
| `js/beta/content.js` (82) | `loadBetaContent` (fetch+validate+index, cached), `validateBetaContent`, `indexBetaContent`, `questionOptions`, `deepQuestionById` |
| `js/beta/field-options.js` (91) | PROVISIONAL option lists (time/experience/enjoyment/conditions/boundary status), `DOMAIN_COLORS`, `STATE_CUES`, conflict rules |
| `js/beta/store.js` (168) | Pure: `defaultBeta/defaultBetaPrivate`, `normalizeBeta*` (vault migration), `toggleListValue`, `setRecordField`, `clearRecord`, `toggleDomainState`, `findStateConflicts`, `hasBetaData`, `buildBetaExport`, checklist setters incl. `setChecklistNote` |
| `js/beta/model.js` (~205) | Pure: `buildBetaGraphModel(content, beta)` (no private arg by design), `visibleNodeIds`, `searchMatches`, `computeLayout` (2D radial: areas inner ring, concepts outer ring, `RADIAL`), `compute3DLayout` + `project3D` (3D brain) |
| `js/beta/map-svg.js` (94) | SVG string builders: `renderNodeSvg` (state cues: rings/halo/glyphs/markers; `radial:true` = glow + radial labels), `renderRadialEdgesSvg`, `radialBackdrop/Core`, `legendIcon` |
| `js/beta/brain3d.js` (~190) | 3D brain view engine: `attachBrain3D` (rAF only while spinning, else redraw per interaction via `app.beta3dKick`; pauses when hidden; cached attribute writes; depth sort frozen while a node has focus), `defaultRotation`. State in `app.betaMap.rot` |
| `js/beta/map-controller.js` (105) | Pan/zoom/pinch on `#betaSvg`; view in `app.betaMap.view`; `fitView`, `zoomAt`, `applyView` (label scaling `--ls`) |
| `js/beta/flow.js` (~270) | Mixin `betaFlowMethods`: `openBeta` (locked-vault + 18+ gate), `betaGo`, `renderBeta` (focus restore by id / `data-focus-key` / onclick), `betaEnsurePrivateOk(next)` (passphrase prompt before private writes), `betaHasAnyAnswers`, SNAP_08 routing in `betaSnapFinish`, `betaSave`, Snapshot nav, generic answer handlers (`betaToggleOption/PickOption/SetText`), notebook open |
| `js/beta/actions.js` (~260) | Mixin `betaActionMethods`: concept edits, private boundaries, map filters/selection, export, import (`betaImportText/File`, `betaApplyImport`), `betaDeleteAll` (async, race-safe), `resetBetaViewState` |
| `js/beta/import.js` | Pure: `parseBetaImport` (validate/sanitize an export), `applyBetaImport` (merge/replace; private only on opt-in) |
| `js/beta/conflicts.js` | Pure: `checklistConflicts(beta, betaPrivate)` → Yes/Maybe + private hard limit ids (private column only) |
| `js/beta/views/shell-view.js` (136) | `renderBetaView` dispatcher, nav, gate, beta home, "Your data" page, `betaStorageText` (honest storage wording) |
| `js/beta/views/question-view.js` (213) | Question renderer, Snapshot steps + review, Deep Map hub/modules, concept inventory (module B), notebook gate (module H) |
| `js/beta/views/concept-editor.js` | `renderBetaConceptEditor(cid, {context})` — `context:'map'` shows no boundary controls |
| `js/beta/views/map-view.js` (~250) | "Views" page: `BETA_VIEW_MODES` switcher (graph/brain/wheel/radar/grid/list/reference), `renderBetaMapMain`, filters, 2D SVG, list, detail panel (+ `renderBetaChecklistSummary`), legend, `betaZoom` |
| `js/beta/views/data-views.js` (~150) | `renderBeta3D` + `betaBrain(action)`, `renderBetaGrid` (+ `renderBetaChecklistGrid`, `betaMap.gridSource`), `renderBetaReference` (re-exports `wheelKind`) |
| `js/beta/views/wheel-radar.js` (~300) | `renderBetaWheel` (two-ring "feeling wheel" style, optional checklist ring, area zoom `betaWheelZoom`), `renderBetaRadar` (source `betaMap.radarSource` 'answers' = one spoke per concept via `conceptRadarAnswer`, or 'checklist' = one per act; `radarSplit` half-wedges; `radarArea` one area at a time + `betaRadarArea`), pure `wheelKind`, `radarLength`, `splitWedges`, `roleSides`, `radarAreaMode`. Spreads in `betaExportImageMethods` |
| `js/beta/export-image.js` | Wheel/radar PNG export: warning step (`betaExportUi`), pure `sanitizeSvgMarkup` / `buildExportSvg` / `exportFileName`, canvas rasterise, download or in-page "Open image" |
| `js/beta/checklist-text.js` | Pure: `buildChecklistCopyText` (Yes/Maybe/Fantasy lists), `buildChecklistPrintModel`; take an `exclude` list of hard-limit ids |
| `js/beta/views/checklist-view.js` (~260) | Traditional checklist page + actions: `renderBetaChecklist`, `betaChecklistChoice/Role/Limit/Set/Group/Note`, copy panel (`betaChecklistCopy`), print view (`betaChecklistPrint`), `betaOpenChecklist(conceptId)`. UI state `app.betaChecklistUi` |
| `js/beta/views/ui-kit.js` | `chip` (aria-pressed), `button`, `card`, `sectionTitle`, `esc`, `focusKeyAttr` (`data-focus-key`, default = onclick) |
| `js/data/negotiation-v1.js` (~310) | PROVISIONAL negotiation content: `NEGOTIATION_QUESTIONS` (short/long, `who: pair|shared`, option `flag`s, `when` follow-ups), `STARTER_ITEMS`, `LIMIT_EFFECTS`/`HEALTH_EFFECTS` cross-checks, `SAFETY_NOTES`, `SAFER_SWAPS`, `PLAY_EXAMPLES` (per concept: fun/gentle/safer), `ZONE_INFO` |
| `js/beta/negotiation/engine.js` (~340) | Pure: `newNegotiation`, `buildSteps` (version + dynamic follow-ups/safety step), `activityItems` + `preZone` (checklist targeting), `classifyItem` (fun/grey/danger + reasons), `sceneFlags`, `buildSummary`, `playIdeas`, `summaryText`, `parsePartnerChecklist`, `savedRecord` |
| `js/beta/negotiation/demos.js` | `NEGOTIATION_DEMOS` — 3 synthetic pre-answered negotiations (short no-checklist, long with both checklists, long mismatched) |
| `js/beta/negotiation/actions.js` | Mixin `negotiationMethods`: draft/start/import, `negoPick/Toggle/Text/Act/Safety`, step nav, copy, consented save → `betaPrivate.negotiations`, open/delete saved |
| `js/beta/views/negotiation-view.js` (~250) | `renderBetaNegotiate` (route `negotiate`): start page, setup, pair/shared questions, activities, safety, summary (zones, flags, play examples, agreements) |
| `tests/negotiation.test.mjs` / `tests/negotiation_smoke.py` | Engine unit tests (9) / Playwright flow, privacy, save, demos, mobile (36 checks) |
| `tests/beta.test.mjs` | Node unit tests (content integrity, store, migration, model, isolation, export) — `node --test tests/*.test.mjs` |
| `tests/beta_smoke.py` | Playwright beta flows, privacy isolation, vault migration (plain + encrypted), mobile tap — 46 checks |
| `tests/beta_views_smoke.py` | Playwright: checklist (+notes, copy list, print), 3D brain (idle loop, focus), wheel (+zoom), radargram (+split, phone areas), grid, reference, image export, private-limit isolation — 110 checks |
| `tests/views.test.mjs` | Node unit tests for workstream C pure helpers (notes, copy/print builders, split geometry, export sanitising) |
| `js/data/archetypes-beta-v1.json` | Archetypes "find yours" content (25 draft archetypes, `ARC_*`): definition, aka, often_involves concepts, pairs_with, misconceptions, safety_notes, resources, `suggestion_rules` |
| `js/beta/archetypes.js` | Pure: `validateArchetypes`, `suggestArchetypes(content, archetypes, beta)` (opt-in, reasons, no scores), `setArchetypeChoice`, `chosenArchetypes`, `archetypeAreas` |
| `js/beta/views/archetypes-view.js` | Mixin `betaArchetypesView`: `renderBetaArchetypes` (summary, suggestions + Why?, library), `renderBetaArchetypeBadges(conceptId)` (map detail), actions `betaArchetypeChoice/ToggleSuggest/Search/Area/Open/Why/Show/OpenConcept`. UI state `app.betaArchetypeUi` |
| `tests/archetypes.test.mjs` / `tests/archetypes_smoke.py` | Archetypes: content refs, deterministic explained suggestions, opt-in, betaPrivate isolation, migration, export; browser flow, "Not me" isolation, no %, reload, mobile — 38 checks |
| `js/beta/demo-profiles.js` | Pure: `DEMO_KINDS`, `buildDemoProfile(content, kind)` → fully answered `{beta, betaPrivate}` for sub / dom / switch. Loaded via `betaOpenDemo/betaLoadDemo/betaExitDemo` (flow.js); real answers wait in `app.betaDemo.stash` and `vault.js` writes the stash, never the demo |
| `tests/demo.test.mjs` / `tests/demo_views_smoke.py` | Demos complete + valid + never saved; questionnaire radar, checklist grid, wheel lighting, radial 2D graph, SNAP_03 labels, landing copy — 31 checks |
| `tests/hardening.test.mjs` | Node: import validation (hostile JSON), chunked base64 + >200 KB crypto round trip, checklist conflicts |
| `tests/hardening_smoke.py` | Playwright: delete race, demo guard, modals, viewport, vault modal, share links, focus, private-write prompt, import, SNAP_08 |

## Recipes
- **Add/edit a question** → `js/data/questions.js` (`weights` keys must be node ids). Quick track? add id to `QUICK_PULSE_IDS`. Update demo answers in `quiz.js` if needed. Then `node tools/gen-questionnaires.mjs` (CI fails if `docs/questionnaires/` is stale).
- **Add a node** → `js/data/nodes.js` (driver in `DRIVERS` or activity in `ACTIVITIES` with `drivers`), give it weight in ≥1 question, add it to each preset in `presets.js`. Graph layout is automatic (rings); check `engine.js buildGraphData` + `export-png.js drawMiniNeuralGraph` spacing.
- **Change scoring** → `profile.js computeProfile` (+ `updateLiveNodeState` mapping). Hard Limit rules there.
- **Change matching** → `dyad.js renderDyadSynthesisHTML` and the mutual-gold thresholds in `engine.js draw`.
- **New persisted field** → add to `app.js` state, `vault.js persistVault` payload + `hydrateVaultData`.
- **New modal** → static markup in `index.html`, open/close via `classList` hidden/flex, close with `app.closeModal(id)`.
- **New feature module** → `js/features/x.js` exporting `xMethods = {…}`, import + add to `Object.assign` in `app.js`, add a row above.
- **Beta content change** → edit `js/data/questionnaire-beta-v1.json` (keep ids stable), run `node --test tests/*.test.mjs`. New question `type`? add a branch in `question-view.js renderBetaQuestion`.
- **Checklist item** → edit `js/data/checklist-beta-v1.json` (unique `CHK_` id, valid `concept_id`, risk), then `node tools/gen-questionnaires.mjs`.
- **New beta view** → add to `BETA_VIEW_MODES` (map-view.js) and the allow-list in `actions.js betaMapSetMode`, render fn in `data-views.js` / `wheel-radar.js`, branch in `renderBetaMapMain`; anything needing listeners goes in `afterBetaRender` (shell-view.js). Read only `this.beta`, never `betaPrivate`.
- **Beta map look** → cues in `map-svg.js` + legend text in `field-options.js STATE_CUES`; layout in `model.js computeLayout`.
- **Confirm something** → `await this.askInPage({ title, text, buttons:[{id,label,variant}] })`, never `window.confirm`.
- **Write to `betaPrivate`** → first `if (!this.betaEnsurePrivateOk(() => retry())) return;`.
- **Negotiation question** → add to `NEGOTIATION_QUESTIONS` (`versions`, `who`, `type`, optional `when.concepts` / option `flag`+`flagText` with `{name}`). It renders automatically; add it to `agreementLines` in `engine.js` if it should appear under "What you agreed". Zone rules live in `classifyItem` / `sceneFlags`. Run `node --test tests/*.test.mjs`.
- **Beta privacy rule** → anything from `app.betaPrivate` must never reach `buildBetaGraphModel`, map/list DOM, share links, PNG or Dyad. `beta_smoke.py` checks this with marker strings.

## Repo
GitHub `baobab-CABOY/KINKSYN-APP` (public), branch `main`. **Live: https://baobab-caboy.github.io/KINKSYN-APP/** (GitHub Pages from `main` root, auto-deploys on push). CI: `.github/workflows/ci.yml` (syntax check + smoke test).
Also hosted (private) as a claude.ai artifact: https://claude.ai/artifact/XviqpoQ5B2m27467vGqSe5
(slug `fa725d93-869f-400d-8ef1-6ba9de43c37a`). Republish with `publish_files` (slug + base_version) after changes.
Artifact sandbox limits: PNG download is blocked and `#synapse=` URL links don't pass through; pasting a link into Dyad works.

## Beta questionnaire + expanded node-map handoff (2026-11-27) — **implemented in 0.3.0-beta**

Status (0.7.0-beta): night build + owner review round + **Negotiate** (two-person scene negotiation) merged — reworded questions, radial 2D graph, questionnaire radar/grid, wheel lighting, 3 demo profiles, concise landing (see CHANGELOG). Earlier (0.5.0-beta, night build): Archetypes (opt-in suggestions), JSON import, image export, hardening (see `docs/NIGHT_BUILD_SUMMARY.md`); plus Snapshot, Deep Map, traditional Checklist, seven data views (2D graph, 3D brain, wheel, radargram, grid, list, reference), private notebook + checklist hard limits, export/delete and vault v2 migration are live behind the landing-page "Beta" card (`app.view = 'beta'`, sub-route `app.betaRoute`). Details: `docs/ARCHITECTURE.md` → "Beta implementation". Open items: `docs/BACKLOG.md` → Beta.

**Owner's request:** implement the first beta from the versioned product package in this repo. The beta package is the implementation source of truth for new questionnaire content and its new faceted map model.

Read before coding:
- `docs/beta/BETA_IMPLEMENTATION_BRIEF.md`
- `docs/beta/NEURAL_NODE_MAP_SPEC.md`
- `js/data/questionnaire-beta-v1.json`
- `docs/questionnaires/beta-v1.md`
- `docs/ARCHITECTURE.md`

### Critical integration guidance
- The existing app is a functioning local-first product with an 18-node scored graph, quiz, encrypted vault, journal, PNG export and Dyad sharing. **Do not replace it wholesale or break existing saved vaults/share links.**
- The new beta model has 11 domains and 36 concept nodes, with independent, multi-select relationship states. It is intentionally not a score or personality test.
- Keep the legacy questionnaire/profile/graph working during beta integration. Prefer a separate beta entry point / profile namespace and a new graph mode, then consider migration only after explicit testing.
- Do not feed new beta answers into the legacy `computeProfile()`, old 0–100 scores, archetype generation or Dyad matching. They are different data models.
- Preserve stable IDs in the JSON. Treat it as data/configuration, not UI markup.
- Add beta response records to the existing vault payload only through a versioned, backwards-compatible migration. Verify both encrypted and unencrypted vault hydration. Never silently discard old data.
- New response states are multi-select and non-ordinal. "Unanswered" must remain distinct from "not interested". Contradictory combinations should be clarified, not auto-resolved.
- The optional boundaries notebook is highly sensitive: private by default, excluded from graph node view models, partner sharing, share links, analytics, URLs and PNG exports unless the user explicitly chooses an appropriate export. Do not add boundary data to existing Dyad.
- No global score, percentile, diagnosis, archetype, inferred consent or compatibility percentage for the beta model. (Owner added **Archetypes — find yours** to the roadmap as self-chosen labels with explained, dismissable suggestions — see `docs/ROADMAP.md`; still never a percentage or a single computed type.)
- The neural map is a curated taxonomy graph, not a biological neural model. Edges mean taxonomy relationships only. Unanswered nodes are neutral. Node size does not encode desire intensity.
- Use `escapeHtml()` for user-authored labels and notes. Keep keyboard and screen-reader list alternatives for the graph.
- The app currently autosaves plaintext when no vault passphrase is configured and its share links are base64-readable. Be accurate about these limitations; do not promise encryption unless actually enabled and tested.

### Required implementation workflow
1. Inspect the current relevant modules and tests before edits.
2. Implement an incremental beta path; preserve current landing/quiz/profile/Dyad behavior.
3. Add tests for beta content integrity, multi-state response storage, unanswered-vs-not-interested, graph rendering, boundary isolation and vault migration.
4. Run `python3 tests/smoke.py` and CI-equivalent checks.
5. Update `CHANGELOG.md`, `docs/ARCHITECTURE.md`, `docs/BACKLOG.md`, generated questionnaire docs and this context map as the implementation evolves.
6. Report changed files, tested flows, known gaps and the precise storage/privacy behavior.

The beta package is a provisional product draft, not a psychometrically validated assessment. Build for learning and user feedback, not premature scoring or matching.
