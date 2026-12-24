// Custom toolkit tools: search, risk lens, skill path, body map, words to say, safety kit, emergency, limits review.
// Reads static content + this.beta (checklist answers) + betaPrivate.toolkit. Writes only through toolkit actions.
import { esc, card, button } from './ui-kit.js';
import { pill, linkBtn } from './toolkit-view.js';
import { searchAll, riskFor, skillItems, kitFor, planItems, limitsReview, suggestedItems, toolById, SCRIPTS, EMERGENCY, EMERGENCY_CHECKED, EMERGENCY_STATUS } from '../toolkit/registry.js';
import { BODY_ZONES, ZONE_STATES } from '../../data/toolkit-v1.js';

const inputCls = 'w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-purple-400';
const ZONE_FILL = { ok: '#2dd4bf', ask: '#a78bfa', no: '#fb7185', injury: '#f59e0b' };
const riskTag = (level) => (level === 'high' ? '<span class="font-mono text-[10px] text-rose-300">▲▲ higher risk</span>' : level === 'elevated' ? '<span class="font-mono text-[10px] text-amber-300">▲ needs care</span>' : '<span class="font-mono text-[10px] text-zinc-500">standard</span>');

export const betaToolkitCustomView = {
  renderTkCustom(t) {
    const fn = {
      TL_SEARCH: 'renderTkSearch', TL_RISK: 'renderTkRisk', TL_SKILL: 'renderTkSkill', TL_BODYMAP: 'renderTkBodyMap',
      TL_SCRIPTS: 'renderTkScripts', TL_KIT: 'renderTkKit', TL_EMERGENCY: 'renderTkEmergency', TL_LIMITS: 'renderTkLimits'
    }[t.id];
    return fn ? this[fn]() : '';
  },

  renderTkSearch() {
    const q = this.tkState().search;
    const res = searchAll(q, this.betaContent);
    const groups = {};
    for (const r of res) (groups[r.sub.split(' · ')[0]] ||= []).push(r);
    return card(`<div class="space-y-3">
      <input id="tkSearchInput" type="search" value="${esc(q)}" oninput="app.tkSearch(this.value)" placeholder="Try: rope, aftercare, drop, wax, law…" aria-label="Search everything" class="${inputCls}" />
      ${q.trim().length < 2 ? '<p class="text-xs text-zinc-500">Type at least two letters. Searches the library, the tools, the 36 concepts, the 122 checklist acts, phrases and emergency steps.</p>'
        : !res.length ? '<p class="text-xs text-zinc-400">Nothing found. Try a shorter word.</p>'
        : `<div class="space-y-3" data-tk-results="${res.length}">${Object.entries(groups).map(([g, list]) => `<div><div class="font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-1">${esc(g)}</div>
          <div class="space-y-1">${list.map(r => `<button type="button" onclick="app.tkOpenResult('${r.kind}','${r.id}')" class="w-full text-left p-2 rounded-lg border border-white/10 bg-black/40 hover:bg-white/[0.06] min-h-[40px]">
            <span class="block text-sm text-zinc-100">${esc(r.label)}</span><span class="block text-[11px] text-zinc-500">${esc(r.sub)}</span></button>`).join('')}</div></div>`).join('')}</div>`}
    </div>`);
  },

  renderTkRisk() {
    const c = this.betaContent;
    const ui = this.tkState();
    const r = ui.riskItem ? riskFor(ui.riskItem, c) : null;
    const q = ui.riskQuery.trim().toLowerCase();
    const mine = suggestedItems(this.beta);
    const list = (q.length >= 2 ? c.checklist.items.filter(i => i.label.toLowerCase().includes(q)) : c.checklist.items.filter(i => i.risk !== 'standard' || mine.includes(i.id))).slice(0, 40);
    const picker = `<div class="space-y-2">
      <input id="tkRiskQuery" type="search" value="${esc(ui.riskQuery)}" oninput="app.tkRiskQuery(this.value)" placeholder="Search an act, e.g. wax, rope, cane" aria-label="Search acts" class="${inputCls}" />
      <p class="text-[11px] text-zinc-500">${q.length >= 2 ? 'Matches' : 'Acts that need care, plus your Yes / Maybe answers'}:</p>
      <div class="flex flex-wrap gap-1.5">${list.map(i => pill(`${i.label}${i.risk === 'high' ? ' ▲▲' : i.risk === 'elevated' ? ' ▲' : ''}`, ui.riskItem === i.id, `app.tkRisk('${i.id}')`, i.risk === 'high' ? 'rose' : 'purple')).join('')}</div></div>`;
    if (!r) return card(picker);
    const steps = this.tk().skills[r.item.id] || [];
    return `${card(`<div class="space-y-3" data-tk-risk="${r.item.id}">
        <div class="flex items-start justify-between gap-2"><h3 class="text-base font-semibold text-white">${esc(r.item.label)}</h3>${riskTag(r.level)}</div>
        ${r.concept ? `<div class="text-[11px] text-zinc-400">Concept: ${esc(r.concept.label)}</div>` : ''}
        ${r.levelText ? `<p class="text-xs ${r.level === 'high' ? 'text-rose-200' : 'text-amber-100'}">${esc(r.levelText)}</p>` : ''}
        ${r.safety ? `<p class="text-sm text-zinc-100 p-2.5 rounded-lg bg-white/[0.04] border border-white/10">${esc(r.safety)}</p>` : ''}
        <div class="grid sm:grid-cols-2 gap-3">
          <div><div class="text-xs font-semibold text-rose-100 mb-1">What can go wrong</div><ul class="list-disc pl-5 text-[12px] text-zinc-300 space-y-0.5">${(r.risks.length ? r.risks : ['Mostly emotional or communication risks: misunderstandings, unspoken limits']).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
          <div><div class="text-xs font-semibold text-teal-100 mb-1">How people lower the risk</div><ul class="list-disc pl-5 text-[12px] text-zinc-300 space-y-0.5">${(r.care.length ? r.care : ['Talk about it before, check in during, debrief after']).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        </div>
        ${r.learn ? `<p class="text-[12px] text-zinc-300"><span class="text-zinc-500">Learn first:</span> ${esc(r.learn)}</p>` : ''}
        ${r.needsSkill ? `<p class="text-[12px] text-zinc-300">Skill path: ${steps.length} of ${toolById.TL_SKILL.steps.length} learning steps ticked. ${linkBtn('Open skill path', "app.tkOpen('TL_SKILL')")}</p>` : ''}
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1"><span class="text-[11px] text-zinc-500">Read:</span>${r.articles.slice(0, 4).map(a => linkBtn(a.title, `app.libOpen('${a.id}')`)).join('')}</div>
        <div class="flex flex-wrap gap-x-3">${linkBtn('My checklist answer', `app.tkOpenChecklistItem('${r.item.id}')`)}${linkBtn('Plan a scene with it', `app.tkOpen('TL_PLAN', { draft: { items: ['${r.item.id}'] } })`)}${linkBtn('Pick another act', "app.tkRisk(null)")}</div>
      </div>`)}${card(picker)}`;
  },

  renderTkSkill() {
    const c = this.betaContent;
    const ui = this.tkState();
    const { mine, all } = skillItems(c, this.beta);
    const ids = ui.skillAll || !mine.length ? all : mine;
    const steps = toolById.TL_SKILL.steps;
    const skills = this.tk().skills;
    return `${card(`<div class="flex flex-wrap items-center gap-2"><span class="text-xs text-zinc-400 flex-1">${mine.length ? `Showing ${ui.skillAll ? 'every act that needs care' : 'acts that need care from your Yes / Maybe answers'}.` : 'Answer the checklist to see your own list; showing every act that needs care.'}</span>
        ${mine.length ? pill(ui.skillAll ? 'Show mine' : 'Show all', false, `app.tkSkillAll(${!ui.skillAll})`, 'teal') : ''}</div>`)}
      ${ids.map(id => {
        const it = c.checklistById[id];
        const done = skills[id] || [];
        return card(`<div class="space-y-2" data-tk-skill="${id}">
          <div class="flex items-start justify-between gap-2"><span class="text-sm text-zinc-100">${esc(it.label)}</span>${riskTag(it.risk)}</div>
          <div class="flex flex-wrap gap-1.5">${steps.map(s => pill(s.label, done.includes(s.id), `app.tkSkill('${id}','${s.id}')`, 'teal')).join('')}</div>
          <div class="flex flex-wrap gap-x-3">${linkBtn('Risk lens', `app.tkOpenRisk('${id}')`)}</div>
        </div>`);
      }).join('')}`;
  },

  renderTkBodyMap() {
    const bm = this.tk().bodyMap;
    const zone = (z, x) => {
      const s = bm.zones[z.id];
      return `<circle cx="${x}" cy="${z.y}" r="${z.r}" fill="${s ? ZONE_FILL[s] : 'rgba(255,255,255,0.06)'}" fill-opacity="${s ? 0.55 : 1}" stroke="${z.care ? '#fbbf24' : 'rgba(255,255,255,0.35)'}" stroke-width="0.6" ${z.care ? 'stroke-dasharray="1.5 1"' : ''}
        role="button" tabindex="0" aria-label="${esc(z.label)}: ${esc(s ? ZONE_STATES.find(x => x.id === s).label : 'not set')}" onclick="app.tkZone('${z.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();app.tkZone('${z.id}')}" style="cursor:pointer"></circle>`;
    };
    const figure = (side) => `<figure class="flex-1 min-w-[140px]"><svg viewBox="0 0 100 104" class="w-full max-w-[260px] mx-auto" aria-label="Body, ${side}">
        <path d="M50 2 a8 8 0 1 1 -0.1 0 M44 18 h12 l14 6 l6 30 l-4 2 l-6 -24 l-2 30 l-3 44 h-6 l-4 -36 l-4 36 h-6 l-3 -44 l-2 -30 l-6 24 l-4 -2 l6 -30z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.15)" stroke-width="0.5"/>
        ${BODY_ZONES.filter(z => z.side === side).map(z => (z.x === 50 ? zone(z, 50) : zone(z, z.x) + zone(z, 100 - z.x))).join('')}
      </svg><figcaption class="text-center font-mono text-[10px] text-zinc-500">${side}</figcaption></figure>`;
    return `${card(`<div class="space-y-3">
        <p class="text-xs text-zinc-400">Tap an area to cycle: OK → Ask first → Off-limits → Injury → clear. Dashed outlines are areas many people avoid for impact or pressure. Or use the list below.</p>
        <div class="flex flex-wrap gap-2 justify-center">${ZONE_STATES.map(s => `<span class="flex items-center gap-1 text-[11px] text-zinc-300"><span class="w-3 h-3 rounded-full" style="background:${ZONE_FILL[s.id]}"></span>${esc(s.label)}</span>`).join('')}</div>
        <div class="flex flex-wrap gap-2" data-tk-bodymap>${figure('front')}${figure('back')}</div>
      </div>`)}
      ${card(`<div class="space-y-2">${BODY_ZONES.map(z => `<div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="${esc(z.label)}">
          <span class="text-xs text-zinc-200 w-full sm:w-40 shrink-0">${esc(z.label)}${z.care ? ' <span class="text-amber-300" title="Often avoided for impact or pressure">·</span>' : ''}</span>
          ${ZONE_STATES.map(s => pill(s.label, bm.zones[z.id] === s.id, `app.tkZone('${z.id}','${s.id}')`, s.tone)).join('')}</div>`).join('')}
        <label class="block pt-2"><span class="text-[12px] text-zinc-300">Notes (old injuries, piercings, scars, what "ask first" means)</span>
          <textarea id="tkBodyNote" rows="3" maxlength="2000" onchange="app.tkBodyNote(this)" class="${inputCls}">${esc(bm.note || '')}</textarea></label>
        <div class="flex flex-wrap gap-2">${Object.keys(bm.zones).length ? button('Copy as text', 'app.tkCopyText(app.tkBodyText())', 'teal') : ''}</div>
      </div>`)}
      <div class="flex flex-wrap items-center gap-x-3 px-1"><span class="text-[11px] text-zinc-500">Connected:</span>${linkBtn('Health card', "app.tkOpen('TL_HEALTH')")}${linkBtn('Impact zones', "app.libOpen('LIB_IMPACT')")}${linkBtn('Rope & nerves', "app.libOpen('LIB_ROPE')")}</div>`;
  },

  tkBodyText() {
    const bm = this.tk().bodyMap;
    const lines = ['BODY MAP'];
    for (const s of ZONE_STATES) {
      const zs = BODY_ZONES.filter(z => bm.zones[z.id] === s.id).map(z => z.label);
      if (zs.length) lines.push(`${s.label}: ${zs.join(', ')}`);
    }
    if (bm.note) lines.push(`Notes: ${bm.note}`);
    return lines.join('\n');
  },

  renderTkScripts() {
    const tk = this.tk();
    return `${SCRIPTS.map(g => card(`<div class="space-y-2"><h3 class="text-sm font-semibold text-white">${esc(g.label)}</h3>
        ${g.lines.map((l, i) => `<div class="flex items-start gap-2 p-2 rounded-lg bg-black/40 border border-white/10"><p class="text-sm text-zinc-100 flex-1">“${esc(l)}”</p>
          <button type="button" onclick="app.tkCopyLine('${g.id}',${i})" class="shrink-0 text-[11px] font-mono text-teal-300 min-h-[32px] px-2">Copy</button></div>`).join('')}</div>`)).join('')}
      ${card(`<label class="block"><span class="text-sm font-semibold text-white">My own lines</span>
        <textarea id="tkMyLines" rows="4" maxlength="2000" onchange="app.tkMyLines(this)" placeholder="Phrases that sound like you" class="${inputCls} mt-2">${esc(tk.myLines || '')}</textarea></label>`)}`;
  },

  renderTkKit() {
    const c = this.betaContent;
    const tk = this.tk();
    const plans = tk.logs.TL_PLAN || [];
    const src = tk.kit.source;
    const plan = plans.find(p => p.id === src);
    const items = src === 'checklist' ? suggestedItems(this.beta) : plan ? planItems(plan, this.betaPrivate.negotiations || []) : [];
    const kit = kitFor(items, c);
    const checked = tk.kit.checked;
    return `${card(`<div class="space-y-2"><div class="text-[12px] text-zinc-300">Build the kit from</div>
        <div class="flex flex-wrap gap-1.5">${pill('My checklist Yes / Maybe', src === 'checklist', "app.tkKitSource('checklist')", 'teal')}
          ${plans.slice(-6).reverse().map(p => pill(p.fields.title || 'Scene plan', src === p.id, `app.tkKitSource('${p.id}')`, 'teal')).join('')}
          ${plans.length ? '' : linkBtn('Make a scene plan →', "app.tkOpen('TL_PLAN')")}</div>
        ${!src ? '<p class="text-[11px] text-zinc-500">Without a source you get the basics every scene needs.</p>' : ''}</div>`)}
      ${card(`<ul class="space-y-1.5" data-tk-kit="${kit.length}">${kit.map(k => `<li><button type="button" onclick="app.tkKitCheck('${k.id}')" aria-pressed="${Boolean(checked[k.id])}" class="w-full text-left flex items-start gap-2 p-2 rounded-lg border ${checked[k.id] ? 'border-teal-400/50 bg-teal-500/10' : 'border-white/10 bg-black/40'} min-h-[44px]">
          <span aria-hidden="true" class="w-5 h-5 shrink-0 rounded border border-white/30 flex items-center justify-center text-[11px]">${checked[k.id] ? '✓' : ''}</span>
          <span><span class="block text-sm text-zinc-100">${esc(k.label)}</span><span class="block text-[11px] text-zinc-500">${esc(k.why)}</span></span></button></li>`).join('')}</ul>`)}
      <div class="flex flex-wrap items-center gap-x-3 px-1"><span class="text-[11px] text-zinc-500">Connected:</span>${linkBtn('First aid basics', "app.libOpen('LIB_FIRSTAID')")}${linkBtn('Something\'s wrong', "app.tkOpen('TL_EMERGENCY')")}</div>`;
  },

  // Shared with the Help window (js/features/help.js).
  renderEmergencyCards() {
    return EMERGENCY.map(e => card(`<details data-emergency="${e.id}"><summary class="cursor-pointer text-sm font-semibold ${e.urgent ? 'text-rose-200' : 'text-white'} min-h-[44px] flex items-center gap-2"><span aria-hidden="true">${e.urgent ? '!' : '›'}</span>${esc(e.title)}</summary>
        <ol class="list-decimal pl-5 mt-2 space-y-1.5 text-sm text-zinc-100 leading-relaxed">${e.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
        ${e.sources.length ? `<p class="mt-3 text-xs text-zinc-400">Sources, opened ${EMERGENCY_CHECKED}: ${e.sources.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer" class="underline">${esc(s.t)}</a>`).join(' · ')}</p>` : '<p class="mt-3 text-xs text-zinc-400">Practical advice, no medical source.</p>'}</details>`)).join('')
      + `<p class="text-xs text-zinc-400 px-1">${esc(EMERGENCY_STATUS)}</p>`;
  },

  renderTkEmergency() {
    const health = this.tk().cards.TL_HEALTH?.fields || {};
    return `<div class="space-y-3" data-tk-emergency>
      ${card(`<p class="text-sm text-rose-100 font-semibold">Emergency: call 911 (Canada / US) or 112 (EU). Say the address.</p>
        <p class="text-xs text-zinc-400 mt-1">These steps are reminders, not training. A certified first-aid & CPR course is the real preparation.</p>
        ${health.contact ? `<p class="text-xs text-zinc-200 mt-2">Emergency contact from your health card: ${esc(health.contact)}</p>` : ''}`, 'border-rose-400/50')}
      ${this.renderEmergencyCards()}
      <div class="flex flex-wrap items-center gap-x-3 px-1"><span class="text-[11px] text-zinc-500">Connected:</span>${linkBtn('First aid for play', "app.libOpen('LIB_FIRSTAID')")}${linkBtn('Health card', "app.tkOpen('TL_HEALTH')")}${linkBtn('Signals card', "app.tkOpen('TL_SIGNALS')")}</div>
    </div>`;
  },

  renderTkLimits() {
    const c = this.betaContent;
    const tk = this.tk();
    const rv = limitsReview(this.beta, tk, c);
    const fmt = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'never');
    const group = (title, ids, hint) => (ids.length ? card(`<div class="space-y-2"><div class="flex items-center justify-between gap-2"><h3 class="text-sm font-semibold text-white">${esc(title)} (${ids.length})</h3>
        ${button('Mark reviewed today', `app.tkReviewed(${JSON.stringify(ids).replace(/"/g, "'")})`, 'ghost')}</div>
        <p class="text-[11px] text-zinc-500">${esc(hint)}</p>
        <ul class="space-y-1">${ids.map(id => `<li class="flex flex-wrap items-center justify-between gap-2 text-[12px] text-zinc-200 p-1.5 rounded-lg bg-black/30"><span>${esc(c.checklistById[id].label)}</span>
          <span class="flex items-center gap-2"><span class="font-mono text-[10px] text-zinc-500">reviewed ${fmt(tk.reviewed[id])}</span>${linkBtn('Change', `app.tkOpenChecklistItem('${id}')`)}</span></li>`).join('')}</ul></div>`) : '');
    const empty = !rv.maybe.length && !rv.fantasy.length && !rv.flagged.length && !rv.unfamiliar.length;
    return `${card(`<p class="text-xs text-zinc-400">Last full review: <span class="text-zinc-200">${fmt(tk.lastReview)}</span>. Many people revisit limits every few months, after a new partner, or after any scene that surprised them. Hard limits are private and stay in the checklist's private column; they are not listed here.</p>`)}
      ${empty ? card(`<p class="text-sm text-zinc-300">Nothing to review yet. Mark Maybe / Fantasy answers in the checklist, or flag items in a scene debrief.</p><div class="mt-2">${button('Open checklist', "app.betaGo('checklist')", 'ghost')}</div>`) : ''}
      ${group('Flagged in a debrief', rv.flagged, 'You asked to update these after a scene.')}
      ${group('Maybe / curious', rv.maybe, 'Still curious? Ready for a yes? Or a no now?')}
      ${group('Fantasy only', rv.fantasy, 'Fantasy can stay fantasy. Changing it is also fine.')}
      ${group('Didn\'t know what it was', rv.unfamiliar, 'The risk lens and library explain each one.')}`;
  }
};
