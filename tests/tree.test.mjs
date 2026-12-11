// Tree view + roots (0.9.0). Synthetic data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexBetaContent } from '../js/beta/content.js';
import { computeTreeLayout, litRoots, leafWarmth, TREE } from '../js/beta/tree.js';
import { ROOTS, rootsForConcept } from '../js/data/roots-v1.js';
import { articleById } from '../js/beta/toolkit/registry.js';
import { normalizeToolkit } from '../js/beta/toolkit/store.js';
import { searchAll } from '../js/beta/toolkit/registry.js';

const raw = JSON.parse(readFileSync(new URL('../js/data/questionnaire-beta-v1.json', import.meta.url)));
const cl = JSON.parse(readFileSync(new URL('../js/data/checklist-beta-v1.json', import.meta.url)));
const content = indexBetaContent(raw, cl);

test('roots: 12, unique, valid refs, every concept has a root', () => {
  assert.equal(ROOTS.length, 12);
  assert.equal(new Set(ROOTS.map(r => r.id)).size, 12);
  for (const r of ROOTS) {
    for (const c of r.concepts) assert.ok(content.conceptById[c], `${r.id}: ${c}`);
    for (const a of r.articles) assert.ok(articleById[a], `${r.id}: ${a}`);
    assert.ok(r.reading.every(u => u.startsWith('https://')));
  }
  for (const k of content.concepts) assert.ok(rootsForConcept(k.id).length, `root for ${k.id}`);
});

test('layout: 11 branches, 36 leaves, 12 roots; leaves above ground, roots below', () => {
  const L = computeTreeLayout(content);
  assert.equal(L.branches.length, 11);
  assert.equal(L.leaves.length, 36);
  assert.equal(L.roots.length, 12);
  for (const l of L.leaves) assert.ok(l.y < TREE.groundY && l.x > 0 && l.x < TREE.w, `leaf ${l.id} in canopy`);
  for (const r of L.roots) assert.ok(r.y > TREE.groundY && r.x > 40 && r.x < TREE.w - 40, `root ${r.id} under ground`);
});

test('lit roots follow the selection, not the answers', () => {
  assert.equal(litRoots(null, content).size, 0);
  const leaf = litRoots('ACT_IMPACT_PLAY', content);
  assert.ok(leaf.has('ROOT_SENSATION'));
  const branch = litRoots('DOM_SENSATION_IMPACT', content);
  for (const id of leaf) assert.ok(branch.has(id), 'branch includes its leaves\' roots');
  assert.deepEqual([...litRoots('ROOT_TRUST', content)], ['ROOT_TRUST']);
});

test('leaf warmth from own words; unanswered = 0', () => {
  const beta = { responses: { ACT_IMPACT_PLAY: { relationship_states: ['enjoy_or_would_choose_again'] } } };
  assert.equal(leafWarmth(beta, 'ACT_IMPACT_PLAY'), 4);
  assert.equal(leafWarmth(beta, 'ACT_TICKLING'), 0);
});

test('search finds roots', () => {
  assert.ok(searchAll('letting go', content).some(r => r.kind === 'root' && r.id === 'ROOT_RELEASE'));
});

test('root journal: private, sanitised, unknown roots dropped', () => {
  const n = normalizeToolkit({ rootJournal: { ROOT_TRUST: 'note', ROOT_FAKE: 'x', ROOT_PLAY: '   ' } });
  assert.deepEqual(n.rootJournal, { ROOT_TRUST: 'note' });
});
