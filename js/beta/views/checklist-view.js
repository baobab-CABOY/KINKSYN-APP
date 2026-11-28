// Traditional checklist (specific acts): interest / role / experience per item, plus a private hard-limit column.
// Answers → beta.checklist. Hard limits → betaPrivate.checklistLimits (never shown in views, map, exports by default).
import { esc, sectionTitle } from './ui-kit.js';
import { setChecklistChoice, toggleChecklistRole, toggleChecklistLimit } from '../store.js';

const mini = (label, on, onclick, tone = 'purple') => `<button type="button" onclick="${onclick}" aria-pressed="${on}"
  class="min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] sm:text-xs transition ${on
    ? (tone === 'rose' ? 'border-rose-400/80 bg-rose-500/25 text-white' : tone === 'teal' ? 'border-teal-400/80 bg-teal-500/20 text-white' : 'border-purple-400/80 bg-purple-500/25 text-white')
    : 'border-white/10 bg-black/40 text-zinc-300 hover:bg-white/[0.06]'}">${on ? '✓ ' : ''}${esc(label)}</button>`;

export const betaChecklistView = {
  betaChecklistState() {
    this.betaChecklistUi = this.betaChecklistUi || { search: '', domain: '', unansweredOnly: false, showPrivate: false, open: [] };
    return this.betaChecklistUi;
  },

  renderBetaChecklist() {
    const c = this.betaContent;
    const cl = c.checklist;
    const ui = this.betaChecklistState();
    const items = cl.items;
    const answered = items.filter(it => this.beta.checklist[it.id]).length;
    const q = ui.search.trim().toLowerCase();
    const show = it => (!q || it.label.toLowerCase().includes(q) || c.conceptById[it.concept_id].label.toLowerCase().includes(q))
      && (!ui.unansweredOnly || !this.beta.checklist[it.id]);
    const domains = c.domains.filter(d => !ui.domain || d.id === ui.domain);
    const groups = domains.map(d => {
      const concepts = (c.conceptsByPrimaryDomain[d.id] || []).map(k => ({ k, its: (c.checklistByConcept[k.id] || []).filter(show) })).filter(g => g.its.length);
      if (!concepts.length) return '';
      const count = concepts.reduce((s, g) => s + g.its.length, 0);
      const done = concepts.reduce((s, g) => s + g.its.filter(it => this.beta.checklist[it.id]).length, 0);
      const open = q || ui.domain || ui.open.includes(d.id);
      return `<details class="glass-panel rounded-2xl border border-white/10" ${open ? 'open' : ''} ontoggle="app.betaChecklistGroup('${d.id}', this.open)">
        <summary class="cursor-pointer list-none p-4 flex items-center justify-between gap-3 min-h-[56px]">
          <span class="text-sm font-medium text-white">${esc(d.label)}</span>
          <span class="font-mono text-[11px] text-zinc-500 shrink-0">${done}/${count} ▾</span>
        </summary>
        ${open ? `<div class="px-3 sm:px-4 pb-4 space-y-4">${concepts.map(({ k, its }) => `
          <div class="space-y-2" id="chk-${k.id}">
            <div class="text-xs font-mono uppercase tracking-wider text-teal-300/90">${esc(k.label)}</div>
            ${its.map(it => this.renderBetaChecklistItem(it)).join('')}
          </div>`).join('')}</div>` : ''}
      </details>`;
    }).join('');
    return `
      ${sectionTitle(`${cl.title} · ${items.length} items`, 'Yes / maybe / no, act by act', cl.disclaimer)}
      <div class="glass-panel rounded-2xl border border-white/10 p-3 space-y-2.5">
        <div class="flex flex-wrap items-center gap-2">
          <label class="flex-1 min-w-[160px]"><span class="sr-only">Search checklist</span>
            <input id="betaChecklistSearch" type="search" value="${esc(ui.search)}" oninput="app.betaChecklistSet('search', this.value)" placeholder="Search items…"
              class="w-full min-h-[40px] bg-black/60 border border-white/10 rounded-xl px-3 text-sm text-zinc-100 focus:outline-none focus:border-purple-400" /></label>
          <label><span class="sr-only">Area</span>
            <select id="betaChecklistDomain" onchange="app.betaChecklistSet('domain', this.value)" class="min-h-[40px] bg-black/60 border border-white/10 rounded-xl px-2 text-sm text-zinc-100">
              <option value="">All areas</option>${c.domains.map(d => `<option value="${d.id}" ${ui.domain === d.id ? 'selected' : ''}>${esc(d.label)}</option>`).join('')}
            </select></label>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          ${mini('Unanswered only', ui.unansweredOnly, "app.betaChecklistSet('unansweredOnly', !app.betaChecklistUi.unansweredOnly)", 'teal')}
          ${mini(ui.showPrivate ? 'Private hard-limit column shown' : 'Show private hard-limit column', ui.showPrivate, "app.betaChecklistSet('showPrivate', !app.betaChecklistUi.showPrivate)", 'rose')}
          <span class="text-[11px] font-mono text-zinc-500 ml-auto">${answered}/${items.length} answered</span>
        </div>
        ${ui.showPrivate ? `<p class="text-[11px] text-rose-200/90">Hard limits are stored with your private boundaries: never shown in the views, map, share links, Dyad or PNG, and left out of exports unless you choose. ${this.vaultPassphrase ? 'Encrypted with your vault passphrase.' : 'Not encrypted — no vault passphrase is set.'}</p>` : ''}
        <p class="text-[11px] text-zinc-500">▲ needs specific knowledge · ▲▲ higher risk — learn from experienced educators first. Ticking “Yes” is not consent; it is a note to yourself.</p>
      </div>
      ${groups || '<p class="text-sm text-zinc-500">No items match.</p>'}
      <p class="text-[11px] text-zinc-500">${esc(cl.provenance)}</p>`;
  },

  renderBetaChecklistItem(it) {
    const cl = this.betaContent.checklist;
    const a = this.beta.checklist[it.id] || {};
    const ui = this.betaChecklistState();
    const limited = Boolean(this.betaPrivate.checklistLimits[it.id]);
    const riskNote = cl.risk_levels[it.risk];
    return `<div class="p-3 rounded-xl border ${a.interest || a.roles?.length || a.experience ? 'border-purple-400/30 bg-purple-500/[0.05]' : 'border-white/[0.08] bg-black/40'} space-y-2" data-check-item="${it.id}">
      <div class="flex items-start justify-between gap-2">
        <span class="text-sm text-zinc-100">${esc(it.label)}</span>
        ${it.risk !== 'standard' ? `<span class="shrink-0 font-mono text-[10px] ${it.risk === 'high' ? 'text-rose-300' : 'text-amber-300'}" title="${esc(riskNote)}">${it.risk === 'high' ? '▲▲ higher risk' : '▲ needs care'}</span>` : ''}
      </div>
      ${it.risk === 'high' ? `<p class="text-[11px] text-rose-200/80">${esc(riskNote)}</p>` : ''}
      <div class="flex flex-wrap gap-1" role="group" aria-label="Interest">${cl.interest_options.map(o => mini(o.label, a.interest === o.id, `app.betaChecklistChoice('${it.id}','interest','${o.id}')`)).join('')}</div>
      <div class="flex flex-wrap items-center gap-1" role="group" aria-label="Role and experience">
        ${cl.role_options.map(o => mini(o.label, (a.roles || []).includes(o.id), `app.betaChecklistRole('${it.id}','${o.id}')`, 'teal')).join('')}
        <span class="w-px h-5 bg-white/10 mx-1" aria-hidden="true"></span>
        ${cl.experience_options.map(o => mini(o.label, a.experience === o.id, `app.betaChecklistChoice('${it.id}','experience','${o.id}')`, 'teal')).join('')}
        ${ui.showPrivate ? `<span class="w-px h-5 bg-white/10 mx-1" aria-hidden="true"></span>${mini('Hard limit (private)', limited, `app.betaChecklistLimit('${it.id}')`, 'rose')}` : ''}
      </div>
    </div>`;
  },

  // ---- actions ----
  betaChecklistChoice(id, field, value) {
    if (!this.betaContent.checklistById[id]) return;
    setChecklistChoice(this.beta, id, field, value);
    this.betaSave();
    this.renderBeta();
  },

  betaChecklistRole(id, role) {
    if (!this.betaContent.checklistById[id]) return;
    toggleChecklistRole(this.beta, id, role);
    this.betaSave();
    this.renderBeta();
  },

  betaChecklistLimit(id) {
    if (!this.betaContent.checklistById[id]) return;
    toggleChecklistLimit(this.betaPrivate, id);
    this.betaSave();
    this.renderBeta();
  },

  betaChecklistSet(key, value) {
    this.betaChecklistState()[key] = value;
    this.renderBeta();
  },

  betaChecklistGroup(domainId, isOpen) {
    const ui = this.betaChecklistState();
    const was = ui.open.includes(domainId);
    if (isOpen === was) return;
    ui.open = isOpen ? [...ui.open, domainId] : ui.open.filter(x => x !== domainId);
    if (isOpen) this.renderBeta(); // render the items of the newly opened group
  },

  betaOpenChecklist(conceptId) {
    const ui = this.betaChecklistState();
    const k = this.betaContent.conceptById[conceptId];
    ui.domain = '';
    ui.search = '';
    if (k && !ui.open.includes(k.domain_ids[0])) ui.open.push(k.domain_ids[0]);
    this.betaGo('checklist');
    document.getElementById(`chk-${conceptId}`)?.scrollIntoView({ block: 'start' });
  }
};
