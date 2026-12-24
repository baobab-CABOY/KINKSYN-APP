# Kinky Synapses · from first spark to aftercare

The kink toolkit: map, negotiate, play, land softly. A free web app for adults (18+), in the browser. No account.
What people answer stays on their device, optionally locked with a passphrase (AES-256).

- **Map**: a 5-minute or a 20-minute questionnaire, a 122-act checklist, archetypes. Eight ways to look at it.
- **Six spaces**: Map, Learn, Negotiate, Play, Care and After, Reflect. 20 tools and 55 sourced articles.
- **Demos** with a short tour. **Your voice**: feedback, ideas and polls (not connected yet, `docs/FEEDBACK.md`).
- No scores, no percentages, no "type". Content is provisional until specialists have reviewed it.

## Run and test
```bash
python3 -m http.server 8000                            # then open http://localhost:8000
pip install playwright && playwright install chromium  # once
tools/test-all.sh
```
Plain HTML + ES modules, no build step. Start with [`CLAUDE.md`](CLAUDE.md), then [`docs/CODEMAP.md`](docs/CODEMAP.md),
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/RESEARCH.md`](docs/RESEARCH.md), [`docs/BACKLOG.md`](docs/BACKLOG.md).

© 2026 Kinky Synapses. All rights reserved.
