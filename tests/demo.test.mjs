// Demo profiles: every item answered, every value valid, private data stays in betaPrivate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexBetaContent, questionOptions } from '../js/beta/content.js';
import { buildDemoProfile, DEMO_KINDS } from '../js/beta/demo-profiles.js';
import { normalizeBeta } from '../js/beta/store.js';
import { buildBetaGraphModel } from '../js/beta/model.js';
import { suggestArchetypes } from '../js/beta/archetypes.js';
import { checklistConflicts } from '../js/beta/conflicts.js';

const load = f => JSON.parse(readFileSync(new URL(`../js/data/${f}`, import.meta.url)));
const content = indexBetaContent(load('questionnaire-beta-v1.json'), load('checklist-beta-v1.json'), load('archetypes-beta-v1.json'));
const stateIds = new Set(content.relationship_state_options.map(s => s.id));
const dirIds = new Set(content.direction_options.map(s => s.id));

for (const { id: kind } of DEMO_KINDS) {
  test(`demo ${kind}: everything answered with valid values`, () => {
    const { beta, betaPrivate } = buildDemoProfile(content, kind);
    assert.equal(Object.keys(beta.responses).length, content.concepts.length);
    assert.equal(Object.keys(beta.domainResponses).length, content.domains.length);
    assert.equal(Object.keys(beta.checklist).length, content.checklist.items.length);
    assert.equal(Object.keys(beta.archetypes).length, content.archetypes.archetypes.length);
    for (const r of Object.values(beta.responses)) {
      assert.ok(r.relationship_states.length && r.relationship_states.every(s => stateIds.has(s)));
      assert.ok(r.action_directions.every(d => dirIds.has(d)));
    }
    const interest = new Set(content.checklist.interest_options.map(o => o.id));
    for (const a of Object.values(beta.checklist)) assert.ok(interest.has(a.interest));
    const qs = [...content.questionnaires.snapshot.questions, ...content.questionnaires.deep_map.modules.filter(m => m.id !== 'DEEP_H').flatMap(m => m.questions || [])]
      .filter(q => !['review', 'per_selected_domain_states'].includes(q.type));
    for (const q of qs) {
      const a = (q.id.startsWith('SNAP') ? beta.snapshot.answers : beta.deep.answers)[q.id];
      assert.ok(a, `${kind} missing ${q.id}`);
      const valid = new Set(questionOptions(content, q).map(o => o.value));
      for (const v of [...(a.values || []), ...(a.value ? [a.value] : [])]) assert.ok(valid.has(v), `${kind} ${q.id} bad value ${v}`);
    }
    assert.ok(Object.keys(betaPrivate.checklistLimits).length && betaPrivate.notebook.DEEP_H2.text);
    assert.equal(checklistConflicts(beta, betaPrivate).length, 0);
    // survives vault normalisation unchanged; graph model sees no private data
    assert.equal(Object.keys(normalizeBeta(beta).responses).length, content.concepts.length);
    const model = JSON.stringify(buildBetaGraphModel(content, beta));
    assert.ok(!model.includes(betaPrivate.notebook.DEEP_H2.text));
  });
}

test('demos differ: sub suggests submissive, dom suggests dominant, switch suggests switch', () => {
  const ids = kind => { const b = buildDemoProfile(content, kind).beta; b.archetypes = {}; return suggestArchetypes(content, content.archetypes, b).map(s => s.id); };
  assert.ok(ids('sub').includes('ARC_SUBMISSIVE') && !ids('sub').includes('ARC_DOMINANT'));
  assert.ok(ids('dom').includes('ARC_DOMINANT') && !ids('dom').includes('ARC_SUBMISSIVE'));
  assert.ok(ids('switch').includes('ARC_SWITCH'));
});
