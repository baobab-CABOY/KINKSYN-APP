// Map / graph interactions for the Views page (2D graph, 3D brain, list…). View-only state in
// app.betaMap — these never touch answers. Mixed into app via betaMapView (map-view.js).
import { MAX_WARMTH } from '../intensity.js';
import { centerOn } from '../map-controller.js';
import { RADIAL } from '../model.js';

const GRAPHS = ['graph', 'brain'];
const BRANCH_SPAN = 330; // world radius around an opened area's branches (ring + labels) that should stay on screen

export const betaMapActions = {
  betaSelectNode(id) {
    if (this.betaMapDragged) return; // a drag, not a tap
    const m = this.betaMap;
    // Areas-first map: tapping an area opens (or closes) its branches. Tapping it again while selected closes it.
    const isArea = this.betaContent.domains.some(d => d.id === id);
    let glide = false;
    if (isArea && GRAPHS.includes(m.mode) && this.betaGraphHub) {
      const set = new Set(m.expanded || []);
      if (!set.has(id)) { set.add(id); glide = m.mode === 'graph'; }
      else if (m.selected === id) set.delete(id);
      m.expanded = [...set];
    }
    m.selected = id;
    m.editing = false;
    this.renderBeta();
    // Opening an area glides the map toward its branches (between the area and its outer ring).
    const p = glide && this.betaLayout?.[id];
    // On small screens it also zooms out just enough that the branches and their labels fit (never zooms in).
    if (p) { const a = Math.atan2(p.y, p.x), r = (RADIAL.domainR + RADIAL.conceptR) / 2 + 40; centerOn(this, Math.cos(a) * r, Math.sin(a) * r, BRANCH_SPAN); }
    // On the graphs, don't scroll the page (it made the map look like it jumped); the panel is next to / under it.
    if (!GRAPHS.includes(m.mode)) document.getElementById('betaMapDetail')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  },

  betaMapEdit(on) {
    this.betaMap.editing = Boolean(on);
    this.renderBeta();
  },

  betaMapSetMode(mode) {
    this.betaMap.mode = ['graph', 'brain', 'tree', 'wheel', 'radar', 'grid', 'list', 'reference'].includes(mode) ? mode : 'graph';
    this.renderBeta();
  },

  betaMapToggleFilter(kind, id) {
    const key = kind === 'domain' ? 'domains' : 'states';
    if (id === '__all') this.betaMap[key] = null;
    else {
      const set = new Set(this.betaMap[key] || []);
      set.has(id) ? set.delete(id) : set.add(id);
      this.betaMap[key] = set.size ? [...set] : null;
    }
    if (kind === 'domain') this.betaMap.view = null; // refit to the new set of areas
    this.renderBeta();
  },

  betaMapClearFilters() {
    Object.assign(this.betaMap, { domains: null, states: null, showUnanswered: true, collapsed: [], minWarmth: 0, search: '', view: null });
    this.renderBeta();
  },

  betaMapToggleUnanswered() {
    this.betaMap.showUnanswered = !this.betaMap.showUnanswered;
    this.renderBeta();
  },

  betaMapToggleCollapse(domainId) {
    const set = new Set(this.betaMap.collapsed);
    if (domainId === '__all') this.betaMap.collapsed = set.size ? [] : this.betaContent.domains.map(d => d.id);
    else {
      set.has(domainId) ? set.delete(domainId) : set.add(domainId);
      this.betaMap.collapsed = [...set];
    }
    this.renderBeta();
  },

  // "Areas first" (tap an area to open it) ↔ "All branches". Below 10 visible branches everything shows anyway.
  betaMapAllBranches(on) {
    const m = this.betaMap;
    m.allBranches = on === undefined ? !m.allBranches : Boolean(on);
    if (!m.allBranches) m.expanded = [];
    this.renderBeta();
  },

  // "Show" slider: 0 = everything … 4 = only "Love it". The 2D graph refreshes in place (keeps the slider
  // being dragged); the 3D brain re-renders on release.
  betaMapWarmth(v, live = false) {
    const m = this.betaMap;
    m.minWarmth = Math.max(0, Math.min(MAX_WARMTH, Math.round(Number(v) || 0)));
    if (live && m.mode === 'graph') this.betaRefreshMapParts();
    else if (!live) this.renderBeta();
  },

  betaMapToggleFilters() {
    this.betaMap.filtersOpen = !this.betaMap.filtersOpen;
    this.renderBeta();
  },

  betaMapSearch(el) {
    this.betaMap.search = el.value;
    if (['graph', 'list'].includes(this.betaMap.mode)) this.betaRefreshMapParts(); // cheap partial refresh
    else this.renderBeta(); // other views re-render; renderBeta restores focus to the search box
  }
};
