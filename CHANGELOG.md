# Changelog

Last 3 releases. Older: `docs/history/CHANGELOG-older.md`.

## 0.8.0-beta — 2026-12-10 (Toolkit + Library: the scene cycle)
- **Toolkit**: 20 private tools on one cycle (learn → meet → talk → prepare → play → care → reflect): search everything,
  risk lens, skill path, who-is-it-for, green & red flags, safe call, signals card (full screen), body map, health card,
  words to say, dynamic agreement, scene plan (+ kit, risks), ready-to-play check, safety kit, "something's wrong",
  aftercare plan, drop watch, debrief, limits review, repair log. Data in `betaPrivate.toolkit`; no scores.
- **Library**: 24 short sourced articles (consent frameworks, drop research, rope/impact/breath safety, kink vs abuse,
  consent violations, Canadian law, first aid, community, privacy, disability…), linked to tools, concepts and acts.
- Connected: checklist "learn" → risk lens; map detail → articles; Negotiate → "Plan this scene"; SNAP_08 "Prepare a
  conversation" / "Explore community" now have destinations. Import/export/delete include the toolkit.
- Research + gap analysis: `docs/TOOLKIT.md`. Tests: +16 unit, new `toolkit_smoke.py` (38 checks).

## 0.7.4-beta — 2026-11-30 (2D graph + 3D brain review)
- **Areas first**: the graph and brain open on the 11 areas only; tap one to open its branches (tap again to close),
  the map glides there (and zooms out just enough on a phone). Fewer than 10 branches visible → all shown. "All branches" button to see everything.
- **Show slider** (words, no numbers): Everything → Any interest → Want to try and up → Clear yes → Love it only.
  Order confirmed by the owner: Love it > Yes / Do it now > Want to try > Curious / Fantasy / Maybe / Tried.
- **Stronger difference** between warm and cool answers: glow size/brightness and path width follow the words picked.
- **Smoother**: no more jump after a pinch, proportional wheel/trackpad zoom, one redraw per frame, cheaper glow.
- Demos are now **Sub / Dom / Switch** (leaning, not "very"): ~3 "Love it" each, so maps are about half lit.
- Graph code split into its own files + `docs/modules/graph.md` (one card to read for graph questions).

## 0.7.3-beta — 2026-11-30 (repo cleanup, no app change)
- Backup branch `archive/backups`: main at 0.7.2 + the 5 old branches' tips (nothing lost).
- Removed from `main` (kept on the backup branch): `archive/` (v0.1 prototype, old reviews), `docs/beta/HANDOFF.md`,
  stray `tests/hardening_smoke.py.patch` and `tools/.shot.css`. Older changelog moved to `docs/history/`.
- `CLAUDE.md`: one preview link, "small" vs "feature" finish, backup notes.

