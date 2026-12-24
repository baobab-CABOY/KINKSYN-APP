// The home brain: white without answers, coloured only by the person's own answers, never by private limits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { brainTints } from '../js/beta/brain-gl.js';
import { indexBetaContent } from '../js/beta/content.js';
import { defaultBeta, toggleListValue } from '../js/beta/store.js';
import { buildDemoProfile } from '../js/beta/demo-profiles.js';
import { SPACES, SPACE_OF_ROUTE, SPACE_OF_PHASE, spaceById } from '../js/data/spaces-v1.js';
import { TOOLS } from '../js/data/toolkit-v1.js';

const load = f => JSON.parse(readFileSync(new URL(`../js/data/${f}`, import.meta.url)));
const content = indexBetaContent(load('questionnaire-beta-v1.json'), load('checklist-beta-v1.json'), load('archetypes-beta-v1.json'));

test('white at first, and "not for me" adds no colour', () => {
  const b = defaultBeta();
  assert.ok(Object.values(brainTints(content, b)).every(v => v === 0));
  content.concepts.forEach(k => toggleListValue(b, k.id, 'relationship_states', 'not_interested'));
  assert.ok(Object.values(brainTints(content, b)).every(v => v === 0));
});
test('colour grows with warmer answers, stays between white and full, and takes no private argument', () => {
  const b = defaultBeta(), id = 'ACT_IMPACT_PLAY', d = content.conceptById[id].domain_ids[0];
  let last = 0;
  for (const s of ['curious', 'want_to_explore', 'appealing', 'enjoy_or_would_choose_again']) { toggleListValue(b, id, 'relationship_states', s); const v = brainTints(content, b)[d]; assert.ok(v > last && v <= 1, s); last = v; }
  assert.equal(brainTints.length, 2);
  const [x, y] = ['sub', 'dom'].map(k => JSON.stringify(brainTints(content, buildDemoProfile(content, k).beta)));
  assert.notEqual(x, y);
});
test('six spaces hold every tool exactly once and every page has a space', () => {
  const tools = SPACES.flatMap(s => s.items).filter(x => typeof x === 'string');
  assert.deepEqual([...tools].sort(), TOOLS.map(t => t.id).sort());
  assert.deepEqual(SPACES.map(s => s.name), ['Map', 'Learn', 'Negotiate', 'Play', 'Care and After', 'Reflect']);
  [...Object.values(SPACE_OF_ROUTE), ...Object.values(SPACE_OF_PHASE)].forEach(s => assert.ok(spaceById[s]));
});
