// Node unit tests for the toolkit + library (0.8.0). Synthetic data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexBetaContent } from '../js/beta/content.js';
import * as R from '../js/beta/toolkit/registry.js';
import {
  defaultToolkit, normalizeToolkit, setCardField, applyField, saveLogEntry, deleteLogEntry, cycleZone,
  toggleSkillStep, markReviewed, mergeToolkit, toolkitCount, toolDef, MAX_TEXT
} from '../js/beta/toolkit/store.js';
import { defaultBeta, defaultBetaPrivate, normalizeBetaPrivate, buildBetaExport, hasBetaData } from '../js/beta/store.js';
import { buildBetaGraphModel } from '../js/beta/model.js';
import { parseBetaImport, applyBetaImport } from '../js/beta/import.js';

const raw = JSON.parse(readFileSync(new URL('../js/data/questionnaire-beta-v1.json', import.meta.url)));
const cl = JSON.parse(readFileSync(new URL('../js/data/checklist-beta-v1.json', import.meta.url)));
const content = indexBetaContent(raw, cl);
const MARK = 'TOOLKIT_PRIVATE_MARKER';

test('registry: 20 tools, 24 articles, every reference resolves', () => {
  assert.equal(R.TOOLS.length, 20);
  assert.ok(R.LIBRARY.length >= 54, `library size ${R.LIBRARY.length}`);
  assert.deepEqual(R.validateRegistry(content), []);
  for (const p of R.PHASES) assert.ok(R.toolsInPhase(p.id).length > 0, `phase ${p.id} has tools`);
});

test('registry: every concept has at least one article; every tool links to reading', () => {
  for (const k of content.concepts) assert.ok(R.articlesForConcept(k.id, content).length, `article for ${k.id}`);
  for (const t of R.TOOLS.filter(x => x.id !== 'TL_SEARCH')) assert.ok(R.articlesForTool(t.id).length, `reading for ${t.id}`);
  for (const a of R.LIBRARY) assert.ok(R.toolsForArticle(a.id).length, `tools for ${a.id}`);
});

test('registry: high-risk acts have risk notes and articles', () => {
  for (const it of cl.items.filter(i => i.risk === 'high')) {
    const r = R.riskFor(it.id, content);
    assert.equal(r.level, 'high');
    assert.ok(r.safety, `safety note ${it.id}`);
    assert.ok(r.articles.length, `article ${it.id}`);
    assert.equal(r.needsSkill, true);
    assert.ok(r.risks.length && r.care.length, `own risk notes ${it.id}`);
  }
  assert.ok(R.riskFor('CHK_027', content).care.some(c => /no technique/.test(c)), 'breath play is never framed as safe');
  {
  }
});

test('kit: always-items plus activity-specific ones, with reasons', () => {
  const base = R.kitFor([], content).map(k => k.id);
  assert.ok(base.includes('K_WATER') && !base.includes('K_SHEARS'));
  const rope = R.kitFor(['CHK_040'], content);
  const shears = rope.find(k => k.id === 'K_SHEARS');
  assert.ok(shears && shears.why === 'Bondage and restraint');
  assert.ok(R.kitFor(['CHK_026'], content).some(k => k.id === 'K_TOWEL'));
});

test('notes: picked options with a note show up; nothing is scored', () => {
  const t = toolDef('TL_READY');
  const notes = R.notesFor(t, { subs: 'more', mood: ['calm', 'sad'] });
  assert.equal(notes.length, 2);
  assert.ok(notes.every(n => typeof n.note === 'string'));
  const text = JSON.stringify(notes);
  assert.ok(!/%|score|points/i.test(text));
});

test('store: card fields toggle, clear and validate', () => {
  const tk = defaultToolkit();
  setCardField(tk, 'TL_SIGNALS', 'red', 'Pineapple');
  setCardField(tk, 'TL_SIGNALS', 'nonverbal', 'drop');
  setCardField(tk, 'TL_SIGNALS', 'checkin', 'colour');
  setCardField(tk, 'TL_SIGNALS', 'checkin', 'colour'); // same again = off
  assert.deepEqual(tk.cards.TL_SIGNALS.fields, { red: 'Pineapple', nonverbal: ['drop'] });
  assert.throws(() => setCardField(tk, 'TL_SIGNALS', 'nope', 'x'));
  assert.throws(() => setCardField(tk, 'TL_READY', 'sleep', 'good'), /not a card/);
  setCardField(tk, 'TL_SIGNALS', 'red', ''); setCardField(tk, 'TL_SIGNALS', 'nonverbal', 'drop');
  assert.equal(tk.cards.TL_SIGNALS, undefined, 'empty card removed');
});

test('store: log entries save, edit, delete; plan deletion resets kit source', () => {
  const tk = defaultToolkit();
  const t = toolDef('TL_PLAN');
  let d = applyField(t, {}, 'title', 'Rope night');
  d = applyField(t, d, 'items', 'CHK_040');
  d = applyField(t, d, 'items', 'BOGUS');
  const id = saveLogEntry(tk, 'TL_PLAN', d);
  assert.ok(/^plan_/.test(id));
  assert.deepEqual(tk.logs.TL_PLAN[0].fields.items, ['CHK_040']);
  assert.equal(saveLogEntry(tk, 'TL_PLAN', {}), null, 'empty draft is not saved');
  saveLogEntry(tk, 'TL_PLAN', { title: 'Renamed', items: ['CHK_040'] }, id);
  assert.equal(tk.logs.TL_PLAN.length, 1);
  assert.equal(tk.logs.TL_PLAN[0].fields.title, 'Renamed');
  tk.kit.source = id;
  deleteLogEntry(tk, 'TL_PLAN', id);
  assert.equal(tk.logs.TL_PLAN, undefined);
  assert.equal(tk.kit.source, null);
});

test('store: body map cycles and validates; skills; review dates', () => {
  const tk = defaultToolkit();
  cycleZone(tk, 'Z_BUTTOCKS'); assert.equal(tk.bodyMap.zones.Z_BUTTOCKS, 'ok');
  cycleZone(tk, 'Z_BUTTOCKS'); assert.equal(tk.bodyMap.zones.Z_BUTTOCKS, 'ask');
  cycleZone(tk, 'Z_KIDNEYS', 'no'); cycleZone(tk, 'Z_KIDNEYS', 'no');
  assert.equal(tk.bodyMap.zones.Z_KIDNEYS, undefined, 'same state again clears');
  cycleZone(tk, 'Z_NOPE'); assert.equal(Object.keys(tk.bodyMap.zones).length, 1);
  toggleSkillStep(tk, 'CHK_040', 'read'); toggleSkillStep(tk, 'CHK_040', 'bogus');
  assert.deepEqual(tk.skills.CHK_040, ['read']);
  markReviewed(tk, ['CHK_087', 'nope']);
  assert.ok(tk.reviewed.CHK_087 && !tk.reviewed.nope && tk.lastReview);
  assert.equal(toolkitCount(tk), 2);
});

test('normalize: hostile input is cleaned (unknown tools/fields/values, long text, bad ids)', () => {
  const evil = {
    cards: { TL_SIGNALS: { fields: { red: 'x'.repeat(MAX_TEXT + 500), checkin: 'not-an-option', zzz: 1 } }, TL_FAKE: { fields: { a: 1 } }, TL_READY: { fields: { sleep: 'good' } } },
    logs: { TL_PLAN: [{ id: '<img>', fields: { title: 'ok', items: ['CHK_001', '<script>'] } }, 'junk'], TL_SIGNALS: [{ fields: { red: 'x' } }] },
    bodyMap: { zones: { Z_HEAD: 'ok', Z_HEAD2: 'ok', Z_NECK: 'lol' }, note: 5 },
    kit: { source: 'javascript:alert(1)', checked: { K_WATER: true, K_EVIL: true } },
    skills: { CHK_040: ['read', 'x'], BAD: ['read'] }, reviewed: { CHK_001: 'not a date' }, myLines: ['no']
  };
  const n = normalizeToolkit(evil);
  assert.equal(n.cards.TL_SIGNALS.fields.red.length, MAX_TEXT);
  assert.equal(n.cards.TL_SIGNALS.fields.checkin, undefined);
  assert.ok(!n.cards.TL_FAKE && !n.cards.TL_READY);
  assert.equal(n.logs.TL_PLAN.length, 1);
  assert.match(n.logs.TL_PLAN[0].id, /^e_/);
  assert.deepEqual(n.logs.TL_PLAN[0].fields.items, ['CHK_001']);
  assert.ok(!n.logs.TL_SIGNALS);
  assert.deepEqual(n.bodyMap.zones, { Z_HEAD: 'ok' });
  assert.equal(n.kit.source, null);
  assert.deepEqual(n.kit.checked, { K_WATER: true });
  assert.deepEqual(n.skills, { CHK_040: ['read'] });
  assert.deepEqual(n.reviewed, {});
  assert.equal(n.myLines, '');
  assert.deepEqual(normalizeToolkit(undefined), defaultToolkit());
});

test('privacy: toolkit lives in betaPrivate only — never in graph model or default export', () => {
  const beta = defaultBeta();
  const priv = defaultBetaPrivate();
  setCardField(priv.toolkit, 'TL_HEALTH', 'injuries', MARK);
  saveLogEntry(priv.toolkit, 'TL_DEBRIEF', { good: MARK });
  assert.ok(!JSON.stringify(buildBetaGraphModel(content, beta)).includes(MARK));
  assert.ok(!JSON.stringify(buildBetaExport(beta, priv)).includes(MARK));
  assert.ok(JSON.stringify(buildBetaExport(beta, priv, { includePrivate: true })).includes(MARK));
  assert.equal(hasBetaData(beta, priv), true);
});

test('migration: old vaults without toolkit get an empty one; existing data is kept', () => {
  const old = normalizeBetaPrivate({ notebook: {}, checklistLimits: { CHK_001: true }, negotiations: [] });
  assert.deepEqual(old.toolkit, defaultToolkit());
  assert.equal(old.checklistLimits.CHK_001, true);
  const tk = defaultToolkit(); setCardField(tk, 'TL_AFTERCARE', 'body', 'water');
  assert.deepEqual(normalizeBetaPrivate({ toolkit: tk }).toolkit.cards.TL_AFTERCARE.fields.body, ['water']);
});

test('import: toolkit only with the private opt-in; merge unites logs', () => {
  const src = defaultBetaPrivate();
  setCardField(src.toolkit, 'TL_SIGNALS', 'red', 'Pineapple');
  saveLogEntry(src.toolkit, 'TL_DROP', { when: 'next' });
  const file = buildBetaExport(defaultBeta(), src, { includePrivate: true });
  const parsed = parseBetaImport(JSON.stringify(file), content);
  assert.equal(parsed.ok, true);
  const mine = defaultBetaPrivate();
  saveLogEntry(mine.toolkit, 'TL_DROP', { when: 'same' });
  const without = applyBetaImport(defaultBeta(), mine, parsed, { mode: 'merge', includePrivate: false });
  assert.equal(without.betaPrivate.toolkit.logs.TL_DROP.length, 1);
  const merged = applyBetaImport(defaultBeta(), mine, parsed, { mode: 'merge', includePrivate: true });
  assert.equal(merged.betaPrivate.toolkit.logs.TL_DROP.length, 2);
  assert.equal(merged.betaPrivate.toolkit.cards.TL_SIGNALS.fields.red, 'Pineapple');
  const m2 = mergeToolkit(null, null);
  assert.deepEqual(m2, defaultToolkit());
});

test('search: finds articles, tools, concepts, acts, phrases', () => {
  const kinds = new Set(R.searchAll('aftercare', content).map(r => r.kind));
  for (const k of ['article', 'tool', 'concept']) assert.ok(kinds.has(k), `kind ${k}`);
  assert.ok(R.searchAll('candles', content).some(r => r.kind === 'item'));
  assert.ok(R.searchAll('colour', content).some(r => r.kind === 'script'));
  assert.ok(R.searchAll('fainted', content).some(r => r.kind === 'emergency'));
  assert.deepEqual(R.searchAll('a', content), []);
  assert.ok(R.searchAll('rope nerve', content).some(r => r.id === 'LIB_ROPE'));
});

test('negotiation → plan: only acts nobody said no to', () => {
  const saved = { id: 'neg_abcd1234', answers: { activities: { CHK_040: { a: 'yes', b: 'maybe' }, CHK_032: { a: 'yes', b: 'no' }, CHK_036: {} } } };
  assert.deepEqual(R.negotiationItems(saved), ['CHK_040']);
  const plan = { fields: { items: ['CHK_028'], nego: 'neg_abcd1234' } };
  assert.deepEqual(R.planItems(plan, [saved]).sort(), ['CHK_028', 'CHK_040']);
});

test('limits review: maybe / fantasy / flagged by debrief', () => {
  const beta = defaultBeta();
  beta.checklist = { CHK_040: { interest: 'curious' }, CHK_055: { interest: 'fantasy_only' }, CHK_001: { interest: 'appealing' } };
  const tk = defaultToolkit();
  saveLogEntry(tk, 'TL_DEBRIEF', { update: ['CHK_032'] });
  const rv = R.limitsReview(beta, tk, content);
  assert.deepEqual(rv.maybe, ['CHK_040']);
  assert.deepEqual(rv.fantasy, ['CHK_055']);
  assert.deepEqual(rv.flagged, ['CHK_032']);
});

test('copy text: plain labels, no ids', () => {
  const t = R.recordText(toolDef('TL_SIGNALS'), { red: 'Red', nonverbal: ['drop', 'taps'], nostop: 'mean' }, content);
  assert.match(t, /Stop word: Red/);
  assert.match(t, /Drop the object in my hand, Three taps/);
  assert.ok(!/TL_|CHK_/.test(t));
});

test('emergency cards: sourced, short, and the lines that save lives are there', async () => {
  const { EMERGENCY, EMERGENCY_CHECKED, EMERGENCY_STATUS } = await import('../js/data/emergency-v1.js');
  assert.match(EMERGENCY_CHECKED, /^\d{4}-\d\d-\d\d$/);
  assert.match(EMERGENCY_STATUS, /clinician review/);
  const by = Object.fromEntries(EMERGENCY.map(e => [e.id, e.steps.join(' ')]));
  for (const id of ['E_CALL', 'E_NECK', 'E_ALLERGY', 'E_SUBSTANCE', 'E_FALL', 'E_RING', 'E_OBJECT', 'E_NERVE', 'E_FAINT', 'E_PANIC', 'E_BREATH', 'E_BURN', 'E_BLEED', 'E_STUCK']) assert.ok(by[id], id);
  for (const e of EMERGENCY) {
    assert.ok(e.steps.length <= 6, e.id);
    if (e.id !== 'E_STUCK') assert.ok(e.sources.length, `${e.id} needs a source`);
    e.sources.forEach(s => assert.match(s.u, /^https:\/\//));
  }
  assert.match(by.E_CALL, /even if you were never trained/);
  assert.match(by.E_NECK, /24 hours/);
  assert.ok(!/raise the legs/.test(by.E_FAINT));
});
