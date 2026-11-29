// Extra ways to view the beta data: 3D brain, Wheel, Grid, Reference.
// All read `this.beta` only (plus content). Private boundaries / checklist limits are never read here.
import { esc, button } from './ui-kit.js';
import { compute3DLayout } from '../model.js';
import { renderNodeSvg, SVG_DEFS, legendIcon } from '../map-svg.js';
import { checklistSummary } from '../store.js';
import { defaultRotation } from '../brain3d.js';

// 'tried_before' describes experience, not interest, so it never counts as interest on its own.
export { wheelKind } from './wheel-radar.js';

export const betaDataViews = {
  // ---- 3D brain ------------------------------------------------------------
  renderBeta3D() {
    this.beta3dLayout = this.beta3dLayout || compute3DLayout(this.betaContent);
    const { model, visible, matches } = this.betaMapModel();
    const sel = this.betaMap.selected;
    const stateById = this.betaContent.stateById;
    const rot = this.betaMap.rot || defaultRotation();
    const edges = model.edges.filter(e => visible.has(e.source) && visible.has(e.target)).map(e => {
      const hi = sel && (e.source === sel || e.target === sel);
      return `<line data-s="${e.source}" data-t="${e.target}" ${hi ? 'data-hi="1" stroke-opacity="0.75"' : ''} stroke="${hi ? '#e9d5ff' : '#ffffff'}" stroke-width="1.1"/>`;
    }).join('');
    const nodes = model.nodes.filter(n => visible.has(n.id)).map(n =>
      renderNodeSvg(n, { x: 0, y: 0 }, { selected: sel === n.id, dimmed: matches && !matches.has(n.id), collapsed: false, stateById })).join('');
    return `<div class="relative">
      <svg id="beta3dSvg" tabindex="0" role="group" aria-label="3D map. Drag or use arrow keys to rotate, wheel or pinch to zoom. Tab moves between nodes, Enter opens one."
        class="block w-full h-[min(62vh,120vw)] min-h-[320px] lg:h-[70vh] touch-none select-none bg-[radial-gradient(ellipse_at_center,#171226_0%,#09090e_70%)] focus:outline-none">
        ${SVG_DEFS}
        <g id="b3dShell" fill="none" stroke="#a78bfa" stroke-opacity="0.13" stroke-width="1">${'<path/>'.repeat(5)}</g>
        <g id="b3dEdges">${edges}</g>
        <g id="b3dNodes">${nodes}</g>
      </svg>
      <div class="absolute bottom-2 right-2 flex gap-1">
        <button type="button" onclick="app.betaBrain('auto')" aria-pressed="${rot.auto}" class="min-h-[40px] px-3 rounded-xl glass-panel border ${rot.auto ? 'border-purple-400/60 text-white' : 'border-white/15 text-zinc-300'} text-xs font-mono">${rot.auto ? 'Spinning' : 'Spin'}</button>
        ${[['in', '+', 'Zoom in'], ['out', '−', 'Zoom out'], ['reset', 'Reset', 'Reset view']].map(([a, t, l]) => `<button type="button" aria-label="${l}" onclick="app.betaBrain('${a}')" class="min-w-[40px] min-h-[40px] px-2 rounded-xl glass-panel border border-white/15 text-sm text-zinc-100">${t}</button>`).join('')}
      </div>
      <p class="absolute top-2 left-3 text-[10px] font-mono text-zinc-500 pointer-events-none">Drag to turn · pinch / scroll to zoom · a visual metaphor, not anatomy</p>
    </div>`;
  },

  betaBrain(action) {
    const rot = (this.betaMap.rot = this.betaMap.rot || defaultRotation());
    if (action === 'auto') rot.auto = !rot.auto;
    if (action === 'in') rot.zoom = Math.min(4, (rot.zoom || 1) * 1.2);
    if (action === 'out') rot.zoom = Math.max(0.15, (rot.zoom || 1) / 1.2);
    if (action === 'reset') this.betaMap.rot = { ...defaultRotation(), auto: rot.auto };
    if (action === 'auto' || action === 'reset') this.renderBeta();
    else this.beta3dKick?.(); // idle loop: redraw once for zoom changes
  },

  // ---- Grid ----------------------------------------------------------------
  // betaMap.gridSource: 'answers' (default, one row per concept) | 'checklist' (one row per act).
  betaGridSourceSwitch(source) {
    return `<div class="flex items-center gap-2 mb-2" role="group" aria-label="Grid source"><div class="flex rounded-xl border border-white/10 overflow-hidden">
      ${[['answers', 'From my answers'], ['checklist', 'From the checklist']].map(([id, l]) => `<button type="button" id="betaGridSrc-${id}" onclick="app.betaMap.gridSource='${id}'; app.renderBeta()" aria-pressed="${source === id}"
        class="min-h-[38px] px-3 text-xs font-mono ${source === id ? 'bg-purple-500/30 text-white' : 'bg-black/40 text-zinc-400'}">${l}</button>`).join('')}</div></div>`;
  },

  renderBetaGrid() {
    if (this.betaMap.gridSource === 'checklist') return this.renderBetaChecklistGrid();
    const c = this.betaContent;
    const { model, visible, matches } = this.betaMapModel();
    const byId = Object.fromEntries(model.nodes.map(n => [n.id, n]));
    const sum = checklistSummary(c, this.beta);
    const states = c.relationship_state_options;
    const rows = c.domains.filter(d => visible.has(d.id)).map(d => {
      const ks = (c.conceptsByPrimaryDomain[d.id] || []).filter(k => visible.has(k.id) && (!matches || matches.has(k.id)));
      if (!ks.length) return '';
      return `<tr><th colspan="${states.length + 3}" class="sticky left-0 text-left text-xs font-semibold text-teal-200 bg-[#0e0e14] pt-3 pb-1 px-2">${esc(d.label)}</th></tr>` + ks.map(k => {
        const n = byId[k.id];
        const s = sum[k.id];
        return `<tr data-grid-id="${k.id}" class="border-t border-white/[0.05] hover:bg-white/[0.03] cursor-pointer" onclick="app.betaSelectNode('${k.id}')">
          <th scope="row" class="sticky left-0 bg-[#0e0e14] text-left font-normal text-xs text-zinc-100 px-2 py-1.5 min-w-[150px] max-w-[200px]">${esc(k.label)}</th>
          ${states.map(st => `<td class="text-center">${n.relationship_states.includes(st.id) ? `<span class="inline-block w-2.5 h-2.5 rounded-full bg-purple-300" aria-label="${esc(st.label)}" title="${esc(st.label)}"></span>` : ''}</td>`).join('')}
          <td class="text-[11px] text-zinc-300 px-2 whitespace-nowrap">${n.action_directions.map(x => esc(c.directionById[x]?.label || x)).join(', ')}</td>
          <td class="text-[11px] text-zinc-400 px-2 whitespace-nowrap">${s.total ? `${s.answered}/${s.total} answered${[['appealing', 'some yes'], ['curious', 'some maybe'], ['fantasy_only', 'some fantasy'], ['not_interested', 'some no']].filter(([k]) => s.byInterest[k]).map(([, l]) => ` · ${l}`).join('')}` : '—'}</td>
        </tr>`;
      }).join('');
    }).join('');
    return `<div class="p-2 sm:p-3">
      ${this.betaGridSourceSwitch('answers')}
      <p class="text-[11px] text-zinc-500 mb-2">Each dot is an answer you chose. Columns have no order or weight. Scroll sideways on small screens.</p>
      <div class="overflow-x-auto max-h-[70vh] overflow-y-auto">
        <table id="betaGrid" class="text-left border-collapse">
          <thead><tr class="align-bottom">
            <th class="sticky left-0 top-0 bg-[#0e0e14] z-10 text-[11px] text-zinc-400 px-2 py-1">Concept</th>
            ${states.map(st => `<th scope="col" class="sticky top-0 bg-[#0e0e14] px-0.5"><div class="flex flex-col items-center gap-0.5" title="${esc(st.label)}">${legendIcon(st.id)}<span class="text-[9px] text-zinc-400 [writing-mode:vertical-rl] rotate-180 h-20">${esc(st.label)}</span></div></th>`).join('')}
            <th class="sticky top-0 bg-[#0e0e14] text-[11px] text-zinc-400 px-2">Participating</th>
            <th class="sticky top-0 bg-[#0e0e14] text-[11px] text-zinc-400 px-2">Checklist</th>
          </tr></thead>
          <tbody>${rows || `<tr><td class="text-xs text-zinc-500 p-3">No concepts match the current filters.</td></tr>`}</tbody>
        </table>
      </div>
    </div>`;
  },

  // Checklist grid: one row per act, dots for Yes / Maybe / … , side and experience. Hard limits are never read.
  renderBetaChecklistGrid() {
    const c = this.betaContent;
    const cl = c.checklist;
    const m = this.betaMap;
    const domains = m.domains ? new Set(m.domains) : null;
    const q = (m.search || '').trim().toLowerCase();
    const showAll = m.radarAll === true;
    const colorOf = { appealing: 'bg-emerald-300', curious: 'bg-sky-300', fantasy_only: 'bg-violet-300', not_interested: 'bg-zinc-500', unfamiliar: 'bg-amber-200', prefer_not_to_answer: 'bg-zinc-300' };
    const cols = cl.interest_options.length + cl.role_options.length + cl.experience_options.length;
    let shown = 0;
    const rows = c.domains.filter(d => !domains || domains.has(d.id)).map(d => {
      const its = (c.conceptsByPrimaryDomain[d.id] || []).flatMap(k => (c.checklistByConcept[k.id] || []).map(it => ({ it, k })))
        .filter(({ it }) => (!q || it.label.toLowerCase().includes(q)) && (showAll || this.beta.checklist[it.id]));
      if (!its.length) return '';
      shown += its.length;
      const dot = (on, cls, label) => `<td class="text-center">${on ? `<span class="inline-block w-2.5 h-2.5 rounded-full ${cls}" aria-label="${esc(label)}" title="${esc(label)}"></span>` : ''}</td>`;
      return `<tr><th colspan="${cols + 1}" class="sticky left-0 text-left text-xs font-semibold text-teal-200 bg-[#0e0e14] pt-3 pb-1 px-2">${esc(d.label)}</th></tr>` + its.map(({ it, k }) => {
        const a = this.beta.checklist[it.id] || {};
        return `<tr data-grid-id="${it.id}" class="border-t border-white/[0.05] hover:bg-white/[0.03] cursor-pointer" onclick="app.betaSelectNode('${k.id}')">
          <th scope="row" class="sticky left-0 bg-[#0e0e14] text-left font-normal text-xs ${a.interest ? 'text-zinc-100' : 'text-zinc-500'} px-2 py-1.5 min-w-[170px] max-w-[240px]">${esc(it.label)}</th>
          ${cl.interest_options.map(o => dot(a.interest === o.id, colorOf[o.id] || 'bg-purple-300', o.label)).join('')}
          ${cl.role_options.map(o => dot((a.roles || []).includes(o.id), 'bg-purple-300', o.label)).join('')}
          ${cl.experience_options.map(o => dot(a.experience === o.id, 'bg-teal-300', o.label)).join('')}
        </tr>`;
      }).join('');
    }).join('');
    const head = (opts, group) => opts.map(o => `<th scope="col" class="sticky top-0 bg-[#0e0e14] px-1 align-bottom"><span class="block text-[10px] text-zinc-400 [writing-mode:vertical-rl] rotate-180 h-24" title="${esc(`${group}: ${o.label}`)}">${esc(o.label)}</span></th>`).join('');
    return `<div class="p-2 sm:p-3">
      ${this.betaGridSourceSwitch('checklist')}
      <div class="flex flex-wrap items-center gap-3 mb-2 text-[11px] text-zinc-500">
        <span>One row per act from the checklist${showAll ? '' : ` (answered only — ${shown})`}. Hard limits are never shown here.</span>
        <label class="flex items-center gap-1.5 text-zinc-300"><input type="checkbox" class="w-4 h-4 accent-purple-500" ${showAll ? 'checked' : ''} onchange="app.betaMap.radarAll=this.checked; app.renderBeta()"/>Show unanswered items</label>
      </div>
      <div class="overflow-x-auto max-h-[70vh] overflow-y-auto">
        <table id="betaChecklistGrid" class="text-left border-collapse">
          <thead>
            <tr><th class="sticky left-0 top-0 bg-[#0e0e14] z-10"></th>
              <th colspan="${cl.interest_options.length}" class="text-[10px] font-mono uppercase tracking-wider text-zinc-400 border-b border-white/10">Interest</th>
              <th colspan="${cl.role_options.length}" class="text-[10px] font-mono uppercase tracking-wider text-zinc-400 border-b border-white/10">Side</th>
              <th colspan="${cl.experience_options.length}" class="text-[10px] font-mono uppercase tracking-wider text-zinc-400 border-b border-white/10">Experience</th></tr>
            <tr class="align-bottom"><th class="sticky left-0 top-0 bg-[#0e0e14] z-10 text-[11px] text-zinc-400 px-2 py-1">Act</th>
              ${head(cl.interest_options, 'Interest')}${head(cl.role_options, 'Side')}${head(cl.experience_options, 'Experience')}</tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="${cols + 1}" class="text-xs text-zinc-500 p-3">No checklist answers yet${q || domains ? ' for these filters' : ''}. <button type="button" class="underline text-purple-300" onclick="app.betaGo('checklist')">Open the checklist</button></td></tr>`}</tbody>
        </table>
      </div>
    </div>`;
  },

  // ---- Reference (glossary) ------------------------------------------------
  renderBetaReference() {
    const c = this.betaContent;
    const q = (this.betaMap.search || '').trim().toLowerCase();
    const hit = (...t) => !q || t.some(x => (x || '').toLowerCase().includes(q));
    const risk = c.checklist?.risk_levels || {};
    const html = c.domains.map(d => {
      const ks = (c.conceptsByPrimaryDomain[d.id] || []).filter(k => hit(d.label, k.label, k.description, ...(c.checklistByConcept[k.id] || []).map(i => i.label)));
      if (!ks.length && !hit(d.label, d.description)) return '';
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
        <p class="text-[11px] text-zinc-500 max-w-xl">Reference of every area, concept and checklist item in this beta (draft definitions). ▲ needs care · ▲▲ higher risk — learn from experienced educators first.</p>
        ${button('Print', 'window.print()', 'ghost')}
      </div>
      ${html || '<p class="text-xs text-zinc-500">Nothing matches your search.</p>'}
    </div>`;
  }
};
