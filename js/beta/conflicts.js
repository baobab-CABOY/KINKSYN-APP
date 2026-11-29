// Checklist contradictions to CLARIFY (never auto-resolve). PURE, usable in Node tests.
// Reads betaPrivate, so the result is for the PRIVATE checklist column only: never pass it to the graph
// model, views, exports, share links, PNG or Dyad.

// Interest values that read as "yes / maybe" (checklist interest_options ids).
export const CHECKLIST_YES_MAYBE = ['appealing', 'curious'];

// → sorted checklist item ids where interest is Yes/Maybe AND a private hard limit is set.
export function checklistConflicts(beta, betaPrivate) {
  const answers = (beta && beta.checklist) || {};
  const limits = (betaPrivate && betaPrivate.checklistLimits) || {};
  return Object.keys(limits)
    .filter(id => limits[id] && Object.prototype.hasOwnProperty.call(answers, id)
      && CHECKLIST_YES_MAYBE.includes(answers[id] && answers[id].interest))
    .sort();
}
