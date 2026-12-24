// The answer model (0.10.0). PURE. One main answer per kink; experience is a separate question.
// Older versions let people tick 12 words at once, even "yes" with "not for me". `settleStates` reads those
// old answers safely: it never turns a "no" or a "fantasy only" into a yes. When old words disagree, the main
// answer stays empty and the person is asked (`earlier_states` keeps exactly what they had picked).

// Order = the order on screen. ids are stable (saved vaults, exports).
export const MAIN_ANSWERS = ['enjoy_or_would_choose_again', 'appealing', 'want_to_explore', 'curious', 'fantasy_only', 'not_interested', 'unsure'];
export const RETIRED_ANSWERS = ['open_under_conditions', 'tried_before', 'currently_practice', 'unfamiliar', 'prefer_not_to_answer'];
const YES_FAMILY = MAIN_ANSWERS.slice(0, 4);

// How each answer looks everywhere: a colour and a sign (never colour alone).
export const ANSWER_LOOK = {
  enjoy_or_would_choose_again: { color: '#fb7185', sign: '♥\uFE0E' },
  appealing: { color: '#34d399', sign: '✓' },
  want_to_explore: { color: '#38bdf8', sign: '→' },
  curious: { color: '#fbbf24', sign: '~' },
  fantasy_only: { color: '#a78bfa', sign: '☾' },
  not_interested: { color: '#8b8b96', sign: '–' },
  unsure: { color: '#d4d4d8', sign: '?' },
  unfamiliar: { color: '#d4d4d8', sign: '?' }
};

// → { state: id | null, experience: id | null, depends: bool, changed: bool }
export function settleStates(list = []) {
  const s = new Set(list);
  const one = s.size === 1 ? [...s][0] : null;
  if (!s.size || MAIN_ANSWERS.includes(one) || one === 'prefer_not_to_answer') return { state: one, experience: null, depends: false, changed: false };
  const experience = s.has('currently_practice') ? 'a_lot' : s.has('tried_before') ? 'a_little' : null;
  const depends = s.has('open_under_conditions');
  const yes = YES_FAMILY.filter(x => s.has(x));
  if (depends && !yes.length) yes.push('curious');
  const unsure = s.has('unsure') || s.has('unfamiliar');
  const groups = [yes.length > 0, s.has('fantasy_only'), s.has('not_interested'), unsure, s.has('prefer_not_to_answer')].filter(Boolean).length;
  let state = null;
  if (groups === 1) state = yes[0] || ['fantasy_only', 'not_interested'].find(x => s.has(x)) || (unsure ? 'unsure' : null);
  else if (groups === 2 && unsure && yes.length && yes[0] === 'curious') state = 'curious'; // "maybe" already says "not sure"
  return { state, experience, depends, changed: true };
}

// Settle one saved concept record (idempotent). Everything the person had picked stays in earlier_states.
export function settleRecord(rec) {
  const { state, experience, depends, changed } = settleStates(rec.relationship_states);
  if (!changed) return rec;
  const out = { ...rec, earlier_states: [...rec.relationship_states], relationship_states: state ? [state] : [] };
  if (experience && (!rec.experience || rec.experience === 'not_answered')) out.experience = experience;
  if (depends && !(rec.conditions || []).includes('depends')) out.conditions = [...(rec.conditions || []), 'depends'];
  return out;
}

// Same for an area. Areas have no conditions field, so "under conditions" settles to Maybe, never to more.
export function settleArea(rec) {
  const { state, depends, changed } = settleStates(rec.relationship_states);
  if (!changed) return rec;
  const softer = depends && YES_FAMILY.includes(state) ? 'curious' : state;
  return { ...rec, earlier_states: [...rec.relationship_states], relationship_states: softer ? [softer] : [] };
}

// True when old words disagreed and the person has not picked one answer yet.
export const needsChoice = rec => Boolean(rec && rec.earlier_states?.length && !(rec.relationship_states || []).length
  && !rec.earlier_states.every(x => x === 'tried_before'));

// Multi-choice questions: these options say "none of the others", so they stand alone.
const ALONE = new Set(['Not sure', 'Not sure yet', 'None of these', 'No labels', "I don't use labels", 'Prefer not to say',
  'Nothing specific right now', 'No community for now', 'Not now', 'not_sure']);
export function toggleExclusive(values = [], value) {
  if (values.includes(value)) return values.filter(v => v !== value);
  if (ALONE.has(value)) return [value];
  return [...sideClash(values, value).filter(v => !ALONE.has(v)), value];
}
// "Either / switch" already means giving and receiving, so it replaces both, and the other way round.
export function sideClash(values, value) {
  if (value === 'flexible_or_depends') return values.filter(v => v !== 'doing_or_giving' && v !== 'receiving');
  if (value === 'doing_or_giving' || value === 'receiving') return values.filter(v => v !== 'flexible_or_depends');
  return values;
}

// Checklist answers use the shorter yes / maybe / no words. Used by the shared view filter.
export const CHECKLIST_OF = { enjoy_or_would_choose_again: 'appealing', appealing: 'appealing', want_to_explore: 'curious', curious: 'curious', fantasy_only: 'fantasy_only', not_interested: 'not_interested', unsure: 'unfamiliar' };
