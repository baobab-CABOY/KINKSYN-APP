# Changelog

Last 3 releases. Older: `docs/history/CHANGELOG-older.md`.

## 0.9.4-beta — 2026-12-23 (Never lose your map)
- **Backup file** of everything, locked with a passphrase; bring it back here or on another device. Home reminds you (30 days, "Later" = 14).
  Plain warning on iPhone, "add to home screen" (icon named "Synapses"), and the browser is asked not to clear the data.
- Encryption uses 600,000 rounds (was 100,000); old vaults open and upgrade themselves. "Wipe" now asks first.
- New `js/features/backup.js`, `tests/backup.test.mjs`, `manifest.webmanifest`.

## 0.9.3-beta — 2026-12-23 (Help everywhere)
- **Help** button on every screen, before the 18+ check and with a locked vault: something wrong with a body (14 cards), "I'm not okay",
  "I don't feel safe with someone". Numbers checked 2026-12-23. New `js/features/help.js`, new suite `tests/trust_smoke.py`.

## 0.9.2-beta — 2026-12-23 (Emergency content)
- "Something's wrong" rewritten: 14 cards (6 new: after neck pressure, allergic reaction, alcohol or drugs, fall, stuck ring, stuck object), each with
  sources opened 2026-12-23. CPR no longer waits for training; leg-raising removed from fainting. All wait for clinician review.
- Breath-play article: warning signs after neck pressure. Data moved to `js/data/emergency-v1.js`.
