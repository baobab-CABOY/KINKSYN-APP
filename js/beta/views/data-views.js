// Extra ways to view the beta data: 3D brain, Wheel, Grid, Reference.
// All read `this.beta` only (plus content). Private boundaries / checklist limits are never read here.
import { esc, button } from './ui-kit.js';
import { compute3DLayout } from '../model.js';
import { renderNodeSvg, SVG_DEFS, legendIcon } from '../map-svg.js';
import { checklistSummary } from '../store.js';
import { defaultRotation } from '../brain3d.js';

// 'tried_before' describes experience, not interest, so it never counts as interest on its own.
const INTEREST_STATES = ['appealing', 'want_to_explore', 'enjoy_or_would_choose_again', 'currently_practice', 'curious', 'fantasy_only', 'open_under_conditions'];

// Wheel groups answers into four non-ordered kinds (exact answers are in the detail panel).
export function wheelKind(states) {
  if (!states || !states.length) return 'none';
  if (states.some(s => INTEREST_STATES.includes(s))) return 'interest';
  if (states.includes('not_interested')) return 'no';
  return 'unsure';
}

const arc = (r0, r1, a0, a1) => {
  const p = (r, a) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r1, a0)} A${r1} ${r1} 0 ${large} 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 ${large} 0 ${p(r0, a0)} Z`;
};

const kindStyle = (kind, color) => ({
  interest: `fill="${color}" fill-opacity="0.78" stroke="#0b0b10" stroke-width="1"`,
  no: `fill="url(#wheelHatch)" stroke="#71717a" stroke-width="1"`,
  unsure: `fill="#17171f" stroke="#d4d4d8" stroke-width="1.2" stroke-dasharray="2 2"`,
  none: `fill="#1c1c24" stroke="#0b0b10" stroke-width="1"`
}[kind]);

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
  },

  // ---- Wheel ---------------------------------------------------------------
  renderBetaWheel() {
    const c = this.betaContent;
    const { model, matches } = this.betaMapModel();
    const byId = Object.fromEntries(model.nodes.map(n => [n.id, n]));
    const withChecklist = this.betaMap.wheelChecklist !== false;
    const groups = c.domains.map(d => ({ d, concepts: c.conceptsByPrimaryDomain[d.id] || [] })).filter(g => g.concepts.length);
    const total = groups.reduce((s, g) => s + g.concepts.length, 0);
    const step = (Math.PI * 2) / total;
    const gap = 0.004;
    let a = -Math.PI / 2;
    const out = [];
    const labels = [];
    const R = { d0: 70, d1: 150, c0: 154, c1: 290, k0: 294, k1: 340 };
    groups.forEach(({ d, concepts }) => {
      const a0 = a, a1 = a + step * concepts.length;
      const dn = byId[d.id];
      const dim = matches && !matches.has(d.id);
      out.push(`<path d="${arc(R.d0, R.d1, a0 + gap, a1 - gap)}" ${kindStyle(wheelKind(dn.relationship_states), dn.color)} opacity="${dim ? 0.25 : 1}"
        data-wheel-id="${d.id}" role="button" tabindex="0" aria-label="${esc(`Area ${d.label}`)}" onclick="app.betaSelectNode('${d.id}')"
        onkeydown="if(event.key==='Enter'){app.betaSelectNode('${d.id}')}" class="cursor-pointer"><title>${esc(d.label)}</title></path>`);
      const mid = (a0 + a1) / 2;
      labels.push(this.wheelLabel(d.label, mid, (R.d0 + R.d1) / 2, 18, 9.5, '#f4f4f5', 600));
      concepts.forEach((k, i) => {
        const ka0 = a0 + step * i, ka1 = ka0 + step;
        const n = byId[k.id];
        const dimK = matches && !matches.has(k.id);
        out.push(`<path d="${arc(R.c0, R.c1, ka0 + gap, ka1 - gap)}" ${kindStyle(wheelKind(n.relationship_states), n.color)} opacity="${dimK ? 0.25 : 1}"
          data-wheel-id="${k.id}" data-kind="${wheelKind(n.relationship_states)}" role="button" tabindex="0"
          aria-label="${esc(`${k.label}: ${n.relationship_states.map(s => c.stateById[s]?.label).join(', ') || 'not answered'}`)}"
          onclick="app.betaSelectNode('${k.id}')" onkeydown="if(event.key==='Enter'){app.betaSelectNode('${k.id}')}" class="cursor-pointer"><title>${esc(k.label)}</title></path>`);
        labels.push(this.wheelLabel(k.label, (ka0 + ka1) / 2, R.c0 + 8, 22, 8.5, n.answer_status === 'answered' ? '#ffffff' : '#a1a1aa', 400, 'start'));
        if (withChecklist) {
          const items = c.checklistByConcept[k.id] || [];
          const istep = step / Math.max(items.length, 1);
          items.forEach((it, j) => {
            const ans = this.beta.checklist[it.id];
            const kind = wheelKind(ans?.interest ? [ans.interest] : []);
            out.push(`<path d="${arc(R.k0, R.k1, ka0 + istep * j + gap / 2, ka0 + istep * (j + 1) - gap / 2)}" ${kindStyle(kind, n.color)}
              data-check-id="${it.id}" data-kind="${kind}" onclick="app.betaSelectNode('${k.id}')" class="cursor-pointer"><title>${esc(it.label)}</title></path>`);
          });
        }
      });
      a = a1;
    });
    const size = withChecklist ? 700 : 610;
    return `<div class="p-2 sm:p-4">
      <svg id="betaWheel" viewBox="${-size / 2} ${-size / 2} ${size} ${size}" class="block w-full max-w-[720px] mx-auto h-auto" role="group" aria-label="Wheel of areas and concepts">
        <defs><pattern id="wheelHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#1c1c24"/><line x1="0" y1="0" x2="0" y2="6" stroke="#71717a" stroke-width="2"/></pattern></defs>
        ${out.join('')}${labels.join('')}
        <text text-anchor="middle" y="-4" font-size="13" font-weight="600" fill="#e9d5ff" font-family="Inter, sans-serif">Your wheel</text>
        <text text-anchor="middle" y="13" font-size="9" fill="#a1a1aa" font-family="Inter, sans-serif">inner: areas · middle: concepts</text>
        ${withChecklist ? '<text text-anchor="middle" y="26" font-size="9" fill="#a1a1aa" font-family="Inter, sans-serif">outer: checklist items</text>' : ''}
      </svg>
      <div class="flex flex-wrap items-center justify-center gap-3 mt-2 text-[11px] text-zinc-300">
        ${[['interest', 'Some interest or curiosity'], ['no', 'Not interested'], ['unsure', 'Other (unsure, unfamiliar, tried, private)'], ['none', 'Not answered']].map(([k, l]) =>
          `<span class="flex items-center gap-1.5"><svg width="18" height="14" aria-hidden="true"><defs><pattern id="lh-${k}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#1c1c24"/><line x1="0" y1="0" x2="0" y2="6" stroke="#71717a" stroke-width="2"/></pattern></defs><rect x="1" y="1" width="16" height="12" rx="2" ${kindStyle(k, '#c084fc').replace('url(#wheelHatch)', `url(#lh-${k})`)}/></svg>${l}</span>`).join('')}
        <label class="flex items-center gap-1.5"><input type="checkbox" class="w-4 h-4 accent-purple-500" ${withChecklist ? 'checked' : ''} onchange="app.betaMap.wheelChecklist=this.checked; app.renderBeta()"/>Checklist ring</label>
      </div>
      <p class="text-[11px] text-zinc-500 text-center mt-1">The wheel groups answers into four kinds, with no order between them. Tap a segment for the exact answers. Hard limits never appear here.</p>
    </div>`;
  },

  wheelLabel(text, angle, r, max, size, fill, weight, anchor = 'middle') {
    let deg = (angle * 180) / Math.PI;
    const flip = deg > 90 && deg < 270 || deg < -90;
    const t = text.length > max ? `${text.slice(0, max - 1)}…` : text;
    const x = Math.cos(angle) * r, y = Math.sin(angle) * r;
    if (flip) deg += 180;
    const anc = anchor === 'start' ? (flip ? 'end' : 'start') : 'middle';
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${deg.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" text-anchor="${anc}" dominant-baseline="middle"
      font-size="${size}" font-weight="${weight}" fill="${fill}" font-family="Inter, sans-serif" pointer-events="none">${esc(t)}</text>`;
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
          <td class="text-[11px] text-zinc-400 px-2 whitespace-nowrap">${s.total ? `${s.answered}/${s.total}${s.byInterest.appealing ? ` · ${s.byInterest.appealing} yes` : ''}${s.byInterest.curious ? ` · ${s.byInterest.curious} maybe` : ''}${s.byInterest.not_interested ? ` · ${s.byInterest.not_interested} no` : ''}` : '—'}</td>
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
