// One main answer per kink (0.10.0): old multi-word answers settle safely, nothing is lost, filters agree everywhere.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { settleStates, settleRecord, settleArea, needsChoice, toggleExclusive, MAIN_ANSWERS, RETIRED_ANSWERS, ANSWER_LOOK } from '../js/beta/answers.js';
import { indexBetaContent } from '../js/beta/content.js';
import { normalizeBeta, defaultBeta, toggleListValue, buildBetaExport, isRecordEmpty } from '../js/beta/store.js';
import { parseBetaImport } from '../js/beta/import.js';
import { buildDemoProfile, DEMO_KINDS } from '../js/beta/demo-profiles.js';
import { buildBetaGraphModel, visibleNodeIds, actPasses } from '../js/beta/model.js';

const load = f => JSON.parse(readFileSync(new URL(`../js/data/${f}`, import.meta.url)));
const content = indexBetaContent(load('questionnaire-beta-v1.json'), load('checklist-beta-v1.json'), load('archetypes-beta-v1.json'));
const ALL = [...MAIN_ANSWERS, ...RETIRED_ANSWERS];

test('content: seven answers on offer, every old id still known', () => {
  const o = content.relationship_state_options;
  assert.deepEqual(o.filter(x => !x.retired).map(x => x.id), MAIN_ANSWERS);
  assert.deepEqual(o.map(x => x.id).sort(), [...ALL].sort());
  MAIN_ANSWERS.forEach(id => assert.ok(ANSWER_LOOK[id].color && ANSWER_LOOK[id].sign));
});

test('every possible old combination: a no or a fantasy never becomes a yes', () => {
  const yes = new Set(MAIN_ANSWERS.slice(0, 4));
  for (let bits = 1; bits < 1 << ALL.length; bits++) {
    const list = ALL.filter((_, i) => bits & (1 << i));
    const { state, changed } = settleStates(list);
    if (list.includes('not_interested') || list.includes('fantasy_only') || list.includes('prefer_not_to_answer')) assert.ok(!yes.has(state), list.join());
    if (list.length > 1) assert.ok(changed);
    const hadYes = list.some(x => yes.has(x)) || list.includes('open_under_conditions');
    if (yes.has(state)) assert.ok(hadYes, list.join());
    // settling twice changes nothing more, and the original words are kept
    const once = settleRecord({ relationship_states: list, conditions: [], experience: 'not_answered' });
    assert.deepEqual(settleRecord(once), once);
    if (changed) assert.deepEqual(once.earlier_states, list);
  }
});

test('disagreeing old answers wait for the person', () => {
  const r = settleRecord({ relationship_states: ['appealing', 'not_interested'] });
  assert.deepEqual(r.relationship_states, []);
  assert.ok(needsChoice(r) && !needsChoice({ relationship_states: ['curious'] }));
  const b = normalizeBeta({ responses: { ACT_TICKLING: { relationship_states: ['appealing', 'not_interested'] } } });
  assert.ok(needsChoice(b.responses.ACT_TICKLING) && !isRecordEmpty(b.responses.ACT_TICKLING));
  toggleListValue(b, 'ACT_TICKLING', 'relationship_states', 'not_interested');
  assert.deepEqual(b.responses.ACT_TICKLING.relationship_states, ['not_interested']);
  assert.equal(b.responses.ACT_TICKLING.earlier_states, undefined);
});

test('experience and conditions move to their own place', () => {
  const r = settleRecord({ relationship_states: ['enjoy_or_would_choose_again', 'currently_practice', 'open_under_conditions'], experience: 'not_answered', conditions: [] });
  assert.deepEqual([r.relationship_states, r.experience, r.conditions], [['enjoy_or_would_choose_again'], 'a_lot', ['depends']]);
  assert.equal(settleRecord({ relationship_states: ['tried_before', 'not_interested'], experience: 'some' }).experience, 'some', 'an answer already given is kept');
  assert.deepEqual(settleArea({ relationship_states: ['appealing', 'open_under_conditions'] }).relationship_states, ['curious'], 'areas never drop the condition');
});

test('old export files open, and unsettled answers survive an export and import', () => {
  const b = normalizeBeta({ responses: { ACT_TICKLING: { relationship_states: ['curious', 'not_interested'] }, ACT_SERVICE: { relationship_states: ['curious', 'appealing'] } }, domainResponses: { DOM_POWER_EXCHANGE: { relationship_states: ['fantasy_only', 'curious'] } } });
  const back = parseBetaImport(JSON.stringify(buildBetaExport(b, null)), content);
  assert.ok(back.ok, back.error);
  assert.ok(needsChoice(back.data.responses.ACT_TICKLING) && needsChoice(back.data.domainResponses.DOM_POWER_EXCHANGE));
  assert.deepEqual(back.data.responses.ACT_SERVICE.relationship_states, ['appealing']);
});

test('options that mean "none of these" stand alone; either replaces giving + receiving', () => {
  assert.deepEqual(toggleExclusive(['Dominant', 'Top'], "I don't use labels"), ["I don't use labels"]);
  assert.deepEqual(toggleExclusive(["I don't use labels"], 'Top'), ['Top']);
  assert.deepEqual(toggleExclusive(['doing_or_giving', 'observing', 'receiving'], 'flexible_or_depends'), ['observing', 'flexible_or_depends']);
  assert.deepEqual(toggleExclusive(['flexible_or_depends'], 'receiving'), ['receiving']);
});

for (const { id } of DEMO_KINDS) {
  test(`demo ${id}: every filter shows something, on kinks and on acts`, () => {
    const { beta } = buildDemoProfile(content, id);
    const model = buildBetaGraphModel(content, beta);
    for (const a of MAIN_ANSWERS) assert.ok([...visibleNodeIds(model, { states: new Set([a]) })].some(x => x.startsWith('ACT_')), a);
    const sizes = [0, 1, 2, 3, 4].map(minWarmth => [...visibleNodeIds(model, { minWarmth })].filter(x => x.startsWith('ACT_')).length);
    sizes.reduce((p, n) => { assert.ok(n < p, sizes.join()); return n; });
    for (const s of ['appealing', 'curious', 'fantasy_only', 'not_interested', 'unsure']) assert.ok(Object.values(beta.checklist).filter(r => actPasses(r, { states: new Set([s]) })).length >= 3, s);
  });
}
test('demos are clearly different from each other', () => {
  const [a, b, c] = DEMO_KINDS.map(k => buildDemoProfile(content, k.id).beta.responses);
  const diff = (x, y) => Object.keys(x).filter(k => x[k].relationship_states[0] !== y[k].relationship_states[0]).length;
  assert.ok(Math.min(diff(a, b), diff(b, c), diff(a, c)) >= 18);
});
