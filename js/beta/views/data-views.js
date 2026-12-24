// Extra ways to view the answers: Grid (one coloured tile per kink or act) and Reference. (3D brain: brain-view.js)
// All read `this.beta` only (plus content). Private boundaries / checklist limits are never read here.
import { esc, button } from './ui-kit.js';
import { MAIN_ANSWERS, ANSWER_LOOK, needsChoice } from '../answers.js';

export { wheelKind } from './wheel-radar.js';

const tile = ({ id, open, label, answer, word, selected, dim }) => {
  const look = ANSWER_LOOK[answer];
  return `<button type="button" class="answer-tile" data-grid-id="${id}" data-a="${answer || ''}" ${selected ? 'data-selected="1"' : ''} style="--c:${look?.color || '#71717a'}${dim ? ';opacity:.3' : ''}"
    onclick="app.betaSelectNode('${open}')" aria-label="${esc(`${label}: ${word}`)}"><span class="answer-sign" aria-hidden="true">${look?.sign || '○'}</span>${esc(label)}</button>`;
};
const key = items => `<div class="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-zinc-300" data-grid-key>${items.map(([id, l]) => `<span><span aria-hidden="true" style="color:${ANSWER_LOOK[id].color}">${ANSWER_LOOK[id].sign}</span> ${esc(l)}</span>`).join('')}<span><span aria-hidden="true" class="text-zinc-500">○</span> Not answered</span></div>`;

export const betaDataViews = {
  // ---- Grid ----------------------------------------------------------------
  // betaMap.gridSource: 'answers' (default, one tile per kink) | 'checklist' (one tile per act).
  betaGridSourceSwitch(source) {
    return `<div class="flex rounded-xl border border-white/10 overflow-hidden" role="group" aria-label="Grid source">
      ${[['answers', 'Kinks'], ['checklist', 'Acts (checklist)']].map(([id, l]) => `<button type="button" id="betaGridSrc-${id}" onclick="app.betaMap.gridSource='${id}'; app.renderBeta()" aria-pressed="${source === id}"
        class="flex-1 min-h-[42px] px-3 text-xs ${source === id ? 'bg-purple-500/30 text-white' : 'bg-black/40 text-zinc-400'}">${l}</button>`).join('')}</div>`;
  },

  renderBetaGrid() {
    const c = this.betaContent;
    const acts = this.betaMap.gridSource === 'checklist';
    const { model, visible, matches } = this.betaMapModel();
    const byId = Object.fromEntries(model.nodes.map(n => [n.id, n]));
    const q = (this.betaMap.search || '').trim().toLowerCase();
    const sel = this.betaMap.selected;
    const interest = id => c.checklist.interest_options.find(o => o.id === id)?.label;
    const groups = c.domains.filter(d => visible.has(d.id)).map(d => {
      const ks = c.conceptsByPrimaryDomain[d.id] || [];
      const tiles = acts
        ? ks.flatMap(k => (c.checklistByConcept[k.id] || []).filter(it => this.betaActVisible(it.id) && (!q || it.label.toLowerCase().includes(q))).map(it => {
          const a = this.beta.checklist[it.id]?.interest;
          return tile({ id: it.id, open: k.id, label: it.label, answer: a, word: interest(a) || 'Not answered' });
        }))
        : ks.filter(k => visible.has(k.id) && (!matches || matches.has(k.id))).map(k => {
          const a = byId[k.id].relationship_states[0];
          return tile({ id: k.id, open: k.id, label: k.label, answer: a, word: c.stateById[a]?.label || (needsChoice(this.beta.responses[k.id]) ? 'Pick one answer' : 'Not answered'), selected: sel === k.id });
        });
      return tiles.length ? `<section class="space-y-1.5"><h3 class="text-xs font-semibold text-zinc-200">${esc(d.label)}</h3><div class="answer-tiles">${tiles.join('')}</div></section>` : '';
    }).join('');
    const words = acts ? c.checklist.interest_options.filter(o => !o.retired).map(o => [o.id, o.label]) : MAIN_ANSWERS.map(id => [id, c.stateById[id].label]);
    return `<div id="${acts ? 'betaChecklistGrid' : 'betaGrid'}" class="p-3 space-y-3">
      ${this.betaGridSourceSwitch(acts ? 'checklist' : 'answers')}
      ${key(words)}
      ${groups || '<p class="text-xs text-zinc-400 py-4">Nothing matches these filters.</p>'}
    </div>`;
  },

  // ---- Reference (glossary) ------------------------------------------------
  renderBetaReference() {
    const c = this.betaContent;
    const q = (this.betaMap.search || '').trim().toLowerCase();
    const hit = (...t) => !q || t.some(x => (x || '').toLowerCase().includes(q));
    const risk = c.checklist?.risk_levels || {};
    const { visible } = this.betaMapModel();
    const filtered = this.betaFiltered();
    const html = c.domains.filter(d => visible.has(d.id)).map(d => {
      const ks = (c.conceptsByPrimaryDomain[d.id] || []).filter(k => (!filtered || visible.has(k.id)) && hit(d.label, k.label, k.description, ...(c.checklistByConcept[k.id] || []).map(i => i.label)));
      if (!ks.length && (filtered || !hit(d.label, d.description))) return '';
      return `<section class="space-y-2">
        <h3 class="text-sm font-semibold text-teal-200">${esc(d.label)}</h3>
        <p class="text-xs text-zinc-400">${esc(d.description)}</p>
        ${ks.map(k => `<div class="p-3 rounded-xl bg-black/40 border border-white/[0.07] space-y-1.5">
          <button type="button" onclick="app.betaSelectNode('${k.id}')" class="text-left text-sm text-white hover:underline">${esc(k.label)}</button>
          <p class="text-[11px] text-zinc-400">${esc(k.description)}${k.domain_ids.length > 1 ? ` · also in ${k.domain_ids.slice(1).map(x => esc(c.domainById[x].label)).join(', ')}` : ''}</p>
          ${(c.checklistByConcept[k.id] || []).length ? `<ul class="flex flex-wrap gap-1">${c.checklistByConcept[k.id].map(it => `<li class="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] text-[11px] text-zinc-300">${esc(it.label)}${it.risk !== 'standard' ? ` <span class="font-mono text-[10px] ${it.risk === 'high' ? 'text-rose-300' : 'text-amber-300'}" title="${esc(risk[it.risk])}">${it.risk === 'high' ? '▲▲ high risk' : '▲ needs care'}</span>` : ''}</li>`).join('')}</ul>` : ''}
        </div>`).join('')}
      </section>`;
    }).join('');
    return `<div id="betaReference" class="p-3 sm:p-4 space-y-4 max-h-[75vh] overflow-y-auto">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="text-[11px] text-zinc-500 max-w-xl">What every kink and act means (draft definitions). ▲ needs care · ▲▲ higher risk — learn from experienced educators first.</p>
        ${button('Print', 'window.print()', 'ghost')}
      </div>
      ${html || '<p class="text-xs text-zinc-500">Nothing matches these filters.</p>'}
    </div>`;
  }
};
