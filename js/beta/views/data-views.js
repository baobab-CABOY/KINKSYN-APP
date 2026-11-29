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
  renderBetaGrid() {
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
