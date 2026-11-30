# Changelog

Last 3 releases. Older: `docs/history/CHANGELOG-older.md`.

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

## 0.7.2-beta — 2026-11-29 (Negotiate flash cards; first built as 0.5.1-beta)
- **Flash cards** in Negotiate: one short pocket card per person — stop signal, Never / not today, Careful, Loves,
  Aftercare (max 6 lines each, "+N more"). Built live from the answers: open them on any step with "Flash cards",
  they're on the summary, and **Scene mode** shows one card full screen (switch person, large text) to keep during
  play. "Copy cards" copies them as text. A person's own words come first; something the partner refused is never
  listed under their Loves; limits already covering an item aren't repeated.
- New question in both versions: **Remember this** — one or two things you love, in your own words (goes on your card).
- The three demos now include these, so each demo shows both cards.
- Tests: +1 unit test, +14 browser checks (50 in `negotiation_smoke.py`).
