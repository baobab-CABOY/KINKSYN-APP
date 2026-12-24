# Changelog

Last 3 releases. Older: `docs/history/CHANGELOG-older.md`.

## 0.9.7-beta — 2026-12-23 (Clean updates)
- After an update, a browser could mix new and cached old files for some minutes. Every file is now asked for by version
  (`tools/stamp.mjs`: import map + `?v=`; checked by CI).

## 0.9.6-beta — 2026-12-23 (Quick hide)
- **Hide** on every screen: one tap to a plain "Notes" page; with a passphrase it locks the vault too. Still hidden after a reload.
- Auto-lock after 5 minutes (1, 15 or never), but never while a signals, health or emergency card is open. Blank page in the app switcher.

## 0.9.5-beta — 2026-12-23 (Front door + new name)
- One **18+ screen** for the whole app, shared links included; Help, Privacy and Terms stay open. It replaces the beta-only gate.
- The app is now **Kinky Synapses** everywhere (saved data and old exports keep working).
- Draft `privacy.html` and `terms.html` (waiting for a lawyer). Charter: prices for things that don't exist removed.
