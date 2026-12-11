// Map detail panel (selected concept/area: answers, checklist summary, archetype badges) + legend.
// Reads `this.beta` only — never betaPrivate.
import { esc, button } from './ui-kit.js';
import { legendIcon } from '../map-svg.js';
import { STATE_CUES, TIME_CONTEXT_OPTIONS, EXPERIENCE_OPTIONS, ENJOYMENT_OPTIONS, CONDITION_OPTIONS } from '../field-options.js';

const labelFrom = (list, id) => list.find(o => o.id === id)?.label || id;

export const betaMapDetailView = {
  renderBetaMapDetail() {
    const c = this.betaContent;
    const id = this.betaMap.selected;
    if (!id) {
      return `<div class="glass-panel rounded-2xl border border-white/10 p-4 text-xs text-zinc-400 leading-relaxed">
        Tap or click any node (or use Tab + Enter) to see what it means and how you answered. You can edit answers from there.</div>`;
    }
    const { model } = this.betaMapModel();
    const n = model.nodes.find(x => x.id === id);
    if (!n) return '';
    const stateList = n.relationship_states.length
      ? `<ul class="space-y-1">${n.relationship_states.map(s => `<li class="flex items-center gap-2 text-xs text-zinc-200">${legendIcon(s)}<span>${esc(c.stateById[s]?.label || s)}</span></li>`).join('')}</ul>`
      : '<p class="text-xs text-zinc-500">Not answered. (This is different from “Not for me”.)</p>';
    if (n.type === 'domain') {
      const concepts = c.concepts.filter(k => k.domain_ids.includes(id));
      const isCollapsed = this.betaMap.collapsed.includes(id);
      const dStates = this.beta.domainResponses[id]?.relationship_states || [];
      return `<div class="glass-panel rounded-2xl border border-white/10 p-4 space-y-3">
        <div><div class="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Area · ${n.concept_count} linked concepts (node size is fixed)</div>
          <h3 class="text-base font-semibold text-white">${esc(n.label)}</h3>
          <p class="text-xs text-zinc-400 mt-1">${esc(n.description)}</p></div>
        <div><div class="text-[11px] text-zinc-400 mb-1">Your answer for this area</div>${stateList}</div>
        ${this.betaMap.editing ? `<div class="flex flex-wrap gap-1.5">${c.relationship_state_options.map(s => chip(s.label, dStates.includes(s.id), `app.betaToggleDomainState('${id}', '${s.id}')`)).join('')}</div>` : ''}
        <div class="flex flex-wrap gap-2">${button(this.betaMap.editing ? 'Done' : 'Edit answer', `app.betaMapEdit(${!this.betaMap.editing})`, 'ghost')}
          ${button(isCollapsed ? 'Expand area' : 'Collapse area', `app.betaMapToggleCollapse('${id}')`, 'ghost')}</div>
        <div><div class="text-[11px] text-zinc-400 mb-1">Concepts in this area</div>
          <div class="flex flex-wrap gap-1.5">${concepts.map(k => `<button type="button" onclick="app.betaSelectNode('${k.id}')" class="px-2 py-1.5 rounded-lg border border-white/10 bg-black/40 text-[11px] text-zinc-200 min-h-[36px]">${esc(k.label)}</button>`).join('')}</div></div>
      </div>`;
    }
    const k = c.conceptById[id];
    const row = (label, value) => value ? `<div><div class="text-[11px] text-zinc-500">${esc(label)}</div><div class="text-xs text-zinc-200">${esc(value)}</div></div>` : '';
    const note = this.beta.responses[id]?.note; // user's own note: shown only here, never on nodes
    return `<div class="glass-panel rounded-2xl border border-white/10 p-4 space-y-3">
      <div><div class="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Concept${k.status === 'beta_draft' ? ' · draft definition' : ''}</div>
        <h3 class="text-base font-semibold text-white">${esc(n.label)}</h3>
        <p class="text-xs text-zinc-400 mt-1">${esc(n.description)}</p></div>
      <div class="flex flex-wrap gap-1.5">${n.domain_ids.map(d => `<button type="button" onclick="app.betaSelectNode('${d}')" class="px-2 py-1 rounded-lg border border-white/10 bg-black/40 text-[11px] text-teal-200 min-h-[32px]">${esc(c.domainById[d].label)}</button>`).join('')}</div>
      ${this.betaMap.editing ? this.renderBetaConceptEditor(id, { context: 'map' }) : `
        <div><div class="text-[11px] text-zinc-400 mb-1">Your answer</div>${stateList}</div>
        ${row('Ways of participating', n.action_directions.map(d => c.directionById[d]?.label || d).join(', '))}
        ${row('When', n.time_context !== 'unspecified' ? labelFrom(TIME_CONTEXT_OPTIONS, n.time_context) : '')}
        ${row('Experience', n.experience !== 'not_answered' ? labelFrom(EXPERIENCE_OPTIONS, n.experience) : '')}
        ${row('How it was', n.enjoyment ? labelFrom(ENJOYMENT_OPTIONS, n.enjoyment) : '')}
        ${row('Conditions', n.conditions.map(x => labelFrom(CONDITION_OPTIONS, x)).join(', '))}
        ${row('Your note', note || '')}
        ${this.renderBetaChecklistSummary(id)}
        ${this.renderBetaArchetypeBadges ? this.renderBetaArchetypeBadges(id) : ''}
        ${this.renderLibConceptLinks ? this.renderLibConceptLinks(id) : ''}`}
      <div class="flex flex-wrap gap-2">${button(this.betaMap.editing ? 'Done' : n.answer_status === 'answered' ? 'Edit answer' : 'Answer this', `app.betaMapEdit(${!this.betaMap.editing})`, this.betaMap.editing ? 'primary' : 'ghost')}</div>
    </div>`;
  },

  // Non-private checklist answers for a concept (private hard-limit column is never read here).
  renderBetaChecklistSummary(cid) {
    const c = this.betaContent;
    const items = c.checklistByConcept?.[cid] || [];
    if (!items.length) return '';
    const cl = c.checklist;
    const lab = (list, id) => list.find(o => o.id === id)?.label || id;
    const answered = items.filter(it => this.beta.checklist[it.id]);
    return `<div class="pt-2 border-t border-white/[0.08] space-y-1.5">
      <div class="flex items-center justify-between"><span class="text-[11px] text-zinc-400">Checklist items (${answered.length}/${items.length} answered)</span>
        <button type="button" onclick="app.betaOpenChecklist('${cid}')" class="text-[11px] font-mono text-purple-300 underline">Open in checklist</button></div>
      <ul class="space-y-1">${items.map(it => {
        const a = this.beta.checklist[it.id];
        const bits = a ? [a.interest && lab(cl.interest_options, a.interest), a.roles?.length && a.roles.map(r => lab(cl.role_options, r)).join('/'), a.experience && lab(cl.experience_options, a.experience)].filter(Boolean).join(' · ') : '';
        // The item note is shown here (and in the checklist) only — never on wheel/radar/grid/3D/graph/list.
        return `<li class="text-[11px]" data-detail-check="${it.id}"><div class="flex justify-between gap-2"><span class="text-zinc-300">${esc(it.label)}</span><span class="${a ? 'text-purple-200' : 'text-zinc-600'} text-right shrink-0">${esc(bits || (a?.note ? 'note only' : '—'))}</span></div>
          ${a?.note ? `<div class="text-zinc-400 pl-2 border-l border-white/10 mt-0.5 whitespace-pre-wrap break-words">Note: ${esc(a.note)}</div>` : ''}</li>`;
      }).join('')}</ul>
    </div>`;
  },

  renderBetaLegend() {
    const c = this.betaContent;
    return `<ul class="space-y-1">
      <li class="flex items-center gap-2 text-[11px] text-zinc-300">${legendIcon('unanswered')}<span><strong class="text-zinc-100">Not answered</strong> — neutral grey (not the same as “Not for me”)</span></li>
      ${c.relationship_state_options.map(s => `<li class="flex items-center gap-2 text-[11px] text-zinc-300">${legendIcon(s.id)}<span><strong class="text-zinc-100">${esc(s.label)}</strong> — ${esc(STATE_CUES[s.id] || '')}</span></li>`).join('')}
    </ul>
    <p class="text-[11px] text-zinc-500 mt-2">Several marks can appear on one node. Larger nodes are areas, smaller are concepts — size never means intensity. Lines show taxonomy membership only. Private boundaries never appear here.</p>`;
  }
};
