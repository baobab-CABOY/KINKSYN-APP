// Wheel (two-ring sunburst in the style of community "feeling wheels") and Radargram (one spoke per checklist answer).
// Both read `this.beta` + content only; private boundaries / checklist hard limits are never read here.
// No numbers, totals or scores: wheel segments show four non-ordered kinds; radar spokes mirror the
// Yes / Maybe / No the user picked for that single item.
import { esc } from './ui-kit.js';
import { DOMAIN_COLORS } from '../field-options.js';
import { betaExportImageMethods } from '../export-image.js';

// 'tried_before' describes experience, not interest, so it never counts as interest on its own.
const INTEREST_STATES = ['appealing', 'want_to_explore', 'enjoy_or_would_choose_again', 'currently_practice', 'curious', 'fantasy_only', 'open_under_conditions'];

export function wheelKind(states) {
  if (!states || !states.length) return 'none';
  if (states.some(s => INTEREST_STATES.includes(s))) return 'interest';
  if (states.includes('not_interested')) return 'no';
  return 'unsure';
}

// Radargram spoke for one checklist interest answer. Positive = outward from the baseline ring, negative = inward.
// This mirrors the traditional checklist's own Yes / Maybe / No; it is never summed or averaged.
export function radarLength(interest) {
  return { appealing: 1, curious: 0.6, fantasy_only: 0.6, not_interested: -1, unfamiliar: 0, prefer_not_to_answer: 0 }[interest] ?? null;
}

// Radargram spoke for one concept's questionnaire answer (several states can be picked; the clearest one wins):
// into it / do it / love it → Yes, want to try / curious / maybe → Maybe, fantasy only → Fantasy, not for me → No,
// anything else (unsure, unfamiliar, tried only, private) → a diamond on the baseline. Never summed or averaged.
export const YES_STATES = ['appealing', 'enjoy_or_would_choose_again', 'currently_practice'];
export const MAYBE_STATES = ['want_to_explore', 'curious', 'open_under_conditions'];
export function conceptRadarAnswer(states = []) {
  if (!states.length) return { v: null, kind: 'none' };
  if (states.some(s => YES_STATES.includes(s))) return { v: 1, kind: 'interest' };
  if (states.some(s => MAYBE_STATES.includes(s))) return { v: 0.6, kind: 'interest' };
  if (states.includes('fantasy_only')) return { v: 0.6, kind: 'fantasy' };
  if (states.includes('not_interested')) return { v: -1, kind: 'no' };
  return { v: 0, kind: 'unsure' };
}
// Directions → the radar's two halves. "Either / together" counts for both sides.
export function directionRoles(dirs = []) {
  const out = new Set();
  dirs.forEach(d => {
    if (d === 'doing_or_giving' || d === 'observing' || d === 'being_observed' || d === 'receiving') out.add(d);
    if (d === 'flexible_or_depends' || d === 'co_creating') { out.add('doing_or_giving'); out.add('receiving'); }
  });
  return [...out];
}

const pt = (r, a) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
const arc = (r0, r1, a0, a1) => {
  if (a1 - a0 >= Math.PI * 2 - 1e-6) return ringPath(r0, r1); // a full circle can't be one SVG arc
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${pt(r1, a0)} A${r1} ${r1} 0 ${large} 1 ${pt(r1, a1)} L${pt(r0, a1)} A${r0} ${r0} 0 ${large} 0 ${pt(r0, a0)} Z`;
};
const ringPath = (r0, r1) => `M${r1} 0 A${r1} ${r1} 0 1 1 ${-r1} 0 A${r1} ${r1} 0 1 1 ${r1} 0 Z M${r0} 0 A${r0} ${r0} 0 1 0 ${-r0} 0 A${r0} ${r0} 0 1 0 ${r0} 0 Z`;

// Giving / receiving split for the radargram. "Active" side = giving or watching, "receptive" = receiving or being watched.
export const ACTIVE_ROLES = ['doing_or_giving', 'observing'];
export const RECEPTIVE_ROLES = ['receiving', 'being_observed'];
export function roleSides(roles = []) {
  return { active: roles.some(r => ACTIVE_ROLES.includes(r)), receptive: roles.some(r => RECEPTIVE_ROLES.includes(r)) };
}
// Two half-wedges of equal length (the length still only mirrors the interest answer). No roles → null (full wedge).
export function splitWedges(r, ang, half, roles = []) {
  if (!roles.length) return null;
  const s = roleSides(roles);
  const wedge = (a0, a1) => `M0 0 L${pt(r, a0)} L${pt(r, a1)} Z`;
  return [
    { side: 'active', on: s.active, d: wedge(ang - half, ang) },
    { side: 'receptive', on: s.receptive, d: wedge(ang, ang + half) }
  ];
}
// Phones (< 640 px) start with one area at a time; `radarArea` = area id, '__all', or unset (= default for width).
export function radarAreaMode(radarArea, width) {
  if (radarArea === '__all') return false;
  if (radarArea) return true;
  return width < 640;
}

// Arc for <textPath>; reversed on the lower half so curved text stays upright.
const textArc = (r, a0, a1) => {
  const mid = (a0 + a1) / 2;
  const lower = Math.sin(mid) > 0.05;
  return lower ? `M${pt(r, a1)} A${r} ${r} 0 0 0 ${pt(r, a0)}` : `M${pt(r, a0)} A${r} ${r} 0 0 1 ${pt(r, a1)}`;
};
const HATCH = id => `<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#16161c"/><line x1="0" y1="0" x2="0" y2="7" stroke="#6b6b75" stroke-width="2.4"/></pattern>`;

function segStyle(kind, color) {
  return {
    interest: `fill="${color}" fill-opacity="0.95"`,
    lit: `fill="${color}" fill-opacity="0.55"`,
    no: 'fill="url(#wHatch)"',
    unsure: `fill="${color}" fill-opacity="0.16" stroke="#e4e4e7" stroke-width="1.3" stroke-dasharray="3 3"`,
    none: `fill="${color}" fill-opacity="0.16"`
  }[kind];
}

function radialLabel(text, angle, r, { size = 12, max = 28, fill = '#e4e4e7', weight = 500 } = {}) {
  let deg = (angle * 180) / Math.PI;
  const left = Math.cos(angle) < 0;
  if (left) deg += 180;
  const t = text.length > max ? `${text.slice(0, max - 1)}…` : text;
  const x = Math.cos(angle) * r, y = Math.sin(angle) * r;
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${deg.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"
    text-anchor="${left ? 'end' : 'start'}" dominant-baseline="middle" font-size="${size}" font-weight="${weight}" fill="${fill}"
    font-family="Inter, sans-serif" pointer-events="none">${esc(t)}</text>`;
}

export const betaWheelRadarView = {
  ...betaExportImageMethods,

  // ---- Wheel ---------------------------------------------------------------
  // `betaMap.wheelArea` = area zoomed into (only its concepts, bigger labels), or null for the full wheel.
  renderBetaWheel() {
    const c = this.betaContent;
    const { model, matches } = this.betaMapModel();
    const byId = Object.fromEntries(model.nodes.map(n => [n.id, n]));
    const withChecklist = this.betaMap.wheelChecklist === true;
    const all = c.domains.map(d => ({ d, concepts: c.conceptsByPrimaryDomain[d.id] || [] })).filter(g => g.concepts.length);
    const zoomId = all.some(g => g.d.id === this.betaMap.wheelArea) ? this.betaMap.wheelArea : null;
    const groups = zoomId ? all.filter(g => g.d.id === zoomId) : all;
    const total = groups.reduce((s, g) => s + g.concepts.length, 0);
    const step = (Math.PI * 2) / total;
    const R = zoomId
      ? { hub: 64, a0: 68, a1: 118, c0: 124, c1: withChecklist ? 348 : 384, k0: 352, k1: 384 }
      : { hub: 112, a0: 116, a1: 176, c0: 182, c1: withChecklist ? 348 : 384, k0: 352, k1: 384 };
    const segs = [], labels = [], seps = [], glows = [];
    // Selection lights up everything related: the concept, its areas and its checklist items (or an area and its concepts).
    const sel = this.betaMap.selected;
    const selNode = sel && byId[sel];
    const related = new Set(sel ? [sel] : []);
    if (selNode?.type === 'concept') selNode.domain_ids.forEach(x => related.add(x));
    if (selNode?.type === 'domain') c.concepts.filter(k => k.domain_ids.includes(sel)).forEach(k => related.add(k.id));
    const fade = id => (matches && !matches.has(id)) || (sel && !related.has(id)) ? 0.35 : 1;
    const ring = id => (sel && related.has(id) ? ` stroke="#ffffff" stroke-width="${id === sel ? 3.5 : 2}" data-related="1"` : '');
    const glow = (d, color) => glows.push(`<path d="${d}" fill-rule="evenodd" fill="${color}" opacity="0.55" filter="url(#wGlow)" pointer-events="none"/>`);
    const key = (id, fn) => `onclick="${fn}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${fn}}"`;
    let a = -Math.PI / 2;
    groups.forEach(({ d, concepts }, gi) => {
      const a0 = a, a1 = a + step * concepts.length;
      const dn = byId[d.id];
      let kindD = wheelKind(dn.relationship_states);
      // An area lights up when anything inside it does, even if the area itself wasn't answered.
      if (kindD !== 'interest' && concepts.some(k => wheelKind(byId[k.id].relationship_states) === 'interest')) kindD = 'lit';
      const areaFn = zoomId ? `app.betaSelectNode('${d.id}')` : `app.betaWheelZoom('${d.id}')`;
      if (kindD === 'interest' || kindD === 'lit') glow(arc(R.a0, R.a1, a0, a1), dn.color);
      segs.push(`<path d="${arc(R.a0, R.a1, a0, a1)}" fill-rule="evenodd" ${segStyle(kindD, dn.color)}${ring(d.id)} opacity="${fade(d.id)}"
        data-wheel-id="${d.id}" data-kind="${kindD}" role="button" tabindex="0" aria-label="${esc(zoomId ? `Area ${d.label}: open details` : `Area ${d.label}: zoom in`)}"
        ${key(d.id, areaFn)} class="cursor-pointer"><title>${esc(d.label)}</title></path>`);
      if (!zoomId) {
        labels.push(`<path id="wa-${gi}" d="${textArc((R.a0 + R.a1) / 2, a0, a1)}" fill="none"/>
        <text font-size="11.5" font-weight="800" letter-spacing="1.2" fill="${kindD === 'interest' || kindD === 'lit' ? '#0b0b10' : '#f4f4f5'}" font-family="Inter, sans-serif" pointer-events="none" dominant-baseline="middle">
          <textPath href="#wa-${gi}" startOffset="50%" text-anchor="middle">${esc(this.wheelAreaShort(d.label, (a1 - a0) * ((R.a0 + R.a1) / 2)))}</textPath></text>`);
      }
      concepts.forEach((k, i) => {
        const ka0 = a0 + step * i, ka1 = ka0 + step;
        const n = byId[k.id];
        const kind = wheelKind(n.relationship_states);
        if (kind === 'interest') glow(arc(R.c0, R.c1, ka0, ka1), n.color);
        segs.push(`<path d="${arc(R.c0, R.c1, ka0, ka1)}" fill-rule="evenodd" ${segStyle(kind, n.color)}${ring(k.id)} opacity="${fade(k.id)}"
          data-wheel-id="${k.id}" data-kind="${kind}" role="button" tabindex="0"
          aria-label="${esc(`${k.label}: ${n.relationship_states.map(s => c.stateById[s]?.label).join(', ') || 'not answered'}`)}"
          ${key(k.id, `app.betaSelectNode('${k.id}')`)} class="cursor-pointer"><title>${esc(k.label)}</title></path>`);
        if (concepts.length > 1 || !zoomId) seps.push(`<line x1="${pt(R.c0, ka0).split(' ')[0]}" y1="${pt(R.c0, ka0).split(' ')[1]}" x2="${pt(R.c1, ka0).split(' ')[0]}" y2="${pt(R.c1, ka0).split(' ')[1]}" stroke="#050507" stroke-width="1.2"/>`);
        labels.push(radialLabel(k.label, (ka0 + ka1) / 2, R.c0 + 10, {
          size: zoomId ? 19 : 12.5, max: zoomId ? (withChecklist ? 20 : 24) : withChecklist ? 24 : 29, weight: kind === 'interest' ? 700 : 500,
          fill: kind === 'interest' ? '#0b0b10' : n.answer_status === 'answered' ? '#ffffff' : '#a1a1aa'
        }));
        if (withChecklist) {
          const items = c.checklistByConcept[k.id] || [];
          const istep = step / Math.max(items.length, 1);
          items.forEach((it, j) => {
            const ans = this.beta.checklist[it.id];
            const kk = wheelKind(ans?.interest ? [ans.interest] : []);
            const kd = arc(R.k0, R.k1, ka0 + istep * j, ka0 + istep * (j + 1));
            if (kk === 'interest') glow(kd, n.color);
            segs.push(`<path d="${kd}" fill-rule="evenodd" ${segStyle(kk, n.color)} ${sel && related.has(k.id) ? 'stroke="#ffffff" stroke-width="1.6" data-related="1"' : 'stroke="#050507" stroke-width="0.8"'} opacity="${fade(k.id)}"
              data-check-id="${it.id}" data-kind="${kk}" onclick="app.betaSelectNode('${k.id}')" class="cursor-pointer"><title>${esc(it.label)}</title></path>`);
          });
        }
      });
      if (!zoomId) seps.push(`<line x1="${pt(R.a0, a0).split(' ')[0]}" y1="${pt(R.a0, a0).split(' ')[1]}" x2="${pt(R.c1, a0).split(' ')[0]}" y2="${pt(R.c1, a0).split(' ')[1]}" stroke="#050507" stroke-width="5"/>`);
      a = a1;
    });
    const zd = zoomId && c.domainById[zoomId];
    const centre = zoomId
      ? `<text text-anchor="middle" y="-6" font-size="12" font-weight="700" letter-spacing="1.5" fill="#ffffff" font-family="Inter, sans-serif" pointer-events="none">${esc(this.wheelAreaShort(zd.label, 110))}</text>
         <text data-brand="1" text-anchor="middle" y="14" font-size="10" fill="#c084fc" font-family="Inter, sans-serif" pointer-events="none">kinksys beta</text>`
      : `<text data-brand="1" text-anchor="middle" y="-20" font-size="19" font-weight="700" letter-spacing="5" fill="#ffffff" font-family="Inter, sans-serif">YOUR WHEEL</text>
        <text data-brand="1" text-anchor="middle" y="6" font-size="11" letter-spacing="2" fill="#a1a1aa" font-family="Inter, sans-serif">AREAS · CONCEPTS${withChecklist ? ' · ITEMS' : ''}</text>
        <text data-brand="1" text-anchor="middle" y="30" font-size="11" fill="#c084fc" font-family="Inter, sans-serif">kinksys beta</text>`;
    return `<div class="p-2 sm:p-4">
      ${this.renderBetaExportPanel('wheel')}
      ${zoomId ? `<div class="flex flex-wrap items-center justify-center gap-2 mb-2">
        <button type="button" id="betaWheelBack" onclick="app.betaWheelZoom(null)" class="min-h-[40px] px-3 rounded-xl border border-teal-400/60 bg-teal-500/15 text-xs font-mono text-teal-100">← Back to full wheel</button>
        <span class="text-xs text-zinc-300">${esc(zd.label)}</span></div>` : ''}
      <svg id="betaWheel" viewBox="-400 -400 800 800" class="block w-full max-w-[760px] mx-auto h-auto" role="group" data-wheel-zoom="${zoomId || ''}"
        aria-label="${esc(zoomId ? `Wheel zoomed into ${zd.label}: its concepts in the outer ring` : 'Wheel: areas (inner ring, select one to zoom in) and concepts (outer ring)')}">
        <defs>${HATCH('wHatch')}<filter id="wGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>
        <circle r="396" fill="#0b0b0f" stroke="#000" stroke-width="8"/>
        ${glows.join('')}
        ${segs.join('')}
        ${seps.join('')}
        <circle r="${R.c0 - 3}" fill="none" stroke="#050507" stroke-width="6"/>
        ${withChecklist ? `<circle r="${R.k0 - 2}" fill="none" stroke="#050507" stroke-width="4"/>` : ''}
        <circle r="${R.hub}" fill="#000"/>
        ${labels.join('')}
        ${centre}
      </svg>
      <div class="flex flex-wrap items-center justify-center gap-3 mt-3 text-[11px] text-zinc-300">
        ${[['interest', 'Some interest or curiosity (lit)'], ['lit', 'Area with something lit inside'], ['no', 'Not for me (hatched)'], ['unsure', 'Other: unsure, unfamiliar, tried, private (dotted)'], ['none', 'Not answered (muted)']].map(([k, l]) =>
          `<span class="flex items-center gap-1.5"><svg width="20" height="14" aria-hidden="true"><defs>${HATCH(`lg-${k}`)}</defs><rect x="1" y="1" width="18" height="12" rx="2" ${segStyle(k, '#a855f7').replace('url(#wHatch)', `url(#lg-${k})`)}/></svg>${l}</span>`).join('')}
        <label class="flex items-center gap-1.5"><input type="checkbox" class="w-4 h-4 accent-purple-500" ${withChecklist ? 'checked' : ''} onchange="app.betaMap.wheelChecklist=this.checked; app.renderBeta()"/>Add checklist ring</label>
        <label class="flex items-center gap-1.5"><span>Zoom into</span>
          <select id="betaWheelZoomSelect" onchange="app.betaWheelZoom(this.value || null)" class="min-h-[32px] bg-black/60 border border-white/10 rounded-lg px-1.5 text-[11px] text-zinc-100">
            <option value="">Full wheel</option>${all.map(g => `<option value="${g.d.id}" ${zoomId === g.d.id ? 'selected' : ''}>${esc(g.d.label)}</option>`).join('')}
          </select></label>
        ${this.renderBetaExportButton('wheel')}
      </div>
      <p class="text-[11px] text-zinc-500 text-center mt-1">Lit = some interest. Tap an area to zoom in, or a concept to light up its area and checklist items. Hard limits never appear here.</p>
    </div>`;
  },

  betaWheelZoom(id) {
    const c = this.betaContent;
    this.betaMap.wheelArea = id && c.domainById[id] ? id : null;
    if (this.betaMap.wheelArea) { this.betaMap.selected = id; this.betaMap.editing = false; }
    this.renderBeta();
    document.getElementById(this.betaMap.wheelArea ? 'betaWheelBack' : 'betaWheelZoomSelect')?.focus({ preventScroll: true });
  },

  wheelAreaShort(label, arcLen) {
    const up = label.toUpperCase().replace(/ & /g, ' & ');
    const fit = Math.max(4, Math.floor(arcLen / 8.6));
    if (up.length <= fit) return up;
    const first = up.split(/[ ,&/]+/).filter(Boolean)[0];
    return first.length <= fit ? first : `${first.slice(0, fit - 1)}…`;
  },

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
    const areas = c.domains.filter(d => (!domains || domains.has(d.id)) && entries.some(e => e.d.id === d.id));
    const areaMode = radarAreaMode(m.radarArea, window.innerWidth) && areas.length > 0;
    let area = null;
    if (areaMode) area = areas.find(d => d.id === m.radarArea) || areas.find(d => entries.some(e => e.d.id === d.id && e.v !== null)) || areas[0];
    const items = entries.filter(e => (!domains || domains.has(e.d.id)) && (!area || e.d.id === area.id)
      && (!q || e.label.toLowerCase().includes(q)) && (showAll || e.v !== null));
    const ai = area ? areas.indexOf(area) : -1;
    const sourceSwitch = `<div class="flex items-center justify-center" role="group" aria-label="Radargram source">
        <div class="flex rounded-xl border border-white/10 overflow-hidden">
          ${[['answers', 'From my answers (36 concepts)'], ['checklist', 'From the checklist (122 acts)']].map(([id, l]) => `<button type="button" id="betaRadarSrc-${id}" onclick="app.betaMap.radarSource='${id}'; app.renderBeta()" aria-pressed="${source === id}"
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
      ${this.renderBetaExportButton('radar')}
      <span class="text-zinc-500">Filters → Areas also focuses it</span></div>`;
    if (!items.length) {
      return `<div class="p-6 text-center space-y-3">${this.renderBetaExportPanel('radar')}${sourceSwitch}${areaNav}<p class="text-sm text-zinc-400">${area ? `No answered ${fromChecklist ? 'checklist items' : 'concepts'} in this area yet.` : fromChecklist ? 'This radargram draws one spoke per checklist item you answer.' : 'This radargram draws one spoke per concept you answer in the Snapshot or Deep Map.'}</p>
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
      labels.push(radialLabel(label, ang, R + 24, { size, max: areaMode ? 18 : 30, fill: v === null ? '#71717a' : '#e4e4e7', weight: v === 1 ? 700 : 500 }));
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
        : 'One spoke per concept, from your Snapshot and Deep Map answers. Into it / do it / love it reaches the outer ring; want to try, curious or maybe the middle; fantasy only is striped violet; not for me points inward; not sure or skipped is a small diamond.'} Nothing is added up or scored, and hard limits never appear.</p>
    </div>`;
  },

  betaRadarArea(id) {
    this.betaMap.radarArea = id === '__all' || this.betaContent.domainById[id] ? id : null;
    this.renderBeta();
  }
};
