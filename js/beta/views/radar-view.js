// Radargram: one spoke per concept (questionnaire answers) or per checklist act. Reads `this.beta` only.
import { esc } from './ui-kit.js';
import { DOMAIN_COLORS } from '../field-options.js';
import { radarLength, conceptRadarAnswer, directionRoles, splitWedges, radarAreaMode, pt, arc, radialLabel } from './wheel-radar-shared.js';

export const betaRadarView = {

  // ---- Radargram -------------------------------------------------------------
  // betaMap.radarSplit: giving | receiving half-wedges. betaMap.radarArea: one area at a time (default on phones).
  // Two sources: 'answers' (one spoke per concept, from the questionnaire) or 'checklist' (one spoke per act).
  betaRadarEntries(source) {
    const c = this.betaContent;
    const cl = c.checklist;
    const out = [];
    if (source === 'checklist') {
      const intLabel = id => cl.interest_options.find(o => o.id === id)?.label || 'Not answered';
      const roleLabel = r => cl.role_options.find(o => o.id === r)?.label || r;
      c.domains.forEach(d => (c.conceptsByPrimaryDomain[d.id] || []).forEach(k => (c.checklistByConcept[k.id] || []).forEach(it => {
        const ans = this.beta.checklist[it.id];
        const v = radarLength(ans?.interest);
        const kind = v === null ? 'none' : ans.interest === 'not_interested' ? 'no' : v === 0 ? 'unsure' : ans.interest === 'fantasy_only' ? 'fantasy' : 'interest';
        out.push({ id: it.id, label: it.label, d, k, v, kind, roles: ans?.roles || [],
          title: `${it.label} — ${intLabel(ans?.interest)}${ans?.roles?.length ? ` · ${ans.roles.map(roleLabel).join('/')}` : ''}${ans?.experience ? ` · ${cl.experience_options.find(o => o.id === ans.experience)?.label}` : ''}`,
          detail: [intLabel(ans?.interest), (ans?.roles || []).map(roleLabel).join('/')].filter(Boolean).join(' · ') });
      })));
    } else {
      const { model } = this.betaMapModel();
      const byId = Object.fromEntries(model.nodes.map(n => [n.id, n]));
      c.domains.forEach(d => (c.conceptsByPrimaryDomain[d.id] || []).forEach(k => {
        const n = byId[k.id];
        const { v, kind } = conceptRadarAnswer(n.relationship_states);
        const st = n.relationship_states.map(x => c.stateById[x]?.label || x).join(', ') || 'Not answered';
        const dirs = n.action_directions.map(x => c.directionById[x]?.label || x).join('/');
        out.push({ id: k.id, label: k.label, d, k, v, kind, roles: directionRoles(n.action_directions),
          title: `${k.label} — ${st}${dirs ? ` · ${dirs}` : ''}`, detail: [st, dirs].filter(Boolean).join(' · ') });
      }));
    }
    return out;
  },

  // betaMap.radarSource: 'answers' (default) | 'checklist'. radarSplit: giving | receiving halves. radarArea: one area at a time.
  renderBetaRadar() {
    const c = this.betaContent;
    const m = this.betaMap;
    const source = m.radarSource === 'checklist' ? 'checklist' : 'answers';
    const fromChecklist = source === 'checklist';
    const showAll = m.radarAll === true;
    const split = m.radarSplit === true;
    const domains = m.domains ? new Set(m.domains) : null;
    const q = (m.search || '').trim().toLowerCase();
    const entries = this.betaRadarEntries(source);
    const { visible } = this.betaMapModel();
    const passes = e => (fromChecklist ? this.betaActVisible(e.id) : visible.has(e.id));
    const areas = c.domains.filter(d => (!domains || domains.has(d.id)) && entries.some(e => e.d.id === d.id && (!this.betaFiltered() || (passes(e) && e.v !== null))));
    const areaMode = radarAreaMode(m.radarArea, window.innerWidth) && areas.length > 0;
    let area = null;
    if (areaMode) area = areas.find(d => d.id === m.radarArea) || areas.find(d => entries.some(e => e.d.id === d.id && e.v !== null && passes(e))) || areas[0];
    const items = entries.filter(e => passes(e) && (!domains || domains.has(e.d.id)) && (!area || e.d.id === area.id)
      && (!q || e.label.toLowerCase().includes(q)) && (showAll || e.v !== null));
    const ai = area ? areas.indexOf(area) : -1;
    const sourceSwitch = `<div class="flex items-center justify-center" role="group" aria-label="Radargram source">
        <div class="flex rounded-xl border border-white/10 overflow-hidden">
          ${[['answers', 'Kinks'], ['checklist', 'Acts (checklist)']].map(([id, l]) => `<button type="button" id="betaRadarSrc-${id}" onclick="app.betaMap.radarSource='${id}'; app.renderBeta()" aria-pressed="${source === id}"
            class="min-h-[40px] px-3 text-xs font-mono ${source === id ? 'bg-purple-500/30 text-white' : 'bg-black/40 text-zinc-400'}">${l}</button>`).join('')}
        </div></div>`;
    const areaNav = areaMode ? `<div class="flex items-center justify-center gap-2" role="group" aria-label="Radargram area">
        <button type="button" id="betaRadarPrev" onclick="app.betaRadarArea('${areas[(ai - 1 + areas.length) % areas.length].id}')" aria-label="Previous area" class="min-w-[44px] min-h-[44px] rounded-xl border border-white/15 bg-black/40 text-zinc-100">‹</button>
        <span id="betaRadarAreaLabel" class="text-xs text-white text-center min-w-[140px]" aria-live="polite">${esc(area.label)}</span>
        <button type="button" id="betaRadarNext" onclick="app.betaRadarArea('${areas[(ai + 1) % areas.length].id}')" aria-label="Next area" class="min-w-[44px] min-h-[44px] rounded-xl border border-white/15 bg-black/40 text-zinc-100">›</button>
      </div>` : '';
    const controls = `<div class="flex flex-wrap items-center justify-center gap-3 text-[11px] text-zinc-300">
      <label class="flex items-center gap-1.5"><input type="checkbox" class="w-4 h-4 accent-purple-500" ${showAll ? 'checked' : ''} onchange="app.betaMap.radarAll=this.checked; app.renderBeta()"/>Show unanswered ${fromChecklist ? 'items' : 'concepts'}</label>
      <label class="flex items-center gap-1.5"><input id="betaRadarSplit" type="checkbox" class="w-4 h-4 accent-purple-500" ${split ? 'checked' : ''} onchange="app.betaMap.radarSplit=this.checked; app.renderBeta()"/>Split giving / receiving</label>
      <button type="button" id="betaRadarAreasToggle" onclick="app.betaRadarArea('${areaMode ? '__all' : (areas[0]?.id || '__all')}')" aria-pressed="${!areaMode}"
        class="min-h-[36px] px-3 rounded-lg border border-white/15 bg-black/40 font-mono text-zinc-200">${areaMode ? 'All areas' : 'One area at a time'}</button>
      ${this.renderBetaExportButton('radar')}</div>`;
    if (!items.length) {
      return `<div class="p-6 text-center space-y-3">${this.renderBetaExportPanel('radar')}${sourceSwitch}${areaNav}<p class="text-sm text-zinc-400">${this.betaFiltered() ? 'Nothing matches these filters.' : area ? `No answered ${fromChecklist ? 'checklist items' : 'concepts'} in this area yet.` : fromChecklist ? 'This radargram draws one spoke per checklist item you answer.' : 'This radargram draws one spoke per concept you answer.'}</p>
        ${fromChecklist ? `<button type="button" onclick="app.betaGo('checklist')" class="min-h-[42px] px-4 rounded-xl border border-purple-500 bg-purple-600 text-white text-sm">Open the checklist</button>`
          : `<button type="button" onclick="app.betaGo('deep','DEEP_B')" class="min-h-[42px] px-4 rounded-xl border border-purple-500 bg-purple-600 text-white text-sm">Answer concepts</button>`}${controls}</div>`;
    }
    const R = areaMode ? 210 : 300, R0 = areaMode ? 84 : 120, RMAYBE = R0 + (R - R0) * 0.6, RNO = areaMode ? 32 : 46;
    const step = (Math.PI * 2) / items.length;
    const half = step * (items.length === 1 ? 0.2 : 0.42);
    const len = v => (v === null ? null : v >= 0 ? R0 + (R - R0) * v : R0 - (R0 - RNO) * -v);
    const spokes = [], labels = [], guides = [], bands = [];
    let lastD = null, bandStart = -Math.PI / 2;
    items.forEach(({ id, label, d, k, v, kind, roles, title }, i) => {
      const ang = -Math.PI / 2 + step * (i + 0.5);
      const color = DOMAIN_COLORS[d.id] || '#a855f7';
      guides.push(`<line x1="0" y1="0" x2="${pt(R, ang).split(' ')[0]}" y2="${pt(R, ang).split(' ')[1]}" stroke="#ffffff" stroke-opacity="0.07"/>`);
      const sel = m.selected === k.id ? ' data-selected="1"' : '';
      if (v !== null && v !== 0) {
        const r = len(v);
        const fill = kind === 'no' ? 'fill="url(#rHatch)" stroke="#71717a"' : kind === 'fantasy' ? `fill="url(#rFant)" stroke="${color}"` : `fill="${color}" fill-opacity="${v === 1 ? 0.9 : 0.6}" stroke="#0b0b10"`;
        const halves = split ? splitWedges(r, ang, half, roles) : null;
        if (halves) {
          const halfSvg = h => !h.on
            ? `<path d="${h.d}" fill="none" stroke="#71717a" stroke-width="1" stroke-dasharray="2 3" data-half="${h.side}" data-on="0"/>`
            : h.side === 'active' ? `<path d="${h.d}" ${fill} stroke-width="1" data-half="active" data-on="1"/>`
              : `<path d="${h.d}" ${fill} stroke-width="1" data-half="receptive" data-on="1"/><path d="${h.d}" fill="url(#rDots)" pointer-events="none"/>`;
          spokes.push(`<g data-radar-id="${id}" data-kind="${kind}" data-split="1"${sel} onclick="app.betaSelectNode('${k.id}')" class="cursor-pointer"><title>${esc(title)}</title>${halves.map(halfSvg).join('')}</g>`);
        } else {
          spokes.push(`<path d="M0 0 L${pt(r, ang - half)} L${pt(r, ang + half)} Z" ${fill} stroke-width="1" data-radar-id="${id}" data-kind="${kind}"${sel}
            onclick="app.betaSelectNode('${k.id}')" class="cursor-pointer"><title>${esc(title)}</title></path>`);
        }
      } else if (v === 0) {
        spokes.push(`<path d="M${pt(R0 + 7, ang)} L${pt(R0, ang + 0.02)} L${pt(R0 - 7, ang)} L${pt(R0, ang - 0.02)} Z" fill="none" stroke="#e4e4e7" stroke-width="1.4"
          data-radar-id="${id}" data-kind="unsure"${sel} onclick="app.betaSelectNode('${k.id}')" class="cursor-pointer"><title>${esc(title)}</title></path>`);
      }
      const size = areaMode ? (items.length > 14 ? 20 : 26) : items.length > 70 ? 8.5 : items.length > 40 ? 10 : 13;
      labels.push(radialLabel(label, ang, R + 24, { size, max: areaMode ? 18 : 30, wrap: areaMode, fill: v === null ? '#71717a' : '#e4e4e7', weight: v === 1 ? 700 : 500 }));
      if (lastD && lastD.id !== d.id) { bands.push({ d: lastD, a0: bandStart, a1: -Math.PI / 2 + step * i }); bandStart = -Math.PI / 2 + step * i; }
      lastD = d;
    });
    bands.push({ d: lastD, a0: bandStart, a1: Math.PI * 1.5 });
    const colorOf = id => DOMAIN_COLORS[id] || '#a855f7';
    const bandSvg = bands.map(b => `<path d="${arc(R + 6, R + 14, b.a0, b.a1)}" fill-rule="evenodd" fill="${colorOf(b.d.id)}"><title>${esc(b.d.label)}</title></path>`).join('');
    const legend = [...new Map(bands.map(b => [b.d.id, b.d])).values()].map(d => `<span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-sm" style="background:${colorOf(d.id)}"></span>${esc(d.label)}</span>`).join('');
    const splitLegend = split ? `<div id="betaRadarSplitLegend" class="flex flex-wrap items-center justify-center gap-3 text-[11px] text-zinc-300">
        <span class="flex items-start gap-1.5 max-w-xl"><svg class="shrink-0" width="34" height="18" viewBox="-2 -17 34 18" aria-hidden="true"><path d="M0 0 L14 -15 L16 -15 L16 0 Z" fill="#a855f7"/><path d="M16 0 L16 -15 L18 -15 L32 0 Z" fill="#a855f7" fill-opacity="0.85"/><path d="M16 0 L16 -15 L18 -15 L32 0 Z" fill="url(#lgDots)"/><defs><pattern id="lgDots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.9" fill="#0b0b10"/></pattern></defs></svg>
          <span>Split spokes: <strong class="text-zinc-100">solid half</strong> = giving or watching · <strong class="text-zinc-100">dotted half</strong> = receiving or being watched · dashed outline = that side not picked</span></span>
        <span class="text-zinc-500">${fromChecklist ? 'Items with no role picked' : 'Concepts with no side picked'} keep a whole spoke. Both halves always have the same length.</span></div>` : '';
    const list = areaMode ? `<ul id="betaRadarList" class="max-w-xl mx-auto space-y-1 text-xs" aria-label="${esc(`Items in ${area.label}`)}">${items.map(({ label, k, detail }) =>
      `<li><button type="button" onclick="app.betaSelectNode('${k.id}')" class="w-full flex justify-between gap-2 text-left px-2 py-1.5 rounded-lg bg-black/40 border border-white/[0.06] min-h-[40px]">
        <span class="text-zinc-100">${esc(label)}</span><span class="text-purple-200 text-right shrink-0">${esc(detail)}</span></button></li>`).join('')}</ul>` : '';
    const vb = areaMode ? 'viewBox="-460 -460 920 920"' : 'viewBox="-520 -520 1040 1040"';
    return `<div class="p-2 sm:p-4 space-y-2">
      ${this.renderBetaExportPanel('radar')}
      ${sourceSwitch}
      ${areaNav}
      <svg id="betaRadar" ${vb} data-area="${area ? area.id : ''}" data-source="${source}" class="block w-full max-w-[780px] mx-auto h-auto" role="img" aria-label="${esc(`Radargram of your ${fromChecklist ? 'checklist answers' : 'questionnaire answers'}${area ? ` in ${area.label}` : ''}: one spoke per ${fromChecklist ? 'item' : 'concept'}, longer for Yes, medium for Maybe, inward for No${split ? '; spokes split into giving and receiving halves' : ''}`)}">
        <defs>
          <pattern id="rHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#1c1c24"/><line x1="0" y1="0" x2="0" y2="6" stroke="#71717a" stroke-width="2"/></pattern>
          <pattern id="rFant" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="6" height="6" fill="#4c1d95"/><line x1="0" y1="0" x2="0" y2="6" stroke="#c4b5fd" stroke-width="2"/></pattern>
          <pattern id="rDots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.4" fill="#0b0b10" fill-opacity="0.85"/></pattern>
        </defs>
        <circle r="${R + 16}" fill="#0b0b10"/>
        <circle r="${R}" fill="none" stroke="#ffffff" stroke-opacity="0.18"/>
        <circle r="${RMAYBE}" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-dasharray="4 4"/>
        <circle r="${R0}" fill="none" stroke="#ffffff" stroke-opacity="0.4" stroke-width="1.5"/>
        <circle r="${RNO}" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-dasharray="2 4"/>
        ${guides.join('')}${bandSvg}${spokes.join('')}
        <circle r="10" fill="#000" pointer-events="none"/>
        ${[['Yes', R], ['Maybe', RMAYBE], ['—', R0], ['No', RNO]].map(([t, r]) => `<text x="5" y="${(-r + 13).toFixed(0)}" font-size="${areaMode ? 16 : 11}" fill="#c4b5fd" font-family="Inter, sans-serif" pointer-events="none">${t}</text>`).join('')}
        ${labels.join('')}
      </svg>
      ${controls}
      ${splitLegend}
      ${list}
      ${areaMode ? '' : `<div class="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-zinc-300">${legend}</div>`}
      <p class="text-[11px] text-zinc-500 text-center max-w-2xl mx-auto">${fromChecklist
        ? 'One spoke per checklist item, in checklist order. Yes reaches the outer ring, Maybe and Fantasy only (striped violet) the middle, No points inward (hatched), Don\'t know shows as a small diamond.'
        : 'One spoke per concept, from your questionnaire. Love it and Yes reach the outer ring; Want to try and Maybe the middle; fantasy only is striped violet; not for me points inward; not sure or skipped is a small diamond.'} Nothing is added up or scored, and hard limits never appear.</p>
    </div>`;
  },

  betaRadarArea(id) {
    this.betaMap.radarArea = id === '__all' || this.betaContent.domainById[id] ? id : null;
    this.renderBeta();
  }
};
