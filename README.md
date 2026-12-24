# Kinky Synapses (formerly KINKSYS, KINKSYN) · Map your kinks

Local-first web app for adults to map *why* they desire what they desire: a 10- or 24-scenario quiz becomes an
interactive 18-node neural graph (7 psychological drivers, 10 erotic pathways) with Receiving / Giving / Overlay
lenses, a local vault (optional AES-256 passphrase), snapshots, a reflection journal, a PNG one-pager and
partner "Dyad Synthesis" through share links. No server, no accounts, no build step.

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
(ES modules don't load from `file://`.)

## Test
```bash
pip install playwright && playwright install chromium   # once
python3 tests/smoke.py
```

## Layout
See [`CLAUDE.md`](CLAUDE.md) for the file map, [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for data model and
scoring, [`docs/BACKLOG.md`](docs/BACKLOG.md) for known issues, [`CHANGELOG.md`](CHANGELOG.md) for history.
The original single-file prototype and old review notes are kept on the `archive/backups` branch (not loaded).

## Beta: Snapshot, Deep Map, Checklist & data views (0.4.0-beta)

Open the app and choose **New · Beta** on the landing page (18+ confirmation required).
- **Snapshot** — about 5 minutes, every question optional; produces a map even from a few answers.
- **Deep Map** — 9 optional modules in any order; answer only the concepts you want, with several states at once.
- **Checklist** — the traditional yes / maybe / no list of 122 specific acts with giving/receiving and experience
  columns, risk warnings, and an optional private hard-limit column.
- **Views** — seven ways to see your answers: 2D graph, rotating **3D brain**, two-ring **wheel**, **radargram**
  (one spoke per checklist answer), grid, list and a printable reference glossary. Unanswered stays neutral; nothing
  is scored.

Roadmap — including **Archetypes: find yours** — is in [`docs/ROADMAP.md`](docs/ROADMAP.md).
- **Your data** — where it is stored, encryption status, JSON export and delete.

What it is not: no score, type, diagnosis, compatibility rating, sharing or matching. Answers are not consent.
Storage: local to the browser; encrypted only if you set a vault passphrase (otherwise plaintext localStorage).
The optional private boundaries notebook is kept separate and never appears on the map, in share links, Dyad or the PNG.

Content lives in [`js/data/questionnaire-beta-v1.json`](js/data/questionnaire-beta-v1.json) (readable copy:
[`docs/questionnaires/beta-v1.md`](docs/questionnaires/beta-v1.md)) and the provisional checklist in
[`js/data/checklist-beta-v1.json`](js/data/checklist-beta-v1.json) ([readable](docs/questionnaires/checklist-beta-v1.md)); specs in [`docs/beta/`](docs/beta/).
This is a provisional self-reflection beta, not a validated test.

Tests: `node --test tests/*.test.mjs`, `python3 tests/smoke.py`, `python3 tests/beta_smoke.py`, `python3 tests/beta_views_smoke.py`.
