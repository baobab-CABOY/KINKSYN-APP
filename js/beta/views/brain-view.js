// 3D brain view markup + its buttons. Engine (projection, drag/zoom, spin): ../brain3d.js.
// Reads `this.beta` only, through betaGraphModel() (same filters, "Show" slider and areas-first as the 2D graph).
import { compute3DLayout } from '../model.js';
import { renderNodeSvg, SVG_DEFS } from '../map-svg.js';
import { defaultRotation } from '../brain3d.js';
import { EDGE } from '../intensity.js';

export const betaBrainView = {
  renderBeta3D() {
    this.beta3dLayout = this.beta3dLayout || compute3DLayout(this.betaContent);
    const { model, visible, matches, hidden, warm, hubW } = this.betaGraphModel();
    const sel = this.betaMap.selected;
    const stateById = this.betaContent.stateById;
    const rot = this.betaMap.rot || defaultRotation();
    const byId = Object.fromEntries(model.nodes.map(n => [n.id, n]));
    const edges = model.edges.filter(e => visible.has(e.source) && visible.has(e.target)).map(e => {
      const hi = sel && (e.source === sel || e.target === sel);
      const k = byId[e.source];
      const w = Math.min(warm[e.source] || 0, e.type === 'related_to' ? warm[e.target] || 0 : 9);
      const st = k.answer_status === 'answered' ? EDGE[w] : { op: 0.06, w: 1 };
      const color = e.type === 'belongs_to' && w >= 2 ? byId[e.target].color : '#ffffff';
      // data-op = base strength (by the person's own words); brain3d.js multiplies it by depth.
      return `<line data-s="${e.source}" data-t="${e.target}" data-op="${st.op}" ${hi ? 'data-hi="1" stroke-opacity="0.85"' : ''}
        stroke="${hi ? '#e9d5ff' : color}" stroke-width="${(hi ? Math.max(1.6, st.w) : st.w).toFixed(1)}"/>`;
    }).join('');
    const nodes = model.nodes.filter(n => visible.has(n.id)).map(n =>
      renderNodeSvg(n, { x: 0, y: 0 }, { selected: sel === n.id, dimmed: matches && !matches.has(n.id), collapsed: hidden[n.id] > 0, stateById,
        warmth: n.type === 'domain' ? hubW[n.id] : warm[n.id] })).join('');
    return `${this.renderBetaGraphControls()}<div class="relative">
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
  }
};
