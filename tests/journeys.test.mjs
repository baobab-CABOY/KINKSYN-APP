// Example journeys + tutorial (0.9.0): content integrity. Synthetic, fictional data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexBetaContent } from '../js/beta/content.js';
import { JOURNEYS, journeyById, buildJourneyProfile, stepAction } from '../js/beta/journeys.js';
import { JOURNEY_NEGOTIATIONS } from '../js/data/journeys-v1.js';
import { TUTORIAL } from '../js/data/tutorial-v1.js';
import { toolById, articleById, negotiationItems } from '../js/beta/toolkit/registry.js';
import { ROOTS } from '../js/data/roots-v1.js';
import { buildBetaGraphModel } from '../js/beta/model.js';
import { buildBetaExport } from '../js/beta/store.js';

const raw = JSON.parse(readFileSync(new URL('../js/data/questionnaire-beta-v1.json', import.meta.url)));
const cl = JSON.parse(readFileSync(new URL('../js/data/checklist-beta-v1.json', import.meta.url)));
const arc = JSON.parse(readFileSync(new URL('../js/data/archetypes-beta-v1.json', import.meta.url)));
const content = indexBetaContent(raw, cl, arc);
const ROUTES = new Set(['home', 'snapshot', 'deep', 'checklist', 'archetypes', 'negotiate', 'toolkit', 'library', 'map', 'journeys', 'tutorial', 'data']);
const VIEWS = new Set(['graph', 'brain', 'tree', 'wheel', 'radar', 'grid', 'list', 'reference']);
const ARCS = new Set((arc.archetypes || arc).map(a => a.id));

test('10 journeys, unique ids, adults, partners point both ways', () => {
  assert.equal(JOURNEYS.length, 10);
  assert.equal(new Set(JOURNEYS.map(j => j.id)).size, 10);
  for (const j of JOURNEYS) {
    assert.ok(j.age >= 18, `${j.id} is an adult`);
    if (j.partner) assert.equal(journeyById[j.partner].partner, j.id, `${j.id} ↔ ${j.partner}`);
    for (const a of [...j.archetypes.me, ...j.archetypes.maybe]) assert.ok(ARCS.has(a), `${j.id}: archetype ${a}`);
  }
});

test('every story step points at something real', () => {
  for (const j of JOURNEYS) {
    assert.ok(j.story.length >= 4, `${j.id} story length`);
    for (const s of j.story) {
      const g = s.go;
      if (g.route) assert.ok(ROUTES.has(g.route), `${j.id}: route ${g.route}`);
      if (g.tool) assert.ok(toolById[g.tool], `${j.id}: tool ${g.tool}`);
      if (g.article) assert.ok(articleById[g.article], `${j.id}: article ${g.article}`);
      if (g.root) assert.ok(ROOTS.some(r => r.id === g.root), `${j.id}: root ${g.root}`);
      if (g.risk) assert.ok(content.checklistById[g.risk], `${j.id}: risk ${g.risk}`);
      if (g.view) assert.ok(VIEWS.has(g.view), `${j.id}: view ${g.view}`);
      if (g.nego) assert.ok(JOURNEY_NEGOTIATIONS[j.id], `${j.id}: has a negotiation`);
      assert.match(stepAction(g, j.id), /^app\.journeyLoad\('[a-z]+', true\)/);
    }
  }
});

test('profiles build completely; toolkit survives normalisation; plans link to real negotiations', () => {
  for (const j of JOURNEYS) {
    const { beta, betaPrivate } = buildJourneyProfile(content, j.id);
    assert.equal(Object.keys(beta.responses).length, 36, `${j.id} concepts`);
    assert.equal(beta.journey, j.id);
    const tk = betaPrivate.toolkit;
    for (const [tid, rec] of Object.entries(j.toolkit.cards || {})) assert.deepEqual(Object.keys(tk.cards[tid].fields).sort(), Object.keys(rec.fields).sort(), `${j.id} card ${tid} kept whole`);
    for (const [tid, list] of Object.entries(j.toolkit.logs || {})) {
      assert.equal(tk.logs[tid].length, list.length, `${j.id} log ${tid}`);
      list.forEach((e, i) => assert.deepEqual(Object.keys(tk.logs[tid][i].fields).sort(), Object.keys(e.fields).sort(), `${j.id} ${tid}[${i}] fields kept`));
    }
    for (const p of tk.logs.TL_PLAN || []) if (p.fields.nego) assert.ok(betaPrivate.negotiations.some(n => n.id === p.fields.nego), `${j.id}: plan nego exists`);
    for (const lid of j.limits) assert.equal(betaPrivate.checklistLimits[lid], true);
    // Private journey data never reaches the graph model or a default export.
    const marker = JSON.stringify(tk);
    assert.ok(!JSON.stringify(buildBetaGraphModel(content, beta)).includes('rootJournal'));
    const exp = JSON.stringify(buildBetaExport(beta, betaPrivate));
    for (const v of Object.values(tk.rootJournal)) assert.ok(!exp.includes(v));
    assert.ok(marker.length > 10);
  }
});

test('pair negotiations: agreed activities exist and some survive into plans', () => {
  for (const id of ['theo', 'ines', 'noor']) {
    const n = JOURNEY_NEGOTIATIONS[id];
    for (const cid of Object.keys(n.answers.activities)) assert.ok(content.checklistById[cid], `${id}: ${cid}`);
    assert.ok(negotiationItems(n).length >= 2, `${id}: agreed items`);
  }
});

test('tutorial: 16 chapters, unique ids, examples valid, actions are id-only', () => {
  assert.equal(TUTORIAL.length, 16);
  assert.equal(new Set(TUTORIAL.map(c => c.id)).size, 16);
  for (const c of TUTORIAL) {
    assert.ok(c.body.length && c.try.length, c.id);
    for (const [, act] of c.try) assert.match(act, /^app\./, `${c.id} action`);
    if (c.example) assert.ok(journeyById[c.example[0]]?.story[c.example[1]], `${c.id} example`);
    assert.ok(!/\d+\s*%|your score/i.test(c.body.join(' ')), `${c.id}: no scores or percentages`);
  }
});
