// Traditional checklist (specific acts): interest / role / experience per item, plus a private hard-limit column.
// Answers → beta.checklist. Hard limits → betaPrivate.checklistLimits (never shown in views, map, exports by default).
// Item notes → beta.checklist[id].note: shown only on that item and in the map's concept detail panel.
import { esc, sectionTitle } from './ui-kit.js';
import { setChecklistChoice, toggleChecklistRole, toggleChecklistLimit, setChecklistNote, CHECKLIST_NOTE_MAX } from '../store.js';
import { ANSWER_LOOK } from '../answers.js';
import { buildChecklistCopyText, buildChecklistPrintModel } from '../checklist-text.js';

const INTEREST_YES = ['appealing', 'curious', 'fantasy_only'];

// `focusKey` matches the data-focus-key convention (workstream B restores focus by it after re-render).
// `describedBy` names the item so screen readers hear "Yes — <item>" rather than just "Yes".
const mini = (label, on, onclick, tone = 'purple', { focusKey = '', describedBy = '' } = {}) => `<button type="button" onclick="${onclick}" aria-pressed="${on}"
  ${focusKey ? `data-focus-key="${esc(focusKey)}"` : ''} ${describedBy ? `aria-describedby="${esc(describedBy)}"` : ''}
  class="min-h-[44px] px-2.5 py-1 rounded-lg border text-xs sm:text-xs transition ${on
    ? (tone === 'rose' ? 'border-rose-400/80 bg-rose-500/25 text-white' : tone === 'teal' ? 'border-teal-400/80 bg-teal-500/20 text-white' : 'border-purple-400/80 bg-purple-500/25 text-white')
    : 'border-white/10 bg-black/40 text-zinc-300 hover:bg-white/[0.06]'}">${on ? '✓ ' : ''}${esc(label)}</button>`;

export const betaChecklistView = {
  betaChecklistState() {
    this.betaChecklistUi = this.betaChecklistUi || { search: '', domain: '', unansweredOnly: false, showPrivate: false, open: [] };
    const ui = this.betaChecklistUi;
    if (!Array.isArray(ui.open)) ui.open = [];
    if (!Array.isArray(ui.notesOpen)) ui.notesOpen = [];
    return ui;
  },

  renderBetaChecklist() {
    const ui0 = this.betaChecklistState();
    if (ui0.printView) return this.renderBetaChecklistPrint();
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
          <span class="font-mono text-xs text-zinc-400 shrink-0">${done}/${count} ▾</span>
        </summary>
        ${open ? `<div class="px-3 sm:px-4 pb-4 space-y-4">${concepts.map(({ k, its }) => `
          <div class="space-y-2" id="chk-${k.id}">
            <div class="text-xs font-mono uppercase tracking-wider text-teal-300/90">${esc(k.label)}</div>
            ${its.map(it => this.renderBetaChecklistItem(it)).join('')}
          </div>`).join('')}</div>` : ''}
      </details>`;
    }).join('');
    return `
      ${sectionTitle(`${answered} of ${items.length} answered`, 'Yes, maybe, no', 'Act by act. Skip anything. A note to yourself, not consent.', cl.disclaimer)}
      <div class="glass-panel rounded-2xl border border-white/10 p-3 space-y-2.5">
        <div class="flex flex-wrap items-center gap-2">
          <label class="flex-1 min-w-[160px]"><span class="sr-only">Search checklist</span>
            <input id="betaChecklistSearch" type="search" value="${esc(ui.search)}" oninput="app.betaChecklistSet('search', this.value)" placeholder="Search items…"
              class="w-full min-h-[44px] bg-black/60 border border-white/10 rounded-xl px-3 text-sm text-zinc-100 focus:outline-none focus:border-purple-400" /></label>
          <label><span class="sr-only">Area</span>
            <select id="betaChecklistDomain" onchange="app.betaChecklistSet('domain', this.value)" class="min-h-[44px] bg-black/60 border border-white/10 rounded-xl px-2 text-sm text-zinc-100">
              <option value="">All areas</option>${c.domains.map(d => `<option value="${d.id}" ${ui.domain === d.id ? 'selected' : ''}>${esc(d.label)}</option>`).join('')}
            </select></label>
        </div>
        <details class="page-more" id="betaChecklistMore" ${ui.unansweredOnly || ui.showPrivate || ui.panel ? 'open' : ''}><summary>Options</summary><div class="flex flex-wrap items-center gap-2 pt-1">
          ${mini('Unanswered only', ui.unansweredOnly, "app.betaChecklistSet('unansweredOnly', !app.betaChecklistUi.unansweredOnly)", 'teal')}
          ${mini(ui.showPrivate ? 'Private hard-limit column shown' : 'Show private hard-limit column', ui.showPrivate, "app.betaChecklistSet('showPrivate', !app.betaChecklistUi.showPrivate)", 'rose')}
          ${mini('Copy my list', ui.panel === 'copy', "app.betaChecklistPanel('copy')")}
          ${mini('Print answered items', false, 'app.betaChecklistPrint(true)')}
        </div></details>
        ${ui.panel === 'copy' ? this.renderBetaChecklistCopyPanel() : ''}
        ${ui.showPrivate ? `<p class="text-xs text-rose-200/90">Hard limits are stored with your private boundaries: never shown in the views, the map or images, and left out of exports unless you choose. ${this.vaultPassphrase ? 'Encrypted with your vault passphrase.' : 'Not encrypted — no vault passphrase is set.'}</p>` : ''}
        <p class="text-xs text-zinc-400">▲ needs specific knowledge · ▲▲ higher risk — learn from experienced educators first. Ticking “Yes” is not consent; it is a note to yourself.</p>
      </div>
      ${groups || '<p class="text-sm text-zinc-400">No items match.</p>'}
      <p class="text-xs text-zinc-400">${esc(cl.provenance)}</p>`;
  },

  renderBetaChecklistItem(it) {
    const cl = this.betaContent.checklist;
    const a = this.beta.checklist[it.id] || {};
    const ui = this.betaChecklistState();
    // Side and experience appear once there is something to say about them (fewer buttons per act).
    const wants = INTEREST_YES.includes(a.interest) || a.roles?.length;
    const limited = Boolean(this.betaPrivate.checklistLimits[it.id]);
    const riskNote = cl.risk_levels[it.risk];
    const lid = `chkl-${it.id}`;
    const fk = (f, v) => ({ focusKey: `chk:${it.id}:${f}:${v}`, describedBy: lid });
    const noteOpen = Boolean(a.note) || ui.notesOpen.includes(it.id);
    // Contradiction is clarified, never auto-resolved — and only inside the private column.
    const clash = ui.showPrivate && limited && INTEREST_YES.includes(a.interest);
    return `<div class="p-3 rounded-xl border ${a.interest || a.roles?.length || a.experience || a.note ? 'border-purple-400/30 bg-purple-500/[0.05]' : 'border-white/[0.08] bg-black/40'} space-y-2" data-check-item="${it.id}">
      <div class="flex items-start justify-between gap-2">
        <span id="${lid}" class="text-sm text-zinc-100">${esc(it.label)}</span>
        <span class="shrink-0 flex items-center gap-2">${it.risk !== 'standard' ? `<span class="font-mono text-xs ${it.risk === 'high' ? 'text-rose-300' : 'text-amber-300'}" title="${esc(riskNote)}">${it.risk === 'high' ? '▲▲ higher risk' : '▲ needs care'}</span>` : ''}
          <button type="button" onclick="app.tkOpenRisk('${it.id}')" data-risk-lens="${it.id}" class="font-mono text-xs text-teal-300 underline underline-offset-2 min-h-[44px]" aria-label="Risks and learning: ${esc(it.label)}">learn</button></span>
      </div>
      ${it.risk === 'high' ? `<p class="text-xs text-rose-200/80">${esc(riskNote)}</p>` : ''}
      <div class="flex flex-wrap gap-1" role="group" aria-label="Interest">${cl.interest_options.filter(o => !o.retired || a.interest === o.id).map(o => `<button type="button" onclick="app.betaChecklistChoice('${it.id}','interest','${o.id}')" aria-pressed="${a.interest === o.id}"
        data-focus-key="chk:${it.id}:interest:${o.id}" aria-describedby="${lid}" class="answer-chip answer-chip-s" style="--c:${ANSWER_LOOK[o.id]?.color || '#d4d4d8'}"><span aria-hidden="true" class="answer-sign">${ANSWER_LOOK[o.id]?.sign || '·'}</span>${esc(o.label)}</button>`).join('')}</div>
      <div class="flex flex-wrap items-center gap-1" role="group" aria-label="Role and experience">
        ${wants ? cl.role_options.map(o => mini(o.label, (a.roles || []).includes(o.id), `app.betaChecklistRole('${it.id}','${o.id}')`, 'teal', fk('role', o.id))).join('') : ''}
        ${wants || a.experience || a.interest === 'not_interested' ? cl.experience_options.map(o => mini(o.label, a.experience === o.id, `app.betaChecklistChoice('${it.id}','experience','${o.id}')`, 'teal', fk('experience', o.id))).join('') : ''}
        ${ui.showPrivate ? `${mini('Hard limit (private)', limited, `app.betaChecklistLimit('${it.id}')`, 'rose', fk('limit', 'on'))}` : ''}
        ${noteOpen ? '' : `${mini('Add note', false, `app.betaChecklistNoteOpen('${it.id}')`, 'teal', fk('note', 'open'))}`}
      </div>
      ${clash ? `<p class="text-xs text-rose-200/90" data-check-clash="${it.id}">Marked “${esc(cl.interest_options.find(o => o.id === a.interest)?.label || '')}” and hard limit — different contexts or partners? Nothing is changed automatically; adjust either if you like.</p>` : ''}
      ${noteOpen ? `<label class="block"><span class="text-xs text-zinc-400">Your note (only shown here and in this concept's detail panel)</span>
        <textarea id="chkNote-${it.id}" data-check-note="${it.id}" maxlength="${CHECKLIST_NOTE_MAX}" rows="2" aria-describedby="${lid}"
          onchange="app.betaChecklistNote('${it.id}', this.value)"
          class="mt-1 w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:border-purple-400">${esc(a.note || '')}</textarea></label>` : ''}
    </div>`;
  },

  // "Copy my list": Yes / Maybe / Fantasy only as plain text. Never hard limits; notes only if ticked.
  betaChecklistCopyText() {
    return buildChecklistCopyText(this.betaContent, this.beta, { includeNotes: Boolean(this.betaChecklistState().includeNotes), exclude: this.betaChecklistLimitIds() });
  },

  // Ids only, used to leave hard-limited items out of copy/print. Never rendered.
  betaChecklistLimitIds() {
    return Object.keys(this.betaPrivate?.checklistLimits || {});
  },

  renderBetaChecklistCopyPanel() {
    const ui = this.betaChecklistState();
    return `<div id="betaChecklistCopy" class="p-3 rounded-xl border border-purple-400/30 bg-black/50 space-y-2">
      <p class="text-xs text-zinc-300">Copies your <strong>Yes</strong>, <strong>Maybe</strong> and <strong>Fantasy only</strong> items as plain text. Hard limits are never included. Anything on the clipboard can be read by other apps on this device — paste it somewhere private, then copy something else.</p>
      <label class="flex items-center gap-2 text-xs text-zinc-200"><input id="betaCopyNotes" type="checkbox" class="w-4 h-4 accent-purple-500" ${ui.includeNotes ? 'checked' : ''}
        onchange="app.betaChecklistSet('includeNotes', this.checked)"/>Include my notes</label>
      <div class="flex flex-wrap gap-2">
        ${mini('Copy to clipboard', false, 'app.betaChecklistCopy()', 'purple', { focusKey: 'chk:copy:go' })}
        ${mini('Show text', Boolean(ui.copyFallback), "app.betaChecklistSet('copyFallback', !app.betaChecklistUi.copyFallback)", 'teal', { focusKey: 'chk:copy:show' })}
        ${mini('Close', false, "app.betaChecklistPanel('copy')", 'teal', { focusKey: 'chk:copy:close' })}
      </div>
      ${ui.copyFallback ? `<label class="block"><span class="text-xs text-zinc-400">Select all and copy:</span>
        <textarea id="betaCopyText" readonly rows="8" class="mt-1 w-full bg-black/70 border border-white/10 rounded-lg p-2 text-xs font-mono text-zinc-100">${esc(this.betaChecklistCopyText())}</textarea></label>` : ''}
    </div>`;
  },

  // Print-friendly page of answered items (no hard limits; notes only if "Include my notes" is ticked).
  renderBetaChecklistPrint() {
    const ui = this.betaChecklistState();
    const groups = buildChecklistPrintModel(this.betaContent, this.beta, { includeNotes: Boolean(ui.includeNotes), exclude: this.betaChecklistLimitIds() });
    return `<div id="betaChecklistPrint" class="space-y-4">
      <div class="flex flex-wrap items-center gap-2 beta-noprint">
        ${mini('Back to checklist', false, 'app.betaChecklistPrint(false)', 'teal', { focusKey: 'chk:print:back' })}
        ${mini('Print', false, 'window.print()', 'purple', { focusKey: 'chk:print:go' })}
        <label class="flex items-center gap-2 text-xs text-zinc-200"><input id="betaPrintNotes" type="checkbox" class="w-4 h-4 accent-purple-500" ${ui.includeNotes ? 'checked' : ''}
          onchange="app.betaChecklistSet('includeNotes', this.checked)"/>Include my notes</label>
        <span class="text-xs text-zinc-400">Hard limits are never printed.</span>
      </div>
      <div class="beta-print-sheet glass-panel rounded-2xl border border-white/10 p-4 space-y-4">
        <div><h2 class="text-lg font-semibold text-white">My checklist</h2>
          <p class="text-xs text-zinc-400">Private self-reflection — not consent, not a promise. Answered items only.</p></div>
        ${groups.length ? groups.map(g => `<section class="space-y-2"><h3 class="text-sm font-semibold text-teal-200">${esc(g.label)}</h3>
          ${g.concepts.map(k => `<div><div class="text-xs font-mono uppercase tracking-wider text-zinc-400">${esc(k.label)}</div>
            <ul class="mt-1 space-y-1">${k.items.map(it => `<li class="text-xs text-zinc-100" data-print-item="${it.id}"><span class="font-medium">${esc(it.label)}</span>
              <span class="text-zinc-400"> — ${esc([it.interest, it.roles.join(' / '), it.experience].filter(Boolean).join(' · ') || 'note only')}</span>
              ${it.note ? `<div class="text-xs text-zinc-300 pl-3">Note: ${esc(it.note)}</div>` : ''}</li>`).join('')}</ul></div>`).join('')}</section>`).join('')
          : '<p class="text-sm text-zinc-400">Nothing answered yet.</p>'}
      </div>
    </div>`;
  },

  betaChecklistPanel(name) {
    const ui = this.betaChecklistState();
    ui.panel = ui.panel === name ? null : name;
    ui.copyFallback = false;
    this.renderBeta();
  },

  betaChecklistPrint(on) {
    this.betaChecklistState().printView = Boolean(on);
    this.renderBeta();
    window.scrollTo(0, 0);
  },

  async betaChecklistCopy() {
    const text = this.betaChecklistCopyText();
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); copied = true; }
    } catch (_) { copied = false; }
    if (copied) { this.showToast?.('Copied — paste it somewhere private'); return; }
    // Fallback (clipboard blocked, e.g. in a sandbox): show the text selected so it can be copied by hand.
    this.betaChecklistState().copyFallback = true;
    this.renderBeta();
    const ta = document.getElementById('betaCopyText');
    if (ta) { ta.focus(); ta.select(); }
  },

  betaChecklistNoteOpen(id) {
    if (!this.betaContent.checklistById[id]) return;
    const ui = this.betaChecklistState();
    if (!ui.notesOpen.includes(id)) ui.notesOpen.push(id);
    this.renderBeta();
    document.getElementById(`chkNote-${id}`)?.focus();
  },

  betaChecklistNote(id, text) {
    if (!this.betaContent.checklistById[id]) return;
    setChecklistNote(this.beta, id, text);
    this.betaSave();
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
    // Workstream B's "encrypt first?" guard, when present (it re-calls this after the user decides).
    if (this.betaEnsurePrivateOk && !this.betaEnsurePrivateOk(() => this.betaChecklistLimit(id))) return;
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
