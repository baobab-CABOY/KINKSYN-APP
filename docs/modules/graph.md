# Visual module: 2D graph + 3D brain (read this, not the code, first)

All graph code is in these files — grep them, don't read neighbours.

| File | What |
|---|---|
| `js/beta/intensity.js` | Pure. `warmthOf(states)` 0–4 from the person's own words (Love it 4 · Yes / Do it now 3 · Want to try 2 · Curious / Fantasy / Maybe / Tried 1 · else 0). `WARMTH_STEPS` (slider words), `GLOW` / `EDGE` emphasis tables, `graphVisible` (slider + areas-first, `HUB_MIN_BRANCHES` = 10), `hubWarmth` |
| `js/beta/model.js` | Pure. `buildBetaGraphModel`, `visibleNodeIds` (ordinary filters), `computeLayout` (2D radial), `compute3DLayout`, `project3D` |
| `js/beta/map-svg.js` | SVG strings: `renderNodeSvg` (opt `warmth`), `renderRadialEdgesSvg(…, hubW)`, `SVG_DEFS` (one glow gradient per area colour — no blur filter, for smooth pan) |
| `js/beta/map-controller.js` | 2D pan / pinch / wheel (deltas from the last event — no snap-back), rAF-coalesced `apply`, `wheelFactor`, `fitView(svg, layout, pad)`, `glideTo`, `centerOn` |
| `js/beta/brain3d.js` | 3D engine: projection loop, drag/pinch/wheel; edge opacity = `data-op` × depth |
| `js/beta/views/map-view.js` | Views page; `betaGraphModel()` (filters → slider → areas-first, opens areas of search hits), `renderBetaGraphControls` (slider + "Areas first / All branches"), `renderBetaMapSvg` |
| `js/beta/views/brain-view.js` | `renderBeta3D`, `betaBrain(action)` |
| `js/beta/views/map-actions.js` | `betaSelectNode` (tap area = open/close in areas-first + glide), filters, `betaMapAllBranches`, `betaMapWarmth`, search |
| `js/beta/views/map-detail.js` | Detail panel + legend |
| `js/beta/tree.js`, `views/tree-view.js` | Tree view (separate SVG, no pan/zoom): leaves = warmth, roots from `js/data/roots-v1.js`, lit by selection only |

State (view only, never saved): `app.betaMap.{view, rot, minWarmth, expanded[], allBranches, collapsed[], selected}`.
Rules: warmth is emphasis only — words on the slider, never a number, never stored/exported. betaPrivate never read.
Tests: `tests/intensity.test.mjs`; browser checks in `demo_views_smoke.py` (hubs, slider, glow levels, pinch no-jump, wheel) and `beta_smoke.py`.
