# Kinky Synapses — context for Claude (keep ≤ 8 KB)

Local-first adult web app "Kinky Synapses". No backend, no build, no npm deps for the app.
The app is `js/beta/`. The old scored quiz is gone: its saved data stays readable (`older-map.js`).

## The COUNCIL (use on every job)
Work through these hats; full roles in the claude.ai Project doc `claude/council.md`, work order in `claude/build-plan.md`.
- **Small fix:** Builder, UX/UI, Reviewer. **Feature:** + Mastermind, Safety, Privacy, User Advocate + any hat it touches.
- **Content:** Kink, Safety, Psychology, Researcher, Editor, Reviewer. **Sharing, money, accounts, community:** Privacy, Legal,
  Ethics, Safety, Marketing, Community, Devil's Advocate. **Review / roadmap:** all, closed by the Chair.
- **STOP hats** (Safety, Psychology, Kink, Ethics, Privacy, Legal) can pause a change: name the risk, who is hurt, the smallest
  fix; the owner decides. Order when hats disagree: safety + consent > privacy + law > wellbeing + ethics > coherence > ease > growth > speed.
- The Builder never approves its own work: the Reviewer checks the real screen. Hats are not professionals: never call
  content "reviewed" before a real person has. End the reply with one line: `Council: hats · what they changed · any STOP`.

## Token rules
- This file is the only thing to read up front. For a file's details: `grep -n "<name>" docs/CODEMAP.md`.
  Then `grep -n` the code and `Read` with offset/limit. Never read whole `js/data/*`.
- Test with `tools/test-all.sh` (parallel, one line per suite; logs in `/tmp/kink-test-*.log` — open only on failure).
  Subset: `tools/test-all.sh beta_smoke`. Unit only: `node --test tests/*.test.mjs`.
- Look at UI changes with `python3 tools/shot.py [--mob] "name=JS"` → `/tmp/s-name.png`.
- Don't paste long outputs back; pipe through `tail`/`grep`.

## Stack & conventions
- Plain HTML + ES modules. Styling = prebuilt `css/tailwind.css` (+ `css/styles.css`, look = its last part), fonts in `assets/fonts`.
  **New Tailwind classes → run `tools/build-css.sh`** and commit the CSS (CI fails if stale). Serve over HTTP.
  Version bump or new js file → `node tools/stamp.mjs` (ties all files of a release together; CI checks).
- One global `app` (`js/app.js`): state fields + mixins via `Object.assign`; methods use `this`.
  Inline handlers call `app.x()`. Views return HTML strings.
- `app.render()` redraws the view; beta pages use `app.renderBeta()` (keeps focus).
- Persist with `this.betaSave()`. Confirm with `await this.askInPage({...})`.
- Files < ~500 lines. New feature module → `js/features/x.js` or `js/beta/...`, add to `app.js`.

## Where things are
| Area | Files |
|---|---|
| Boot, shell, header, modals | `index.html`, `js/main.js`, `js/app.js` (state), `js/ui/shell.js`, `js/config.js` (version, flags) |
| Older maps (read-only) | `js/features/older-map.js`; fixture `tests/fixtures/old-vault.json` |
| **Demo tour**, tiers | `js/beta/tour.js`, `js/beta/views/tiers-view.js` |
| **Feedback, ideas, polls, desk** | `docs/FEEDBACK.md` first: `js/features/voice*.js`, `desk.html`, `supabase/`; never reads answers |
| Vault (localStorage, optional AES-GCM) | `js/features/vault.js`, `js/core/crypto.js` |
| Trust layer (0.9.1–0.9.6) | `js/features/{help,backup,front-door,quick-hide}.js`, `js/data/emergency-v1.js`, `privacy.html`, `terms.html`; tests `trust_smoke.py`, `backup.test.mjs` |
| Beta flow / actions / store | `js/beta/{flow,actions,store,content,import,conflicts}.js` |
| **Home, six moons, menu, guide** | `js/data/spaces-v1.js` (every page + tool sits in one space), `views/home-view.js`, `js/beta/brain-gl.js` (WebGL brain), `js/features/back-button.js`; test `home_smoke.py` |
| Beta views | `js/beta/views/*` (shell, question, map, data-views, wheel-radar, checklist, archetypes, negotiation), `js/beta/export-image.js` |
| **2D graph / 3D brain** | **Read `docs/modules/graph.md` first** (9 files, one line each): `js/beta/{intensity,model,map-svg,map-controller,brain3d}.js`, `views/{map-view,brain-view,map-actions,map-detail}.js` |
| Beta content (owner's) | `js/data/{questionnaire-beta-v1,checklist-beta-v1,archetypes-beta-v1}.json`, `js/data/negotiation-v1.js` |
| **Toolkit + Library** | Data `js/data/{toolkit,library}-v1.js`; `js/beta/toolkit/{store,registry,actions}.js`; views `toolkit-view.js`, `toolkit-custom.js`, `library-view.js`. Research + plan: `docs/TOOLKIT.md` |
| Examples + tutorial | `js/data/{journeys,tutorial,roots}-v1.js`; `js/beta/journeys.js`; views `journeys-view.js`, `tutorial-view.js`, `tree-view.js` |
| Demos | `js/beta/demo-profiles.js` (sub/dom/switch), `js/beta/negotiation/demos.js` (journeys load the same way: never saved) |
| Tests | `tests/*.test.mjs` (node), `tests/*_smoke.py` (Playwright) |
| 100 references | `docs/knowledge/references.json` → `node tools/gen-references.mjs` |
| Generated docs | `node tools/gen-questionnaires.mjs` → `docs/questionnaires/*` (CI fails if stale) |

## Recipes (short — full list in `docs/CODEMAP.md`)
- Beta content change → edit the JSON (stable ids), run the generator + tests.
- New beta view → `BETA_VIEW_MODES` (map-view.js) + allow-list in `map-actions.js betaMapSetMode` + render fn. Read `this.beta` only.
- New persisted field → `app.js` state + `vault.js` payload + hydrate (+ `store.js normalize*` for beta).
- Write to `betaPrivate` → first `if (!this.betaEnsurePrivateOk(() => retry())) return;`.

## Rules (fixed)
- `betaPrivate` (notebook, boundaries, checklist hard limits, saved negotiations, `toolkit`) never reaches graph models,
  views, URLs, images, feedback, archetypes or default exports. `buildBetaGraphModel` takes no private arg.
- `escapeHtml()` / `esc()` on all user text. No scores, %, percentiles, diagnosis or single computed type.
  Graph "warmth" (`intensity.js`) is view-only emphasis from the picked words: slider shows words, never numbers; never stored.
- One main answer per kink (7, `js/beta/answers.js`); experience is separate. Old clashing answers: ask, never pick. Only order = `intensity.js` warmth. Unanswered ≠ "Not for me".
- Honest storage wording: plaintext unless a passphrase is set. Private writes ask
  to encrypt first (`PRIVATE_WRITE_PROMPT` on; skipped in demos/examples; flow tests set `privatePromptEnabled=false`).
- Tiers rank own interests only: own words, no numbers, never people or consent; No and Fantasy stay outside. Text ≥ 12 px, buttons ≥ 44 px (tested).
- Never break saved vaults (schema v2, migrate in `normalize*`) or old share links (open read-only, never saved). Demos are never saved.
- Owner content changes only when he asks; otherwise flag it.

## Repo & release
- GitHub `baobab-CABOY/KINKSYN-APP` (public). `main` = live https://baobab-caboy.github.io/KINKSYN-APP/ (Pages).
- One request = one branch off `main` = one PR = one `APP_VERSION` bump. CI: `.github/workflows/ci.yml`.
- Sandbox: `gh` GraphQL blocked → `gh api` REST; push with `git -c push.negotiate=true push`.
  A draft PR can't be merged via REST: fast-forward `main` instead when the owner says merge.
- Preview = ONE claude.ai artifact, slug `fa725d93-869f-400d-8ef1-6ba9de43c37a` (https://claude.ai/artifact/XviqpoQ5B2m27467vGqSe5):
  republish it with `publish_files` from the PR branch (or `main` when no PR is open).
- Sandbox can't push tags or delete remote branches → backups are branches; the owner deletes merged branches on GitHub.
  `archive/backups` holds old branch tips and reviews.

## Finish (pick one)
- **small** (fix/wording, no file added/moved/renamed): version bump, 1–2 CHANGELOG lines, `tools/test-all.sh`,
  one phone screenshot of the change, republish preview.
- **feature**: the above + desktop screenshot, `docs/CODEMAP.md` rows, `docs/BACKLOG.md`, this file (≤ 8 KB),
  Project overview doc (versions, PRs, decisions).
- CHANGELOG keeps the last 3 releases, ≤ ~6 lines each; move older ones to `docs/history/CHANGELOG-older.md`.

## More docs (read only when needed)
`docs/ARCHITECTURE.md` (data shapes, vault, share format, beta internals) · `docs/ROADMAP.md` · `docs/BACKLOG.md` ·
`docs/beta/*` (owner specs) · `CHANGELOG.md` · `docs/history/*`.
