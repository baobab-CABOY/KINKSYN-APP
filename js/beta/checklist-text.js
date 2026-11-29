// Pure helpers for the traditional checklist's "Copy my list" and print view.
// Reads content + `beta` only. The caller may pass `exclude` (ids of the private hard-limit column) so an item
// that is both "Yes" and a hard limit is left out too; the output never says that anything was left out.
// No numbers, counts or scores: plain grouped lists in checklist order.

export const COPY_GROUPS = [
  ['appealing', 'Yes'],
  ['curious', 'Maybe / curious'],
  ['fantasy_only', 'Fantasy only']
];

const label = (list, id) => (list || []).find(o => o.id === id)?.label || id;

// Checklist items in checklist order (area → concept → item), each with its answer.
export function orderedChecklist(content) {
  const out = [];
  content.domains.forEach(d => (content.conceptsByPrimaryDomain[d.id] || []).forEach(k =>
    (content.checklistByConcept[k.id] || []).forEach(it => out.push({ it, d, k }))));
  return out;
}

// "Copy my list": Yes / Maybe / Fantasy-only groups as plain text. Notes only with includeNotes.
export function buildChecklistCopyText(content, beta, { includeNotes = false, exclude = [] } = {}) {
  const cl = content.checklist;
  const answers = beta.checklist || {};
  const skip = new Set(exclude);
  const rows = orderedChecklist(content).filter(({ it }) => !skip.has(it.id));
  const parts = ['My checklist (private self-reflection — not consent, not a promise)'];
  let any = false;
  COPY_GROUPS.forEach(([id, title]) => {
    const lines = rows.filter(({ it }) => answers[it.id]?.interest === id).map(({ it }) => {
      const a = answers[it.id];
      const roles = (a.roles || []).map(r => label(cl.role_options, r)).join(' / ');
      let line = `- ${it.label}${roles ? ` (${roles})` : ''}`;
      if (includeNotes && a.note && String(a.note).trim()) line += `\n    Note: ${String(a.note).trim().replace(/\s*\n\s*/g, ' ')}`;
      return line;
    });
    if (!lines.length) return;
    any = true;
    parts.push('', `${title}:`, ...lines);
  });
  if (!any) parts.push('', 'Nothing marked Yes, Maybe or Fantasy only yet.');
  return parts.join('\n');
}

// Print view model: answered items grouped by area and concept. Notes only with includeNotes.
export function buildChecklistPrintModel(content, beta, { includeNotes = false, exclude = [] } = {}) {
  const cl = content.checklist;
  const answers = beta.checklist || {};
  const skip = new Set(exclude);
  const groups = [];
  content.domains.forEach(d => {
    const concepts = (content.conceptsByPrimaryDomain[d.id] || []).map(k => ({
      label: k.label,
      items: (content.checklistByConcept[k.id] || []).filter(it => answers[it.id] && !skip.has(it.id)).map(it => {
        const a = answers[it.id];
        return {
          id: it.id,
          label: it.label,
          interest: a.interest ? label(cl.interest_options, a.interest) : '',
          roles: (a.roles || []).map(r => label(cl.role_options, r)),
          experience: a.experience ? label(cl.experience_options, a.experience) : '',
          note: includeNotes && a.note && String(a.note).trim() ? String(a.note).trim() : ''
        };
      })
    })).filter(g => g.items.length);
    if (concepts.length) groups.push({ label: d.label, concepts });
  });
  return groups;
}
