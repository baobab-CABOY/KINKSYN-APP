// Toolkit hub (the scene cycle) + generic renderer for "card" and "log" tools.
// Tool data is private (betaPrivate.toolkit); this view is the only place it is shown, besides explicit Copy.
import { esc, card, button, sectionTitle } from './ui-kit.js';
import { PHASES, TOOLS, toolById, phaseById, toolsInPhase, articlesForTool, notesFor, suggestedItems, negotiationItems, planItems, kitFor, riskFor } from '../toolkit/registry.js';
import { toolkitCount } from '../toolkit/store.js';

const inputCls = 'w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-purple-400';
const SENSITIVE = new Set(['TL_HEALTH', 'TL_REPAIR', 'TL_DROP', 'TL_VETTING', 'TL_SAFECALL', 'TL_BODYMAP', 'TL_DEBRIEF']);
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '');

export function pill(label, on, onclick, tone = 'purple', extra = '') {
  const t = { purple: 'border-purple-400/80 bg-purple-500/25', teal: 'border-teal-400/80 bg-teal-500/20', rose: 'border-rose-400/70 bg-rose-500/20' }[tone];
  return `<button type="button" onclick="${onclick}" aria-pressed="${on}" ${extra}
    class="min-h-[38px] px-2.5 py-1.5 rounded-lg border text-xs text-left transition ${on ? `${t} text-white` : 'border-white/10 bg-black/40 text-zinc-300 hover:bg-white/[0.06]'}">${on ? '<span aria-hidden="true">✓ </span>' : ''}${esc(label)}</button>`;
}
export const linkBtn = (label, onclick) => `<button type="button" onclick="${onclick}" class="text-xs text-teal-300 hover:text-teal-100 underline underline-offset-2 min-h-[32px] text-left">${esc(label)}</button>`;

export const betaToolkitView = {
  renderBetaToolkit() {
    const ui = this.tkState();
    if (ui.tool) return this.renderTkTool(toolById[ui.tool]);
    return this.renderTkHub();
  },

  renderTkHub() {
    const tk = this.tk();
    const n = toolkitCount(tk);
    const pageBtn = ([route, label]) => `<button type="button" onclick="app.betaGo('${route}')" class="px-2.5 py-1.5 rounded-lg border border-indigo-400/30 bg-indigo-500/10 text-[11px] text-indigo-100 min-h-[34px]">${esc(label)} →</button>`;
    const used = (t) => (t.kind === 'card' ? Boolean(tk.cards[t.id]) : t.kind === 'log' ? (tk.logs[t.id] || []).length : t.id === 'TL_BODYMAP' ? Object.keys(tk.bodyMap.zones).length : t.id === 'TL_SKILL' ? Object.keys(tk.skills).length : 0);
    const tile = (t) => {
      const u = used(t);
      return `<button type="button" onclick="app.tkOpen('${t.id}')" data-tool="${t.id}" class="text-left p-3 rounded-xl border ${t.id === 'TL_EMERGENCY' ? 'border-rose-400/50 bg-rose-500/[0.08]' : 'border-white/10 bg-black/40'} hover:bg-white/[0.06] transition flex gap-3 min-h-[64px]">
        <span aria-hidden="true" class="shrink-0 w-8 h-8 rounded-lg bg-white/[0.06] flex items-center justify-center text-base text-teal-200">${esc(t.icon)}</span>
        <span class="min-w-0"><span class="block text-sm font-medium text-white">${esc(t.title)}${u ? ` <span class="font-mono text-[10px] text-teal-300">· ${typeof u === 'number' && t.kind === 'log' ? `${u} saved` : 'in use'}</span>` : ''}</span>
          <span class="block text-[11px] text-zinc-400 leading-snug mt-0.5">${esc(t.blurb)}</span></span>
      </button>`;
    };
    return `
      ${sectionTitle('Toolkit · 20 tools', 'The scene cycle', 'Learn → meet → talk → prepare → play → care → reflect, and round again. Every tool links to the library and to the rest of the app. What you type stays private on this device.')}
      <div class="glass-panel rounded-2xl border border-rose-400/40 p-3 flex flex-wrap items-center gap-2">
        <span class="text-xs text-rose-100 flex-1 min-w-[180px]">Something going wrong right now?</span>
        ${button('Something\'s wrong — quick steps', "app.tkOpen('TL_EMERGENCY')", 'danger')}
      </div>
      <div class="flex flex-wrap gap-1.5" role="navigation" aria-label="Cycle phases">${PHASES.map((p, i) => `<a href="#tk-phase-${p.id}" class="px-2 py-1 rounded-lg border border-white/10 bg-black/40 text-[11px] font-mono text-zinc-300">${i + 1}. ${esc(p.label)}</a>`).join('')}</div>
      ${PHASES.map((p, i) => `<section id="tk-phase-${p.id}" class="glass-panel rounded-2xl border border-white/10 p-4 space-y-3">
        <div class="flex items-baseline gap-2"><span class="font-mono text-[11px] text-teal-300">${i + 1}</span><h3 class="text-sm font-semibold text-white">${esc(p.label)}</h3></div>
        <p class="text-xs text-zinc-400 -mt-1">${esc(p.blurb)}</p>
        ${p.pages.length ? `<div class="flex flex-wrap gap-1.5">${p.pages.map(pageBtn).join('')}</div>` : ''}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${toolsInPhase(p.id).map(tile).join('')}</div>
      </section>`).join('')}
      ${card(`<p class="text-xs text-zinc-400 leading-relaxed">${this.betaStorageText()} ${n} toolkit entries stored. Toolkit entries are private: they never appear on the map, in share links, images or Dyad, and are only exported if you tick “include private” on Your data.</p>`)}
      <p class="text-[11px] text-zinc-500 font-mono">Toolkit v1 · provisional content, needs educator review · not medical or legal advice.</p>`;
  },

  // Header shared by every tool page: phase, blurb, linked articles, neighbours in the cycle.
  renderTkHeader(t) {
    const p = phaseById[t.phase];
    const idx = TOOLS.indexOf(t);
    const next = TOOLS[idx + 1];
    const arts = articlesForTool(t.id).slice(0, 4);
    return `<div class="space-y-2">
      <div class="flex flex-wrap items-center gap-2">
        ${button('← All tools', 'app.tkHome()', 'ghost')}
        <span class="font-mono text-[10px] uppercase tracking-widest text-teal-300">${esc(p.label)}</span>
      </div>
      ${sectionTitle('', `${t.icon} ${t.title}`, t.blurb)}
      ${arts.length ? `<div class="flex flex-wrap items-center gap-x-3 gap-y-1"><span class="text-[11px] text-zinc-500">Read:</span>${arts.map(a => linkBtn(a.title, `app.libOpen('${a.id}')`)).join('')}</div>` : ''}
      ${SENSITIVE.has(t.id) && !this.vaultPassphrase && !this.betaDemo ? `<div class="p-2.5 rounded-xl border border-amber-400/40 bg-amber-500/[0.07] text-[12px] text-amber-100 flex flex-wrap items-center gap-2" data-tk-encrypt-nudge><span class="flex-1 min-w-[180px]">This tool holds very sensitive notes and your vault is not encrypted.</span>${button('Set a passphrase', 'app.openVaultModal()', 'teal')}</div>` : ''}
      ${next ? `<div class="text-[11px] text-zinc-500">Next in the cycle: ${linkBtn(next.title, `app.tkOpen('${next.id}')`)}</div>` : ''}
    </div>`;
  },

  renderTkTool(t) {
    const body = t.kind === 'card' ? this.renderTkCard(t) : t.kind === 'log' ? this.renderTkLog(t) : this.renderTkCustom(t);
    const fb = this.tkState().copyFallback;
    return `${this.renderTkHeader(t)}
      ${fb ? card(`<label class="block text-xs text-zinc-400">Copy did not work in this browser — select the text below.<textarea readonly rows="6" class="${inputCls} mt-1 font-mono text-[11px]">${esc(fb)}</textarea></label>${button('Close', 'app.tkState().copyFallback=null; app.renderBeta()')}`) : ''}
      ${body}`;
  },

  // ---- generic fields ----
  renderTkField(t, f, value, mode) {
    const id = `tk-${t.id}-${f.id}`;
    const action = (v) => `app.tkPick('${t.id}','${f.id}','${v}')`;
    const label = `<div class="text-[12px] text-zinc-300 mb-1">${esc(f.label)}</div>`;
    if (f.type === 'one' || f.type === 'many') {
      const picked = Array.isArray(value) ? value : value ? [value] : [];
      return `<div role="group" aria-label="${esc(f.label)}">${label}<div class="flex flex-wrap gap-1.5">${f.options.map(o => pill(o.label, picked.includes(o.id), action(o.id), o.note ? 'rose' : 'purple')).join('')}</div></div>`;
    }
    if (f.type === 'text' || f.type === 'long') {
      const handler = mode === 'draft' ? `oninput="app.tkDraftText('${f.id}', this.value)" data-tk-draft="${f.id}"` : `onchange="app.tkText('${t.id}','${f.id}',this)"`;
      const ph = f.placeholder ? `placeholder="${esc(f.placeholder)}"` : '';
      return `<label class="block" for="${id}">${label}${f.type === 'long'
        ? `<textarea id="${id}" rows="3" maxlength="2000" ${ph} ${handler} class="${inputCls}">${esc(value || '')}</textarea>`
        : `<input id="${id}" type="text" maxlength="300" value="${esc(value || '')}" ${ph} ${handler} class="${inputCls}" />`}</label>`;
    }
    if (f.type === 'items') return this.renderTkItemsField(t, f, value || []);
    if (f.type === 'nego') {
      const saved = this.betaPrivate.negotiations || [];
      if (!saved.length) return `<div>${label}<p class="text-[11px] text-zinc-500">No saved negotiations yet. ${linkBtn('Negotiate →', "app.betaGo('negotiate')")}</p></div>`;
      return `<div>${label}<div class="flex flex-wrap gap-1.5">${saved.map(n => pill(`${n.names?.a || 'A'} & ${n.names?.b || 'B'} · ${fmtDate(n.savedAt)}`, value === n.id, action(n.id), 'teal')).join('')}</div>
        ${value ? `<p class="text-[11px] text-zinc-500 mt-1">Activities nobody said no to are added to the plan automatically.</p>` : ''}</div>`;
    }
    if (f.type === 'scene') {
      const plans = this.tk().logs.TL_PLAN || [];
      if (!plans.length) return '';
      return `<div>${label}<div class="flex flex-wrap gap-1.5">${plans.slice(-6).reverse().map(p => pill(p.fields.title || `Scene ${fmtDate(p.at)}`, value === p.id, action(p.id), 'teal')).join('')}</div></div>`;
    }
    return '';
  },

  // Checklist picker: chosen first, then the person's Yes/Maybe, then a search across all 122 acts.
  renderTkItemsField(t, f, value) {
    const c = this.betaContent;
    const ui = this.tkState();
    const q = ui.pickQuery.trim().toLowerCase();
    const sugg = suggestedItems(this.beta).filter(id => !value.includes(id));
    const found = q.length >= 2 ? c.checklist.items.filter(i => i.label.toLowerCase().includes(q) && !value.includes(i.id) && !sugg.includes(i.id)).slice(0, 12).map(i => i.id) : [];
    const risk = (id) => { const r = c.checklistById[id]?.risk; return r === 'high' ? ' ▲▲' : r === 'elevated' ? ' ▲' : ''; };
    const chipFor = (id, on) => pill(`${c.checklistById[id]?.label || id}${risk(id)}`, on, `app.tkPick('${t.id}','${f.id}','${id}')`, on ? 'teal' : 'purple');
    return `<div class="space-y-2" role="group" aria-label="${esc(f.label)}">
      <div class="text-[12px] text-zinc-300">${esc(f.label)}</div>
      ${f.help ? `<p class="text-[11px] text-zinc-500 -mt-1">${esc(f.help)}</p>` : ''}
      ${value.length ? `<div class="flex flex-wrap gap-1.5" data-tk-picked>${value.map(id => chipFor(id, true)).join('')}</div>` : ''}
      ${sugg.length ? `<div><div class="text-[11px] text-zinc-500 mb-1">From your checklist (Yes / Maybe)</div><div class="flex flex-wrap gap-1.5">${sugg.slice(0, 24).map(id => chipFor(id, false)).join('')}</div></div>` : ''}
      <input id="tkPickQuery" type="search" value="${esc(ui.pickQuery)}" oninput="app.tkPickQuery(this.value)" placeholder="Search all 122 acts…" aria-label="Search checklist acts" class="${inputCls}" />
      ${found.length ? `<div class="flex flex-wrap gap-1.5">${found.map(id => chipFor(id, false)).join('')}</div>` : ''}
    </div>`;
  },

  renderTkNotes(t, fields) {
    const notes = notesFor(t, fields);
    if (!notes.length) return '';
    return `<div class="p-3 rounded-xl border border-amber-400/30 bg-amber-500/[0.06] space-y-1.5" data-tk-notes>
      <div class="text-xs font-semibold text-amber-100">Things to consider</div>
      <ul class="space-y-1">${notes.map(n => `<li class="text-[12px] text-zinc-200"><span class="text-amber-200">${esc(n.option)}:</span> ${esc(n.note)}</li>`).join('')}</ul>
      <p class="text-[11px] text-zinc-500">Suggestions only — you decide.</p>
    </div>`;
  },

  // ---- card tools ----
  renderTkCard(t) {
    const rec = this.tk().cards[t.id];
    const fields = rec?.fields || {};
    if (t.id === 'TL_SIGNALS' && this.tkState().signalsFull) return this.renderTkSignalsFull(fields);
    return `${card(`<div class="space-y-4">
        ${t.fields.map(f => this.renderTkField(t, f, fields[f.id], 'card')).join('')}
        ${this.renderTkNotes(t, fields)}
        <div class="flex flex-wrap gap-2 pt-1">
          ${rec ? button('Copy as text', `app.tkCopyCard('${t.id}')`, 'teal') : ''}
          ${t.id === 'TL_SIGNALS' && rec ? button('Show full screen (during play)', 'app.tkSignalsFull(true)', 'primary') : ''}
          ${rec ? button('Clear card', `app.tkClearCard('${t.id}')`, 'ghost') : ''}
        </div>
        <p class="text-[11px] text-zinc-500">${rec ? `Saved privately ${fmtDate(rec.updated_at)}.` : 'Saved as you go, privately on this device.'} Copy only happens when you tap it.</p>
      </div>`)}
      ${this.renderTkCardLinks(t)}`;
  },

  renderTkSignalsFull(f) {
    const nv = [...(f.nonverbal || []).map(id => this.tkFieldLabel('TL_SIGNALS', 'nonverbal', id)), f.nonverbal_other].filter(Boolean);
    const big = (word, fallback, cls, what) => `<div class="p-4 rounded-2xl border ${cls} text-center"><div class="text-3xl sm:text-5xl font-semibold text-white">${esc(word || fallback)}</div><div class="text-xs text-zinc-300 mt-1">${what}</div></div>`;
    return `<div id="tkSignalsFull" class="space-y-3">
      ${big(f.red, 'Red', 'border-rose-400 bg-rose-500/20', 'Stop — everything stops')}
      ${big(f.yellow, 'Yellow', 'border-amber-400 bg-amber-500/15', 'Slow down / change something')}
      ${big(f.green, 'Green', 'border-teal-400 bg-teal-500/15', 'All good, keep going')}
      ${nv.length ? `<div class="p-3 rounded-xl border border-white/15 bg-black/50 text-center text-sm text-zinc-100">Without words: ${esc(nv.join(' · '))}</div>` : ''}
      ${f.checkin ? `<div class="text-center text-xs text-zinc-400">Check-in: ${esc(this.tkFieldLabel('TL_SIGNALS', 'checkin', f.checkin))}</div>` : ''}
      <div class="text-center">${button('Close full screen', 'app.tkSignalsFull(false)', 'ghost')}</div>
    </div>`;
  },

  tkFieldLabel(toolId, fieldId, optId) {
    return (toolById[toolId].fields.find(x => x.id === fieldId)?.options || []).find(o => o.id === optId)?.label || '';
  },

  renderTkCardLinks(t) {
    const go = {
      TL_SIGNALS: [['Negotiate together', "app.betaGo('negotiate')"], ['Body map', "app.tkOpen('TL_BODYMAP')"], ['Something\'s wrong', "app.tkOpen('TL_EMERGENCY')"]],
      TL_HEALTH: [['Body map', "app.tkOpen('TL_BODYMAP')"], ['Safety kit', "app.tkOpen('TL_KIT')"]],
      TL_AGREEMENT: [['Limits review', "app.tkOpen('TL_LIMITS')"], ['Power exchange in the checklist', "app.tkOpenChecklistItem('CHK_105')"]],
      TL_AFTERCARE: [['Drop watch', "app.tkOpen('TL_DROP')"], ['Scene debrief', "app.tkOpen('TL_DEBRIEF')"]],
      TL_SAFECALL: [['Green & red flags', "app.tkOpen('TL_VETTING')"], ['Scene plan', "app.tkOpen('TL_PLAN')"]],
      TL_VETTING: [['Safe call plan', "app.tkOpen('TL_SAFECALL')"], ['Kink or abuse?', "app.libOpen('LIB_ABUSE')"]]
    }[t.id] || [];
    if (!go.length) return '';
    return `<div class="flex flex-wrap items-center gap-x-3 gap-y-1 px-1"><span class="text-[11px] text-zinc-500">Connected:</span>${go.map(([l, a]) => linkBtn(l, a)).join('')}</div>`;
  },

  // ---- log tools ----
  renderTkLog(t) {
    const ui = this.tkState();
    const list = (this.tk().logs[t.id] || []).slice().reverse();
    const d = ui.draft;
    const form = card(`<div id="tkForm" class="space-y-4">
      <div class="flex items-center justify-between gap-2"><h3 class="text-sm font-semibold text-white">${ui.editing ? 'Edit entry' : 'New entry'}</h3>
        ${ui.editing ? button('Cancel edit', 'app.tkCancelEdit()', 'ghost') : ''}</div>
      ${t.fields.map(f => this.renderTkField(t, f, d[f.id], 'draft')).join('')}
      ${this.renderTkNotes(t, d)}
      ${t.id === 'TL_PLAN' ? this.renderTkPlanExtras(d) : ''}
      <div class="flex flex-wrap gap-2">${button(ui.editing ? 'Save changes' : 'Save entry', 'app.tkSaveEntry()', 'teal')}</div>
      <p class="text-[11px] text-zinc-500">Saved privately on this device only when you tap Save.</p>
    </div>`);
    const entries = list.length ? card(`<div class="space-y-2"><h3 class="text-sm font-semibold text-white">Saved (${list.length})</h3>
      ${list.map(e => this.renderTkEntry(t, e)).join('')}</div>`) : '';
    return form + entries + this.renderTkLogLinks(t);
  },

  renderTkEntry(t, e) {
    const c = this.betaContent;
    const f = e.fields;
    const title = f.title || f.what || f.who || (t.id === 'TL_REPAIR' ? f.when : '') || '';
    const summary = t.fields.filter(x => ['one', 'many'].includes(x.type)).map(x => {
      const v = f[x.id];
      const ids = Array.isArray(v) ? v : v ? [v] : [];
      return ids.map(id => x.options.find(o => o.id === id)?.label).filter(Boolean).join(', ');
    }).filter(Boolean).slice(0, 3).join(' · ');
    const items = f.items?.length || f.update?.length ? `<div class="text-[11px] text-zinc-400">${esc((f.items || f.update).map(id => c.checklistById[id]?.label || id).slice(0, 8).join(', '))}</div>` : '';
    const notes = notesFor(t, f).length;
    return `<div class="p-3 rounded-xl border border-white/10 bg-black/40 space-y-1" data-tk-entry="${e.id}">
      <div class="flex items-baseline justify-between gap-2"><span class="text-sm text-zinc-100">${esc(title || fmtDate(e.at))}</span><span class="font-mono text-[10px] text-zinc-500 shrink-0">${esc(fmtDate(e.at))}</span></div>
      ${summary ? `<div class="text-[11px] text-zinc-300">${esc(summary)}</div>` : ''}
      ${items}
      ${notes ? `<div class="text-[11px] text-amber-200">${notes === 1 ? 'One thing' : 'Some things'} to consider — open to see</div>` : ''}
      <div class="flex flex-wrap gap-x-3">${linkBtn('Open / edit', `app.tkEditEntry('${e.id}')`)}${linkBtn('Copy', `app.tkCopyEntry('${e.id}')`)}${linkBtn('Delete', `app.tkDeleteEntry('${e.id}')`)}
        ${t.id === 'TL_PLAN' ? linkBtn('Kit for this scene', `app.tkKitSource('${e.id}'); app.tkOpen('TL_KIT')`) + linkBtn('Debrief this scene', `app.tkOpen('TL_DEBRIEF', { draft: { scene: '${e.id}' } })`) : ''}
        ${t.id === 'TL_DEBRIEF' && f.update?.length ? linkBtn('Update these in the checklist', `app.tkOpenChecklistItem('${f.update[0]}')`) : ''}</div>
    </div>`;
  },

  // Scene plan extras: kit preview, risk notes for chosen acts, the cycle around it.
  renderTkPlanExtras(d) {
    const c = this.betaContent;
    const items = planItems({ fields: d }, this.betaPrivate.negotiations || []);
    if (!items.length) return `<p class="text-[11px] text-zinc-500">Pick activities to see the kit and risk notes for this scene.</p>`;
    const kit = kitFor(items, c);
    const risky = items.map(id => riskFor(id, c)).filter(r => r && r.level !== 'standard');
    const fromNego = d.nego ? negotiationItems((this.betaPrivate.negotiations || []).find(n => n.id === d.nego)).filter(id => !(d.items || []).includes(id)) : [];
    return `<div class="space-y-3 p-3 rounded-xl border border-teal-400/25 bg-teal-500/[0.04]" data-tk-plan-extras>
      ${fromNego.length ? `<div class="text-[11px] text-zinc-400">From the negotiation: ${esc(fromNego.map(id => c.checklistById[id]?.label).join(', '))}</div>` : ''}
      <div><div class="text-xs font-semibold text-teal-100">Kit (${kit.length})</div>
        <ul class="text-[12px] text-zinc-300 list-disc pl-5">${kit.map(k => `<li>${esc(k.label)}</li>`).join('')}</ul></div>
      ${risky.length ? `<div><div class="text-xs font-semibold text-amber-100">Needs care</div>
        <ul class="space-y-1">${risky.map(r => `<li class="text-[12px] text-zinc-300"><span class="${r.level === 'high' ? 'text-rose-300' : 'text-amber-300'}">${esc(r.item.label)}${r.level === 'high' ? ' ▲▲' : ' ▲'}</span>${r.safety ? ` — ${esc(r.safety)}` : ''} ${linkBtn('Risk lens', `app.tkOpenRisk('${r.item.id}')`)}</li>`).join('')}</ul></div>` : ''}
      <div class="flex flex-wrap gap-x-3">${linkBtn('Signals card', "app.tkOpen('TL_SIGNALS')")}${linkBtn('Body map', "app.tkOpen('TL_BODYMAP')")}${linkBtn('Ready to play?', "app.tkOpen('TL_READY')")}${linkBtn('Aftercare plan', "app.tkOpen('TL_AFTERCARE')")}</div>
    </div>`;
  },

  renderTkLogLinks(t) {
    const go = {
      TL_PLAN: [['Negotiate first', "app.betaGo('negotiate')"], ['Safety kit', "app.tkOpen('TL_KIT')"]],
      TL_READY: [['Scene plan', "app.tkOpen('TL_PLAN')"], ['Altered states', "app.libOpen('LIB_HEADSPACE')"]],
      TL_DROP: [['Aftercare plan', "app.tkOpen('TL_AFTERCARE')"], ['Words to say', "app.tkOpen('TL_SCRIPTS')"], ['Kink-aware help', "app.libOpen('LIB_MENTAL')"]],
      TL_DEBRIEF: [['Limits review', "app.tkOpen('TL_LIMITS')"], ['Repair log', "app.tkOpen('TL_REPAIR')"], ['Drop watch', "app.tkOpen('TL_DROP')"]],
      TL_REPAIR: [['Words to say → repair', "app.tkOpen('TL_SCRIPTS')"], ['Consent violations', "app.libOpen('LIB_VIOLATIONS')"], ['The law (Canada)', "app.libOpen('LIB_LAW_CA')"]],
      TL_WHOFOR: [['Aftercare plan', "app.tkOpen('TL_AFTERCARE')"], ['Negotiate', "app.betaGo('negotiate')"]]
    }[t.id] || [];
    if (!go.length) return '';
    return `<div class="flex flex-wrap items-center gap-x-3 gap-y-1 px-1"><span class="text-[11px] text-zinc-500">Connected:</span>${go.map(([l, a]) => linkBtn(l, a)).join('')}</div>`;
  }
};
