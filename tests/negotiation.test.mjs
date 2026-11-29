// Node unit tests for the negotiation module (pure engine + demos). Synthetic data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexBetaContent } from '../js/beta/content.js';
import { normalizeBetaPrivate, defaultBetaPrivate, hasBetaData, defaultBeta } from '../js/beta/store.js';
import {
  newNegotiation, buildSteps, activityItems, preZone, classifyItem, buildSummary, sceneFlags, parsePartnerChecklist,
  cleanChecklist, summaryText, savedRecord, riskyPicks
} from '../js/beta/negotiation/engine.js';
import { NEGOTIATION_DEMOS } from '../js/beta/negotiation/demos.js';
import { NEGOTIATION_QUESTIONS, STARTER_ITEMS, LIMIT_EFFECTS, HEALTH_EFFECTS, PLAY_EXAMPLES, SAFETY_NOTES, SAFER_SWAPS } from '../js/data/negotiation-v1.js';

const raw = JSON.parse(readFileSync(new URL('../js/data/questionnaire-beta-v1.json', import.meta.url)));
const cl = JSON.parse(readFileSync(new URL('../js/data/checklist-beta-v1.json', import.meta.url)));
const content = indexBetaContent(raw, cl);
const ids = new Set(cl.items.map(i => i.id));

test('content: every referenced item and concept exists', () => {
  [...STARTER_ITEMS.short, ...STARTER_ITEMS.long, ...Object.keys(SAFETY_NOTES), ...Object.keys(SAFER_SWAPS)].forEach(id => assert.ok(ids.has(id), id));
  [...Object.values(LIMIT_EFFECTS), ...Object.values(HEALTH_EFFECTS)].forEach(e => e.items.forEach(id => assert.ok(ids.has(id), id)));
  Object.keys(PLAY_EXAMPLES).forEach(c => assert.ok(content.conceptById[c], c));
  NEGOTIATION_QUESTIONS.forEach(q => (q.when?.concepts || []).forEach(c => assert.ok(content.conceptById[c], c)));
  STARTER_ITEMS.short.concat(STARTER_ITEMS.long).forEach(id => assert.equal(content.checklistById[id].risk === 'high', false, `no high-risk starters: ${id}`));
  const qids = NEGOTIATION_QUESTIONS.map(q => q.id);
  assert.equal(new Set(qids).size, qids.length, 'unique question ids');
  assert.ok(Object.keys(LIMIT_EFFECTS).every(k => NEGOTIATION_QUESTIONS.find(q => q.id === 'limits').options.some(o => o.id === k)));
});

test('steps: short is shorter than long; follow-ups appear only when relevant', () => {
  const s = newNegotiation({ version: 'short' });
  const l = newNegotiation({ version: 'long' });
  assert.ok(buildSteps(s, content).length < buildSteps(l, content).length);
  assert.equal(buildSteps(l, content).some(x => x.id === 'impact_detail'), false);
  l.answers.activities.CHK_029 = { a: 'yes', b: 'maybe' };
  assert.equal(buildSteps(l, content).some(x => x.id === 'impact_detail'), true);
  assert.equal(buildSteps(l, content).some(x => x.id === 'safety'), false, 'paddles are standard risk');
  l.answers.activities.CHK_040 = { a: 'yes', b: 'yes' };
  assert.equal(buildSteps(l, content).some(x => x.id === 'safety'), true);
  l.answers.activities.CHK_040.b = 'no';
  assert.deepEqual(riskyPicks(l, content), [], 'a no removes it from the safety step');
});

test('activities: starter list without checklists, targeted with them, declined items hidden', () => {
  const n = newNegotiation({ version: 'short' });
  assert.deepEqual(activityItems(n, content).items, STARTER_ITEMS.short);
  const t = newNegotiation({ checklistA: { CHK_040: { interest: 'appealing', roles: [] }, CHK_030: { interest: 'not_interested' } },
    checklistB: { CHK_040: { interest: 'appealing' }, CHK_048: { interest: 'curious' } } });
  const r = activityItems(t, content);
  assert.equal(r.targeted, true);
  assert.deepEqual(r.items, ['CHK_040', 'CHK_048'], 'both-yes first, declined hidden');
  assert.equal(r.hiddenDeclined, 1);
  assert.equal(preZone('CHK_040', t), 'likely_fun');
  assert.equal(preZone('CHK_048', t), 'to_talk');
  t.showAll = true;
  assert.equal(activityItems(t, content).items.length, cl.items.length);
});

test('zones: fun / grey / danger rules', () => {
  const n = newNegotiation({ names: { a: 'A', b: 'B' } });
  const set = (id, a, b) => { n.answers.activities[id] = { a, b }; return classifyItem(id, n, content); };
  assert.equal(set('CHK_090', 'yes', 'yes').zone, 'fun');
  assert.equal(set('CHK_091', 'yes', 'maybe').zone, 'grey');
  assert.equal(set('CHK_028', 'yes', 'no').zone, 'danger');
  assert.equal(set('CHK_048', 'yes', null).zone, 'grey', 'only one answered');
  assert.equal(set('CHK_040', 'yes', 'yes').zone, 'grey', 'elevated without safety answers');
  n.answers.safety.CHK_040 = ['done_before', 'gear'];
  assert.equal(classifyItem('CHK_040', n, content).zone, 'fun');
  assert.equal(set('CHK_043', 'yes', 'yes').zone, 'danger', 'high risk without training');
  n.answers.safety.CHK_043 = ['done_before', 'gear', 'learned'];
  assert.equal(classifyItem('CHK_043', n, content).zone, 'grey', 'high risk stays at least grey');
  n.answers.substances = { a: 'light', b: 'sober' };
  assert.equal(classifyItem('CHK_043', n, content).zone, 'danger', 'not with a drink');
  n.answers.limits = { a: [], b: ['no_sex'] };
  assert.equal(set('CHK_094', 'yes', 'yes').zone, 'danger', 'limits move items to danger');
  n.answers.health = { a: ['breathing'], b: [] };
  assert.equal(set('CHK_050', 'yes', 'yes').zone, 'danger', 'health cross-check');
  n.answers.checkin = { a: 'grounded', b: 'not_today' };
  assert.equal(classifyItem('CHK_090', n, content).zone, 'danger');
  assert.equal(buildSummary(n, content).blocked, true);
});

test('flags: missing stop signal, same role, intensity gap', () => {
  const n = newNegotiation();
  assert.ok(sceneFlags(n).some(f => f.level === 'danger' && /stop signal/.test(f.text)));
  n.answers.signals = { shared: ['traffic'] };
  n.answers.roles = { a: 'follow', b: 'follow' };
  assert.ok(sceneFlags(n).some(f => /both want to follow/.test(f.text)));
  assert.equal(sceneFlags(n).some(f => /stop signal/.test(f.text)), false);
});

test('import: reads only checklist interest/roles, ignores private boundaries and junk', () => {
  const exp = JSON.stringify({ export_type: 'kinksyn_beta_self_reflection', checklist: { CHK_001: { interest: 'appealing', roles: ['receiving'], experience: 'tried' }, CHK_999: { interest: 'appealing' }, evil: 1 },
    private_boundaries: { checklistLimits: { CHK_002: true }, notebook: { secret: 'PRIVATE_MARKER' } } });
  const out = parsePartnerChecklist(exp, ids);
  assert.deepEqual(out, { CHK_001: { interest: 'appealing', roles: ['receiving'] } });
  assert.equal(JSON.stringify(out).includes('PRIVATE_MARKER'), false);
  assert.throws(() => parsePartnerChecklist('nope'), /valid JSON/);
  assert.throws(() => parsePartnerChecklist('{}'), /No checklist/);
  assert.equal(cleanChecklist({}), null);
});

test('demos: three, each showing all three zones, with play examples', () => {
  assert.equal(NEGOTIATION_DEMOS.length, 3);
  for (const d of NEGOTIATION_DEMOS) {
    const n = d.build();
    const s = buildSummary(n, content);
    for (const z of ['fun', 'grey', 'danger']) assert.ok(s.zones[z].length > 0, `${d.id} has ${z}`);
    assert.ok(s.ideas.fun.length > 0 && s.ideas.sketch.length > 0, `${d.id} has play examples`);
    assert.ok(summaryText(n, content).includes('FUN ZONE'));
  }
  assert.equal(NEGOTIATION_DEMOS.filter(d => d.build().checklistA).length >= 2, true, 'two demos show dynamic targeting');
});

test('store: negotiations live in betaPrivate, migrate safely, saved record drops imported checklists', () => {
  assert.deepEqual(defaultBetaPrivate().negotiations, []);
  assert.deepEqual(normalizeBetaPrivate({ notebook: {} }).negotiations, []);
  assert.equal(normalizeBetaPrivate({ negotiations: [{ id: 'x' }, 'bad'] }).negotiations.length, 1);
  const n = NEGOTIATION_DEMOS[1].build();
  const rec = savedRecord(n);
  assert.equal('checklistA' in rec || 'checklistB' in rec, false);
  assert.ok(rec.answers.activities.CHK_028);
  assert.equal(hasBetaData(defaultBeta(), { ...defaultBetaPrivate(), negotiations: [rec] }), true);
});

test('play examples: safer swaps for risky wishes, never for a refused item', () => {
  const n = newNegotiation({ names: { a: 'A', b: 'B' } });
  n.answers.activities = { CHK_027: { a: 'maybe', b: 'yes' }, CHK_026: { a: 'yes', b: 'no' } };
  const s = buildSummary(n, content);
  assert.deepEqual(s.ideas.safer.map(x => x.items[0]), [content.checklistById.CHK_027.label]);
});

test('flash cards: per person, short, dynamic, matched to demos', async () => {
  const { flashCards, flashCard, cardText, shortLabel } = await import('../js/beta/negotiation/cards.js');
  const n = newNegotiation({ names: { a: 'A', b: 'B' } });
  let [a, b] = flashCards(n, content);
  assert.equal(a.name, 'A'); assert.equal(b.name, 'B');
  assert.match(a.stop, /No stop signal/);
  // answers change the cards live
  n.answers.signals = { shared: ['word'] }; n.answers.signals_note = { shared: 'banana' };
  n.answers.limits = { a: ['face'], b: [] };
  n.answers.loves = { a: 'spit, being called good', b: '' };
  n.answers.activities = { CHK_033: { a: 'no', b: 'yes' }, CHK_021: { a: 'no', b: 'no' }, CHK_090: { a: 'yes', b: 'yes' }, CHK_028: { a: 'maybe', b: 'yes' } };
  [a, b] = flashCards(n, content);
  assert.match(a.stop, /banana/);
  assert.deepEqual(a.never.shown, ['No face', 'No biting'], 'limit first; face slapping covered by "No face"');
  assert.deepEqual(a.loves.shown.slice(0, 3), ['spit', 'being called good', 'Kissing'], 'own words first');
  assert.ok(a.careful.shown.some(x => /spanking/.test(x)));
  assert.ok(b.loves.shown.includes('Spanking with a hand (slowly)'));
  assert.equal(b.loves.shown.some(x => /Face/i.test(x)), false, "never lists something the partner refused");
  assert.equal(shortLabel('Verbal humiliation or degradation (negotiated)'), 'Verbal humiliation');
  n.answers.checkin = { a: 'not_today' };
  assert.equal(flashCard(n, content, 'a').blocked, true);
  for (const d of NEGOTIATION_DEMOS) {
    const cards = flashCards(d.build(), content);
    cards.forEach(c => {
      assert.ok(c.loves.shown.length > 0 && c.after.shown.length > 0, `${d.id} ${c.name} card filled`);
      Object.values({ n: c.never, c: c.careful, l: c.loves, a: c.after }).forEach(s => assert.ok(s.shown.length <= 6));
      assert.ok(cardText(c).startsWith(c.name));
    });
  }
  const river = flashCards(NEGOTIATION_DEMOS[1].build(), content)[1];
  assert.ok(river.never.shown.includes('No face') && river.never.shown.includes('No latex'));
  assert.equal(river.loves.shown[0], 'counting the strokes');
});
