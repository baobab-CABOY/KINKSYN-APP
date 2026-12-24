// Negotiation module views (beta route 'negotiate'). Two people, one screen: "pair" questions show one column each.
// Reads this.beta.checklist (non-private) only when Person A opts in. Never reads betaPrivate limits.
import { esc, chip, button, card, sectionTitle } from './ui-kit.js';
import { NEGOTIATION_INTRO, ANSWER_CHOICES, SAFETY_CHOICES, SAFETY_NOTES, ZONE_INFO } from '../../data/negotiation-v1.js';
import { buildSteps, activityItems, preZone, riskyPicks, buildSummary } from '../negotiation/engine.js';
import { NEGOTIATION_DEMOS } from '../negotiation/demos.js';

const WHO_TONE = { a: 'purple', b: 'teal' };
const WHO_TEXT = { a: 'text-purple-200', b: 'text-teal-200' };
const ZONE_STYLE = {
  fun: 'border-emerald-400/40 bg-emerald-500/[0.07]', grey: 'border-amber-400/40 bg-amber-500/[0.07]', danger: 'border-rose-500/50 bg-rose-500/[0.08]'
};
const ZONE_DOT = { fun: 'bg-emerald-400', grey: 'bg-amber-400', danger: 'bg-rose-500' };
const PRE_LABEL = { likely_fun: 'Both checklists: Yes', to_talk: 'Checklists: interest or curiosity', other: 'On a checklist' };
const asList = v => (Array.isArray(v) ? v : v ? [v] : []);

const mini = (label, on, onclick, tone = 'purple') => `<button type="button" onclick="${onclick}" aria-pressed="${on}"
  class="min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] sm:text-xs transition ${on
    ? { purple: 'border-purple-400/80 bg-purple-500/25 text-white', teal: 'border-teal-400/80 bg-teal-500/20 text-white', rose: 'border-rose-400/80 bg-rose-500/25 text-white' }[tone]
    : 'border-white/10 bg-black/40 text-zinc-300 hover:bg-white/[0.06]'}">${on ? '✓ ' : ''}${esc(label)}</button>`;

const textarea = (id, value, oninput, placeholder = '') => `<textarea id="${id}" rows="2" oninput="${oninput}" placeholder="${esc(placeholder)}"
  class="w-full bg-black/60 border border-white/10 rounded-xl p-2 text-sm text-zinc-100 focus:outline-none focus:border-purple-400">${esc(value || '')}</textarea>`;

export const betaNegotiationView = {
  renderBetaNegotiate() {
    if (!this.nego) return this.renderNegoStart();
    const steps = buildSteps(this.nego, this.betaContent);
    this.nego.step = Math.max(0, Math.min(this.nego.step, steps.length - 1));
    const st = steps[this.nego.step];
    const body = st.kind === 'setup' ? this.renderNegoSetup()
      : st.kind === 'activities' ? this.renderNegoActivities(st)
      : st.kind === 'safety' ? this.renderNegoSafety(st)
      : st.kind === 'summary' ? this.renderNegoSummary()
      : this.renderNegoQuestion(st);
    const pct = Math.round((this.nego.step / (steps.length - 1)) * 100);
    return `
      <div class="flex flex-wrap items-center gap-2 justify-between">
        <div class="font-mono text-[11px] text-zinc-400">${esc(this.nego.names.a)} &amp; ${esc(this.nego.names.b)} · ${this.nego.version} · step ${this.nego.step + 1}/${steps.length}${this.nego.demoId ? ' · demo' : ''}</div>
        <span class="flex gap-2">${st.kind === 'summary' ? '' : button(this.negoCardsOpen ? 'Hide flash cards' : 'Flash cards', 'app.negoToggleCards()', 'teal')}${button('Leave negotiation', 'app.negoExit()', 'ghost')}</span>
      </div>
      <div class="h-1.5 rounded-full bg-white/10 overflow-hidden" aria-hidden="true"><div class="h-full bg-gradient-to-r from-purple-500 to-teal-400" style="width:${pct}%"></div></div>
      <div class="flex gap-1 overflow-x-auto pb-1" aria-label="Steps">${steps.map((s, i) => `<button type="button" onclick="app.negoGoStep(${i})" aria-current="${i === this.nego.step}"
        class="shrink-0 px-2 py-1 rounded-lg text-[10px] font-mono border ${i === this.nego.step ? 'border-teal-400/70 text-teal-100 bg-teal-500/15' : 'border-white/10 text-zinc-500 hover:text-zinc-200'}">${esc(s.title)}</button>`).join('')}</div>
      ${body}
      ${this.negoCardsOpen && st.kind !== 'summary' ? this.renderNegoCards() : ''}
      ${this.renderNegoCardFull()}
      ${st.kind === 'summary' ? '' : `<div class="flex flex-wrap gap-2 justify-between items-center">
        ${this.nego.step > 0 ? button('← Back', 'app.negoStep(-1)') : '<span></span>'}
        <span class="text-[11px] text-zinc-500">Pause any time. Anyone can stop.</span>
        ${button(this.nego.step === steps.length - 2 ? 'See our zones →' : 'Next →', 'app.negoStep(1)', 'primary')}
      </div>`}`;
  },

  renderNegoStart() {
    const d = this.negoDraftState();
    const ownCount = Object.keys(this.beta.checklist || {}).length;
    const saved = this.betaPrivate.negotiations || [];
    const versionTile = v => {
      const info = NEGOTIATION_INTRO[v];
      const on = d.version === v;
      return `<button type="button" onclick="app.negoDraftSet('version','${v}')" aria-pressed="${on}"
        class="text-left p-4 rounded-2xl border transition ${on ? 'border-purple-400/80 bg-purple-500/15' : 'border-white/10 bg-black/40 hover:bg-white/[0.05]'}">
        <div class="flex justify-between gap-2"><span class="text-sm font-semibold text-white">${on ? '✓ ' : ''}${esc(info.label)}</span><span class="font-mono text-[11px] text-zinc-400">~${info.minutes} min</span></div>
        <p class="text-xs text-zinc-400 mt-1 leading-relaxed">${esc(info.sub)}</p></button>`;
    };
    return `
      ${sectionTitle('Together', NEGOTIATION_INTRO.title, NEGOTIATION_INTRO.disclaimer)}
      ${card(`<div class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${versionTile('short')}${versionTile('long')}</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label class="text-xs text-purple-200 space-y-1"><span>Person A — name or nickname</span>
            <input id="negoNameA" value="${esc(d.a)}" oninput="app.negoDraftSet('a', this.value, true)" maxlength="40" placeholder="Person A"
              class="w-full min-h-[42px] bg-black/60 border border-purple-400/30 rounded-xl px-3 text-sm text-zinc-100" /></label>
          <label class="text-xs text-teal-200 space-y-1"><span>Person B — name or nickname</span>
            <input id="negoNameB" value="${esc(d.b)}" oninput="app.negoDraftSet('b', this.value, true)" maxlength="40" placeholder="Person B"
              class="w-full min-h-[42px] bg-black/60 border border-teal-400/30 rounded-xl px-3 text-sm text-zinc-100" /></label>
        </div>
        <div class="space-y-2">
          <h3 class="text-sm font-semibold text-white">Make it targeted (optional)</h3>
          <p class="text-xs text-zinc-400">If you filled in the checklist, the list of activities starts from what you marked Yes or Maybe. Items someone marked No are left out (not shown). Private hard limits are never used — say them out loud.</p>
          ${ownCount
            ? `<label class="flex items-start gap-2 text-xs text-zinc-200"><input id="negoUseA" type="checkbox" ${this.negoUsesOwnChecklist() ? 'checked' : ''} onchange="app.negoDraftSet('useA', this.checked)" class="mt-0.5 w-4 h-4 accent-purple-500" />
                Use this device's checklist for ${esc(d.a || 'Person A')} (${ownCount} answers)</label>`
            : '<p class="text-xs text-zinc-500">No checklist on this device yet — you can still negotiate from a starter list.</p>'}
          <details class="rounded-xl border border-white/10 bg-black/30 p-3" ${d.checklistB ? 'open' : ''}>
            <summary class="cursor-pointer text-xs text-teal-200">${d.checklistB ? `✓ ${esc(d.b || 'Person B')}'s checklist loaded (${Object.keys(d.checklistB).length} answers)` : `Add ${esc(d.b || 'Person B')}'s checklist (their beta JSON export)`}</summary>
            <div class="space-y-2 mt-2">
              <p class="text-[11px] text-zinc-400">Person B exports from their own device (Home → Your data → Export, without private boundaries) and shares the file with you. Only Yes/Maybe/No and roles are read; it stays in this tab and is not saved.</p>
              <input type="file" accept="application/json,.json" onchange="app.negoImportFile(this)" class="text-xs text-zinc-300" />
              <textarea id="negoImportText" rows="3" placeholder="…or paste the JSON here" class="w-full bg-black/60 border border-white/10 rounded-xl p-2 font-mono text-[11px] text-zinc-300"></textarea>
              <div class="flex flex-wrap gap-2">${button('Load pasted JSON', 'app.negoImportText()', 'ghost')}${d.checklistB ? button('Remove', "app.negoDraftSet('checklistB', null)", 'ghost') : ''}</div>
              ${d.importMsg ? `<p class="text-[11px] text-amber-200">${esc(d.importMsg)}</p>` : ''}
            </div>
          </details>
        </div>
        <div>${button('Start together', 'app.negoStart()', 'primary')}</div>
      </div>`)}
      ${card(`<div class="space-y-3">
        <h3 class="text-sm font-semibold text-white">Demo negotiations</h3>
        <p class="text-xs text-zinc-400">Three made-up pairs, already answered, to see the fun / grey / danger zones and the play examples. Step back through them to see the questions.</p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">${NEGOTIATION_DEMOS.map(dm => `<button type="button" onclick="app.negoLoadDemo('${dm.id}')" data-nego-demo="${dm.id}"
          class="text-left p-3 rounded-xl border border-white/10 bg-black/40 hover:bg-white/[0.06]">
          <div class="text-sm text-white font-medium">${esc(dm.title)}</div><p class="text-[11px] text-zinc-400 mt-1 leading-relaxed">${esc(dm.sub)}</p></button>`).join('')}</div>
      </div>`)}
      ${saved.length ? card(`<div class="space-y-2">
        <h3 class="text-sm font-semibold text-white">Saved on this device (private)</h3>
        ${saved.map(s => `<div class="flex flex-wrap items-center gap-2 justify-between p-2 rounded-xl bg-black/40 border border-white/10">
          <span class="text-xs text-zinc-200">${esc(s.names?.a)} &amp; ${esc(s.names?.b)} · ${esc(s.version)} · ${esc(new Date(s.savedAt).toLocaleDateString())}</span>
          <span class="flex gap-2">${button('Open', `app.negoOpenSaved('${esc(s.id)}')`)}${button('Plan scene', `app.tkPlanFromNegotiation('${esc(s.id)}')`, 'teal')}${button('Delete', `app.negoDeleteSaved('${esc(s.id)}')`, 'danger')}</span></div>`).join('')}
      </div>`) : ''}`;
  },

  renderNegoSetup() {
    const n = this.nego;
    const ready = n.answers.ready || {};
    const src = (cl, who) => cl ? `${Object.keys(cl).length} checklist answers` : 'no checklist (starter list)';
    return card(`<div class="space-y-4">
      ${sectionTitle('Before you start', 'Sit together, one screen', 'Read these out loud. Each of you taps “I’m in” when you agree.')}
      <ul class="text-sm text-zinc-300 space-y-1.5 list-disc pl-5">
        <li>Every answer is for <strong>today</strong>. What you said on a checklist is not a promise.</li>
        <li>A no needs no reason. No persuading, no sulking, no “just a little”.</li>
        <li>A maybe means “start small and check in” — it can become a no.</li>
        <li>Either of you can pause or stop this conversation and the scene, at any time.</li>
        <li>Share only what you want to. Nothing here is saved unless you both choose to.</li>
      </ul>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${['a', 'b'].map(w => `<div class="p-3 rounded-xl border border-white/10 bg-black/30 space-y-2" data-nego-col="${w}">
        <div class="text-sm font-semibold ${WHO_TEXT[w]}">${esc(n.names[w])}</div>
        <div class="text-[11px] text-zinc-500">${src(w === 'a' ? n.checklistA : n.checklistB)}</div>
        ${chip("I'm in", ready[w] === 'yes', `app.negoPick('ready','${w}','yes')`, { tone: WHO_TONE[w] })}
      </div>`).join('')}</div>
    </div>`);
  },

  negoPairColumns(renderCol) {
    return `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${['a', 'b'].map(w => `<div class="p-3 rounded-xl border ${w === 'a' ? 'border-purple-400/25' : 'border-teal-400/25'} bg-black/30 space-y-2" data-nego-col="${w}">
      <div class="text-sm font-semibold ${WHO_TEXT[w]}">${esc(this.nego.names[w])}</div>${renderCol(w)}</div>`).join('')}</div>`;
  },

  renderNegoQuestion(q) {
    const ans = this.nego.answers;
    const optsFor = (who, val) => q.type === 'text'
      ? textarea(`nego_${q.id}_${who}`, val, `app.negoText('${q.id}','${who}',this.value)`)
      : `<div class="flex flex-wrap gap-1.5" role="group">${q.options.map(o => chip(o.label, asList(val).includes(o.id),
        `app.${q.type === 'multi' ? 'negoToggle' : 'negoPick'}('${q.id}','${who}','${o.id}')`,
        { tone: who === 'shared' ? 'teal' : WHO_TONE[who] })).join('')}</div>`;
    const noteFor = who => q.note ? `<label class="block text-[11px] text-zinc-400 space-y-1"><span>${esc(q.note)}</span>
      ${textarea(`nego_${q.id}_note_${who}`, ans[`${q.id}_note`]?.[who], `app.negoText('${q.id}_note','${who}',this.value)`)}</label>` : '';
    const inner = q.who === 'pair'
      ? this.negoPairColumns(w => optsFor(w, ans[q.id]?.[w]) + noteFor(w))
      : `<div class="p-3 rounded-xl border border-white/10 bg-black/30 space-y-2"><div class="text-[11px] font-mono uppercase tracking-wider text-teal-300">Decide together</div>
          ${optsFor('shared', ans[q.id]?.shared)}${noteFor('shared')}</div>`;
    return card(`<div class="space-y-3" data-nego-q="${q.id}">
      ${sectionTitle(q.title, q.prompt, q.help || '')}${inner}</div>`);
  },

  renderNegoActivities(st) {
    const n = this.nego;
    const c = this.betaContent;
    const { items, targeted, hiddenDeclined } = activityItems(n, c);
    const acts = n.answers.activities;
    const row = id => {
      const it = c.checklistById[id];
      if (!it) return '';
      const v = acts[id] || {};
      const pz = preZone(id, n);
      const risk = it.risk === 'high' ? '<span class="text-[10px] font-mono text-rose-300">▲▲ higher risk</span>' : it.risk === 'elevated' ? '<span class="text-[10px] font-mono text-amber-300">▲ needs care</span>' : '';
      return `<div class="p-3 rounded-xl border border-white/[0.08] bg-black/40 space-y-2" data-nego-item="${id}">
        <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span class="text-sm text-zinc-100">${esc(it.label)}</span>${risk}
          <span class="text-[10px] text-zinc-500">${esc(c.conceptById[it.concept_id]?.label || '')}</span>
          ${pz && PRE_LABEL[pz] ? `<span class="text-[10px] font-mono text-teal-300/80">· ${PRE_LABEL[pz]}</span>` : ''}
        </div>
        <div class="flex flex-wrap gap-3">${['a', 'b'].map(w => `<div class="flex items-center gap-1" role="group" aria-label="${esc(n.names[w])}">
          <span class="text-[11px] ${WHO_TEXT[w]} w-16 truncate">${esc(n.names[w])}</span>
          ${ANSWER_CHOICES.map(o => mini(o.label, v[w] === o.id, `app.negoAct('${id}','${w}','${o.id}')`, o.id === 'no' ? 'rose' : WHO_TONE[w])).join('')}
        </div>`).join('')}</div>
      </div>`;
    };
    return card(`<div class="space-y-3">
      ${sectionTitle(st.title, st.prompt, targeted
        ? 'Targeted from your checklists: both-Yes items first, then the ones where at least one of you is interested or curious.'
        : 'A starter list. Use “Show all items” or search to add anything else.')}
      ${targeted && hiddenDeclined ? `<p class="text-[11px] text-zinc-500">${hiddenDeclined} item(s) left out because someone marked them No on their checklist.</p>` : ''}
      <div class="flex flex-wrap gap-2 items-center">
        <label class="flex-1 min-w-[160px]"><span class="sr-only">Search items</span>
          <input id="negoSearch" type="search" value="${esc(n.search)}" oninput="app.negoSet('search', this.value)" placeholder="Search items…"
            class="w-full min-h-[40px] bg-black/60 border border-white/10 rounded-xl px-3 text-sm text-zinc-100" /></label>
        ${mini(n.showAll ? 'Showing all items' : 'Show all items', n.showAll, "app.negoSet('showAll', !app.nego.showAll)", 'teal')}
      </div>
      <div class="space-y-2">${items.map(row).join('') || '<p class="text-xs text-zinc-500">Nothing matches.</p>'}</div>
    </div>`);
  },

  renderNegoSafety(st) {
    const n = this.nego;
    const c = this.betaContent;
    const ids = riskyPicks(n, c);
    return card(`<div class="space-y-3">
      ${sectionTitle(st.title, st.prompt, 'Higher-risk items stay in the danger zone unless you have done them before, learned them properly and have the gear and a plan.')}
      ${ids.map(id => {
        const it = c.checklistById[id];
        const sel = n.answers.safety[id] || [];
        return `<div class="p-3 rounded-xl border ${it.risk === 'high' ? 'border-rose-500/40' : 'border-amber-400/30'} bg-black/40 space-y-2" data-nego-safety="${id}">
          <div class="text-sm text-white">${it.risk === 'high' ? '▲▲' : '▲'} ${esc(it.label)}</div>
          <p class="text-[11px] text-zinc-400">${esc(SAFETY_NOTES[id] || c.checklist.risk_levels[it.risk])}</p>
          <div class="flex flex-wrap gap-1.5">${SAFETY_CHOICES.map(o => chip(o.label, sel.includes(o.id), `app.negoSafety('${id}','${o.id}')`, { tone: o.id === 'skip' ? 'rose' : 'teal' })).join('')}</div>
        </div>`;
      }).join('')}
    </div>`);
  },

  renderNegoSummary() {
    const n = this.nego;
    const s = buildSummary(n, this.betaContent);
    const zoneCard = z => `<div class="rounded-2xl border ${ZONE_STYLE[z]} p-4 space-y-2" data-nego-zone="${z}">
      <div class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full ${ZONE_DOT[z]}" aria-hidden="true"></span>
        <h3 class="text-sm font-semibold text-white">${ZONE_INFO[z].label} <span class="font-mono text-[11px] text-zinc-400">(${s.zones[z].length})</span></h3></div>
      <p class="text-[11px] text-zinc-400">${ZONE_INFO[z].sub}</p>
      ${s.zones[z].length ? `<ul class="space-y-1.5">${s.zones[z].map(r => `<li class="text-xs text-zinc-200" data-nego-result="${r.id}">
        <span class="font-medium">${esc(r.label)}</span>
        ${r.reasons.length ? `<ul class="mt-0.5 pl-3 text-[11px] text-zinc-400 list-disc">${r.reasons.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ul>`
        : '<p class="text-[11px] text-zinc-500">Nothing here.</p>'}
    </div>`;
    const ideaList = (title, list, tone) => list.length ? `<div class="space-y-1.5"><h4 class="text-xs font-mono uppercase tracking-wider ${tone}">${title}</h4>
      ${list.map(x => `<div class="p-2.5 rounded-xl bg-black/40 border border-white/10"><div class="text-[11px] text-zinc-500">${esc(x.concept)} · ${esc(x.items.join(', '))}</div>
        <div class="text-sm text-zinc-200">${esc(x.text)}</div></div>`).join('')}</div>` : '';
    return `
      ${s.blocked ? card('<p class="text-sm text-rose-200"><strong>Not today.</strong> Someone said “not today” or is impaired. Postpone anything beyond cuddles — this list keeps for another day.</p>', 'border-rose-500/50') : ''}
      ${sectionTitle('Your zones', `${n.names.a} & ${n.names.b}`, 'A picture of today’s conversation, not a contract. Re-check in the moment.')}
      ${s.flags.length ? card(`<ul class="space-y-1">${s.flags.map(f => `<li class="text-xs ${f.level === 'danger' ? 'text-rose-200' : f.level === 'grey' ? 'text-amber-200' : 'text-zinc-300'}" data-nego-flag="${f.level}">${f.level === 'danger' ? '⛔' : '⚠'} ${esc(f.text)}</li>`).join('')}</ul>`) : ''}
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">${zoneCard('fun')}${zoneCard('grey')}${zoneCard('danger')}</div>
      ${this.renderNegoCards()}
      ${card(`<div class="space-y-3">
        <h3 class="text-sm font-semibold text-white">Examples of play</h3>
        ${s.ideas.sketch.length ? `<div class="space-y-1"><h4 class="text-xs font-mono uppercase tracking-wider text-purple-300">A scene sketch from your answers</h4>
          <ol class="list-decimal pl-5 text-sm text-zinc-200 space-y-0.5">${s.ideas.sketch.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : '<p class="text-xs text-zinc-500">Answer a few activities to get ideas.</p>'}
        ${ideaList('From your fun zone', s.ideas.fun, 'text-emerald-300')}
        ${ideaList('Trying grey-zone items gently', s.ideas.gentle, 'text-amber-300')}
        ${ideaList('Safer swaps for risky wishes', s.ideas.safer, 'text-rose-300')}
      </div>`)}
      ${s.agreements.length ? card(`<div class="space-y-2"><h3 class="text-sm font-semibold text-white">What you agreed</h3>
        <dl class="grid grid-cols-1 sm:grid-cols-2 gap-2">${s.agreements.map(a => `<div class="p-2 rounded-xl bg-black/40 border border-white/10"><dt class="text-[11px] text-zinc-500">${esc(a.title)}</dt><dd class="text-xs text-zinc-200">${esc(a.text)}</dd></div>`).join('')}</dl></div>`) : ''}
      ${card(`<div class="space-y-3">
        <div class="flex flex-wrap gap-2">${button('← Edit answers', 'app.negoStep(-1)')}${button('Copy as text', 'app.negoCopy()', 'ghost')}${button('New negotiation', 'app.negoExit()', 'ghost')}</div>
        <div class="flex flex-wrap gap-2" data-nego-next>${button('Plan this scene →', 'app.tkPlanFromNegotiation()', 'primary')}${button('Signals card', "app.tkOpen('TL_SIGNALS')", 'ghost')}${button('Aftercare plan', "app.tkOpen('TL_AFTERCARE')", 'ghost')}</div>
        ${n.demoId ? '<p class="text-[11px] text-zinc-500">Demo — not saved.</p>' : `<div class="space-y-2 pt-1 border-t border-white/10">
          <label class="flex items-start gap-2 text-xs text-zinc-300 pt-2"><input id="negoSaveConsent" type="checkbox" class="mt-0.5 w-4 h-4 accent-rose-500" />
            We both agree to save this negotiation on this device (stored with private boundaries${this.vaultPassphrase ? ', encrypted' : ', <strong class="text-amber-200">not encrypted</strong>'}; imported checklists are not kept).</label>
          ${this.betaDemo ? '<p class="text-xs text-amber-100">You are in a demo: this is not kept when you leave it.</p>' : ''}${button('Save privately', 'app.negoSave()', 'teal')}</div>`}
      </div>`)}`;
  }
};
