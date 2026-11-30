// "How warm" a concept reads in the 2D graph and 3D brain — VIEW ONLY. Pure (Node-testable).
// It comes only from the words the person picked (relationship states). It is never shown as a number,
// never stored, never exported and never sent anywhere: it only decides emphasis (glow, edge strength)
// and what the "Show" slider keeps visible. Unanswered and "Not for me" are both 0 (not hidden by default).

export const WARMTH_STATES = {
  enjoy_or_would_choose_again: 4, // Love it
  appealing: 3,                   // Yes, I'm into it
  currently_practice: 3,          // Do it now
  want_to_explore: 2,             // Want to try
  curious: 1, fantasy_only: 1, open_under_conditions: 1, tried_before: 1
};

// Slider stops (words only). Stop i keeps nodes whose warmth >= i.
export const WARMTH_STEPS = [
  { id: 0, label: 'Everything' },
  { id: 1, label: 'Any interest' },
  { id: 2, label: 'Want to try and up' },
  { id: 3, label: 'Clear yes' },
  { id: 4, label: 'Love it only' }
];
export const MAX_WARMTH = WARMTH_STEPS.length - 1;

export const warmthOf = (states = []) => states.reduce((w, s) => Math.max(w, WARMTH_STATES[s] || 0), 0);

// Visual emphasis per warmth level (glow radius/opacity, edge opacity/width). Index = warmth.
export const GLOW = [null, null, { pad: 7, op: 0.32 }, { pad: 12, op: 0.55 }, { pad: 18, op: 0.85 }];
export const EDGE = [
  { op: 0.12, w: 1 }, { op: 0.2, w: 1.1 }, { op: 0.34, w: 1.4 }, { op: 0.58, w: 2 }, { op: 0.9, w: 2.8 }
];

// Below this many visible branches the map shows them all at once (no "tap an area to open it").
export const HUB_MIN_BRANCHES = 10;

// Which nodes the graph/brain shows, given the ordinary filters' result (`visible`) plus the warmth slider
// and area expansion. Returns { ids, hubMode, hidden: {domainId: count of branches folded away} }.
// m: { minWarmth, expanded: [domainIds], allBranches }
export function graphVisible(model, visible, m = {}) {
  const min = Math.max(0, Math.min(MAX_WARMTH, Number(m.minWarmth) || 0));
  const expanded = new Set(m.expanded || []);
  const warm = {};
  model.nodes.forEach(n => { warm[n.id] = warmthOf(n.relationship_states); });
  const concepts = model.nodes.filter(n => n.type === 'concept' && visible.has(n.id) && warm[n.id] >= min);
  const hubMode = !m.allBranches && concepts.length >= HUB_MIN_BRANCHES;
  const ids = new Set();
  const hidden = {};
  const hasBranch = new Set();
  concepts.forEach(n => {
    n.domain_ids.forEach(d => { if (visible.has(d)) hasBranch.add(d); });
    if (hubMode && !n.domain_ids.some(d => expanded.has(d))) {
      const d = n.domain_ids[0];
      hidden[d] = (hidden[d] || 0) + 1;
      return;
    }
    ids.add(n.id);
  });
  model.nodes.filter(n => n.type === 'domain' && visible.has(n.id)).forEach(d => {
    if (min === 0 || hasBranch.has(d.id) || warm[d.id] >= min) ids.add(d.id);
  });
  return { ids, hubMode, hidden, warm };
}

// A hub glows as warm as its warmest visible branch (or its own answer), so "where the love is" shows
// before anything is opened.
export function hubWarmth(model, warm, visible) {
  const out = {};
  model.nodes.forEach(n => {
    if (n.type !== 'concept' || !visible.has(n.id)) return;
    n.domain_ids.forEach(d => { out[d] = Math.max(out[d] || 0, warm[n.id]); });
  });
  model.nodes.forEach(n => { if (n.type === 'domain') out[n.id] = Math.max(out[n.id] || 0, warm[n.id]); });
  return out;
}
