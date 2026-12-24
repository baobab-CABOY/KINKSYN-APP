// Wheel: two-ring sunburst in the style of community "feeling wheels" (+ optional checklist ring).
// Reads `this.beta` + content only; private boundaries / checklist hard limits are never read here.
import { esc } from './ui-kit.js';
import { warmthOf } from '../intensity.js';
import { wheelKind, arc, ringPath, textArc, HATCH, FANTASY, segStyle, radialLabel, pt } from './wheel-radar-shared.js';

export const betaWheelView = {

  // ---- Wheel ---------------------------------------------------------------
  // `betaMap.wheelArea` = area zoomed into (only its concepts, bigger labels), or null for the full wheel.
  renderBetaWheel() {
    const c = this.betaContent;
    const { model, visible, matches } = this.betaMapModel();
    const shown = id => visible.has(id) && (c.conceptById[id] || c.concepts.some(k => k.domain_ids[0] === id && visible.has(k.id)));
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
    const fade = id => !shown(id) ? 0.12 : (matches && !matches.has(id)) || (sel && !related.has(id)) ? 0.35 : 1;
    const ring = id => (sel && related.has(id) ? ` stroke="#ffffff" stroke-width="${id === sel ? 3.5 : 2}" data-related="1"` : '');
    const glow = (d, color) => glows.push(`<path d="${d}" fill-rule="evenodd" fill="${color}" opacity="0.55" filter="url(#wGlow)" pointer-events="none"/>`);
    const key = (id, fn) => `onclick="${fn}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${fn}}"`;
    let a = -Math.PI / 2;
    groups.forEach(({ d, concepts }, gi) => {
      const a0 = a, a1 = a + step * concepts.length;
      const dn = byId[d.id];
      let kindD = wheelKind(dn.relationship_states);
      // An area lights up when anything inside it does, even if the area itself wasn't answered.
      if (kindD !== 'interest' && concepts.some(k => shown(k.id) && wheelKind(byId[k.id].relationship_states) === 'interest')) kindD = 'lit';
      const areaFn = zoomId ? `app.betaSelectNode('${d.id}')` : `app.betaWheelZoom('${d.id}')`;
      if (shown(d.id) && (kindD === 'interest' || kindD === 'lit')) glow(arc(R.a0, R.a1, a0, a1), dn.color);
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
        const main = n.relationship_states[0];
        if (kind === 'interest' && shown(k.id) && warmthOf([main]) >= 3) glow(arc(R.c0, R.c1, ka0, ka1), n.color);
        segs.push(`<path d="${arc(R.c0, R.c1, ka0, ka1)}" fill-rule="evenodd" ${segStyle(main === 'fantasy_only' ? 'fantasy' : kind, n.color, warmthOf([main]), !ring(k.id))}${ring(k.id)} opacity="${fade(k.id)}"
          data-wheel-id="${k.id}" data-shown="${shown(k.id) ? 1 : 0}" data-kind="${kind}" role="button" tabindex="0"
          aria-label="${esc(`${k.label}: ${n.relationship_states.map(s => c.stateById[s]?.label).join(', ') || 'not answered'}`)}"
          ${key(k.id, `app.betaSelectNode('${k.id}')`)} class="cursor-pointer"><title>${esc(k.label)}</title></path>`);
        if (concepts.length > 1 || !zoomId) seps.push(`<line x1="${pt(R.c0, ka0).split(' ')[0]}" y1="${pt(R.c0, ka0).split(' ')[1]}" x2="${pt(R.c1, ka0).split(' ')[0]}" y2="${pt(R.c1, ka0).split(' ')[1]}" stroke="#050507" stroke-width="1.2"/>`);
        labels.push(radialLabel(k.label, (ka0 + ka1) / 2, R.c0 + 10, {
          size: zoomId ? 19 : 12.5, max: zoomId ? (withChecklist ? 20 : 24) : withChecklist ? 24 : 29, weight: kind === 'interest' ? 700 : 500,
          fill: !shown(k.id) ? '#52525b' : kind === 'interest' && warmthOf([main]) >= 2 ? '#0b0b10' : n.answer_status === 'answered' ? '#ffffff' : '#a1a1aa'
        }));
        if (withChecklist) {
          const items = c.checklistByConcept[k.id] || [];
          const istep = step / Math.max(items.length, 1);
          items.forEach((it, j) => {
            const ans = this.beta.checklist[it.id];
            const kk = wheelKind(ans?.interest ? [ans.interest] : []);
            const kd = arc(R.k0, R.k1, ka0 + istep * j, ka0 + istep * (j + 1));
            if (kk === 'interest' && this.betaActVisible(it.id)) glow(kd, n.color);
            segs.push(`<path d="${kd}" fill-rule="evenodd" ${segStyle(kk, n.color)} ${sel && related.has(k.id) ? 'stroke="#ffffff" stroke-width="1.6" data-related="1"' : 'stroke="#050507" stroke-width="0.8"'} opacity="${this.betaActVisible(it.id) ? fade(k.id) : 0.12}"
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
         <text data-brand="1" text-anchor="middle" y="14" font-size="10" fill="#c084fc" font-family="Inter, sans-serif" pointer-events="none">kinky synapses</text>`
      : `<text data-brand="1" text-anchor="middle" y="-20" font-size="19" font-weight="700" letter-spacing="5" fill="#ffffff" font-family="Inter, sans-serif">YOUR WHEEL</text>
        <text data-brand="1" text-anchor="middle" y="6" font-size="11" letter-spacing="2" fill="#a1a1aa" font-family="Inter, sans-serif">AREAS · CONCEPTS${withChecklist ? ' · ITEMS' : ''}</text>
        <text data-brand="1" text-anchor="middle" y="30" font-size="11" fill="#c084fc" font-family="Inter, sans-serif">kinky synapses</text>`;
    return `<div class="p-2 sm:p-4">
      ${this.renderBetaExportPanel('wheel')}
      ${zoomId ? `<div class="flex flex-wrap items-center justify-center gap-2 mb-2">
        <button type="button" id="betaWheelBack" onclick="app.betaWheelZoom(null)" class="min-h-[40px] px-3 rounded-xl border border-teal-400/60 bg-teal-500/15 text-xs font-mono text-teal-100">← Back to full wheel</button>
        <span class="text-xs text-zinc-300">${esc(zd.label)}</span></div>` : ''}
      <svg id="betaWheel" viewBox="-400 -400 800 800" class="block w-full max-w-[760px] mx-auto h-auto" role="group" data-wheel-zoom="${zoomId || ''}"
        aria-label="${esc(zoomId ? `Wheel zoomed into ${zd.label}: its concepts in the outer ring` : 'Wheel: areas (inner ring, select one to zoom in) and concepts (outer ring)')}">
        <defs>${HATCH('wHatch')}${FANTASY('wFant')}<filter id="wGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>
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
        ${[['interest', 'Love it, Yes (brightest)'], ['lit', 'Want to try, Maybe (softer)'], ['fantasy', 'Fantasy only (striped)'], ['no', 'Not for me (hatched)'], ['unsure', 'Not sure (dotted)'], ['none', 'Not answered']].map(([k, l]) =>
          `<span class="flex items-center gap-1.5"><svg width="20" height="14" aria-hidden="true"><defs>${HATCH(`lg-${k}`)}${FANTASY(`lf-${k}`)}</defs><rect x="1" y="1" width="18" height="12" rx="2" ${segStyle(k, '#a855f7').replace('url(#wHatch)', `url(#lg-${k})`).replace('url(#wFant)', `url(#lf-${k})`)}/></svg>${l}</span>`).join('')}
        <label class="flex items-center gap-1.5"><input type="checkbox" class="w-4 h-4 accent-purple-500" ${withChecklist ? 'checked' : ''} onchange="app.betaMap.wheelChecklist=this.checked; app.renderBeta()"/>Add checklist ring</label>
        <label class="flex items-center gap-1.5"><span>Zoom into</span>
          <select id="betaWheelZoomSelect" onchange="app.betaWheelZoom(this.value || null)" class="min-h-[32px] bg-black/60 border border-white/10 rounded-lg px-1.5 text-[11px] text-zinc-100">
            <option value="">Full wheel</option>${all.map(g => `<option value="${g.d.id}" ${zoomId === g.d.id ? 'selected' : ''}>${esc(g.d.label)}</option>`).join('')}
          </select></label>
        ${this.renderBetaExportButton('wheel')}
      </div>
      <p class="text-[11px] text-zinc-500 text-center mt-1">Tap an area to zoom in. Hard limits never appear here.</p>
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
  }
};
