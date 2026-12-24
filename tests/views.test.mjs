// Node unit tests for workstream C pure helpers: checklist notes, copy-list / print builders,
// radargram split geometry and phone area mode, image-export SVG sanitising. Synthetic data only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexBetaContent } from '../js/beta/content.js';
import { defaultBeta, defaultBetaPrivate, setChecklistChoice, toggleChecklistRole, toggleChecklistLimit, setChecklistNote, buildBetaExport, checklistSummary, CHECKLIST_NOTE_MAX } from '../js/beta/store.js';
import { buildChecklistCopyText, buildChecklistPrintModel } from '../js/beta/checklist-text.js';
import { splitWedges, roleSides, radarAreaMode } from '../js/beta/views/wheel-radar.js';
import { sanitizeSvgMarkup, buildExportSvg, exportFileName } from '../js/beta/export-image.js';

const raw = JSON.parse(readFileSync(new URL('../js/data/questionnaire-beta-v1.json', import.meta.url)));
const checklist = JSON.parse(readFileSync(new URL('../js/data/checklist-beta-v1.json', import.meta.url)));
const content = indexBetaContent(raw, checklist);
const label = id => content.checklistById[id].label;

function sample() {
  const beta = defaultBeta();
  const priv = defaultBetaPrivate();
  setChecklistChoice(beta, 'CHK_001', 'interest', 'appealing');
  toggleChecklistRole(beta, 'CHK_001', 'receiving');
  setChecklistNote(beta, 'CHK_001', 'SECRET-NOTE-MARKER only with a safeword');
  setChecklistChoice(beta, 'CHK_002', 'interest', 'curious');
  setChecklistChoice(beta, 'CHK_003', 'interest', 'not_interested');
  setChecklistChoice(beta, 'CHK_004', 'interest', 'fantasy_only');
  toggleChecklistLimit(priv, 'CHK_005');
  setChecklistNote(beta, 'CHK_006', 'note only');
  return { beta, priv };
}

test('checklist note: setter, note-only item counts as answered, clearing removes it, exported', () => {
  const { beta, priv } = sample();
  assert.equal(beta.checklist.CHK_001.note, 'SECRET-NOTE-MARKER only with a safeword');
  assert.ok(beta.checklist.CHK_006, 'note-only item is kept');
  assert.equal(beta.checklist.CHK_006.interest, undefined);
  const k = content.checklistById.CHK_006.concept_id;
  assert.ok(checklistSummary(content, beta)[k].answered >= 1, 'note-only counts as answered');
  setChecklistNote(beta, 'CHK_006', '   ');
  assert.equal(beta.checklist.CHK_006, undefined, 'blank note on an otherwise empty item removes it');
  setChecklistNote(beta, 'CHK_001', '');
  assert.equal(beta.checklist.CHK_001.note, undefined, 'clearing a note keeps the other answers');
  assert.equal(beta.checklist.CHK_001.interest, 'appealing');
  setChecklistNote(beta, 'CHK_002', 'x'.repeat(CHECKLIST_NOTE_MAX + 50));
  assert.equal(beta.checklist.CHK_002.note.length, CHECKLIST_NOTE_MAX, 'note length is capped');
  const exp = JSON.stringify(buildBetaExport(beta, priv));
  assert.ok(exp.includes('"note":"xxx'), 'notes are part of the JSON export');
});

test('copy list: Yes / Maybe / Fantasy groups, no No, no hard limits, notes only on opt-in, no numbers', () => {
  const { beta } = sample();
  const text = buildChecklistCopyText(content, beta);
  assert.ok(text.includes('Yes:') && text.includes('Maybe / curious:') && text.includes('Fantasy only:'));
  assert.ok(text.includes(label('CHK_001')) && text.includes('(Receiving)'));
  assert.ok(text.includes(label('CHK_002')) && text.includes(label('CHK_004')));
  assert.ok(!text.includes(label('CHK_003')), '"No" items are not copied');
  assert.ok(!text.includes(label('CHK_005')), 'hard-limit item is never copied');
  assert.ok(!text.includes('SECRET-NOTE-MARKER'), 'notes excluded by default');
  assert.ok(buildChecklistCopyText(content, beta, { includeNotes: true }).includes('Note: SECRET-NOTE-MARKER'));
  assert.ok(!/\b\d+\b/.test(text), 'no counts or numbers');
  assert.match(buildChecklistCopyText(content, defaultBeta()), /Nothing marked/);
  // An item that is both "Yes" and a private hard limit is left out when the caller passes the limit ids.
  const { beta: b2 } = sample();
  setChecklistChoice(b2, 'CHK_005', 'interest', 'appealing');
  assert.ok(buildChecklistCopyText(content, b2).includes(label('CHK_005')));
  const ex = buildChecklistCopyText(content, b2, { exclude: ['CHK_005'] });
  assert.ok(!ex.includes(label('CHK_005')) && !/limit/i.test(ex));
  assert.ok(!buildChecklistPrintModel(content, b2, { exclude: ['CHK_005'] }).flatMap(g => g.concepts.flatMap(k => k.items)).some(i => i.id === 'CHK_005'));
});

test('print model: answered items only (incl. note-only), grouped, notes only on opt-in', () => {
  const { beta } = sample();
  const groups = buildChecklistPrintModel(content, beta);
  const ids = groups.flatMap(g => g.concepts.flatMap(k => k.items.map(i => i.id)));
  assert.deepEqual(ids.sort(), ['CHK_001', 'CHK_002', 'CHK_003', 'CHK_004', 'CHK_006']);
  assert.ok(!ids.includes('CHK_005'));
  assert.ok(groups.flatMap(g => g.concepts.flatMap(k => k.items)).every(i => i.note === ''));
  const withNotes = buildChecklistPrintModel(content, beta, { includeNotes: true }).flatMap(g => g.concepts.flatMap(k => k.items));
  assert.equal(withNotes.find(i => i.id === 'CHK_001').note, 'SECRET-NOTE-MARKER only with a safeword');
});

test('radar split: two half-wedges of equal length, sides follow roles', () => {
  assert.equal(splitWedges(100, 0, 0.2, []), null, 'no roles → whole spoke');
  const both = splitWedges(100, 0, 0.2, ['doing_or_giving', 'receiving']);
  assert.equal(both.length, 2);
  assert.deepEqual(both.map(h => [h.side, h.on]), [['active', true], ['receptive', true]]);
  const far = d => d.match(/L(-?[\d.]+) (-?[\d.]+)/g).map(p => Math.hypot(...p.slice(1).split(' ').map(Number)));
  both.forEach(h => far(h.d).forEach(r => assert.ok(Math.abs(r - 100) < 0.2, 'same length on both halves')));
  assert.deepEqual(roleSides(['observing']), { active: true, receptive: false });
  assert.deepEqual(roleSides(['being_observed']), { active: false, receptive: true });
  assert.deepEqual(splitWedges(50, 1, 0.1, ['being_observed']).map(h => h.on), [false, true]);
});

test('radar area mode: phones default to one area, explicit choice wins', () => {
  assert.equal(radarAreaMode(undefined, 390), true);
  assert.equal(radarAreaMode(undefined, 1280), false);
  assert.equal(radarAreaMode('__all', 390), false);
  assert.equal(radarAreaMode('DOM_POWER_EXCHANGE', 1280), true);
});

test('image export: strips ids/data/handlers/titles, neutral drops branding, adds background', () => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" id="betaWheel" viewBox="-400 -400 800 800" class="x" role="group" aria-label="Wheel">
    <path d="M0 0" data-check-id="CHK_028" data-kind="none" onclick="app.betaSelectNode('ACT_X')" tabindex="0" role="button"><title>Spanking</title></path>
    <text data-brand="1" y="-20">YOUR WHEEL</text><text data-brand="1">kinksys beta</text><text>ROLE-PLAY</text></svg>`;
  const clean = sanitizeSvgMarkup(svg);
  assert.ok(!/CHK_|ACT_|data-|onclick|tabindex|role=|aria-|<title>|class=/.test(clean), clean);
  assert.ok(clean.includes('YOUR WHEEL'));
  const out = buildExportSvg(svg, { title: 'Wheel', size: 800 });
  assert.match(out.svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.ok(out.svg.includes('fill="#09090e"') && out.svg.includes('KINKY SYNAPSES'));
  assert.ok(out.height > out.width, 'footer band adds height');
  const neutral = buildExportSvg(svg, { title: 'Wheel', neutral: true, size: 800 });
  assert.ok(!/YOUR WHEEL|kinksys|Kinky Synapses/i.test(neutral.svg), 'neutral: no branding or title');
  assert.ok(neutral.svg.includes('ROLE-PLAY'), 'content labels stay');
  assert.equal(neutral.width, 800); assert.equal(neutral.height, 800);
  assert.equal(exportFileName('radar', true, new Date('2026-11-29T10:00:00Z')), 'image-2026-11-29.png');
  assert.equal(exportFileName('radar', false, new Date('2026-11-29T10:00:00Z')), 'kinky-synapses-radar-2026-11-29.png');
});
