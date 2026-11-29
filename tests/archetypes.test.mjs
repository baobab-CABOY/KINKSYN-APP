// Node unit tests for Archetypes "find yours" (pure module + store hooks). Synthetic data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexBetaContent, validateChecklist } from '../js/beta/content.js';
import {
  validateArchetypes, suggestArchetypes, setArchetypeChoice, chosenArchetypes, archetypeAreas, indexArchetypes
} from '../js/beta/archetypes.js';
import { defaultBeta, defaultBetaPrivate, normalizeBeta, hasBetaData, buildBetaExport, toggleListValue, setChecklistChoice, toggleChecklistRole } from '../js/beta/store.js';

const load = f => JSON.parse(readFileSync(new URL(`../js/data/${f}`, import.meta.url)));
const raw = load('questionnaire-beta-v1.json');
const checklist = load('checklist-beta-v1.json');
const arch = load('archetypes-beta-v1.json');
validateChecklist(checklist, raw.concepts);
const content = indexBetaContent(raw, checklist, arch);
const on = b => { b.archetypeSettings = { suggest: true }; return b; };

test('archetypes: content integrity, all referenced ids valid', () => {
  assert.equal(validateArchetypes(content, arch), true);
  assert.ok(arch.archetypes.length >= 22, 'roughly the ROADMAP candidate list');
  const conceptIds = new Set(raw.concepts.map(k => k.id));
  const stateIds = new Set(raw.relationship_state_options.map(s => s.id));
  const dirIds = new Set(raw.direction_options.map(s => s.id));
  const chkIds = new Set(checklist.items.map(i => i.id));
  const ids = new Set(arch.archetypes.map(a => a.id));
  assert.equal(ids.size, arch.archetypes.length, 'unique ids');
  for (const a of arch.archetypes) {
    assert.match(a.id, /^ARC_[A-Z0-9_]+$/);
    assert.equal(a.status, 'beta_draft');
    a.often_involves.forEach(id => assert.ok(conceptIds.has(id), `${a.id} → ${id}`));
    a.directions.forEach(id => assert.ok(dirIds.has(id), `${a.id} → ${id}`));
    a.pairs_with.forEach(id => assert.ok(ids.has(id), `${a.id} → ${id}`));
    assert.ok(a.safety_notes.length && a.misconceptions.length, `${a.id} has safety notes + misconceptions`);
    for (const r of a.suggestion_rules) {
      if (r.concept_id) assert.ok(conceptIds.has(r.concept_id));
      (r.checklist_ids || []).forEach(id => assert.ok(chkIds.has(id), `${a.id} → ${id}`));
      (r.states_any || []).forEach(id => assert.ok(stateIds.has(id)));
      (r.directions_any || []).forEach(id => assert.ok(dirIds.has(id)));
    }
  }
  assert.ok(!JSON.stringify(arch).includes('%'), 'no percentages anywhere in the content');
  assert.equal(Object.keys(indexArchetypes(arch)).length, arch.archetypes.length);
  assert.equal(content.archetypeById.ARC_RIGGER.label, 'Rigger');
});

test('archetypes: adults-only framing for caregiver / little', () => {
  for (const id of ['ARC_CAREGIVER', 'ARC_LITTLE']) {
    const a = content.archetypeById[id];
    assert.match(a.definition, /adult/i);
    assert.match(a.definition, /never involves minors/i);
    assert.ok(a.safety_notes.some(s => /adults only/i.test(s)));
  }
});

test('archetypes: validation catches broken references', () => {
  const bad = structuredClone(arch);
  bad.archetypes[0].often_involves = ['ACT_NOPE'];
  assert.throws(() => validateArchetypes(content, bad), /unknown concept/);
  const bad2 = structuredClone(arch);
  bad2.archetypes[0].suggestion_rules = [{ checklist_ids: ['CHK_999'] }];
  assert.throws(() => validateArchetypes(content, bad2), /unknown checklist item/);
  const bad3 = structuredClone(arch);
  bad3.archetypes[0].suggestion_rules = [{ concept_id: 'ACT_DOMINANCE', states_any: ['ecstatic'] }];
  assert.throws(() => validateArchetypes(content, bad3), /unknown state/);
  const bad4 = structuredClone(arch);
  bad4.archetypes[1].id = bad4.archetypes[0].id;
  assert.throws(() => validateArchetypes(content, bad4), /duplicate/);
  const bad5 = structuredClone(arch);
  bad5.archetypes[0].score = 3;
  assert.throws(() => validateArchetypes(content, bad5), /forbidden field/);
});

function sampleBeta() {
  const b = defaultBeta();
  toggleListValue(b, 'ACT_BONDAGE_RESTRAINT', 'relationship_states', 'appealing');
  toggleListValue(b, 'ACT_BONDAGE_RESTRAINT', 'action_directions', 'doing_or_giving');
  toggleListValue(b, 'ACT_VOYEURISM_CONSENSUAL', 'relationship_states', 'not_interested');
  setChecklistChoice(b, 'CHK_040', 'interest', 'appealing');
  toggleChecklistRole(b, 'CHK_040', 'doing_or_giving');
  return b;
}

test('suggestions: none when the opt-in toggle is off (default)', () => {
  const b = sampleBeta();
  assert.equal(b.archetypeSettings.suggest, false);
  assert.deepEqual(suggestArchetypes(content, arch, b), []);
});

test('suggestions: deterministic, explained, library order, no scores', () => {
  const b = on(sampleBeta());
  const s1 = suggestArchetypes(content, arch, b);
  const s2 = suggestArchetypes(content, arch, structuredClone(b));
  assert.deepEqual(s1, s2);
  const ids = s1.map(s => s.id);
  assert.ok(ids.includes('ARC_RIGGER') && ids.includes('ARC_TOP'));
  assert.ok(!ids.includes('ARC_ROPE_BOTTOM'), 'direction must match');
  assert.ok(!ids.includes('ARC_VOYEUR'), '"Not interested" never triggers a suggestion');
  const order = arch.archetypes.map(a => a.id).filter(id => ids.includes(id));
  assert.deepEqual(ids, order, 'library order, not by fit');
  const rig = s1.find(s => s.id === 'ARC_RIGGER');
  assert.deepEqual(Object.keys(rig).sort(), ['id', 'reasons']);
  assert.ok(rig.reasons.some(r => r.includes('Bondage and restraint') && r.includes("Yes, I'm into it") && r.includes('Giving / doing')));
  assert.ok(rig.reasons.some(r => r.includes('Rope bondage') && r.includes('Yes') && r.includes('Giving')));
  s1.forEach(s => {
    assert.ok(s.reasons.length > 0);
    s.reasons.forEach(r => { assert.equal(typeof r, 'string'); assert.ok(!r.includes('%')); });
  });
});

test('suggestions: unanswered stays neutral and chosen archetypes are not re-suggested', () => {
  assert.deepEqual(suggestArchetypes(content, arch, on(defaultBeta())), []);
  const b = on(sampleBeta());
  setArchetypeChoice(b, 'ARC_RIGGER', 'not_me');
  setArchetypeChoice(b, 'ARC_TOP', 'me');
  const ids = suggestArchetypes(content, arch, b).map(s => s.id);
  assert.ok(!ids.includes('ARC_RIGGER') && !ids.includes('ARC_TOP'));
});

test('suggestions: nothing is read from betaPrivate', () => {
  const MARK = 'PRIVATE_MARKER_ARC_9f3';
  const b = on(sampleBeta());
  const priv = defaultBetaPrivate();
  priv.notebook = { DEEP_H_01: { value: MARK } };
  priv.conceptBoundaries = { ACT_BONDAGE_RESTRAINT: { status: 'hard_limit', details: MARK } };
  priv.checklistLimits = { CHK_040: true, CHK_044: true };
  // Poison: if any code reached for private data through beta, it would find markers / throw.
  Object.defineProperty(b, 'betaPrivate', { get() { throw new Error('betaPrivate read'); }, enumerable: false });
  const out = JSON.stringify(suggestArchetypes(content, arch, b));
  assert.ok(!out.includes(MARK));
  assert.equal(suggestArchetypes.length, 3, 'signature takes no private argument');
  // Hard limits on CHK_040 do not hide or add anything: same result as without private data.
  assert.equal(out, JSON.stringify(suggestArchetypes(content, arch, on(sampleBeta()))));
});

test('choices: me / maybe / not_me, tap again clears, invalid rejected', () => {
  const b = defaultBeta();
  assert.equal(setArchetypeChoice(b, 'ARC_SWITCH', 'me').choice, 'me');
  assert.equal(setArchetypeChoice(b, 'ARC_SWITCH', 'maybe').choice, 'maybe');
  assert.equal(setArchetypeChoice(b, 'ARC_SWITCH', 'maybe'), null);
  assert.equal(b.archetypes.ARC_SWITCH, undefined);
  setArchetypeChoice(b, 'ARC_BRAT', 'not_me');
  setArchetypeChoice(b, 'ARC_PET', 'me');
  assert.deepEqual(Object.keys(chosenArchetypes(b)), ['ARC_PET']);
  assert.throws(() => setArchetypeChoice(b, 'ARC_PET', 'best_fit'));
});

test('store: vault migration defaults and cleaning', () => {
  const old = normalizeBeta({ responses: {}, checklist: {} }); // pre-archetype vault
  assert.deepEqual(old.archetypes, {});
  assert.deepEqual(old.archetypeSettings, { suggest: false });
  assert.deepEqual(normalizeBeta(undefined).archetypes, {});
  const kept = normalizeBeta({ archetypes: { ARC_RIGGER: { choice: 'me', updated_at: 'x' }, ARC_X: { choice: 'nonsense' }, ARC_Y: 5 }, archetypeSettings: { suggest: 'yes' } });
  assert.deepEqual(Object.keys(kept.archetypes), ['ARC_RIGGER']);
  assert.equal(kept.archetypeSettings.suggest, false, 'only an explicit true opts in');
  assert.equal(normalizeBeta({ archetypeSettings: { suggest: true } }).archetypeSettings.suggest, true);
  assert.equal(hasBetaData(defaultBeta(), defaultBetaPrivate()), false);
  const b = defaultBeta();
  setArchetypeChoice(b, 'ARC_BRAT', 'not_me');
  assert.equal(hasBetaData(b, defaultBetaPrivate()), true);
});

test('export: includes me / maybe only, never not_me', () => {
  const b = defaultBeta();
  setArchetypeChoice(b, 'ARC_RIGGER', 'me');
  setArchetypeChoice(b, 'ARC_SWITCH', 'maybe');
  setArchetypeChoice(b, 'ARC_BRAT', 'not_me');
  const ex = buildBetaExport(b, defaultBetaPrivate());
  assert.deepEqual(Object.keys(ex.archetypes).sort(), ['ARC_RIGGER', 'ARC_SWITCH']);
  assert.ok(!JSON.stringify(ex).includes('ARC_BRAT'));
  assert.ok(!JSON.stringify(ex).includes('not_me'));
});

test('areas: derived from often_involves concepts', () => {
  const areas = archetypeAreas(content, content.archetypeById.ARC_RIGGER);
  assert.ok(areas.includes('DOM_BONDAGE_RESTRAINT'));
});
