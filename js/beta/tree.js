// Tree view geometry (0.9.0). PURE: trunk = desire, 11 area branches, 36 concept leaves, 12 "why" roots.
// Leaves show the person's own words (warmth from intensity.js, view-only). Roots are neutral; they light
// only for the selected leaf/branch. Never reads betaPrivate.
import { ROOTS, rootsForConcept } from '../data/roots-v1.js';
import { warmthOf } from './intensity.js';

export const TREE = { w: 1000, h: 960, groundY: 630, trunkTop: 470, cx: 500 };

export function computeTreeLayout(content) {
  const doms = content.domains;
  const n = doms.length;
  const branches = doms.map((d, i) => {
    // Fan from ~170° (left) to ~10° (right) above the trunk top; alternate lengths so leaves don't collide.
    const a = Math.PI * (0.95 - (0.9 * i) / (n - 1));
    const len = 235 + (i % 2) * 85;
    return { id: d.id, label: d.label, a, x: TREE.cx + Math.cos(a) * len * 1.25, y: TREE.trunkTop - 20 - Math.sin(a) * len * 0.95 };
  });
  const byDom = Object.fromEntries(branches.map(b => [b.id, b]));
  const leaves = [];
  for (const b of branches) {
    const ks = content.concepts.filter(k => k.domain_ids[0] === b.id);
    ks.forEach((k, j) => {
      const spread = (j - (ks.length - 1) / 2) * 0.42;
      const a = b.a + spread;
      const r = 52 + (j % 2) * 30;
      leaves.push({ id: k.id, label: k.label, domain: b.id, x: b.x + Math.cos(a) * r, y: b.y - Math.sin(a) * r * 0.9 });
    });
  }
  const roots = ROOTS.map((r, i) => {
    const t = i / (ROOTS.length - 1);
    return { id: r.id, label: r.label, x: 110 + t * 780, y: TREE.groundY + 120 + (i % 3) * 62 };
  });
  return { branches, byDom, leaves, roots };
}

// Which roots light up for a selection (leaf id or branch/domain id).
export function litRoots(selected, content) {
  if (!selected) return new Set();
  if (selected.startsWith('ROOT_')) return new Set([selected]);
  const ids = content.domainById[selected]
    ? content.concepts.filter(k => k.domain_ids[0] === selected).map(k => k.id)
    : [selected];
  const out = new Set();
  for (const cid of ids) for (const r of rootsForConcept(cid)) out.add(r.id);
  return out;
}

// Leaf warmth from the person's own answer (0 when unanswered). View-only.
export const leafWarmth = (beta, cid) => warmthOf(beta?.responses?.[cid]?.relationship_states || []);
