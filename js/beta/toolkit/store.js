// Toolkit store: everything a person writes into the 20 tools. PURE (no DOM, no app) — unit-tested in Node.
// Lives in betaPrivate.toolkit, so it inherits every betaPrivate rule: never in graph models, views of the map,
// share links, PNG, Dyad, archetypes or default exports. normalizeToolkit is also the import sanitiser.
//
// Shape:
//   cards:  { TL_x: { fields: { fieldId: value }, updated_at } }           — one record per "card" tool
//   logs:   { TL_x: [ { id, at, fields } ] }                                — dated entries for "log" tools
//   bodyMap:{ zones: { Z_x: 'ok'|'ask'|'no'|'injury' }, note, updated_at }
//   kit:    { source: 'checklist' | plan id | null, checked: { K_x: true } }
//   skills: { CHK_x: [stepId, …] }
//   reviewed: { CHK_x: ISO date }  lastReview: ISO date | null
//   myLines: string                                                          — own phrases (Words to say)
//   rootJournal: { ROOT_x: string }                                          — private notes on a "why" root (Tree view)
import { TOOLS, ZONE_STATES, BODY_ZONES, KIT_ITEMS } from '../../data/toolkit-v1.js';
import { ROOTS } from '../../data/roots-v1.js';

export const TOOLKIT_SCHEMA = 1;
export const MAX_TEXT = 2000;
export const MAX_LOG = 200;
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const now = () => new Date().toISOString();
const CHK_RE = /^CHK_\d{3}$/;
const ID_RE = /^[a-z]+_[a-z0-9]{4,20}$/;
const TOOL = Object.fromEntries(TOOLS.map(t => [t.id, t]));
const ZONE_IDS = new Set(BODY_ZONES.map(z => z.id));
const STATE_IDS = new Set(ZONE_STATES.map(s => s.id));
const KIT_IDS = new Set(KIT_ITEMS.map(k => k.id));
const SKILL_STEPS = new Set(TOOL.TL_SKILL.steps.map(s => s.id));
const ROOT_IDS = new Set(ROOTS.map(r => r.id));

export function defaultToolkit() {
  return { schema: TOOLKIT_SCHEMA, cards: {}, logs: {}, bodyMap: { zones: {}, note: '', updated_at: null }, kit: { source: null, checked: {} }, skills: {}, reviewed: {}, lastReview: null, myLines: '', rootJournal: {} };
}

const cap = (s) => (typeof s === 'string' ? s.slice(0, MAX_TEXT) : '');
const iso = (s) => (typeof s === 'string' && !Number.isNaN(Date.parse(s)) ? s : null);

// Validate one field value against its definition. Returns undefined when the value must be dropped.
export function cleanValue(field, v) {
  if (!field) return undefined;
  const ids = new Set((field.options || []).map(o => o.id));
  switch (field.type) {
    case 'one': return typeof v === 'string' && ids.has(v) ? v : undefined;
    case 'many': return Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && ids.has(x)))] : undefined;
    case 'text': case 'long': return typeof v === 'string' ? cap(v) : undefined;
    case 'items': return Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && CHK_RE.test(x)))].slice(0, 60) : undefined;
    case 'scene': case 'nego': return typeof v === 'string' && ID_RE.test(v) ? v : undefined;
    default: return undefined;
  }
}

function cleanFields(tool, raw) {
  const out = {};
  if (!isObj(raw)) return out;
  for (const f of tool.fields || []) {
    const v = cleanValue(f, raw[f.id]);
    if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) continue;
    out[f.id] = v;
  }
  return out;
}

// Vault migration + import sanitiser. Unknown tools, fields, ids and values are dropped; texts are capped.
export function normalizeToolkit(raw) {
  const base = defaultToolkit();
  if (!isObj(raw)) return base;
  if (isObj(raw.cards)) {
    for (const [id, rec] of Object.entries(raw.cards)) {
      const tool = TOOL[id];
      if (!tool || tool.kind !== 'card' || !isObj(rec)) continue;
      const fields = cleanFields(tool, rec.fields);
      if (Object.keys(fields).length) base.cards[id] = { fields, updated_at: iso(rec.updated_at) };
    }
  }
  if (isObj(raw.logs)) {
    for (const [id, list] of Object.entries(raw.logs)) {
      const tool = TOOL[id];
      if (!tool || tool.kind !== 'log' || !Array.isArray(list)) continue;
      const entries = list.filter(isObj).map(e => ({
        id: typeof e.id === 'string' && ID_RE.test(e.id) ? e.id : newId('e'), at: iso(e.at) || now(), fields: cleanFields(tool, e.fields)
      })).filter(e => Object.keys(e.fields).length).slice(-MAX_LOG);
      if (entries.length) base.logs[id] = entries;
    }
  }
  if (isObj(raw.bodyMap)) {
    for (const [z, s] of Object.entries(raw.bodyMap.zones || {})) if (ZONE_IDS.has(z) && STATE_IDS.has(s)) base.bodyMap.zones[z] = s;
    base.bodyMap.note = cap(raw.bodyMap.note);
    base.bodyMap.updated_at = iso(raw.bodyMap.updated_at);
  }
  if (isObj(raw.kit)) {
    const src = raw.kit.source;
    base.kit.source = src === 'checklist' || (typeof src === 'string' && ID_RE.test(src)) ? src : null;
    for (const [k, v] of Object.entries(raw.kit.checked || {})) if (KIT_IDS.has(k) && v === true) base.kit.checked[k] = true;
  }
  if (isObj(raw.skills)) {
    for (const [id, steps] of Object.entries(raw.skills)) {
      if (!CHK_RE.test(id) || !Array.isArray(steps)) continue;
      const clean = [...new Set(steps.filter(s => SKILL_STEPS.has(s)))];
      if (clean.length) base.skills[id] = clean;
    }
  }
  if (isObj(raw.reviewed)) for (const [id, d] of Object.entries(raw.reviewed)) if (CHK_RE.test(id) && iso(d)) base.reviewed[id] = d;
  base.lastReview = iso(raw.lastReview);
  base.myLines = cap(raw.myLines);
  if (isObj(raw.rootJournal)) for (const [id, t] of Object.entries(raw.rootJournal)) if (ROOT_IDS.has(id) && typeof t === 'string' && t.trim()) base.rootJournal[id] = cap(t);
  return base;
}

export function newId(prefix = 'e') {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export const toolDef = (id) => TOOL[id] || null;
export const fieldDef = (toolId, fieldId) => (TOOL[toolId]?.fields || []).find(f => f.id === fieldId) || null;

// ---- mutations (return the same toolkit object, mutated; callers save) ----

// Card field. 'one' toggles off when the same value is picked again; 'many' toggles membership.
export function setCardField(tk, toolId, fieldId, value) {
  const tool = TOOL[toolId];
  if (!tool || tool.kind !== 'card') throw new Error(`not a card tool: ${toolId}`);
  const rec = tk.cards[toolId] || { fields: {}, updated_at: null };
  rec.fields = applyField(tool, rec.fields, fieldId, value);
  rec.updated_at = now();
  if (Object.keys(rec.fields).length) tk.cards[toolId] = rec; else delete tk.cards[toolId];
  return tk;
}

// Same rules for a draft object (log entries are edited as drafts, then saved).
export function applyField(tool, fields, fieldId, value) {
  const f = (tool.fields || []).find(x => x.id === fieldId);
  if (!f) throw new Error(`unknown field ${tool.id}.${fieldId}`);
  const next = { ...fields };
  if (f.type === 'one') next[fieldId] = next[fieldId] === value ? undefined : value;
  else if (f.type === 'many' || f.type === 'items') {
    const cur = new Set(next[fieldId] || []);
    if (cur.has(value)) cur.delete(value); else cur.add(value);
    next[fieldId] = [...cur];
  } else next[fieldId] = value;
  const v = cleanValue(f, next[fieldId]);
  if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) delete next[fieldId]; else next[fieldId] = v;
  return next;
}

export function saveLogEntry(tk, toolId, fields, entryId = null) {
  const tool = TOOL[toolId];
  if (!tool || tool.kind !== 'log') throw new Error(`not a log tool: ${toolId}`);
  const clean = cleanFields(tool, fields);
  if (!Object.keys(clean).length) return null;
  const list = tk.logs[toolId] || [];
  const existing = entryId ? list.find(e => e.id === entryId) : null;
  if (existing) { existing.fields = clean; existing.at = existing.at || now(); return existing.id; }
  const id = newId(toolId === 'TL_PLAN' ? 'plan' : 'e');
  list.push({ id, at: now(), fields: clean });
  tk.logs[toolId] = list.slice(-MAX_LOG);
  return id;
}

export function deleteLogEntry(tk, toolId, entryId) {
  const list = (tk.logs[toolId] || []).filter(e => e.id !== entryId);
  if (list.length) tk.logs[toolId] = list; else delete tk.logs[toolId];
  // A deleted plan stops being a kit source.
  if (tk.kit.source === entryId) tk.kit = { source: null, checked: {} };
  return tk;
}

// Body map: tapping cycles none → ok → ask → no → injury → none (or set a state directly).
const CYCLE = [undefined, 'ok', 'ask', 'no', 'injury'];
export function cycleZone(tk, zoneId, state = null) {
  if (!ZONE_IDS.has(zoneId)) return tk;
  const cur = tk.bodyMap.zones[zoneId];
  const next = state === null ? CYCLE[(CYCLE.indexOf(cur) + 1) % CYCLE.length] : (cur === state ? undefined : state);
  if (next && STATE_IDS.has(next)) tk.bodyMap.zones[zoneId] = next; else delete tk.bodyMap.zones[zoneId];
  tk.bodyMap.updated_at = now();
  return tk;
}

export function toggleSkillStep(tk, itemId, stepId) {
  if (!CHK_RE.test(itemId) || !SKILL_STEPS.has(stepId)) return tk;
  const cur = new Set(tk.skills[itemId] || []);
  if (cur.has(stepId)) cur.delete(stepId); else cur.add(stepId);
  if (cur.size) tk.skills[itemId] = [...cur]; else delete tk.skills[itemId];
  return tk;
}

export function markReviewed(tk, itemIds) {
  const d = now();
  for (const id of itemIds) if (CHK_RE.test(id)) tk.reviewed[id] = d;
  tk.lastReview = d;
  return tk;
}

export function toolkitCount(tk) {
  if (!tk) return 0;
  return Object.keys(tk.cards || {}).length
    + Object.values(tk.logs || {}).reduce((n, l) => n + l.length, 0)
    + (Object.keys(tk.bodyMap?.zones || {}).length ? 1 : 0)
    + Object.keys(tk.skills || {}).length
    + Object.keys(tk.rootJournal || {}).length;
}

// Import "merge": the file wins for the same card / zone / skill; log entries are united by id.
export function mergeToolkit(cur, incoming) {
  const a = normalizeToolkit(cur);
  if (!incoming) return a;
  const b = normalizeToolkit(incoming);
  const logs = { ...a.logs };
  for (const [id, list] of Object.entries(b.logs)) {
    const byId = new Map((logs[id] || []).map(e => [e.id, e]));
    for (const e of list) byId.set(e.id, e);
    logs[id] = [...byId.values()].slice(-MAX_LOG);
  }
  return {
    ...a,
    cards: { ...a.cards, ...b.cards },
    logs,
    bodyMap: { zones: { ...a.bodyMap.zones, ...b.bodyMap.zones }, note: b.bodyMap.note || a.bodyMap.note, updated_at: b.bodyMap.updated_at || a.bodyMap.updated_at },
    kit: b.kit.source ? b.kit : a.kit,
    skills: { ...a.skills, ...b.skills },
    reviewed: { ...a.reviewed, ...b.reviewed },
    lastReview: b.lastReview || a.lastReview,
    myLines: b.myLines || a.myLines,
    rootJournal: { ...a.rootJournal, ...b.rootJournal }
  };
}
