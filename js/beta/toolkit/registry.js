// Toolkit + library registry: the connective tissue between tools, articles, concepts and checklist acts.
// PURE (no DOM, no app). `content` = indexed beta content (content.js): conceptById, checklistById, checklist.items.
import { LIBRARY as LIB_V1, LIBRARY_AREAS as AREAS_V1 } from '../../data/library-v1.js';
import { LIBRARY_V2, LIBRARY_AREAS_V2 } from '../../data/library-v2.js';

// One library: v1 (0.8.0, 24 articles) + v2 (0.9.0, research & practices). Order = reading order.
export const LIBRARY = [...LIB_V1, ...LIBRARY_V2];
export const LIBRARY_AREAS = [...AREAS_V1.slice(0, 1), ...LIBRARY_AREAS_V2, ...AREAS_V1.slice(1)];
import { TOOLS, PHASES, KIT_ITEMS, RISK_NOTES, ITEM_RISK_NOTES, SCRIPTS, EMERGENCY, EMERGENCY_CHECKED, EMERGENCY_STATUS } from '../../data/toolkit-v1.js';
import { SAFETY_NOTES } from '../../data/negotiation-v1.js';
import { ROOTS } from '../../data/roots-v1.js';

export const articleById = Object.fromEntries(LIBRARY.map(a => [a.id, a]));
export const toolById = Object.fromEntries(TOOLS.map(t => [t.id, t]));
export const phaseById = Object.fromEntries(PHASES.map(p => [p.id, p]));
export const toolsInPhase = (phaseId) => TOOLS.filter(t => t.phase === phaseId);
export { TOOLS, PHASES, SCRIPTS, EMERGENCY, EMERGENCY_CHECKED, EMERGENCY_STATUS };

// ---- integrity (unit-tested) ------------------------------------------------
export function validateRegistry(content = null) {
  const errors = [];
  const aIds = new Set(LIBRARY.map(a => a.id));
  const tIds = new Set(TOOLS.map(t => t.id));
  const areas = new Set(LIBRARY_AREAS.map(a => a.id));
  const phases = new Set(PHASES.map(p => p.id));
  if (aIds.size !== LIBRARY.length) errors.push('duplicate article id');
  if (tIds.size !== TOOLS.length) errors.push('duplicate tool id');
  for (const a of LIBRARY) {
    if (!areas.has(a.area)) errors.push(`${a.id}: bad area`);
    for (const t of a.tools) if (!tIds.has(t)) errors.push(`${a.id}: unknown tool ${t}`);
    for (const r of a.related) if (!aIds.has(r) || r === a.id) errors.push(`${a.id}: bad related ${r}`);
    if (!a.sources.length) errors.push(`${a.id}: no sources`);
    for (const s of a.sources) if (!/^https:\/\//.test(s.u)) errors.push(`${a.id}: source not https`);
    if (content) {
      for (const c of a.concepts) if (!content.conceptById[c]) errors.push(`${a.id}: unknown concept ${c}`);
      for (const i of a.items) if (!content.checklistById[i]) errors.push(`${a.id}: unknown item ${i}`);
    }
  }
  for (const t of TOOLS) {
    if (!phases.has(t.phase)) errors.push(`${t.id}: bad phase`);
    for (const l of t.library || []) if (!aIds.has(l)) errors.push(`${t.id}: unknown article ${l}`);
    const fIds = new Set();
    for (const f of t.fields || []) { if (fIds.has(f.id)) errors.push(`${t.id}: dup field ${f.id}`); fIds.add(f.id); }
  }
  if (content) {
    for (const k of KIT_ITEMS) {
      for (const c of k.concepts || []) if (!content.conceptById[c]) errors.push(`${k.id}: unknown concept ${c}`);
      for (const i of k.items || []) if (!content.checklistById[i]) errors.push(`${k.id}: unknown item ${i}`);
    }
    for (const c of Object.keys(RISK_NOTES)) if (!content.conceptById[c]) errors.push(`RISK_NOTES: unknown concept ${c}`);
  }
  return errors;
}

// ---- cross-links ------------------------------------------------------------
// Articles for a concept: listed directly, or listing one of that concept's checklist acts.
export function articlesForConcept(conceptId, content) {
  const itemIds = new Set(content.checklist.items.filter(i => i.concept_id === conceptId).map(i => i.id));
  return LIBRARY.filter(a => a.concepts.includes(conceptId) || a.items.some(i => itemIds.has(i)));
}
export function articlesForItem(itemId, content) {
  const it = content.checklistById[itemId];
  const direct = LIBRARY.filter(a => a.items.includes(itemId));
  const viaConcept = it ? LIBRARY.filter(a => a.concepts.includes(it.concept_id) && !direct.includes(a)) : [];
  return [...direct, ...viaConcept];
}
export function toolsForArticle(articleId) {
  const a = articleById[articleId];
  const listed = a ? a.tools : [];
  const back = TOOLS.filter(t => (t.library || []).includes(articleId)).map(t => t.id);
  return [...new Set([...listed, ...back])].map(id => toolById[id]).filter(Boolean);
}
export function articlesForTool(toolId) {
  const t = toolById[toolId];
  const listed = t ? t.library || [] : [];
  const back = LIBRARY.filter(a => a.tools.includes(toolId)).map(a => a.id);
  return [...new Set([...listed, ...back])].map(id => articleById[id]).filter(Boolean);
}
// Articles that point at this one (shown as "Linked from").
export const articleBacklinks = (articleId) => LIBRARY.filter(a => a.related.includes(articleId) && a.id !== articleId);

// "Things to consider": notes of the options a person picked. No counting, no verdict.
export function notesFor(tool, fields) {
  const out = [];
  for (const f of tool.fields || []) {
    const v = fields?.[f.id];
    const picked = Array.isArray(v) ? v : v ? [v] : [];
    for (const o of f.options || []) if (o.note && picked.includes(o.id)) out.push({ field: f.label, option: o.label, note: o.note });
  }
  return out;
}

// ---- activities from answers, negotiations and plans ------------------------
// Checklist acts the person marked Yes or Maybe (suggested first in pickers).
export function suggestedItems(beta) {
  return Object.entries(beta?.checklist || {}).filter(([, r]) => r && (r.interest === 'appealing' || r.interest === 'curious')).map(([id]) => id);
}
// Acts from a saved negotiation that nobody answered "no".
export function negotiationItems(saved) {
  const acts = saved?.answers?.activities || {};
  return Object.entries(acts).filter(([, v]) => v && v.a !== 'no' && v.b !== 'no' && (v.a || v.b)).map(([id]) => id);
}
export function planItems(plan, negotiations = []) {
  if (!plan) return [];
  const own = plan.fields.items || [];
  const nego = plan.fields.nego ? negotiationItems(negotiations.find(n => n.id === plan.fields.nego)) : [];
  return [...new Set([...own, ...nego])];
}

// ---- safety kit ------------------------------------------------------------
export function kitFor(itemIds, content) {
  const ids = new Set(itemIds);
  const concepts = new Set(itemIds.map(id => content.checklistById[id]?.concept_id).filter(Boolean));
  return KIT_ITEMS.filter(k => k.always || (k.items || []).some(i => ids.has(i)) || (k.concepts || []).some(c => concepts.has(c)))
    .map(k => ({ ...k, why: k.always ? 'Every scene' : whyKit(k, ids, concepts, content) }));
}
function whyKit(k, ids, concepts, content) {
  const it = (k.items || []).find(i => ids.has(i));
  if (it) return content.checklistById[it].label;
  const c = (k.concepts || []).find(x => concepts.has(x));
  return c ? content.conceptById[c]?.label || '' : '';
}

// ---- risk lens ---------------------------------------------------------------
export function riskFor(itemId, content) {
  const item = content.checklistById[itemId];
  if (!item) return null;
  const level = item.risk || 'standard';
  const notes = ITEM_RISK_NOTES[itemId] || RISK_NOTES[item.concept_id] || null;
  return {
    item, level,
    levelText: content.checklist.risk_levels?.[level] || '',
    concept: content.conceptById[item.concept_id] || null,
    safety: SAFETY_NOTES[itemId] || '',
    risks: notes ? notes.risks : [], care: notes ? notes.care : [], learn: notes ? notes.learn : '',
    needsSkill: level !== 'standard',
    articles: articlesForItem(itemId, content)
  };
}
// Acts that need skill (elevated/high) among a list, else all elevated/high acts.
export function skillItems(content, beta) {
  const wanted = new Set(suggestedItems(beta));
  const risky = content.checklist.items.filter(i => i.risk !== 'standard');
  const mine = risky.filter(i => wanted.has(i.id));
  return { mine: mine.map(i => i.id), all: risky.map(i => i.id) };
}

// ---- limits review ----------------------------------------------------------
export function limitsReview(beta, tk, content) {
  const cl = beta?.checklist || {};
  const pick = (ints) => Object.entries(cl).filter(([id, r]) => content.checklistById[id] && ints.includes(r?.interest)).map(([id]) => id);
  const flagged = new Set();
  for (const e of tk?.logs?.TL_DEBRIEF || []) for (const id of e.fields.update || []) if (content.checklistById[id]) flagged.add(id);
  return { maybe: pick(['curious']), fantasy: pick(['fantasy_only']), unfamiliar: pick(['unfamiliar']), flagged: [...flagged] };
}

// ---- search everything ------------------------------------------------------
const norm = s => String(s || '').toLowerCase();
export function searchAll(query, content, { limit = 40 } = {}) {
  const q = norm(query).trim();
  if (q.length < 2) return [];
  const words = q.split(/\s+/).filter(Boolean);
  const hit = (...texts) => { const t = norm(texts.join(' ')); return words.every(w => t.includes(w)); };
  const out = [];
  for (const a of LIBRARY) if (hit(a.title, a.summary, a.points.join(' '))) out.push({ kind: 'article', id: a.id, label: a.title, sub: 'Library' });
  for (const t of TOOLS) if (hit(t.title, t.blurb)) out.push({ kind: 'tool', id: t.id, label: t.title, sub: `Tool · ${phaseById[t.phase].label}` });
  for (const c of content.concepts) if (hit(c.label, c.description)) out.push({ kind: 'concept', id: c.id, label: c.label, sub: 'Concept (map)' });
  for (const i of content.checklist.items) if (hit(i.label)) out.push({ kind: 'item', id: i.id, label: i.label, sub: `Checklist${i.risk !== 'standard' ? ` · ${i.risk} risk` : ''}` });
  for (const s of SCRIPTS) for (const l of s.lines) if (hit(l)) out.push({ kind: 'script', id: s.id, label: l, sub: `Words to say · ${s.label}` });
  for (const e of EMERGENCY) if (hit(e.title, e.steps.join(' '))) out.push({ kind: 'emergency', id: e.id, label: e.title, sub: 'Something\'s wrong' });
  for (const r of ROOTS) if (hit(r.label, r.line, r.examples.join(' '))) out.push({ kind: 'root', id: r.id, label: r.label, sub: 'Why root (Tree view)' });
  return out.slice(0, limit);
}

// ---- copy text (only on an explicit "Copy" tap) -----------------------------
export function fieldText(f, v, content) {
  if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return '';
  if (f.type === 'one') return f.options.find(o => o.id === v)?.label || '';
  if (f.type === 'many') return v.map(x => f.options.find(o => o.id === x)?.label).filter(Boolean).join(', ');
  if (f.type === 'items') return v.map(id => content?.checklistById[id]?.label || id).join(', ');
  if (f.type === 'scene' || f.type === 'nego') return '';
  return String(v);
}
export function recordText(tool, fields, content, extra = []) {
  const lines = [`${tool.title.toUpperCase()}`];
  for (const f of tool.fields || []) {
    const t = fieldText(f, fields?.[f.id], content);
    if (t) lines.push(`${f.label}: ${t}`);
  }
  return [...lines, ...extra].join('\n');
}
