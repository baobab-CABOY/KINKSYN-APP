# Code map (detailed)

<!-- Moved out of CLAUDE.md to keep the always-loaded context small. Grep this file for a name
     (`grep -n "negotiation" docs/CODEMAP.md`) instead of reading it whole. Update the row when a file changes. -->

## Files (lines ≈)
| File | What lives there |
|---|---|
| `css/tailwind.css` (generated) | Prebuilt Tailwind (from `css/tailwind.in.css` + `tools/tailwind.config.js`, fonts `@font-face` → `assets/fonts/*.woff2`, OFL). Rebuild: `tools/build-css.sh` |
| `tools/stamp.mjs` | Version stamps in index.html (import map + `?v=`); `--strip` prints the page without them (for the preview) |
| `tools/test-all.sh` / `tools/shot.py` / `tools/build-css.sh` | Quiet parallel test runner / styled screenshots / CSS build (pinned tailwindcss 3.4.19) |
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
| `js/data/spaces-v1.js` | `SPACES`: the six moons, their tools, guide text; `spaceOfTool`, `SPACE_OF_ROUTE`, `SPACE_OF_PHASE` |
| `js/beta/views/home-view.js` | `renderBetaHome`, guide (`homeGuideGo`), `renderBetaSpace`, `renderBetaNav`, `moonSvg` |
| `js/beta/brain-gl.js` | Home brain in plain WebGL: `brainTints` (pure), `mountBrain`, `toggleBrain` |
| `js/features/back-button.js` | Back/Forward inside the app (`rememberScreen`, `initBackButton`); screens stay in memory only |
| `js/beta/answers.js` | The 7 main answers (`MAIN_ANSWERS`, `ANSWER_LOOK` colours/signs), safe settling of old multi-answers (`settleStates`), `needsChoice`, `toggleExclusive` |
| `js/beta/field-options.js` (91) | PROVISIONAL option lists (time/experience/enjoyment/conditions/boundary status), `DOMAIN_COLORS`, `STATE_CUES`, conflict rules |
| `js/beta/store.js` (168) | Pure: `defaultBeta/defaultBetaPrivate`, `normalizeBeta*` (vault migration), `toggleListValue`, `setRecordField`, `clearRecord`, `toggleDomainState`, `findStateConflicts`, `hasBetaData`, `buildBetaExport`, checklist setters incl. `setChecklistNote` |
| `js/beta/model.js` (~205) | Pure: `buildBetaGraphModel(content, beta)` (no private arg by design), `visibleNodeIds`, `searchMatches`, `computeLayout` (2D radial: areas inner ring, concepts outer ring, `RADIAL`), `compute3DLayout` + `project3D` (3D brain) |
| `js/beta/map-svg.js` (~150) | SVG string builders: `renderNodeSvg` (state cues; `warmth` → gradient glow; `radial:true` = radial labels), `renderRadialEdgesSvg` (width/opacity by warmth), `radialBackdrop/Core`, `legendIcon`, `SVG_DEFS` |
| `js/beta/intensity.js` | Pure: warmth (view-only emphasis from picked words), slider steps, `graphVisible` (areas-first), `hubWarmth`. See `docs/modules/graph.md` |
| `js/beta/views/brain-view.js` | `renderBeta3D` + `betaBrain(action)` |
| `js/beta/views/map-actions.js` | Map interactions: `betaSelectNode` (areas-first open/close + glide), filters, `betaMapAllBranches`, `betaMapWarmth`, search |
| `js/beta/brain3d.js` (~190) | 3D brain view engine: `attachBrain3D` (rAF only while spinning, else redraw per interaction via `app.beta3dKick`; pauses when hidden; cached attribute writes; depth sort frozen while a node has focus), `defaultRotation`. State in `app.betaMap.rot` |
| `js/beta/map-controller.js` (~170) | 2D pan/zoom/pinch (relative deltas, rAF), `fitView`, `zoomAt`, `applyView`, `wheelFactor`, `glideTo`, `centerOn`. See `docs/modules/graph.md` |
| `js/beta/flow.js` (~270) | Mixin `betaFlowMethods`: `openBeta` (locked-vault + 18+ gate), `betaGo`, `renderBeta` (focus restore by id / `data-focus-key` / onclick), `betaEnsurePrivateOk(next)` (passphrase prompt before private writes), `betaHasAnyAnswers`, SNAP_08 routing in `betaSnapFinish`, `betaSave`, Snapshot nav, generic answer handlers (`betaToggleOption/PickOption/SetText`), notebook open |
| `js/beta/actions.js` (~200) | Mixin `betaActionMethods`: concept edits, private boundaries, export, import (`betaImportText/File`, `betaApplyImport`), `betaDeleteAll` (async, race-safe), `resetBetaViewState`. Map interactions → `views/map-actions.js` |
| `js/beta/import.js` | Pure: `parseBetaImport` (validate/sanitize an export), `applyBetaImport` (merge/replace; private only on opt-in) |
| `js/beta/conflicts.js` | Pure: `checklistConflicts(beta, betaPrivate)` → Yes/Maybe + private hard limit ids (private column only) |
| `js/beta/views/shell-view.js` (136) | `renderBetaView` dispatcher, nav, gate, beta home, "Your data" page, `betaStorageText` (honest storage wording) |
| `js/beta/views/question-view.js` (213) | Question renderer, Snapshot steps + review, Deep Map hub/modules, concept inventory (module B), notebook gate (module H) |
| `js/beta/views/concept-editor.js` | `renderBetaConceptEditor(cid, {context})` — `context:'map'` shows no boundary controls |
| `js/beta/views/map-detail.js` (~90) | `renderBetaMapDetail`, `renderBetaChecklistSummary`, `renderBetaLegend` (spread into `betaMapView`) |
| `js/beta/views/map-view.js` (~230) | "Views" page: `BETA_VIEW_MODES` switcher (graph/brain/wheel/radar/grid/list/reference), `renderBetaMapMain`, `betaGraphModel`, `renderBetaGraphControls` (Show slider + Areas first), filters, 2D SVG, list, detail panel (+ `renderBetaChecklistSummary`), legend, `betaZoom` |
| `js/beta/views/data-views.js` | `renderBetaGrid` (tiles; kinks or acts via `betaMap.gridSource`), `renderBetaReference` |
| `js/beta/views/wheel-radar.js` | Shim: assembles `betaWheelRadarView` from `wheel-view.js` (wheel) + `radar-view.js` (radargram) + export-image; re-exports pure helpers from `wheel-radar-shared.js` (geometry, `wheelKind`, `radarLength`, `conceptRadarAnswer`, `directionRoles`, `splitWedges`, `roleSides`, `radarAreaMode`). Old row: | `renderBetaWheel` (two-ring "feeling wheel" style, optional checklist ring, area zoom `betaWheelZoom`), `renderBetaRadar` (source `betaMap.radarSource` 'answers' = one spoke per concept via `conceptRadarAnswer`, or 'checklist' = one per act; `radarSplit` half-wedges; `radarArea` one area at a time + `betaRadarArea`), pure `wheelKind`, `radarLength`, `splitWedges`, `roleSides`, `radarAreaMode`. Spreads in `betaExportImageMethods` |
| `js/beta/export-image.js` | Wheel/radar PNG export: warning step (`betaExportUi`), pure `sanitizeSvgMarkup` / `buildExportSvg` / `exportFileName`, canvas rasterise, download or in-page "Open image" |
| `js/beta/checklist-text.js` | Pure: `buildChecklistCopyText` (Yes/Maybe/Fantasy lists), `buildChecklistPrintModel`; take an `exclude` list of hard-limit ids |
| `js/beta/views/checklist-view.js` (~260) | Traditional checklist page + actions: `renderBetaChecklist`, `betaChecklistChoice/Role/Limit/Set/Group/Note`, copy panel (`betaChecklistCopy`), print view (`betaChecklistPrint`), `betaOpenChecklist(conceptId)`. UI state `app.betaChecklistUi` |
| `js/beta/views/ui-kit.js` | `chip` (aria-pressed), `button`, `card`, `sectionTitle`, `esc`, `focusKeyAttr` (`data-focus-key`, default = onclick) |
| `js/data/negotiation-v1.js` (~310) | PROVISIONAL negotiation content: `NEGOTIATION_QUESTIONS` (short/long, `who: pair|shared`, option `flag`s, `when` follow-ups), `STARTER_ITEMS`, `CARD_LIMITS/HEALTH/STATE` (flash-card wording), `LIMIT_EFFECTS`/`HEALTH_EFFECTS` cross-checks, `SAFETY_NOTES`, `SAFER_SWAPS`, `PLAY_EXAMPLES` (per concept: fun/gentle/safer), `ZONE_INFO` |
| `js/beta/negotiation/engine.js` (~340) | Pure: `newNegotiation`, `buildSteps` (version + dynamic follow-ups/safety step), `activityItems` + `preZone` (checklist targeting), `classifyItem` (fun/grey/danger + reasons), `sceneFlags`, `buildSummary`, `playIdeas`, `summaryText`, `parsePartnerChecklist`, `savedRecord` |
| `js/beta/negotiation/demos.js` | `NEGOTIATION_DEMOS` — 3 synthetic pre-answered negotiations (short no-checklist, long with both checklists, long mismatched) |
| `js/beta/negotiation/actions.js` | Mixin `negotiationMethods`: draft/start/import, `negoPick/Toggle/Text/Act/Safety`, step nav, copy, consented save → `betaPrivate.negotiations`, open/delete saved |
| `js/beta/negotiation/cards.js` (~110) | Pure flash cards: `flashCards`/`flashCard` (per person: stop, never, careful, loves, aftercare; max 6 lines each), `cardText`, `shortLabel`, `stopLine` |
| `js/beta/views/negotiation-cards.js` | `renderNegoCards` (panel on steps + summary), `renderNegoCardFull` (scene mode overlay), `negoToggleCards`, `negoCardFull`, `negoCopyCards` |
| `js/beta/views/negotiation-view.js` (~255) | `renderBetaNegotiate` (route `negotiate`): start page, setup, pair/shared questions, activities, safety, summary (zones, flags, play examples, agreements) |
| `tests/negotiation.test.mjs` / `tests/negotiation_smoke.py` | Engine unit tests (9) / Playwright flow, privacy, save, demos, mobile (36 checks) |
| `tests/beta.test.mjs` | Node unit tests (content integrity, store, migration, model, isolation, export) — `node --test tests/*.test.mjs` |
| `tests/beta_smoke.py` | Playwright beta flows, privacy isolation, vault migration (plain + encrypted), mobile tap — 46 checks |
| `tests/beta_views_smoke.py` | Playwright: checklist (+notes, copy list, print), 3D brain (idle loop, focus), wheel (+zoom), radargram (+split, phone areas), grid, reference, image export, private-limit isolation — 110 checks |
| `tests/views.test.mjs` | Node unit tests for workstream C pure helpers (notes, copy/print builders, split geometry, export sanitising) |
| `js/data/archetypes-beta-v1.json` | Archetypes "find yours" content (25 draft archetypes, `ARC_*`): definition, aka, often_involves concepts, pairs_with, misconceptions, safety_notes, resources, `suggestion_rules` |
| `js/beta/archetypes.js` | Pure: `validateArchetypes`, `suggestArchetypes(content, archetypes, beta)` (opt-in, reasons, no scores), `setArchetypeChoice`, `chosenArchetypes`, `archetypeAreas` |
| `js/beta/views/archetypes-view.js` | Mixin `betaArchetypesView`: `renderBetaArchetypes` (summary, suggestions + Why?, library), `renderBetaArchetypeBadges(conceptId)` (map detail), actions `betaArchetypeChoice/ToggleSuggest/Search/Area/Open/Why/Show/OpenConcept`. UI state `app.betaArchetypeUi` |
| `tests/archetypes.test.mjs` / `tests/archetypes_smoke.py` | Archetypes: content refs, deterministic explained suggestions, opt-in, betaPrivate isolation, migration, export; browser flow, "Not me" isolation, no %, reload, mobile — 38 checks |
| `js/beta/demo-profiles.js` | Pure (tiers L/Y/E/M/F/N/U per concept; ~3 "love it" each so maps are half lit): `DEMO_KINDS`, `buildDemoProfile(content, kind)` → fully answered `{beta, betaPrivate}` for sub / dom / switch. Loaded via `betaOpenDemo/betaLoadDemo/betaExitDemo` (flow.js); real answers wait in `app.betaDemo.stash` and `vault.js` writes the stash, never the demo |
| `tests/demo.test.mjs` / `tests/demo_views_smoke.py` | Demos complete + valid + never saved; questionnaire radar, checklist grid, wheel lighting, radial 2D graph, SNAP_03 labels, landing copy — 31 checks |
| `tests/hardening.test.mjs` | Node: import validation (hostile JSON), chunked base64 + >200 KB crypto round trip, checklist conflicts |
| `js/data/library-v1.js` / `library-v2.js` | PROVISIONAL articles `LIB_*` (24 + 31; area, summary, points, myths, tools, concepts, items, related, https sources). Merged in `registry.js` (`LIBRARY`, `LIBRARY_AREAS`). Readable copy `docs/questionnaires/library.md` |
| `js/data/roots-v1.js` | 12 "why" roots `ROOT_*` (line, examples, research, articles, Scholar search links, concepts) + `rootsForConcept` |
| `js/beta/tree.js` / `js/beta/views/tree-view.js` | Pure tree layout (`computeTreeLayout`, `litRoots`, `leafWarmth`) / Views → Tree (`renderBetaTree`, panel, `betaTreeSelect`, `betaTreeWarmth`; state `betaMap.treeSel`). Roots never coloured by answers |
| `js/data/journeys-v1.js` / `js/beta/journeys.js` | 10 fictional journeys (base demo + overrides, toolkit, story steps) + `JOURNEY_NEGOTIATIONS` / `buildJourneyProfile`, `stepAction` |
| `js/beta/views/journeys-view.js` | Route `journeys`: list, story page, `journeyLoad` (demo stash, never saved), `journeyOpenTool` (opens latest entry), `journeyOpenNegotiation`, `renderJourneyBar` |
| `js/data/tutorial-v1.js` / `js/beta/views/tutorial-view.js` | 16 chapters (body, try buttons, example) / route `tutorial`, progress in `beta.tutorial.done` (written to the real profile even inside an example), home nudge |
| `tests/tree.test.mjs` / `tests/journeys.test.mjs` / `tests/journeys_smoke.py` | Roots + layout + journal / journeys + tutorial integrity / browser: all 10 journeys step by step, never saved, tree, root note privacy, tutorial, encryption prompt, mobile |
| `js/data/toolkit-v1.js` | PROVISIONAL `PHASES` (7, scene cycle, incl. existing pages), `TOOLS` (20 `TL_*`: kind card/log/custom, typed `fields`, option `note`s), `KIT_ITEMS`, `RISK_NOTES` (per concept), `SCRIPTS`, `BODY_ZONES`, `ZONE_STATES`. Readable copy `docs/questionnaires/toolkit-v1.md` |
| `js/features/front-door.js` | App-wide 18+ screen (`adultConfirmed`, `confirmAdult`, `renderFrontDoor`); date in `ks_device_prefs.adultAt` |
| `privacy.html`, `terms.html` | Legal drafts, open before 18+. "to complete" parts need the owner and a lawyer |
| `js/features/quick-hide.js` | `quickHide`, `quickHideBack`, `idleCheck` / `lockDue` (auto-lock), curtain in background; flag `ks_hidden` (sessionStorage) |
| `js/features/backup.js` | Backup file (`backupSave`, `backupCheck`, `parseBackup`), reminder pop-up (`maybeBackupPopup`, `backupDue`, dates in `ks_device_prefs`), `askWipe`, `protectStorage` |
| `js/features/help.js` | Help window (`openHelp`, `HELP_LINES`, `HELP_CHECKED`): no personal data, works before 18+ and when locked |
| `js/data/emergency-v1.js` | `EMERGENCY` cards (steps + sources), `EMERGENCY_CHECKED` date, `EMERGENCY_STATUS`. Re-open the source and update the date when a step changes |
| `js/beta/toolkit/store.js` | Pure: `defaultToolkit`, `normalizeToolkit` (migration + import sanitiser), `cleanValue`, `setCardField`, `applyField` (drafts), `saveLogEntry`/`deleteLogEntry`, `cycleZone`, `toggleSkillStep`, `markReviewed`, `mergeToolkit`, `toolkitCount` |
| `js/beta/toolkit/registry.js` | Pure cross-links: `validateRegistry`, `articlesForConcept/Item/Tool`, `toolsForArticle`, `articleBacklinks`, `notesFor`, `suggestedItems`, `negotiationItems`, `planItems`, `kitFor`, `riskFor`, `skillItems`, `limitsReview`, `searchAll`, `recordText` |
| `js/beta/toolkit/actions.js` | Mixin: `tkOpen/tkHome/tkOpenRisk/tkPlanFromNegotiation`, card writes `tkPick/tkText` (via `tkWrite` → `betaEnsurePrivateOk`), log drafts `tkDraft*`/`tkSaveEntry`/`tkEditEntry`/`tkDeleteEntry`, custom `tkZone/tkKit*/tkSkill/tkReviewed/tkSearch`, copy `tkCopy*`, library `libOpen/libArea/libSearch`. UI state `app.tkUi`, `app.libUi` |
| `js/beta/views/toolkit-view.js` | Route `toolkit`: `renderTkHub` (phases), `renderTkHeader`, generic `renderTkField`/`renderTkCard`/`renderTkLog`/`renderTkEntry`, plan extras (kit + risks), signals full screen, encryption nudge on sensitive tools; exports `pill`, `linkBtn` |
| `js/beta/views/toolkit-custom.js` | Custom tools: search, risk lens, skill path, body map (SVG + list), words to say, kit, emergency, limits review |
| `js/beta/views/library-view.js` | Route `library`: index (areas, search), article page (tools, map concepts, acts, related, sources); `renderLibConceptLinks` (map detail) |
| `tests/toolkit.test.mjs` / `tests/toolkit_smoke.py` | Registry integrity, store/normalize, privacy, import, search, plan/limits (16) / browser: all 20 tools, flows, cross-links, privacy, reload, delete, SNAP_08, demo, mobile (38) |
| `tests/hardening_smoke.py` | Playwright: delete race, demo guard, modals, viewport, vault modal, share links, focus, private-write prompt, import, SNAP_08 |


## Recipes (full)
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
- **Example journey** → add to `JOURNEYS` (base, concepts, checklist, archetypes, limits, toolkit, story `go`); pairs share an entry in `JOURNEY_NEGOTIATIONS`. `node --test tests/journeys.test.mjs` checks every step target.
- **Tutorial chapter** → `TUTORIAL` in `js/data/tutorial-v1.js` (try actions = `app.…` with ids only), then the generator.
- **Toolkit tool** → add to `TOOLS` in `js/data/toolkit-v1.js` (card/log tools render from `fields`; a custom one needs a branch in `toolkit-custom.js renderTkCustom`). Articles: `LIBRARY` in `library-v1.js`. Run `node tools/gen-questionnaires.mjs` + `node --test tests/toolkit.test.mjs` (`validateRegistry` checks every link).
- **Beta privacy rule** → anything from `app.betaPrivate` must never reach `buildBetaGraphModel`, map/list DOM, share links, PNG or Dyad. `beta_smoke.py` checks this with marker strings.

