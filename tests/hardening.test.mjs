// Node unit tests for workstream B (import validation, chunked base64 crypto, checklist conflicts).
// Run: node --test tests/*.test.mjs   Synthetic data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexBetaContent } from '../js/beta/content.js';
import { defaultBeta, defaultBetaPrivate, buildBetaExport, toggleListValue, toggleDomainState, setChecklistChoice, toggleChecklistLimit } from '../js/beta/store.js';
import { parseBetaImport, applyBetaImport, IMPORT_TEXT_MAX } from '../js/beta/import.js';
import { checklistConflicts } from '../js/beta/conflicts.js';
import { vaultCrypto, bytesToBase64, base64ToBytes } from '../js/core/crypto.js';

const raw = JSON.parse(readFileSync(new URL('../js/data/questionnaire-beta-v1.json', import.meta.url)));
const checklist = JSON.parse(readFileSync(new URL('../js/data/checklist-beta-v1.json', import.meta.url)));
const content = indexBetaContent(raw, checklist);
const XSS = '<img src=x onerror="alert(1)">';

function sampleState() {
  const beta = defaultBeta();
  const priv = defaultBetaPrivate();
  toggleListValue(beta, 'ACT_TICKLING', 'relationship_states', 'curious');
  toggleListValue(beta, 'ACT_TICKLING', 'action_directions', content.direction_options[0].id);
  toggleDomainState(beta, 'DOM_POWER_EXCHANGE', 'fantasy_only');
  setChecklistChoice(beta, 'CHK_001', 'interest', 'appealing');
  toggleChecklistLimit(priv, 'CHK_001');
  priv.conceptBoundaries.ACT_TICKLING = { status: 'hard_limit', details: 'SYNTH', shareable: false, updated_at: null };
  return { beta, priv };
}

test('import: round trip of an export (merge) restores answers, private only on opt-in', () => {
  const { beta, priv } = sampleState();
  const exp = buildBetaExport(beta, priv, { includePrivate: true });
  const parsed = parseBetaImport(JSON.stringify(exp), content);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.counts.concepts, 1);
  assert.equal(parsed.counts.areas, 1);
  assert.equal(parsed.counts.checklist, 1);
  assert.equal(parsed.counts.private, 2);
  assert.equal(parsed.dropped, 0);

  const without = applyBetaImport(defaultBeta(), defaultBetaPrivate(), parsed, {});
  assert.deepEqual(without.beta.responses.ACT_TICKLING.relationship_states, ['curious']);
  assert.deepEqual(without.beta.domainResponses.DOM_POWER_EXCHANGE.relationship_states, ['fantasy_only']);
  assert.equal(without.beta.checklist.CHK_001.interest, 'appealing');
  assert.deepEqual(without.betaPrivate.conceptBoundaries, {});
  assert.deepEqual(without.betaPrivate.checklistLimits, {});

  const withPriv = applyBetaImport(defaultBeta(), defaultBetaPrivate(), parsed, { includePrivate: true });
  assert.equal(withPriv.betaPrivate.conceptBoundaries.ACT_TICKLING.status, 'hard_limit');
  assert.equal(withPriv.betaPrivate.checklistLimits.CHK_001, true);
});

test('import: merge keeps other answers, file wins; replace drops them', () => {
  const { beta } = sampleState();
  const mine = defaultBeta();
  toggleDomainState(mine, 'DOM_SENSATION_IMPACT', 'curious');
  toggleListValue(mine, 'ACT_TICKLING', 'relationship_states', 'not_interested');
  const parsed = parseBetaImport(buildBetaExport(beta, defaultBetaPrivate()), content);
  const merged = applyBetaImport(mine, defaultBetaPrivate(), parsed, { mode: 'merge' });
  assert.ok(merged.beta.domainResponses.DOM_SENSATION_IMPACT);
  assert.deepEqual(merged.beta.responses.ACT_TICKLING.relationship_states, ['curious']);
  const replaced = applyBetaImport(mine, defaultBetaPrivate(), parsed, { mode: 'replace' });
  assert.equal(replaced.beta.domainResponses.DOM_SENSATION_IMPACT, undefined);
});

test('import: hostile input is sanitised (unknown ids/values dropped, strings capped)', () => {
  const hostile = {
    export_type: 'kinksyn_beta_self_reflection',
    responses: [
      { concept_id: 'ACT_TICKLING', relationship_states: ['curious', XSS, 'nope'], note: 'x'.repeat(IMPORT_TEXT_MAX + 500), time_context: XSS, experience: 'some' },
      { concept_id: XSS, relationship_states: ['curious'] },
      { concept_id: '__proto__', relationship_states: ['curious'] },
      'garbage', null
    ],
    domain_responses: { [XSS]: { relationship_states: ['curious'] }, DOM_SENSATION_IMPACT: { relationship_states: [XSS, 'curious', 'curious'] } },
    checklist: { [XSS]: { interest: 'appealing' }, CHK_001: { interest: XSS, roles: [XSS, 'receiving'], experience: 'tried' }, CHK_002: { interest: XSS } },
    snapshot: { answers: { [XSS]: { values: ['a'] }, SNAP_08: { value: XSS } }, step: 999 },
    deep_map: { answers: { DEEP_H2: { text: 'private must not land in deep answers' } }, lastModule: XSS },
    private_boundaries: { notebook: { [XSS]: { text: XSS } }, conceptBoundaries: { ACT_TICKLING: { status: XSS } }, checklistLimits: { CHK_001: 'yes', [XSS]: true } }
  };
  const p = parseBetaImport(JSON.stringify(hostile), content);
  assert.equal(p.ok, true);
  assert.deepEqual(Object.keys(p.data.responses), ['ACT_TICKLING']);
  const rec = p.data.responses.ACT_TICKLING;
  assert.deepEqual(rec.relationship_states, ['curious']);
  assert.equal(rec.time_context, 'unspecified');
  assert.equal(rec.experience, 'some');
  assert.equal(rec.note.length, IMPORT_TEXT_MAX);
  assert.equal(rec.boundary.status, 'not_disclosed');
  assert.deepEqual(Object.keys(p.data.domainResponses), ['DOM_SENSATION_IMPACT']);
  assert.deepEqual(p.data.domainResponses.DOM_SENSATION_IMPACT.relationship_states, ['curious']);
  assert.deepEqual(Object.keys(p.data.checklist), ['CHK_001']);
  assert.deepEqual(p.data.checklist.CHK_001.roles, ['receiving']);
  assert.equal(p.data.checklist.CHK_001.interest, null);
  assert.deepEqual(p.data.snapshot.answers, {});
  assert.ok(p.data.snapshot.step < content.questionnaires.snapshot.questions.length);
  assert.deepEqual(p.data.deep.answers, {}, 'private-module answers never land in deep answers');
  assert.equal(p.data.deep.lastModule, null);
  assert.equal(p.counts.private, 0);
  assert.ok(p.dropped > 5);
  assert.ok(p.truncated >= 1);
  assert.ok(!JSON.stringify(p.data).includes('<img'), 'no hostile markup survives in ids/values');
  assert.equal(Object.getPrototypeOf(p.data.responses), Object.prototype);
});

test('import: rejects non-exports and broken JSON gracefully', () => {
  assert.equal(parseBetaImport('{not json', content).ok, false);
  assert.equal(parseBetaImport('[1,2]', content).ok, false);
  assert.equal(parseBetaImport(JSON.stringify({ export_type: 'something_else' }), content).ok, false);
  assert.equal(parseBetaImport('x'.repeat(2_000_001), content).ok, false);
});

test('crypto: chunked base64 handles >200 KB and round-trips an encrypted payload', async () => {
  const big = new Uint8Array(300_000);
  for (let i = 0; i < big.length; i++) big[i] = (i * 31 + 7) & 0xff;
  const b64 = bytesToBase64(big);
  assert.deepEqual(base64ToBytes(b64), big);
  assert.equal(b64, Buffer.from(big).toString('base64'));

  const payload = { blob: 'é✓'.repeat(80_000), n: 42 }; // > 200 KB of UTF-8
  assert.ok(JSON.stringify(payload).length > 160_000);
  const env = await vaultCrypto.encryptPayload(payload, 'synthetic-pass');
  assert.equal(env.encrypted, true);
  assert.ok(env.cipher.length > 200_000);
  assert.deepEqual(await vaultCrypto.decryptPayload(env, 'synthetic-pass'), payload);
  await assert.rejects(vaultCrypto.decryptPayload(env, 'wrong'));
});

test('conflicts: Yes/Maybe + private hard limit only', () => {
  const beta = defaultBeta();
  const priv = defaultBetaPrivate();
  setChecklistChoice(beta, 'CHK_001', 'interest', 'appealing');
  setChecklistChoice(beta, 'CHK_002', 'interest', 'curious');
  setChecklistChoice(beta, 'CHK_003', 'interest', 'not_interested');
  ['CHK_001', 'CHK_002', 'CHK_003', 'CHK_004'].forEach(id => toggleChecklistLimit(priv, id));
  assert.deepEqual(checklistConflicts(beta, priv), ['CHK_001', 'CHK_002']);
  assert.deepEqual(checklistConflicts(beta, defaultBetaPrivate()), []);
  assert.deepEqual(checklistConflicts(null, null), []);
});

// ---- Integration (merge of workstreams A + B): archetypes survive import ----
import { parseBetaImport as _parse, applyBetaImport as _apply } from '../js/beta/import.js';
import { buildBetaExport as _export, defaultBeta as _db, defaultBetaPrivate as _dp } from '../js/beta/store.js';
import { indexBetaContent as _index } from '../js/beta/content.js';
import { readFileSync as _read } from 'node:fs';
import { test as _test } from 'node:test';
import _assert from 'node:assert/strict';

_test('import: archetype choices round-trip; unknown ids and "not me" dropped; settings kept on replace', () => {
  const raw = JSON.parse(_read(new URL('../js/data/questionnaire-beta-v1.json', import.meta.url)));
  const chk = JSON.parse(_read(new URL('../js/data/checklist-beta-v1.json', import.meta.url)));
  const arc = JSON.parse(_read(new URL('../js/data/archetypes-beta-v1.json', import.meta.url)));
  const content = _index(raw, chk, arc);
  const ids = (arc.archetypes || arc.items || []).map(a => a.id);
  const b = _db();
  b.archetypes[ids[0]] = { choice: 'me' };
  b.archetypes[ids[1]] = { choice: 'not_me' };
  const file = _export(b, _dp());
  file.archetypes.ARC_FAKE = { choice: 'me' };
  const parsed = _parse(JSON.stringify(file), content);
  _assert.equal(parsed.ok, true);
  _assert.deepEqual(Object.keys(parsed.data.archetypes), [ids[0]]);
  const target = _db();
  target.archetypeSettings.suggest = true;
  target.archetypes[ids[2]] = { choice: 'maybe' };
  const merged = _apply(target, _dp(), parsed, { mode: 'merge' }).beta;
  _assert.ok(merged.archetypes[ids[0]] && merged.archetypes[ids[2]]);
  const replaced = _apply(target, _dp(), parsed, { mode: 'replace' }).beta;
  _assert.deepEqual(Object.keys(replaced.archetypes), [ids[0]]);
  _assert.equal(replaced.archetypeSettings.suggest, true);
});
