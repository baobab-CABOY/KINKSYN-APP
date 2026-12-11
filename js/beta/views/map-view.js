// Neural Node Map page: toolbar, filters, SVG graph or accessible list, detail panel, legend.
// Reads ONLY `this.beta` (via buildBetaGraphModel) — never betaPrivate.
import { esc, chip, button } from './ui-kit.js';
import { buildBetaGraphModel, visibleNodeIds, searchMatches, computeLayout } from '../model.js';
import { renderNodeSvg, renderRadialEdgesSvg, radialBackdrop, radialCore, SVG_DEFS } from '../map-svg.js';
import { betaMapDetailView } from './map-detail.js';
import { fitView, zoomAt, applyView } from '../map-controller.js';
import { graphVisible, hubWarmth, WARMTH_STEPS, MAX_WARMTH } from '../intensity.js';
import { betaMapActions } from './map-actions.js';
import { betaBrainView } from './brain-view.js';

export const BETA_VIEW_MODES = [['graph', '2D graph'], ['brain', '3D brain'], ['tree', 'Tree'], ['wheel', 'Wheel'], ['radar', 'Radar'], ['grid', 'Grid'], ['list', 'List'], ['reference', 'Reference']];

export const betaMapView = {
  ...betaMapDetailView,
  ...betaMapActions,
  ...betaBrainView,

  betaMapModel() {
    this.betaLayout = this.betaLayout || computeLayout(this.betaContent);
    const model = buildBetaGraphModel(this.betaContent, this.beta);
    const m = this.betaMap;
    const visible = visibleNodeIds(model, {
      domains: m.domains ? new Set(m.domains) : null,
      states: m.states ? new Set(m.states) : null,
      showUnanswered: m.showUnanswered,
      collapsed: new Set(m.collapsed)
    });
    return { model, visible, matches: searchMatches(model, m.search) };
  },

  // 2D graph + 3D brain only: ordinary filters, then the "Show" slider and areas-first (intensity.js).
  betaGraphModel() {
    const base = this.betaMapModel();
    // A search opens the areas of its matches, so a hit is never hidden inside a closed area.
    const open = new Set(this.betaMap.expanded || []);
    if (base.matches) base.model.nodes.forEach(n => { if (n.type === 'concept' && base.matches.has(n.id)) n.domain_ids.forEach(d => open.add(d)); });
    const g = graphVisible(base.model, base.visible, { ...this.betaMap, expanded: [...open] });
    this.betaGraphHub = g.hubMode;
    const min = this.betaMap.minWarmth || 0;
    const passing = new Set([...base.visible].filter(id => (g.warm[id] || 0) >= min)); // incl. folded-away branches
    return { ...base, visible: g.ids, hubMode: g.hubMode, hidden: g.hidden, warm: g.warm, hubW: hubWarmth(base.model, g.warm, passing) };
  },

  betaGraphHint(g) {
    const m = this.betaMap;
    const shown = g.model.nodes.filter(n => n.type === 'concept' && g.visible.has(n.id)).length;
    if (!g.visible.size || (!shown && !g.hubMode)) return 'Nothing at this level yet — slide left to see more.';
    if (g.hubMode) return (m.expanded || []).length ? 'Tap an open area again to close it.' : 'Tap an area to open its branches. Brighter = warmer answers inside.';
    return m.allBranches ? 'All branches shown.' : 'Only a few branches at this level, so all are shown.';
  },

  // Slider + areas-first toggle, shared by the 2D graph and the 3D brain. Words only, never a number.
  renderBetaGraphControls() {
    const m = this.betaMap;
    const v = m.minWarmth || 0;
    const g = this.betaGraphModel();
    const live = m.mode === 'graph';
    return `<div id="betaGraphControls" class="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-2 border-b border-white/10 bg-black/40">
      <label class="flex items-center gap-2 flex-1 min-w-[220px]"><span class="text-[11px] font-mono text-zinc-400 shrink-0">Show</span>
        <input id="betaWarmth" type="range" min="0" max="${MAX_WARMTH}" step="1" value="${v}" aria-valuetext="${esc(WARMTH_STEPS[v].label)}"
          ${live ? 'oninput="app.betaMapWarmth(this.value, true)"' : ''} onchange="app.betaMapWarmth(this.value)"
          class="beta-range flex-1 min-w-[110px]" aria-describedby="betaWarmthLabel" />
        <span id="betaWarmthLabel" class="text-[11px] text-purple-100 shrink-0 w-[118px]">${esc(WARMTH_STEPS[v].label)}</span></label>
      <button type="button" onclick="app.betaMapAllBranches()" aria-pressed="${Boolean(m.allBranches)}"
        class="min-h-[36px] px-2.5 rounded-lg border ${m.allBranches ? 'border-purple-400/60 text-white bg-purple-500/20' : 'border-white/15 text-zinc-300 bg-black/40'} text-[11px] font-mono">${m.allBranches ? 'All branches' : 'Areas first'}</button>
      <p id="betaGraphHint" class="basis-full text-[10px] text-zinc-500">${esc(this.betaGraphHint(g))}</p>
    </div>`;
  },

  renderBetaMap() {
    const m = this.betaMap;
    if (!m.initialized) {
      // Start with the areas picked in Snapshot SNAP_04 (view-only filter; "All areas" resets it).
      const picked = this.beta.snapshot.answers.SNAP_04?.values || [];
      if (picked.length && !m.domains) m.domains = [...picked];
      m.initialized = true;
    }
    // Checklist answers count too (review #18): a checklist-only user is not "nothing answered".
    const conceptAnswers = Object.keys(this.beta.responses).length + Object.keys(this.beta.domainResponses).length;
    const answered = conceptAnswers + Object.keys(this.beta.checklist || {}).length;
    return `
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <div class="font-mono text-[10px] uppercase tracking-widest text-teal-300">Neural Node Map · beta</div>
          <h2 class="text-lg sm:text-xl font-semibold text-white">Your answers, eight ways to look at them</h2>
          <p class="text-[11px] sm:text-xs text-zinc-400 max-w-2xl">A curated map of 11 areas and 36 concepts — a visual metaphor, not a brain model or a score. Lines show which area a concept belongs to; on the 2D graph and 3D brain, brighter and thicker = warmer words you picked (never a score). Grey = not answered.</p>
        </div>
        ${!answered ? `<div id="betaMapEmpty" class="text-xs text-amber-200/90">Nothing answered yet — <button type="button" class="underline" onclick="app.betaGo('snapshot')">start the Snapshot</button> or <button type="button" class="underline" onclick="app.betaGo('checklist')">open the checklist</button></div>`
          : !conceptAnswers && ['graph', 'brain', 'wheel', 'grid', 'list'].includes(m.mode) ? `<div id="betaMapHint" class="text-xs text-teal-200/90">Only checklist answers so far — see them in the <button type="button" class="underline" onclick="app.betaMapSetMode('radar')">Radargram</button>, or <button type="button" class="underline" onclick="app.betaGo('snapshot')">start the Snapshot</button> to fill the concepts.</div>` : ''}
      </div>
      ${this.renderBetaMapToolbar()}
      ${m.filtersOpen ? this.renderBetaMapFilters() : ''}
      ${m.domains ? `<div class="text-[11px] text-teal-200/90">Showing ${m.domains.length} selected area${m.domains.length > 1 ? 's' : ''}. <button type="button" class="underline" onclick="app.betaMapToggleFilter('domain','__all')">Show all areas</button></div>` : ''}
      <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-3 items-start">
        <div class="glass-panel rounded-2xl border border-white/10 overflow-hidden min-w-0">
          ${this.renderBetaMapMain()}
        </div>
        <aside id="betaMapDetail" class="space-y-3 min-w-0">
          ${this.renderBetaMapDetail()}
          <details id="betaLegend" class="glass-panel rounded-2xl border border-white/10" ${(m.legendOpen ?? window.innerWidth >= 1024) ? 'open' : ''} ontoggle="app.betaMap.legendOpen = this.open">
            <summary class="cursor-pointer p-3 text-xs font-mono text-zinc-300 min-h-[44px] flex items-center">Legend — what the marks mean</summary>
            <div class="px-3 pb-3">${this.renderBetaLegend()}</div>
          </details>
        </aside>
      </div>`;
  },

  renderBetaMapMain() {
    const mode = this.betaMap.mode;
    if (this.betaExportUi && this.betaExportUi.kind !== mode) this.betaExportUi = null; // leaving a view drops its pending image
    if (mode === 'list') return `<div id="betaMapList" class="p-3 sm:p-4 max-h-[70vh] overflow-y-auto">${this.renderBetaMapList()}</div>`;
    if (mode === 'brain') return this.renderBeta3D();
    if (mode === 'tree') return this.renderBetaTree();
    if (mode === 'wheel') return this.renderBetaWheel();
    if (mode === 'radar') return this.renderBetaRadar();
    if (mode === 'grid') return this.renderBetaGrid();
    if (mode === 'reference') return this.renderBetaReference();
    return `${this.renderBetaGraphControls()}<div class="relative"><svg id="betaSvg" role="group" aria-label="Neural node map. Use Tab to move between nodes and Enter to open one, or switch to List view."
        class="block w-full h-[min(68vh,115vw)] min-h-[340px] lg:h-[78vh] touch-none select-none bg-[#06060a]">${SVG_DEFS}<g id="betaViewport">${this.renderBetaMapSvg()}</g></svg>
      <div class="absolute bottom-2 right-2 flex gap-1">
        ${['+', '−', 'Fit'].map((t, i) => `<button type="button" aria-label="${['Zoom in', 'Zoom out', 'Fit map'][i]}" onclick="app.betaZoom(${['1.25', '0.8', '0'][i]})"
          class="min-w-[40px] min-h-[40px] px-2 rounded-xl glass-panel border border-white/15 text-sm text-zinc-100">${t}</button>`).join('')}
      </div>
      ${window.innerWidth < 400 ? `<button type="button" onclick="app.betaMapSetMode('list')" class="absolute top-2 left-2 min-h-[36px] px-2.5 rounded-lg glass-panel border border-white/15 text-[11px] font-mono text-zinc-200">Small screen? List view</button>` : ''}</div>`;
  },

  renderBetaMapToolbar() {
    const m = this.betaMap;
    const activeFilters = (m.states ? m.states.length : 0) + (m.showUnanswered ? 0 : 1) + m.collapsed.length + (m.minWarmth ? 1 : 0);
    return `<div class="flex flex-wrap items-center gap-2">
      <div class="flex rounded-xl border border-white/10 overflow-x-auto max-w-full" role="group" aria-label="View">
        ${BETA_VIEW_MODES.map(([v, label]) => `<button type="button" onclick="app.betaMapSetMode('${v}')" aria-pressed="${m.mode === v}"
          class="shrink-0 min-h-[40px] px-3 text-xs font-mono ${m.mode === v ? 'bg-purple-500/25 text-white' : 'bg-black/40 text-zinc-400'}">${label}</button>`).join('')}
      </div>
      <label class="flex-1 min-w-[160px]"><span class="sr-only">Search concepts</span>
        <input id="betaMapSearch" type="search" value="${esc(m.search)}" oninput="app.betaMapSearch(this)" placeholder="Search…"
          class="w-full min-h-[40px] bg-black/60 border border-white/10 rounded-xl px-3 text-sm text-zinc-100 focus:outline-none focus:border-purple-400" /></label>
      <span id="betaMatchCount" class="text-[11px] font-mono text-zinc-500" aria-live="polite"></span>
      <button type="button" onclick="app.betaMapToggleFilters()" aria-expanded="${m.filtersOpen}" class="min-h-[40px] px-3 rounded-xl border border-white/10 bg-black/40 text-xs font-mono text-zinc-200">
        Filters${activeFilters ? ` (${activeFilters})` : ''}</button>
    </div>`;
  },

  renderBetaMapFilters() {
    const c = this.betaContent;
    const m = this.betaMap;
    return `<div class="glass-panel rounded-2xl border border-white/10 p-3 space-y-3">
      <div class="space-y-1.5"><div class="text-[11px] text-zinc-400">Areas</div>
        <div class="flex flex-wrap gap-1.5">${chip('All areas', !m.domains, "app.betaMapToggleFilter('domain','__all')", { tone: 'teal' })}
          ${c.domains.map(d => chip(d.label, (m.domains || []).includes(d.id), `app.betaMapToggleFilter('domain','${d.id}')`, { tone: 'teal' })).join('')}</div></div>
      <div class="space-y-1.5"><div class="text-[11px] text-zinc-400">Answers (show concepts with any of these)</div>
        <div class="flex flex-wrap gap-1.5">${chip('Any answer', !m.states, "app.betaMapToggleFilter('state','__all')")}
          ${c.relationship_state_options.map(s => chip(s.label, (m.states || []).includes(s.id), `app.betaMapToggleFilter('state','${s.id}')`)).join('')}
          ${chip('Not answered', (m.states || []).includes('unanswered'), "app.betaMapToggleFilter('state','unanswered')")}</div></div>
      <div class="flex flex-wrap gap-2">
        ${chip(m.showUnanswered ? 'Showing unanswered concepts' : 'Hiding unanswered concepts', m.showUnanswered, 'app.betaMapToggleUnanswered()', { tone: 'teal' })}
        ${chip(m.collapsed.length ? 'Expand all areas' : 'Collapse all areas', m.collapsed.length > 0, "app.betaMapToggleCollapse('__all')", { tone: 'teal' })}
      </div>
      <p class="text-[11px] text-zinc-500">Filters only change what you see. They never change your answers.</p>
    </div>`;
  },

  renderBetaMapSvg() {
    const g = this.betaGraphModel();
    const { model, visible, matches, hidden, warm, hubW } = g;
    const pos = this.betaLayout;
    // "Fit" frames every area of the current filter (stable: opening an area or moving the slider never refits).
    const frame = this.betaMapModel().visible;
    const areas = new Set(this.betaContent.domains.map(d => d.id));
    this.betaVisiblePos = Object.fromEntries([...frame].filter(id => areas.has(id)).map(id => [id, pos[id]]));
    // Only areas showing → frame them closely (bigger on a phone); opening one never refits, so nothing jumps.
    this.betaFitPad = g.hubMode && !(this.betaMap.expanded || []).length ? 120 : 290;
    const sel = this.betaMap.selected;
    const collapsed = new Set(this.betaMap.collapsed);
    const stateById = this.betaContent.stateById;
    // Areas last (on top); within concepts, warmer last so their glow sits above cooler neighbours.
    const nodes = model.nodes.filter(n => visible.has(n.id))
      .sort((a, b) => ((a.type === 'domain') - (b.type === 'domain')) || ((warm[a.id] || 0) - (warm[b.id] || 0)));
    return `${radialBackdrop()}<g>${renderRadialEdgesSvg(model, pos, visible, sel, hubW)}</g>${radialCore()}<g>${nodes.map(n =>
      renderNodeSvg(n, pos[n.id], { selected: sel === n.id, dimmed: matches && !matches.has(n.id), collapsed: collapsed.has(n.id) || hidden[n.id] > 0, stateById, radial: true,
        warmth: n.type === 'domain' ? hubW[n.id] : warm[n.id] })).join('')}</g>`;
  },

  renderBetaMapList() {
    const c = this.betaContent;
    const { model, visible, matches } = this.betaMapModel();
    const byId = Object.fromEntries(model.nodes.map(n => [n.id, n]));
    const describe = n => n.answer_status === 'answered'
      ? n.relationship_states.map(s => c.stateById[s]?.label || s).join(', ') || 'details only'
      : 'Not answered';
    return `<p class="text-[11px] text-zinc-500 mb-2">Same information as the graph. Concepts in several areas appear under each.</p>
      <ul class="space-y-3">${c.domains.filter(d => visible.has(d.id)).map(d => {
        const dn = byId[d.id];
        const items = model.nodes.filter(n => n.type === 'concept' && n.domain_ids.includes(d.id) && visible.has(n.id) && (!matches || matches.has(n.id)));
        return `<li><button type="button" onclick="app.betaSelectNode('${d.id}')" class="text-left text-sm font-semibold text-white hover:underline">${esc(d.label)}</button>
          <span class="text-[11px] text-zinc-400"> — ${esc(describe(dn))}</span>
          <ul class="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">${items.map(n => `<li>
            <button type="button" onclick="app.betaSelectNode('${n.id}')" data-list-id="${n.id}" data-status="${n.answer_status}"
              class="w-full text-left p-2 rounded-xl border ${this.betaMap.selected === n.id ? 'border-purple-400/70 bg-purple-500/10' : 'border-white/[0.08] bg-black/40'} min-h-[44px]">
              <span class="block text-xs text-zinc-100">${esc(n.label)}</span>
              <span class="block text-[11px] ${n.answer_status === 'answered' ? 'text-purple-200' : 'text-zinc-600'}">${esc(describe(n))}</span>
            </button></li>`).join('') || '<li class="text-[11px] text-zinc-600">No concepts match the current filters.</li>'}</ul></li>`;
      }).join('')}</ul>`;
  },

  betaRefreshMapParts() {
    const vp = document.getElementById('betaViewport');
    if (vp) vp.innerHTML = this.renderBetaMapSvg();
    const lbl = document.getElementById('betaWarmthLabel');
    if (lbl) {
      const step = WARMTH_STEPS[this.betaMap.minWarmth || 0];
      lbl.textContent = step.label;
      document.getElementById('betaWarmth')?.setAttribute('aria-valuetext', step.label);
      const hint = document.getElementById('betaGraphHint');
      if (hint) hint.textContent = this.betaGraphHint(this.betaGraphModel());
    }
    const list = document.getElementById('betaMapList');
    if (list) list.innerHTML = this.renderBetaMapList();
    const count = document.getElementById('betaMatchCount');
    const { matches } = this.betaMapModel();
    if (count) count.textContent = matches ? `${[...matches].length} match${matches.size === 1 ? '' : 'es'}` : '';
  },

  betaZoom(f) {
    const svg = document.getElementById('betaSvg');
    if (!svg) return;
    if (!f) this.betaMap.view = fitView(svg, this.betaVisiblePos || this.betaLayout, this.betaFitPad);
    else zoomAt(this, f, svg.clientWidth / 2, svg.clientHeight / 2);
    applyView(this);
  }
};
