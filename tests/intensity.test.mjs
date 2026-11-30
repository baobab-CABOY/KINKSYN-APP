// Warmth (view-only emphasis) + areas-first visibility for the 2D graph / 3D brain.
import test from 'node:test';
import assert from 'node:assert/strict';
import { warmthOf, graphVisible, hubWarmth, HUB_MIN_BRANCHES, WARMTH_STEPS } from '../js/beta/intensity.js';

const model = {
  nodes: [
    { id: 'D1', type: 'domain', relationship_states: [] },
    { id: 'D2', type: 'domain', relationship_states: [] },
    ...Array.from({ length: 12 }, (_, i) => ({ id: `K${i}`, type: 'concept', domain_ids: [i < 6 ? 'D1' : 'D2'],
      relationship_states: i === 0 ? ['enjoy_or_would_choose_again'] : i < 3 ? ['appealing'] : i < 5 ? ['curious'] : i === 5 ? ['not_interested'] : [] }))
  ]
};
const all = new Set(model.nodes.map(n => n.id));

test('warmth comes only from the picked words; "Not for me" and unanswered are 0', () => {
  assert.equal(warmthOf(['curious', 'enjoy_or_would_choose_again']), 4);
  assert.equal(warmthOf(['appealing']), 3);
  assert.equal(warmthOf(['want_to_explore']), 2);
  assert.equal(warmthOf(['not_interested']), 0);
  assert.equal(warmthOf([]), 0);
  assert.ok(WARMTH_STEPS.every(s => !/\d|%/.test(s.label)), 'slider labels are words, never numbers');
});

test('areas first when there are 10+ branches; tap (expanded) opens one area', () => {
  const g = graphVisible(model, all, {});
  assert.ok(g.hubMode);
  assert.deepEqual([...g.ids].sort(), ['D1', 'D2']);
  assert.equal(g.hidden.D1, 6);
  const o = graphVisible(model, all, { expanded: ['D1'] });
  assert.equal([...o.ids].filter(id => id.startsWith('K')).length, 6);
  assert.equal(graphVisible(model, all, { allBranches: true }).ids.size, 14);
});

test('slider keeps only warmer branches; under 10 they all show and cold areas drop out', () => {
  const g = graphVisible(model, all, { minWarmth: 3 });
  assert.equal(g.hubMode, false, `fewer than ${HUB_MIN_BRANCHES} → no hubs`);
  assert.deepEqual([...g.ids].sort(), ['D1', 'K0', 'K1', 'K2']);
  assert.deepEqual([...graphVisible(model, all, { minWarmth: 4 }).ids].sort(), ['D1', 'K0']);
});

test('a hub glows as warm as its warmest branch', () => {
  const g = graphVisible(model, all, {});
  const h = hubWarmth(model, g.warm, all);
  assert.equal(h.D1, 4);
  assert.equal(h.D2, 0);
});
