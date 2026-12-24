// Beta JSON import / restore. PURE (no DOM, no app): parse → validate/sanitize → merge.
import { settleRecord, settleArea } from './answers.js';
// Never trusts the file: only known concept / area / checklist / question ids are kept, only known option
// values survive, strings are length-capped, dates must parse. Unknown things are dropped and counted.
// Private boundaries are returned separately and applied only when the caller explicitly opts in.
import { questionOptions, deepQuestionById } from './content.js';
import { defaultBeta, defaultBetaPrivate, normalizeBeta, normalizeBetaPrivate, emptyRecord, isRecordEmpty } from './store.js';
import { normalizeToolkit, mergeToolkit, defaultToolkit, toolkitCount } from './toolkit/store.js';
import {
  TIME_CONTEXT_OPTIONS, EXPERIENCE_OPTIONS, ENJOYMENT_OPTIONS, CONDITION_OPTIONS, BOUNDARY_STATUS_OPTIONS
} from './field-options.js';

export const IMPORT_EXPORT_TYPE = 'kinksyn_beta_self_reflection';
export const IMPORT_MAX_BYTES = 2_000_000;
export const IMPORT_TEXT_MAX = 2000; // notes, free-text answers, boundary details
const PRIVATE_MODULES = new Set(['DEEP_H']);

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const has = (obj, k) => Boolean(obj) && Object.prototype.hasOwnProperty.call(obj, k);
const ids = list => new Set((list || []).map(o => o.id));

function text(v, counter) {
  if (typeof v !== 'string') return null;
  if (!v.trim()) return null;
  if (v.length > IMPORT_TEXT_MAX) counter.truncated++;
  return v.slice(0, IMPORT_TEXT_MAX);
}
function isoDate(v) {
  return typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v)) ? v : null;
}
function pickList(list, allowed, counter) {
  if (!Array.isArray(list)) return [];
  const out = [];
  list.forEach(v => {
    if (typeof v === 'string' && allowed.has(v) && !out.includes(v)) out.push(v);
    else counter.dropped++;
  });
  return out;
}
function pickOne(v, allowed, fallback, counter) {
  if (v == null || v === fallback) return fallback;
  if (typeof v === 'string' && allowed.has(v)) return v;
  counter.dropped++;
  return fallback;
}

// One Snapshot / Deep Map / notebook answer: { values[] | value, text } against the question's options.
function sanitizeAnswer(content, q, raw, counter) {
  if (!isObj(raw)) { counter.dropped++; return null; }
  const allowed = new Set(questionOptions(content, q).map(o => o.value));
  const out = {};
  if (Array.isArray(raw.values)) {
    const vals = pickList(raw.values, allowed, counter);
    if (vals.length) out.values = vals;
  }
  if (raw.value != null) {
    if (typeof raw.value === 'string' && allowed.has(raw.value)) out.value = raw.value;
    else counter.dropped++;
  }
  const t = text(raw.text, counter);
  if (t) out.text = t;
  if (!Object.keys(out).length) return null;
  out.item_version = '1.0';
  return out;
}

function sanitizeAnswers(content, questionsById, raw, counter, { privateOnly = false } = {}) {
  const out = {};
  if (!isObj(raw)) return out;
  for (const [qid, ans] of Object.entries(raw)) {
    const q = has(questionsById, qid) ? questionsById[qid] : null;
    const isPrivate = Boolean(q && q.module_id && PRIVATE_MODULES.has(q.module_id));
    if (!q || isPrivate !== privateOnly) { counter.dropped++; continue; }
    const a = sanitizeAnswer(content, q, ans, counter);
    if (a) out[qid] = a;
  }
  return out;
}

function sanitizeConceptRecord(content, raw, counter) {
  const cid = raw && raw.concept_id;
  if (typeof cid !== 'string' || !has(content.conceptById, cid)) { counter.dropped++; return null; }
  const rec = emptyRecord(cid);
  rec.relationship_states = pickList(raw.relationship_states, ids(content.relationship_state_options), counter);
  rec.action_directions = pickList(raw.action_directions, ids(content.direction_options), counter);
  rec.conditions = pickList(raw.conditions, ids(CONDITION_OPTIONS), counter);
  rec.time_context = pickOne(raw.time_context, ids(TIME_CONTEXT_OPTIONS), 'unspecified', counter);
  rec.experience = pickOne(raw.experience, ids(EXPERIENCE_OPTIONS), 'not_answered', counter);
  rec.enjoyment = pickOne(raw.enjoyment, ids(ENJOYMENT_OPTIONS), null, counter);
  rec.note = text(raw.note, counter);
  if (Array.isArray(raw.earlier_states) && raw.earlier_states.length) rec.earlier_states = pickList(raw.earlier_states, ids(content.relationship_state_options), counter);
  rec.updated_at = isoDate(raw.updated_at);
  // `boundary` stays the non-disclosing stub: real boundaries only come from private_boundaries.
  return isRecordEmpty(rec) ? null : settleRecord(rec);
}

function sanitizeChecklist(content, raw, counter) {
  const out = {};
  if (!isObj(raw)) return out;
  const list = content.checklist || {};
  const interest = ids(list.interest_options), roles = ids(list.role_options), exp = ids(list.experience_options);
  for (const [id, r] of Object.entries(raw)) {
    if (!has(content.checklistById, id) || !isObj(r)) { counter.dropped++; continue; }
    const cur = {
      interest: pickOne(r.interest, interest, null, counter),
      roles: pickList(r.roles, roles, counter),
      experience: pickOne(r.experience, exp, null, counter),
      updated_at: isoDate(r.updated_at)
    };
    const note = text(r.note, counter); // per-item note (workstream C); kept only if it is a string
    if (note) cur.note = note;
    if (cur.interest || cur.experience || cur.roles.length || cur.note) out[id] = cur;
  }
  return out;
}

function sanitizePrivate(content, deepById, raw, counter) {
  if (!isObj(raw)) return null;
  const priv = defaultBetaPrivate();
  priv.notebook = sanitizeAnswers(content, deepById, raw.notebook, counter, { privateOnly: true });
  const statuses = ids(BOUNDARY_STATUS_OPTIONS);
  if (isObj(raw.conceptBoundaries)) {
    for (const [cid, b] of Object.entries(raw.conceptBoundaries)) {
      if (!has(content.conceptById, cid) || !isObj(b)) { counter.dropped++; continue; }
      const status = pickOne(b.status, statuses, 'not_disclosed', counter);
      const details = text(b.details, counter);
      if (status === 'not_disclosed' && !details) continue;
      priv.conceptBoundaries[cid] = { status, details, shareable: false, updated_at: isoDate(b.updated_at) };
    }
  }
  if (isObj(raw.checklistLimits)) {
    for (const [id, v] of Object.entries(raw.checklistLimits)) {
      if (has(content.checklistById, id) && v === true) priv.checklistLimits[id] = true;
      else counter.dropped++;
    }
  }
  // 0.8.0: toolkit entries — normalizeToolkit drops unknown tools/fields/values and caps texts.
  if (isObj(raw.toolkit)) {
    priv.toolkit = normalizeToolkit(raw.toolkit);
  }
  priv.updatedAt = isoDate(raw.updatedAt);
  return priv;
}

export function privateCount(priv) {
  if (!priv) return 0;
  return Object.keys(priv.notebook || {}).length + Object.keys(priv.conceptBoundaries || {}).length
    + Object.keys(priv.checklistLimits || {}).length + toolkitCount(priv.toolkit);
}

// text | object → { ok:true, data:{beta parts}, private|null, counts, dropped, truncated } | { ok:false, error }
export function parseBetaImport(input, content) {
  let raw = input;
  if (typeof input === 'string') {
    if (input.length > IMPORT_MAX_BYTES) return { ok: false, error: 'File is too large for a beta export.' };
    try { raw = JSON.parse(input); } catch (_) { return { ok: false, error: 'This is not a valid JSON file.' }; }
  }
  if (!isObj(raw)) return { ok: false, error: 'This is not a valid beta export (expected a JSON object).' };
  if (raw.export_type !== IMPORT_EXPORT_TYPE) return { ok: false, error: 'This is not a valid Kinky Synapses beta export (unknown export type).' };

  const counter = { dropped: 0, truncated: 0 };
  const deepById = deepQuestionById(content);
  const snapAnswers = sanitizeAnswers(content, content.snapshotQuestionById, raw.snapshot && raw.snapshot.answers, counter);
  const deepAnswers = sanitizeAnswers(content, deepById, raw.deep_map && raw.deep_map.answers, counter);

  const responses = {};
  const recs = Array.isArray(raw.responses) ? raw.responses : isObj(raw.responses) ? Object.values(raw.responses) : [];
  recs.forEach(r => { const rec = sanitizeConceptRecord(content, r, counter); if (rec) responses[rec.concept_id] = rec; });

  const domainResponses = {};
  if (isObj(raw.domain_responses)) {
    const states = ids(content.relationship_state_options);
    for (const [did, r] of Object.entries(raw.domain_responses)) {
      if (!has(content.domainById, did) || !isObj(r)) { counter.dropped++; continue; }
      const list = pickList(r.relationship_states, states, counter);
      const earlier = Array.isArray(r.earlier_states) ? pickList(r.earlier_states, states, counter) : [];
      if (list.length || earlier.length) domainResponses[did] = settleArea({ relationship_states: list, ...(earlier.length ? { earlier_states: earlier } : {}), updated_at: isoDate(r.updated_at) });
    }
  }

  const checklist = sanitizeChecklist(content, raw.checklist, counter);
  // Archetypes: only known ids (when the library is loaded) and only the exportable choices.
  const archetypes = {};
  if (isObj(raw.archetypes)) {
    for (const [aid, v] of Object.entries(raw.archetypes)) {
      const known = content.archetypeById ? has(content.archetypeById, aid) : /^ARC_[A-Z0-9_]{1,40}$/.test(aid);
      if (!known || !isObj(v) || !['me', 'maybe'].includes(v.choice)) { counter.dropped++; continue; }
      archetypes[aid] = { choice: v.choice, updated_at: isoDate(v.updated_at) };
    }
  }
  const moduleIds = new Set(content.questionnaires.deep_map.modules.map(m => m.id));
  const nSnap = content.questionnaires.snapshot.questions.length;
  const step = Number.isInteger(raw.snapshot && raw.snapshot.step) ? Math.max(0, Math.min(nSnap - 1, raw.snapshot.step)) : 0;
  const lastModule = raw.deep_map && moduleIds.has(raw.deep_map.lastModule) ? raw.deep_map.lastModule : null;

  const hasPrivate = has(raw, 'private_boundaries');
  const priv = hasPrivate ? sanitizePrivate(content, deepById, raw.private_boundaries, counter) : null;

  const data = {
    snapshot: { answers: snapAnswers, step, completedAt: isoDate(raw.snapshot && raw.snapshot.completedAt) },
    deep: { answers: deepAnswers, lastModule },
    responses, domainResponses, checklist, archetypes
  };
  return {
    ok: true,
    data,
    private: priv,
    counts: {
      concepts: Object.keys(responses).length,
      areas: Object.keys(domainResponses).length,
      checklist: Object.keys(checklist).length,
      archetypes: Object.keys(archetypes).length,
      snapshot: Object.keys(snapAnswers).length,
      deep: Object.keys(deepAnswers).length,
      private: privateCount(priv)
    },
    dropped: counter.dropped,
    truncated: counter.truncated,
    exportedAt: isoDate(raw.exported_at),
    contentVersion: typeof raw.content_version === 'string' ? raw.content_version.slice(0, 20) : null
  };
}

// Apply a parsed import. mode 'merge' (default): file answers win per id, others are kept.
// mode 'replace': beta answers become exactly the file's. Private boundaries change only with
// includePrivate (merge or replace the same way); otherwise the current private data is untouched.
export function applyBetaImport(beta, priv, parsed, { mode = 'merge', includePrivate = false } = {}) {
  const d = parsed.data;
  let nextBeta;
  if (mode === 'replace') {
    nextBeta = {
      ...defaultBeta(),
      ageConfirmedAt: beta.ageConfirmedAt, content_version: beta.content_version,
      snapshot: { ...d.snapshot, answers: { ...d.snapshot.answers } },
      deep: { ...d.deep, answers: { ...d.deep.answers } },
      responses: { ...d.responses }, domainResponses: { ...d.domainResponses }, checklist: { ...d.checklist },
      archetypes: { ...(d.archetypes || {}) },
      archetypeSettings: { ...(beta.archetypeSettings || { suggest: false }) } // a setting, not an answer: kept
    };
  } else {
    nextBeta = {
      ...beta,
      snapshot: { ...beta.snapshot, answers: { ...beta.snapshot.answers, ...d.snapshot.answers },
        completedAt: beta.snapshot.completedAt || d.snapshot.completedAt },
      deep: { ...beta.deep, answers: { ...beta.deep.answers, ...d.deep.answers } },
      responses: { ...beta.responses, ...d.responses },
      domainResponses: { ...beta.domainResponses, ...d.domainResponses },
      checklist: { ...beta.checklist, ...d.checklist },
      archetypes: { ...(beta.archetypes || {}), ...(d.archetypes || {}) }
    };
  }
  nextBeta.updatedAt = new Date().toISOString();

  let nextPriv = priv;
  if (includePrivate && parsed.private) {
    const p = parsed.private;
    nextPriv = mode === 'replace'
      ? { ...defaultBetaPrivate(), notebook: { ...p.notebook }, conceptBoundaries: { ...p.conceptBoundaries }, checklistLimits: { ...p.checklistLimits }, toolkit: p.toolkit || defaultToolkit() }
      : {
        ...priv,
        notebook: { ...priv.notebook, ...p.notebook },
        conceptBoundaries: { ...priv.conceptBoundaries, ...p.conceptBoundaries },
        checklistLimits: { ...(priv.checklistLimits || {}), ...p.checklistLimits },
        toolkit: mergeToolkit(priv.toolkit, p.toolkit)
      };
    nextPriv.updatedAt = new Date().toISOString();
  }
  return { beta: normalizeBeta(nextBeta), betaPrivate: normalizeBetaPrivate(nextPriv) };
}
