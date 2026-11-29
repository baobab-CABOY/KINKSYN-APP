// Archetypes "find yours": PURE helpers (no DOM, no app) so they run in Node tests.
// Content: js/data/archetypes-beta-v1.json. Self-identification only — never a score, ranking or type.
// Suggestions read ONLY beta.responses / beta.checklist / beta.archetypes / beta.archetypeSettings.
// By design no function here takes a private argument (betaPrivate never reaches this module).

export const ARCHETYPES_URL = 'js/data/archetypes-beta-v1.json';
export const ARCHETYPE_CHOICES = ['me', 'maybe', 'not_me'];
// Answer states that count as "relates to this" when a rule names no states (all non-negative ones).
export const DEFAULT_RULE_STATES = [
  'curious', 'fantasy_only', 'appealing', 'want_to_explore', 'open_under_conditions',
  'tried_before', 'currently_practice', 'enjoy_or_would_choose_again'
];
export const DEFAULT_RULE_INTEREST = ['appealing', 'curious', 'fantasy_only'];

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const arr = v => (Array.isArray(v) ? v : []);

// `content` is the indexed beta content (indexBetaContent(raw, checklist)). Throws a descriptive Error.
export function validateArchetypes(content, archetypes) {
  const errors = [];
  const list = archetypes?.archetypes;
  if (!Array.isArray(list) || !list.length) throw new Error('Archetypes invalid: missing archetypes');
  const concepts = new Set(content.concepts.map(k => k.id));
  const states = new Set(content.relationship_state_options.map(s => s.id));
  const directions = new Set(content.direction_options.map(s => s.id));
  const checklist = content.checklist || { items: [], interest_options: [], role_options: [] };
  const checkIds = new Set(arr(checklist.items).map(it => it.id));
  const interests = new Set(arr(checklist.interest_options).map(o => o.id));
  const roles = new Set(arr(checklist.role_options).map(o => o.id));
  const ids = new Set(list.map(a => a.id));
  const seen = new Set();
  const refs = (where, values, valid, kind) => arr(values).forEach(v => { if (!valid.has(v)) errors.push(`${where} references unknown ${kind} ${v}`); });
  list.forEach(a => {
    if (!a.id || !/^ARC_[A-Z0-9_]+$/.test(a.id)) errors.push(`bad archetype id ${a.id}`);
    if (seen.has(a.id)) errors.push(`duplicate archetype id ${a.id}`);
    seen.add(a.id);
    for (const f of ['label', 'definition']) if (!a[f] || typeof a[f] !== 'string') errors.push(`${a.id} missing ${f}`);
    for (const f of ['aka', 'often_involves', 'directions', 'pairs_with', 'misconceptions', 'safety_notes', 'resources', 'suggestion_rules']) {
      if (!Array.isArray(a[f])) errors.push(`${a.id} ${f} must be an array`);
    }
    if (!arr(a.often_involves).length) errors.push(`${a.id} has no often_involves`);
    if (!arr(a.safety_notes).length) errors.push(`${a.id} has no safety_notes`);
    if (!arr(a.misconceptions).length) errors.push(`${a.id} has no misconceptions`);
    refs(a.id, a.often_involves, concepts, 'concept');
    refs(a.id, a.directions, directions, 'direction');
    refs(a.id, a.pairs_with, ids, 'archetype');
    arr(a.suggestion_rules).forEach((r, i) => {
      const w = `${a.id} rule ${i}`;
      if (!isObj(r)) { errors.push(`${w} is not an object`); return; }
      const hasConcept = Boolean(r.concept_id);
      const hasChecklist = arr(r.checklist_ids).length > 0;
      if (hasConcept === hasChecklist) errors.push(`${w} needs exactly one of concept_id / checklist_ids`);
      if (hasConcept && !concepts.has(r.concept_id)) errors.push(`${w} references unknown concept ${r.concept_id}`);
      refs(w, r.checklist_ids, checkIds, 'checklist item');
      refs(w, r.states_any, states, 'state');
      refs(w, r.directions_any, directions, 'direction');
      refs(w, r.interest_any, interests, 'checklist interest');
      refs(w, r.roles_any, roles, 'checklist role');
      if (hasConcept && (r.interest_any || r.roles_any)) errors.push(`${w}: interest_any/roles_any apply to checklist rules only`);
      if (hasChecklist && (r.states_any || r.directions_any)) errors.push(`${w}: states_any/directions_any apply to concept rules only`);
    });
    // Never a percentage or a score field in the content.
    if (/%/.test(JSON.stringify(a))) errors.push(`${a.id} contains a percent sign`);
    for (const bad of ['score', 'weight', 'fit', 'rank']) if (bad in a) errors.push(`${a.id} has forbidden field ${bad}`);
  });
  if (errors.length) throw new Error(`Archetypes invalid: ${errors.join('; ')}`);
  return true;
}

export function indexArchetypes(archetypes) {
  return Object.fromEntries(arr(archetypes?.archetypes).map(a => [a.id, a]));
}

const labelOf = (map, id) => map?.[id]?.label || id;
const quoteList = (ids, map) => ids.map(id => `“${labelOf(map, id)}”`).join(', ');

// Human-readable reasons for one rule (one string per matching answer). Empty when it does not match.
function ruleReasons(content, rule, beta) {
  const out = [];
  if (rule.concept_id) {
    const rec = beta.responses?.[rule.concept_id];
    if (!rec) return out;
    const wantStates = rule.states_any?.length ? rule.states_any : DEFAULT_RULE_STATES;
    const states = arr(rec.relationship_states).filter(s => wantStates.includes(s));
    if (!states.length) return out;
    let dirs = [];
    if (rule.directions_any?.length) {
      dirs = arr(rec.action_directions).filter(d => rule.directions_any.includes(d));
      if (!dirs.length) return out;
    }
    const concept = labelOf(content.conceptById, rule.concept_id);
    out.push(`You marked “${concept}” as ${quoteList(states, content.stateById)}${dirs.length ? ` with ${quoteList(dirs, content.directionById)}` : ''}.`);
    return out;
  }
  const checklist = content.checklist || {};
  const interestById = Object.fromEntries(arr(checklist.interest_options).map(o => [o.id, o]));
  const roleById = Object.fromEntries(arr(checklist.role_options).map(o => [o.id, o]));
  const wantInterest = rule.interest_any?.length ? rule.interest_any : DEFAULT_RULE_INTEREST;
  arr(rule.checklist_ids).forEach(cid => {
    const ans = beta.checklist?.[cid];
    if (!ans || !wantInterest.includes(ans.interest)) return;
    let roles = [];
    if (rule.roles_any?.length) {
      roles = arr(ans.roles).filter(r => rule.roles_any.includes(r));
      if (!roles.length) return;
    }
    const item = labelOf(content.checklistById, cid);
    out.push(`Checklist: you answered “${item}” with ${quoteList([ans.interest], interestById)}${roles.length ? ` as ${quoteList(roles, roleById)}` : ''}.`);
  });
  return out;
}

// → [{ id, reasons: [string] }] in library order. No scores, no ordering by "fit".
// Empty when the opt-in toggle is off. Archetypes the user already chose (me / maybe / not me) are skipped.
export function suggestArchetypes(content, archetypes, beta) {
  if (!beta?.archetypeSettings?.suggest) return [];
  const out = [];
  arr(archetypes?.archetypes).forEach(a => {
    if (beta.archetypes?.[a.id]?.choice) return;
    const reasons = [];
    arr(a.suggestion_rules).forEach(r => ruleReasons(content, r, beta).forEach(s => { if (!reasons.includes(s)) reasons.push(s); }));
    if (reasons.length) out.push({ id: a.id, reasons });
  });
  return out;
}

// Same choice again (or null) clears it. Returns the stored entry or null.
export function setArchetypeChoice(beta, id, choice) {
  if (choice !== null && !ARCHETYPE_CHOICES.includes(choice)) throw new Error(`not an archetype choice: ${choice}`);
  if (!isObj(beta.archetypes)) beta.archetypes = {};
  const now = new Date().toISOString();
  if (choice === null || beta.archetypes[id]?.choice === choice) delete beta.archetypes[id];
  else beta.archetypes[id] = { choice, updated_at: now };
  beta.updatedAt = now;
  return beta.archetypes[id] || null;
}

// Only "This is me" / "Maybe" ever leave the library card.
export function chosenArchetypes(beta) {
  return Object.fromEntries(Object.entries(beta?.archetypes || {}).filter(([, v]) => v && (v.choice === 'me' || v.choice === 'maybe')));
}

// Areas (domain ids) an archetype touches, derived from its concepts — used for the area filter.
export function archetypeAreas(content, a) {
  const set = new Set();
  arr(a.often_involves).forEach(cid => arr(content.conceptById?.[cid]?.domain_ids).forEach(d => set.add(d)));
  return [...set];
}
