// Beta response store: defaults, vault migration (normalize), record mutations, conflicts, export.
// PURE functions only (no DOM, no app) so they can be unit-tested in Node.
//
// Two separate collections:
//   beta        — shareable-in-principle self-reflection answers (still private; no sharing in beta)
//   betaPrivate — boundaries notebook + per-concept private boundaries. NEVER passed to the graph model,
//                 share links, PNG export or Dyad. Only the private editor and an explicit export read it.

import { STATE_CONFLICTS, BOUNDARY_CONFLICTS } from './field-options.js';
import { settleRecord, settleArea, toggleExclusive } from './answers.js';
import { defaultToolkit, normalizeToolkit, toolkitCount } from './toolkit/store.js';

export const BETA_SCHEMA_VERSION = 1;
export const BETA_ITEM_VERSION = '1.0';
const LIST_FIELDS = ['relationship_states', 'action_directions', 'conditions'];
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const now = () => new Date().toISOString();

export function defaultBeta() {
  return {
    schema_version: BETA_SCHEMA_VERSION,
    content_version: null,
    ageConfirmedAt: null,
    snapshot: { answers: {}, step: 0, completedAt: null },
    domainResponses: {},
    deep: { answers: {}, lastModule: null },
    responses: {},
    tierOrder: [],
    checklist: {}, // { CHK_xxx: { interest, roles[], experience, note?, updated_at } } — traditional checklist
    archetypes: {}, // { ARC_xxx: { choice: 'me'|'maybe'|'not_me', updated_at } } — self-chosen labels
    archetypeSettings: { suggest: false }, // opt-in rule-based suggestions
    updatedAt: null
  };
}

export function defaultBetaPrivate() {
  return { schema_version: BETA_SCHEMA_VERSION, notebook: {}, conceptBoundaries: {}, checklistLimits: {}, negotiations: [], toolkit: defaultToolkit(), updatedAt: null };
}

// Vault migration: accepts anything (undefined for pre-beta vaults). Keeps unknown fields; never discards data.
export function normalizeBeta(raw) {
  const base = defaultBeta();
  if (!isObj(raw)) return base;
  const out = { ...base, ...raw };
  out.snapshot = { ...base.snapshot, ...(isObj(raw.snapshot) ? raw.snapshot : {}) };
  if (!isObj(out.snapshot.answers)) out.snapshot.answers = {};
  out.deep = { ...base.deep, ...(isObj(raw.deep) ? raw.deep : {}) };
  if (!isObj(out.deep.answers)) out.deep.answers = {};
  out.domainResponses = {};
  for (const [id, rec] of Object.entries(isObj(raw.domainResponses) ? raw.domainResponses : {})) {
    out.domainResponses[id] = isObj(rec) && Array.isArray(rec.relationship_states) ? settleArea(rec) : rec;
  }
  out.checklist = isObj(raw.checklist) ? raw.checklist : {};
  out.archetypes = {};
  if (isObj(raw.archetypes)) {
    for (const [id, v] of Object.entries(raw.archetypes)) if (isObj(v) && ['me', 'maybe', 'not_me'].includes(v.choice)) out.archetypes[id] = v;
  }
  // 0.9.0: tutorial progress (chapter ids only — non-sensitive).
  out.tutorial = { done: isObj(raw.tutorial) && Array.isArray(raw.tutorial.done) ? raw.tutorial.done.filter(x => typeof x === 'string' && /^T_[A-Z]+$/.test(x)) : [] };
  out.archetypeSettings = { ...(isObj(raw.archetypeSettings) ? raw.archetypeSettings : {}), suggest: raw.archetypeSettings?.suggest === true };
  // 0.13.0: "Put first" order in My tiers (concept ids only).
  out.tierOrder = Array.isArray(raw.tierOrder) ? [...new Set(raw.tierOrder.filter(x => typeof x === 'string' && /^[A-Z]+_[A-Z0-9_]{1,40}$/.test(x)))].slice(0, 300) : [];
  out.responses = {};
  if (isObj(raw.responses)) {
    for (const [id, rec] of Object.entries(raw.responses)) {
      if (isObj(rec)) out.responses[id] = settleRecord({ ...emptyRecord(id), ...rec, concept_id: id });
    }
  }
  return out;
}

export function normalizeBetaPrivate(raw) {
  const base = defaultBetaPrivate();
  if (!isObj(raw)) return base;
  return {
    ...base,
    ...raw,
    notebook: isObj(raw.notebook) ? raw.notebook : {},
    conceptBoundaries: isObj(raw.conceptBoundaries) ? raw.conceptBoundaries : {},
    checklistLimits: isObj(raw.checklistLimits) ? raw.checklistLimits : {},
    negotiations: Array.isArray(raw.negotiations) ? raw.negotiations.filter(isObj) : [],
    toolkit: normalizeToolkit(raw.toolkit) // 0.8.0: private toolkit entries (scene plans, health card, logs…)
  };
}

// Schema record (docs/ARCHITECTURE.md). `boundary` is always the non-disclosing stub here:
// real boundary data lives in betaPrivate.conceptBoundaries.
export function emptyRecord(conceptId) {
  return {
    concept_id: conceptId,
    relationship_states: [],
    action_directions: [],
    time_context: 'unspecified',
    experience: 'not_answered',
    enjoyment: null,
    conditions: [],
    note: null,
    boundary: { status: 'not_disclosed', details: null, shareable: false },
    item_version: BETA_ITEM_VERSION,
    updated_at: null
  };
}

// A record with nothing in it is the same as "unanswered" and is removed.
export function isRecordEmpty(r) {
  if (!r) return true;
  return LIST_FIELDS.every(f => !(r[f] || []).length)
    && (r.time_context || 'unspecified') === 'unspecified'
    && (r.experience || 'not_answered') === 'not_answered'
    && r.enjoyment == null
    && !r.earlier_states?.length
    && !(r.note && String(r.note).trim());
}

function commit(beta, conceptId, rec) {
  rec.updated_at = now();
  if (isRecordEmpty(rec)) delete beta.responses[conceptId];
  else beta.responses[conceptId] = rec;
  beta.updatedAt = now();
  return beta.responses[conceptId] || null;
}

export function toggleListValue(beta, conceptId, field, value) {
  if (!LIST_FIELDS.includes(field)) throw new Error(`not a list field: ${field}`);
  const rec = { ...emptyRecord(conceptId), ...(beta.responses[conceptId] || {}) };
  if (field === 'relationship_states') { // one main answer: a new pick replaces the old one, the same pick clears it
    rec[field] = (rec[field] || []).includes(value) ? [] : [value];
    delete rec.earlier_states;
  } else rec[field] = toggleExclusive(rec[field] || [], value);
  return commit(beta, conceptId, rec);
}

export function setRecordField(beta, conceptId, field, value) {
  if (!['time_context', 'experience', 'enjoyment', 'note'].includes(field)) throw new Error(`not a scalar field: ${field}`);
  const rec = { ...emptyRecord(conceptId), ...(beta.responses[conceptId] || {}) };
  rec[field] = field === 'note' ? (value && String(value).trim() ? String(value) : null) : value;
  return commit(beta, conceptId, rec);
}

export function clearRecord(beta, conceptId) {
  delete beta.responses[conceptId];
  beta.updatedAt = now();
}

export function toggleDomainState(beta, domainId, stateId) {
  const had = (beta.domainResponses[domainId]?.relationship_states || []).includes(stateId);
  if (!had) beta.domainResponses[domainId] = { relationship_states: [stateId], updated_at: now() };
  else delete beta.domainResponses[domainId];
  beta.updatedAt = now();
}

// Returns human-checkable pairs that need clarification. Never changes data.
export function findStateConflicts(states = [], boundaryStatus = null) {
  const set = new Set(states);
  const out = [];
  for (const rule of STATE_CONFLICTS) {
    if (!set.has(rule.a)) continue;
    const others = rule.b.includes('*') ? [...set].filter(s => s !== rule.a) : rule.b.filter(s => set.has(s));
    others.forEach(o => out.push([rule.a, o]));
  }
  const bc = boundaryStatus && BOUNDARY_CONFLICTS[boundaryStatus];
  if (bc) bc.filter(s => set.has(s)).forEach(s => out.push([`boundary:${boundaryStatus}`, s]));
  return out;
}

export function hasBetaData(beta, priv) {
  if (!beta) return false;
  return Boolean(beta.ageConfirmedAt)
    || Object.keys(beta.responses || {}).length > 0
    || Object.keys(beta.domainResponses || {}).length > 0
    || Object.keys(beta.checklist || {}).length > 0
    || Object.keys(beta.archetypes || {}).length > 0
    || beta.archetypeSettings?.suggest === true
    || Object.keys(priv?.checklistLimits || {}).length > 0
    || toolkitCount(priv?.toolkit) > 0
    || Object.keys(beta.snapshot?.answers || {}).length > 0
    || Object.keys(beta.deep?.answers || {}).length > 0
    || Object.keys(priv?.notebook || {}).length > 0
    || Object.keys(priv?.conceptBoundaries || {}).length > 0
    || (priv?.negotiations || []).length > 0;
}

// JSON export. Boundaries are excluded unless the user explicitly opts in.
export function buildBetaExport(beta, priv, { includePrivate = false, contentVersion = null } = {}) {
  const out = {
    export_type: 'kinksyn_beta_self_reflection',
    exported_at: now(),
    content_version: contentVersion,
    disclaimer: 'Private self-reflection. Not validated, not diagnostic, not a consent signal, not a compatibility score.',
    snapshot: beta.snapshot,
    domain_responses: beta.domainResponses,
    deep_map: beta.deep,
    responses: Object.values(beta.responses),
    checklist: beta.checklist || {},
    // Self-chosen archetypes: "This is me" / "Maybe" only ("Not me" never leaves the library).
    archetypes: Object.fromEntries(Object.entries(beta.archetypes || {}).filter(([, v]) => v && ['me', 'maybe'].includes(v.choice)))
  };
  if (includePrivate) out.private_boundaries = priv;
  return out;
}

// ---- Traditional checklist ------------------------------------------------
// Single-choice fields (interest, experience): picking the same value again clears it. Roles are multi-select.
export function setChecklistChoice(beta, itemId, field, value) {
  if (!['interest', 'experience'].includes(field)) throw new Error(`not a checklist choice: ${field}`);
  const cur = { roles: [], ...(beta.checklist[itemId] || {}) };
  cur[field] = cur[field] === value ? null : value;
  return commitChecklist(beta, itemId, cur);
}

export function toggleChecklistRole(beta, itemId, role) {
  const cur = { roles: [], ...(beta.checklist[itemId] || {}) };
  const set = new Set(cur.roles);
  set.has(role) ? set.delete(role) : set.add(role);
  cur.roles = [...set];
  return commitChecklist(beta, itemId, cur);
}

// Per-item free-text note (user-authored: always escape when rendering). An item with only a note still counts as answered.
export const CHECKLIST_NOTE_MAX = 2000;
export function setChecklistNote(beta, itemId, text) {
  const cur = { roles: [], ...(beta.checklist[itemId] || {}) };
  const t = text == null ? '' : String(text).slice(0, CHECKLIST_NOTE_MAX);
  if (t.trim()) cur.note = t; else delete cur.note;
  return commitChecklist(beta, itemId, cur);
}

function commitChecklist(beta, itemId, cur) {
  cur.updated_at = now();
  if (!cur.interest && !cur.experience && !cur.roles.length && !(cur.note && String(cur.note).trim())) delete beta.checklist[itemId];
  else beta.checklist[itemId] = cur;
  beta.updatedAt = now();
  return beta.checklist[itemId] || null;
}

// Private hard-limit column: stored only in betaPrivate.
export function toggleChecklistLimit(priv, itemId) {
  if (priv.checklistLimits[itemId]) delete priv.checklistLimits[itemId];
  else priv.checklistLimits[itemId] = true;
  priv.updatedAt = now();
}

// Counts per concept for views (non-private data only).
export function checklistSummary(content, beta) {
  const out = {};
  content.concepts.forEach(k => {
    const items = content.checklistByConcept?.[k.id] || [];
    const answered = items.filter(it => beta.checklist?.[it.id]);
    const byInterest = {};
    answered.forEach(it => { const v = beta.checklist[it.id].interest; if (v) byInterest[v] = (byInterest[v] || 0) + 1; });
    out[k.id] = { total: items.length, answered: answered.length, byInterest };
  });
  return out;
}
