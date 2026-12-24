# Changelog

Last 3 releases. Older: `docs/history/CHANGELOG-older.md`.

## 0.11.0-beta — 2026-12-24 (Moon home)
- **Home** is a cycle of six moons: Map, Learn, Negotiate, Play, Care and After, Reflect. Each opens a space with its own tools; the menu went from 12 items to these six.
- **3D brain** in the middle: turns, fires synapses, starts white and takes the colours of your own answers (never private limits). Can be paused.
- **Guide** ("Show me around"). Start page: "From first spark to aftercare".
- The phone's **Back** button stays in the app. Radar labels no longer cut; the map refits when the phone turns; demos warn that a negotiation is not kept.

## 0.10.0-beta — 2026-12-23 (Simple flow)
- **Start page**: Short questionnaire, Longer questionnaire, demos. Classic buttons gone (an older map opens from Your data). Backup reminder is a pop-up.
- **One answer per kink**: Love it, Yes, Want to try, Maybe, Fantasy only, Not for me, Not sure. "Have you done it?" is its own question.
  Old answers are kept; where they disagreed (yes + no) the app asks (`js/beta/answers.js`).
- **Views**: same "Show" slider and filters on all 8, all tabs visible on a phone, Grid is now coloured tiles.
- **Demos** use every answer and differ clearly; they open on the map.

## 0.9.7-beta — 2026-12-23 (Clean updates)
- After an update, a browser could mix new and cached old files for some minutes. Every file is now asked for by version
  (`tools/stamp.mjs`: import map + `?v=`; checked by CI).
