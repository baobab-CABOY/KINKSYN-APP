# KINKSYS / KINKSYN — Roadmap

Living list of what comes next. Status: **done** · **beta** (shipped, needs feedback) · **next** · **later** · **idea**.
**Order of work since 2026-12-23:** Trust → One app → Connected + reviewable → Together → Open the doors (1.0); steps are in the
claude.ai Project doc `claude/build-plan.md`. This table lists features only.
Small fixes live in [`BACKLOG.md`](BACKLOG.md); history in [`../CHANGELOG.md`](../CHANGELOG.md).

| Area | Item | Status |
|---|---|---|
| Questionnaires | Snapshot (9 steps), modular Deep Map (9 modules) | beta (0.3.0) |
| Questionnaires | Traditional checklist — 122 specific acts, private hard-limit column | beta (0.4.0) — content needs review |
| Views | 2D graph, 3D brain, Wheel, Grid, List, Reference | beta (0.4.0) |
| Views | **Wheel restyled** after community "feeling wheel" layouts (two rings, radial labels) | beta (0.4.1) |
| Views | **Radargram** — one spoke per checklist answer (after the classic "BDSM radargram") | beta (0.4.1) |
| Together | **Negotiate** — short/long two-person scene negotiation, fun/grey/danger zones, play examples, 3 demos | beta (0.5.0) — content needs review |
| Together | Negotiation on two devices (each answers privately, then reveal) — needs an E2EE design | idea |
| Discovery | **Archetypes — "find yours"** (spec below) — opt-in suggestions, 25 draft archetypes | beta (night build) — wording needs community review |
| Views | Own "how it feels" wheel: emotions people look for in a scene, in original wording | idea |
| Views | Save wheel / radargram as an image, with a sensitive-content warning before saving | beta (night build) |
| Checklist | Per-item notes, giving vs receiving split spokes on the radargram, printable checklist, copy my list | beta (night build) |
| Sharing | Partner comparison for the beta model — only after a separate consent + privacy design (Negotiate is the first, in-person, consent-gated use: see ARCHITECTURE) | later |
| Content | Reviewed definitions for all 36 concepts; owner review of provisional option lists | next |
| Privacy | Prompt for a vault passphrase before writing private notes | next |
| Toolkit | **Scene cycle toolkit** — 20 private tools from meeting to aftercare, all cross-linked (`docs/TOOLKIT.md`) | beta (0.8.0) — content needs review |
| Learn | **Library** — 55 sourced articles (research, practices, safety, community) | beta (0.8.0 / 0.9.0) — needs educator review |
| Views | **Tree view** (trunk = desire, 12 why-roots) — rebuilt | beta (0.9.0) |
| Learn | **Example journeys** (10 fictional people) + **Tutorial** (16 chapters) | beta (0.9.0) |

---

## Archetypes — "find yours" (beta, night build)

> **Implemented** in `js/data/archetypes-beta-v1.json`, `js/beta/archetypes.js`, `js/beta/views/archetypes-view.js`.
> Owner decision on Q2: suggestions are **opt-in** (`beta.archetypeSettings.suggest`, off by default).
> Still open: Q1 (final list / community wording review), Q3 (classic graph), the optional archetype ring on the wheel.
> Brat / Brat tamer have no suggestion rules (no answer maps to them cleanly) — library only.

**Goal:** help people find community words that may fit them (e.g. *rigger*, *brat*, *service submissive*,
*switch*), learn what each means, and keep the ones that feel right — as self-description, never as a verdict.

### How it reconciles with the beta rules
The beta brief rules out *computed* archetypes, global scores and diagnoses. Archetypes therefore work as
**self-identification with transparent suggestions**:

1. **Browse** — an archetype library anyone can read (definition, what it often involves, common pairings,
   common misconceptions, consent/safety notes, learning resources). No answers needed.
2. **Suggestions with reasons** — from the user's own answers the app may list "archetypes you might relate to",
   each with the exact answers that triggered it ("because you marked *Bondage and restraint* as *Appealing* with
   *Doing / giving*"). Rule-based, documented, no hidden weights.
3. **You decide** — for each archetype: *This is me* · *Maybe* · *Not me* (or ignore). Only "This is me / Maybe"
   ever show anywhere. Several can be chosen; switching and changing over time is normal.
4. **Never**: a percentage, a ranking, a single "your type is…", inference of consent, or use in matching/Dyad
   (any partner use needs its own consent design first).

### Data
- Content: `js/data/archetypes-beta-v1.json` (versioned, reviewable like the checklist):
  `{ id, label, aka[], definition, often_involves: [concept ids], directions: [direction ids], pairs_with: [archetype ids],
  misconceptions[], safety_notes[], resources[], suggestion_rules: [{ concept_id, states_any[], directions_any[] }] }`.
- Storage: `beta.archetypes = { ARC_RIGGER: { choice: 'me'|'maybe'|'not_me', updated_at } }` — vault migration via
  `normalizeBeta` (empty default), included in export, deleted with beta answers.
- Suggestions are computed on the fly from `beta.responses` / `beta.checklist` only (never `betaPrivate`).

### Candidate library (draft, needs community review)
Dominant · submissive · Switch · Top · bottom · Sadist · Masochist · Rigger · Rope bottom ("rope bunny") ·
Brat · Brat tamer · Service submissive · Owner / Master / Mistress & slave (M/s, adults, negotiated) ·
Caregiver & little (adults only) · Handler & pet · Primal (predator / prey) · Voyeur · Exhibitionist ·
Fetishist (leather, latex, …) · Edge player · Sensualist · Kink-curious / Explorer.
Wording should come from community sources and be checked for respectful, current usage.

### UI
- New beta tab **Archetypes**: library (search, filter by area), each card with "This is me / Maybe / Not me".
- "Suggested for you" strip with the reasons shown inline and a *Why?* link to the exact answers.
- Views: chosen archetypes as small badges in the detail panel of related concepts; optional archetype ring on the
  wheel (outside the concepts), never sized or ordered by "fit".

### Tests to add
Content integrity (ids, concept/direction refs), suggestion rules are explainable and deterministic, "Not me" never
renders outside the library, no percentages anywhere, nothing read from `betaPrivate`, vault migration.

### Open questions for the owner
1. Final archetype list and wording (community review?).
2. Should suggestions be on by default, or opt-in ("Suggest archetypes from my answers")?
3. Show archetypes on the classic graph too, or keep them beta-only?

---

## Borrowed from competitors (review 2026-12-17)

Source: competitor review of 47 tools — details in [`research/COMPETITORS.md`](research/COMPETITORS.md), live tracker
sheet https://claude.ai/artifact/79QDG8YxAPRQf7adHWS7EZ (tab *Features to borrow*). Each idea is rewritten to keep the
fixed rules: no scores, %, points or streak counts; `betaPrivate` never shared; honest storage wording; one device until
an E2EE design exists.

| Area | Item (borrowed from) | KINKSYS way | Effort | Status |
|---|---|---|---|---|
| Together | **In-person QR reveal** (Kinkly, KinkCheck, KIT, Desires) | Each phone shows a QR, the other scans; mutual answers computed on the phone; hard limits + private notes never in the QR; warn that a QR holds answers | M | next |
| Dynamic | **Ritual & agreement tracker** (Obedience, Kneel, SubTasks, UNION) | Rituals come from *Dynamic agreement*; private tick log + notes; Pause and Fresh start; no points, streak counts or auto-punishments | M | next |
| Dynamic | **Agreement versions + "we both read it"** (Kneel contracts) | Versions of *Dynamic agreement*, show changes, "read together on <date>" (not a legal signature) | S | next |
| Together | **Partner cards** (SceneSync partner profiles) | Private per-partner record (pronouns, their limits, safewords, aftercare, notes) that pre-fills *Scene plan* | M | next |
| Reflect | **Mood check-ins at 4 moments** (SceneSync, Kneel, UNION) | In *Scene debrief*: during, aftercare, next day, now — words, no 1–10 rating | S | next |
| Care | **Calendar reminders (.ics)** (Kneel next-day check-in) | Download .ics for next-day check-in, drop watch, limits review, agreement review | S | next |
| Privacy | **Encrypted backup file** (KinkCheck) | Export vault as a passphrase-encrypted file; import on another device | S | next |
| Privacy | **Quick hide + auto-lock** (Kneel, Kinkly) | One tap to a neutral screen; lock vault after idle | S | next |
| Questionnaires | **Quick start < 5 min** (KinkCheck, Secret Desires, Comparekink) | Short first pass, then suggest Deep Map modules; map shows at once | M | next |
| Checklist | **Card mode** (Kneel Kink Match, Secret Desires, Spicer) | Same 122 acts and states, one card at a time, by deck | S | next |
| Learn | **A–Z glossary** (KinkCodex, Kinktionary, Cuffplay) | Built from 36 concepts, 122 acts and the library, with related terms + safety notes | S | next |
| Sharing | **Playbook card** (KinkBase, KinkCheck share card) | Pick fields; readable-link warning; never private items | M | later |
| Sharing | **Profile writer** (Cuffplay) | Template text from your answers, you edit; nothing sent | S | later |
| Learn | **Try-it ladder** (kinkSyncAI tiers, KNKI sensate focus) | Small steps talk → fantasy → light try per act, tied to Skill path + Risk lens | M | later |
| Prepare | **Scene plan versions** (SceneSync) | Keep earlier versions with their debrief link | S | later |
| Learn | **Prompt of the week** (Whyzper, Lovewick, Paired) | One reflection prompt a week from the library; no streaks | S | later |
| Learn | **Red-flag scenarios** (KinkMatch.app) | Short scenarios + explanations linked to *Green & red flags*; no score | S | later |
| App | **French version** (Kinkly ships 10 languages) | UI first, content after review | L | later |
| Together | Optional AI feedback (SceneSync, kinkSyncAI) | Only off by default, bring-your-own-key, clear wording | L | idea |

**Not doing:** silent "in the mood" signal (needs a server: LoveSync, Couplewink); points, photo proof, punishments,
scores or compatibility % (Obedience, UNION, BDSMtest, kinkSyncAI).
