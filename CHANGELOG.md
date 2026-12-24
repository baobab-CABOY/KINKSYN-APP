# Changelog

Last 3 releases. Older: `docs/history/CHANGELOG-older.md`.

## 0.10.0-beta — 2026-12-23 (Simple flow)
- **Start page**: Short questionnaire, Longer questionnaire, demos. Classic buttons gone (an older map opens from Your data). Backup reminder is a pop-up.
- **One answer per kink**: Love it, Yes, Want to try, Maybe, Fantasy only, Not for me, Not sure. "Have you done it?" is its own question.
  Old answers are kept; where they disagreed (yes + no) the app asks (`js/beta/answers.js`).
- **Views**: same "Show" slider and filters on all 8, all tabs visible on a phone, Grid is now coloured tiles.
- **Demos** use every answer and differ clearly; they open on the map.

## 0.9.7-beta — 2026-12-23 (Clean updates)
- After an update, a browser could mix new and cached old files for some minutes. Every file is now asked for by version
  (`tools/stamp.mjs`: import map + `?v=`; checked by CI).

## 0.9.6-beta — 2026-12-23 (Quick hide)
- **Hide** on every screen: one tap to a plain "Notes" page; with a passphrase it locks the vault too. Still hidden after a reload.
- Auto-lock after 5 minutes (1, 15 or never), but never while a signals, health or emergency card is open. Blank page in the app switcher.
