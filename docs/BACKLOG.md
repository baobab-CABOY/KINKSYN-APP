# Backlog

Known issues and ideas. Tag: **[bug]**, **[privacy]**, **[content]**, **[ux]**, **[tech]**. Remove when done (log in CHANGELOG).

## Privacy & safety (do first)
- **[content]** `privacy.html` / `terms.html` are drafts: operator, contact and applicable law missing; needs a lawyer.
- **[content]** Emergency cards (`js/data/emergency-v1.js`) need a clinician's review; re-open sources at least yearly.
- **[privacy]** Autosave writes the profile + journal to localStorage **unencrypted** whenever no passphrase is set
  (after every quiz/edit). Options: no autosave until the user opts in, or prompt for a passphrase on first save.
  (Beta private notes now prompt before the first write — night build; classic autosave unchanged.)
- **[content]** Resource lists (books, guides, videos) need fact-checking before release. Several titles/authors look
  invented or misattributed (e.g. some "Loving BDSM", "OMGYes", "Evie Lupine" items, "The Heart of Dominance").

## Toolkit + Library (0.8.0) — see docs/TOOLKIT.md §6
- **[content]** Toolkit + library wording, facts, sources, kit rules, risk notes, scripts and emergency steps are
  provisional → owner + educator review (readable copies in `docs/questionnaires/{library,toolkit}-v1.md`).
- **[content]** 0.9.0 additions also provisional: 31 articles, 12 roots, 10 journeys, 16 tutorial chapters
  (`docs/questionnaires/{library,tutorial-journeys-roots}.md`). Age-role article kept deliberately short.
- **[content]** Classic insight-panel resources may be invented — replace with library links.
- **[ux]** Tools hub is long on phones; consider collapsing phases. Body map figure is schematic.
- **[ux]** Two-device tools (shared plan, partner's body map) need the E2EE design first.
- **[ux]** Tree: leaf labels only on selection; dense on phones (List view stays the accessible alternative).
- **[ux]** Nav bar has 12 entries; consider grouping (Learn / Together / Views / Help).

## Bugs
- **[bug]** `loadSavedPartner` / presets don't persist which partner is active across reloads.
- **[bug]** Unlocking the vault replaces a classic result computed while locked, without asking (review #12).
- **[bug]** One-pager PNG footer line may overflow 1200 px width (unverified visually).


## Tech
- **[tech]** Owner, on GitHub: delete merged branches `night-build`, `chore/slim-context`, `feat/negotiation-module`, `feat/nego-flashcards`, `feat/nego-flashcards-v2`, `backup/feat-nego-flashcards` (all kept in `archive/backups`; sandbox cannot delete).
- **[tech]** Split big files when next touched: `views/insight-panel.js`, `beta/views/negotiation-view.js`, `beta/negotiation/engine.js`, `features/vault.js`.
- **[tech]** Demo answers live in `quiz.js`; could move to `js/data/presets.js`.
- **[tech]** Inline `onclick="app.…"` handlers; fine for now, consider event delegation if views grow.

## Ideas (from charter / roadmap)
- Polycule maps (3+ profiles), E2EE negotiation rooms, printable protocol decks (Sanctuary Pass).
- Snapshot diff view ("time-lapse" comparison) — snapshots are stored but not compared yet.

## Beta questionnaire + map (0.3.0-beta implemented)
Done: Snapshot, modular Deep Map (skip/resume/edit, reuses Snapshot), versioned storage + migration (plain and
encrypted), 11-domain / 36-concept SVG map with multi-state cues, list alternative, search, filters, collapse,
private notebook isolation, export/delete, beta tests (unit + browser).

Done in 0.4.0-beta: traditional checklist (122 provisional items, private hard-limit column), 3D brain view,
wheel, grid and reference views.

Roadmap (bigger features, incl. **Archetypes — find yours**): see [`ROADMAP.md`](ROADMAP.md).

Still open:
- [ ] [content] **Negotiation content is provisional** (`js/data/negotiation-v1.js`): question wording, limit/health
  cross-checks, safety notes, play examples and safer swaps need owner + educator review. No generated readable copy yet.
- [ ] [negotiate] Flash cards: no PNG/lock-screen export yet (would need the sensitive-image warning from the roadmap).
- [ ] [negotiate] Pair answers are visible to both while answering (same screen). Consider a "cover my column" mode
  for answers someone wants to give before seeing the other's.
- [ ] [content] **Checklist items are a provisional draft** (`js/data/checklist-beta-v1.json`): wording, coverage,
  risk levels and grouping need owner + community review. Age-role concept intentionally has no items.
- [x] Reference images provided (BDSM radargram, emotional S/M feeling wheel) → Radargram view added, Wheel restyled
  (0.4.1). The reference images are third-party works and are intentionally **not** stored in the public repo; the
  feeling wheel's word list was not copied.
- [x] [ux] Radargram density on phones → one area at a time + item list, giving/receiving split (night build).
- [ ] [ux] 3D view: dense centre at small sizes; consider "focus area" mode, label collision handling, and a
  reduced-detail mode for low-end phones. Usability-test whether people understand it is not anatomy.
- [x] [ux] Wheel tap-to-zoom on an area (night build). Full-wheel labels are still small on phones.
- [x] [ux] Checklist: per-item notes, "copy my yes/maybe list", printable checklist (night build). Partner comparison
  still only after a separate consent/privacy design (not in beta). Owner question: should notes be private (`betaPrivate`)?
- [ ] [content] **Provisional field options** in `js/beta/field-options.js` (time context, experience, enjoyment,
  conditions, boundary statuses) were not defined in the content JSON — owner review needed; consider moving into the JSON.
- [x] [content] All 36 concept descriptions written (0.6.0-beta, status `beta_reviewed_copy`) — still worth a community read.
- [ ] [content] Renamed inline options change the stored value (inline options are stored as their text). Old answers still display; consider stable option ids in the JSON.
- [x] [ux] A negotiation saved in a demo is dropped with the demo (by design; warning since 0.11.0).
- [ ] [ux] Demo profiles are one-click and unsaved; consider a "copy demo into my answers" only if owners ask (risk of mixing).
- [ ] [content] No curated `related_to` edges in the JSON yet (renderer supports `related_ids`).
- [ ] [privacy] Consider requiring or strongly prompting a passphrase before writing the private notebook (today it
  follows the vault setting and is plaintext without one; the UI says so).
- [x] [privacy] Wheel / radargram image export with a sensitive-content warning first (spec §8, night build). The 2D
  graph and 3D views have no image export yet.
- [ ] [ux] 3D view still re-orders nodes (Tab order changes) between focus sessions; a fixed focus order separate from
  paint order would be cleaner.
- [x] [privacy] Passphrase prompt before the first private write (notebook, concept boundary) — night build. The
  checklist hard-limit action (`checklist-view.js`) must call `betaEnsurePrivateOk` too (merge step).
- [ ] [privacy] Map screenshots/exports: no beta map image export exists; if added, warn about sensitive content (spec §8).
- [ ] [ux] Usability-test question wording, the multi-state legend, graph comprehension and phone interaction.
- [ ] [graph] Legend doesn't yet explain glow/path strength; detail panel "Collapse area" overlaps with Areas first.
- [x] [ux] Snapshot SNAP_08 ("what next") routes the finish button; since 0.8.0 "Prepare a conversation" → Toolkit
  (talk phase) and "Explore community" → Library community article.
- [x] [ux] JSON import (restore an export) — night build. Whole-vault file backup (classic + beta) still open.
- [x] [ux] Map: refit on window resize; labels at far zoom are hidden for unanswered concepts only.
- [ ] [tech] Classic quiz while the vault is locked now shows "unlock to save" instead of overwriting the vault — the
  result isn't saved until unlocked; consider prompting unlock before starting the classic quiz too.
- [ ] [content] Review beta taxonomy and prompts with community members before production claims.
- [x] [ux] Moon home, guide, short menu, Back button, radar labels, map refit (0.11.0).
- [ ] [brand] Logo: owner picks one of 5 (https://claude.ai/artifact/TaoXSmficw38ApZKpZdYuZ), then replace assets/logo + icons.
- [ ] [tech] Remove the classic quiz code (kept on archive/before-simple-flow); keep old maps, journal and share links readable.
