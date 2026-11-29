// Wheel (two-ring sunburst in the style of community "feeling wheels") and Radargram (one spoke per checklist answer).
// Both read `this.beta` + content only; private boundaries / checklist hard limits are never read here.
// No numbers, totals or scores: wheel segments show four non-ordered kinds; radar spokes mirror the
// Yes / Maybe / No the user picked for that single item.
import { esc } from './ui-kit.js';
import { DOMAIN_COLORS } from '../field-options.js';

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

const pt = (r, a) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
const arc = (r0, r1, a0, a1) => {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${pt(r1, a0)} A${r1} ${r1} 0 ${large} 1 ${pt(r1, a1)} L${pt(r0, a1)} A${r0} ${r0} 0 ${large} 0 ${pt(r0, a0)} Z`;
};
// Arc for <textPath>; reversed on the lower half so curved text stays upright.
const textArc = (r, a0, a1) => {
  const mid = (a0 + a1) / 2;
  const lower = Math.sin(mid) > 0.05;
  return lower ? `M${pt(r, a1)} A${r} ${r} 0 0 0 ${pt(r, a0)}` : `M${pt(r, a0)} A${r} ${r} 0 0 1 ${pt(r, a1)}`;
};
const HATCH = id => `<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#16161c"/><line x1="0" y1="0" x2="0" y2="7" stroke="#6b6b75" stroke-width="2.4"/></pattern>`;

function segStyle(kind, color) {
  return {
    interest: `fill="${color}" fill-opacity="0.9"`,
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
  // ---- Wheel ---------------------------------------------------------------
  renderBetaWheel() {
    const c = this.betaContent;
    const { model, matches } = this.betaMapModel();
    const byId = Object.fromEntries(model.nodes.map(n => [n.id, n]));
    const withChecklist = this.betaMap.wheelChecklist === true;
    const groups = c.domains.map(d => ({ d, concepts: c.conceptsByPrimaryDomain[d.id] || [] })).filter(g => g.concepts.length);
    const total = groups.reduce((s, g) => s + g.concepts.length, 0);
    const step = (Math.PI * 2) / total;
    const R = { hub: 112, a0: 116, a1: 176, c0: 182, c1: withChecklist ? 348 : 384, k0: 352, k1: 384 };
    const segs = [], labels = [], seps = [];
    let a = -Math.PI / 2;
    groups.forEach(({ d, concepts }, gi) => {
      const a0 = a, a1 = a + step * concepts.length;
      const dn = byId[d.id];
      const kindD = wheelKind(dn.relationship_states);
      segs.push(`<path d="${arc(R.a0, R.a1, a0, a1)}" ${segStyle(kindD, dn.color)} opacity="${matches && !matches.has(d.id) ? 0.3 : 1}"
        data-wheel-id="${d.id}" data-kind="${kindD}" role="button" tabindex="0" aria-label="${esc(`Area ${d.label}`)}"
        onclick="app.betaSelectNode('${d.id}')" onkeydown="if(event.key==='Enter'){app.betaSelectNode('${d.id}')}" class="cursor-pointer"><title>${esc(d.label)}</title></path>`);
      labels.push(`<path id="wa-${gi}" d="${textArc((R.a0 + R.a1) / 2, a0, a1)}" fill="none"/>
        <text font-size="11.5" font-weight="800" letter-spacing="1.2" fill="${kindD === 'interest' ? '#0b0b10' : '#f4f4f5'}" font-family="Inter, sans-serif" pointer-events="none" dominant-baseline="middle">
          <textPath href="#wa-${gi}" startOffset="50%" text-anchor="middle">${esc(this.wheelAreaShort(d.label, (a1 - a0) * ((R.a0 + R.a1) / 2)))}</textPath></text>`);
      concepts.forEach((k, i) => {
        const ka0 = a0 + step * i, ka1 = ka0 + step;
        const n = byId[k.id];
        const kind = wheelKind(n.relationship_states);
        segs.push(`<path d="${arc(R.c0, R.c1, ka0, ka1)}" ${segStyle(kind, n.color)} opacity="${matches && !matches.has(k.id) ? 0.3 : 1}"
          data-wheel-id="${k.id}" data-kind="${kind}" role="button" tabindex="0"
          aria-label="${esc(`${k.label}: ${n.relationship_states.map(s => c.stateById[s]?.label).join(', ') || 'not answered'}`)}"
          onclick="app.betaSelectNode('${k.id}')" onkeydown="if(event.key==='Enter'){app.betaSelectNode('${k.id}')}" class="cursor-pointer"><title>${esc(k.label)}</title></path>`);
        seps.push(`<line x1="${pt(R.c0, ka0).split(' ')[0]}" y1="${pt(R.c0, ka0).split(' ')[1]}" x2="${pt(R.c1, ka0).split(' ')[0]}" y2="${pt(R.c1, ka0).split(' ')[1]}" stroke="#050507" stroke-width="1.2"/>`);
        labels.push(radialLabel(k.label, (ka0 + ka1) / 2, R.c0 + 10, {
          size: 12.5, max: withChecklist ? 24 : 29, weight: kind === 'interest' ? 700 : 500,
          fill: kind === 'interest' ? '#0b0b10' : n.answer_status === 'answered' ? '#ffffff' : '#a1a1aa'
        }));
        if (withChecklist) {
          const items = c.checklistByConcept[k.id] || [];
          const istep = step / Math.max(items.length, 1);
          items.forEach((it, j) => {
            const ans = this.beta.checklist[it.id];
            const kk = wheelKind(ans?.interest ? [ans.interest] : []);
            segs.push(`<path d="${arc(R.k0, R.k1, ka0 + istep * j, ka0 + istep * (j + 1))}" ${segStyle(kk, n.color)} stroke="#050507" stroke-width="0.8"
              data-check-id="${it.id}" data-kind="${kk}" onclick="app.betaSelectNode('${k.id}')" class="cursor-pointer"><title>${esc(it.label)}</title></path>`);
          });
        }
      });
      seps.push(`<line x1="${pt(R.a0, a0).split(' ')[0]}" y1="${pt(R.a0, a0).split(' ')[1]}" x2="${pt(R.c1, a0).split(' ')[0]}" y2="${pt(R.c1, a0).split(' ')[1]}" stroke="#050507" stroke-width="5"/>`);
      a = a1;
    });
    return `<div class="p-2 sm:p-4">
      <svg id="betaWheel" viewBox="-400 -400 800 800" class="block w-full max-w-[760px] mx-auto h-auto" role="group" aria-label="Wheel: areas (inner ring) and concepts (outer ring)">
        <defs>${HATCH('wHatch')}</defs>
        <circle r="396" fill="#0b0b0f" stroke="#000" stroke-width="8"/>
        ${segs.join('')}
        ${seps.join('')}
        <circle r="${R.c0 - 3}" fill="none" stroke="#050507" stroke-width="6"/>
        ${withChecklist ? `<circle r="${R.k0 - 2}" fill="none" stroke="#050507" stroke-width="4"/>` : ''}
        <circle r="${R.hub}" fill="#000"/>
        ${labels.join('')}
        <text text-anchor="middle" y="-20" font-size="19" font-weight="700" letter-spacing="5" fill="#ffffff" font-family="Inter, sans-serif">YOUR WHEEL</text>
        <text text-anchor="middle" y="6" font-size="11" letter-spacing="2" fill="#a1a1aa" font-family="Inter, sans-serif">AREAS · CONCEPTS${withChecklist ? ' · ITEMS' : ''}</text>
        <text text-anchor="middle" y="30" font-size="11" fill="#c084fc" font-family="Inter, sans-serif">kinksys beta</text>
      </svg>
      <div class="flex flex-wrap items-center justify-center gap-3 mt-3 text-[11px] text-zinc-300">
        ${[['interest', 'Some interest or curiosity (bright)'], ['no', 'Not interested (hatched)'], ['unsure', 'Other: unsure, unfamiliar, tried, private (dotted)'], ['none', 'Not answered (muted)']].map(([k, l]) =>
          `<span class="flex items-center gap-1.5"><svg width="20" height="14" aria-hidden="true"><defs>${HATCH(`lg-${k}`)}</defs><rect x="1" y="1" width="18" height="12" rx="2" ${segStyle(k, '#a855f7').replace('url(#wHatch)', `url(#lg-${k})`)}/></svg>${l}</span>`).join('')}
        <label class="flex items-center gap-1.5"><input type="checkbox" class="w-4 h-4 accent-purple-500" ${withChecklist ? 'checked' : ''} onchange="app.betaMap.wheelChecklist=this.checked; app.renderBeta()"/>Add checklist ring</label>
      </div>
      <p class="text-[11px] text-zinc-500 text-center mt-1">Four kinds of answer, with no order between them. Tap a segment for your exact answers. Hard limits never appear here.</p>
    </div>`;
  },

  wheelAreaShort(label, arcLen) {
    const up = label.toUpperCase().replace(/ & /g, ' & ');
    const fit = Math.max(4, Math.floor(arcLen / 8.6));
    if (up.length <= fit) return up;
    const first = up.split(/[ ,&/]+/).filter(Boolean)[0];
    return first.length <= fit ? first : `${first.slice(0, fit - 1)}…`;
  },

  // ---- Radargram -------------------------------------------------------------
  renderBetaRadar() {
    const c = this.betaContent;
    const cl = c.checklist;
    const showAll = this.betaMap.radarAll === true;
    const domains = this.betaMap.domains ? new Set(this.betaMap.domains) : null;
    const q = (this.betaMap.search || '').trim().toLowerCase();
    const order = [];
    c.domains.forEach(d => (c.conceptsByPrimaryDomain[d.id] || []).forEach(k => (c.checklistByConcept[k.id] || []).forEach(it => order.push({ it, d, k }))));
    const items = order.filter(({ it, d }) => (!domains || domains.has(d.id))
      && (!q || it.label.toLowerCase().includes(q))
      && (showAll || radarLength(this.beta.checklist[it.id]?.interest) !== null));
    const intLabel = id => cl.interest_options.find(o => o.id === id)?.label || 'Not answered';
    const controls = `<div class="flex flex-wrap items-center justify-center gap-3 text-[11px] text-zinc-300">
      <label class="flex items-center gap-1.5"><input type="checkbox" class="w-4 h-4 accent-purple-500" ${showAll ? 'checked' : ''} onchange="app.betaMap.radarAll=this.checked; app.renderBeta()"/>Show unanswered items</label>
      <span class="text-zinc-500">${items.length} spoke${items.length === 1 ? '' : 's'} · use Filters → Areas to focus</span></div>`;
    if (!items.length) {
      return `<div class="p-6 text-center space-y-3"><p class="text-sm text-zinc-400">Your radargram draws one spoke per checklist item you answer.</p>
        <button type="button" onclick="app.betaGo('checklist')" class="min-h-[42px] px-4 rounded-xl border border-purple-500 bg-purple-600 text-white text-sm">Open the checklist</button>${controls}</div>`;
    }
    const R = 300, R0 = 120, RMAYBE = R0 + (R - R0) * 0.6, RNO = 46;
    const step = (Math.PI * 2) / items.length;
    const half = step * 0.42;
    const len = v => (v === null ? null : v >= 0 ? R0 + (R - R0) * v : R0 - (R0 - RNO) * -v);
    const spokes = [], labels = [], guides = [], bands = [];
    let lastD = null, bandStart = -Math.PI / 2;
    items.forEach(({ it, d, k }, i) => {
      const ang = -Math.PI / 2 + step * (i + 0.5);
      const ans = this.beta.checklist[it.id];
      const v = radarLength(ans?.interest);
      const color = DOMAIN_COLORS[d.id] || '#a855f7';
      guides.push(`<line x1="0" y1="0" x2="${pt(R, ang).split(' ')[0]}" y2="${pt(R, ang).split(' ')[1]}" stroke="#ffffff" stroke-opacity="0.07"/>`);
      const kind = v === null ? 'none' : ans.interest === 'not_interested' ? 'no' : v === 0 ? 'unsure' : ans.interest === 'fantasy_only' ? 'fantasy' : 'interest';
      const title = `${it.label} — ${intLabel(ans?.interest)}${ans?.roles?.length ? ` · ${ans.roles.map(r => cl.role_options.find(o => o.id === r)?.label).join('/')}` : ''}${ans?.experience ? ` · ${cl.experience_options.find(o => o.id === ans.experience)?.label}` : ''}`;
      if (v !== null && v !== 0) {
        const r = len(v);
        const fill = kind === 'no' ? 'fill="url(#rHatch)" stroke="#71717a"' : kind === 'fantasy' ? `fill="url(#rFant)" stroke="${color}"` : `fill="${color}" fill-opacity="0.85" stroke="#0b0b10"`;
        spokes.push(`<path d="M0 0 L${pt(r, ang - half)} L${pt(r, ang + half)} Z" ${fill} stroke-width="1" data-radar-id="${it.id}" data-kind="${kind}"
          onclick="app.betaSelectNode('${k.id}')" class="cursor-pointer"><title>${esc(title)}</title></path>`);
      } else if (v === 0) {
        spokes.push(`<path d="M${pt(R0 + 7, ang)} L${pt(R0, ang + 0.02)} L${pt(R0 - 7, ang)} L${pt(R0, ang - 0.02)} Z" fill="none" stroke="#e4e4e7" stroke-width="1.4"
          data-radar-id="${it.id}" data-kind="unsure" onclick="app.betaSelectNode('${k.id}')" class="cursor-pointer"><title>${esc(title)}</title></path>`);
      }
      labels.push(radialLabel(it.label, ang, R + 24, { size: items.length > 70 ? 8.5 : items.length > 40 ? 10 : 11.5, max: 30, fill: v === null ? '#71717a' : '#e4e4e7', weight: v === 1 ? 700 : 500 }));
      if (lastD && lastD.id !== d.id) { bands.push({ d: lastD, a0: bandStart, a1: -Math.PI / 2 + step * i }); bandStart = -Math.PI / 2 + step * i; }
      lastD = d;
    });
    bands.push({ d: lastD, a0: bandStart, a1: Math.PI * 1.5 });
    const colorOf = id => DOMAIN_COLORS[id] || '#a855f7';
    const bandSvg = bands.map(b => `<path d="${arc(R + 6, R + 14, b.a0, b.a1)}" fill="${colorOf(b.d.id)}"><title>${esc(b.d.label)}</title></path>`).join('');
    const legend = [...new Map(bands.map(b => [b.d.id, b.d])).values()].map(d => `<span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded-sm" style="background:${colorOf(d.id)}"></span>${esc(d.label)}</span>`).join('');
    return `<div class="p-2 sm:p-4 space-y-2">
      <svg id="betaRadar" viewBox="-520 -520 1040 1040" class="block w-full max-w-[780px] mx-auto h-auto" role="img" aria-label="Radargram of your checklist answers: one spoke per item, longer for Yes, medium for Maybe, inward for No">
        <defs>
          <pattern id="rHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#1c1c24"/><line x1="0" y1="0" x2="0" y2="6" stroke="#71717a" stroke-width="2"/></pattern>
          <pattern id="rFant" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="6" height="6" fill="#4c1d95"/><line x1="0" y1="0" x2="0" y2="6" stroke="#c4b5fd" stroke-width="2"/></pattern>
        </defs>
        <circle r="${R + 16}" fill="#0b0b10"/>
        <circle r="${R}" fill="none" stroke="#ffffff" stroke-opacity="0.18"/>
        <circle r="${RMAYBE}" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-dasharray="4 4"/>
        <circle r="${R0}" fill="none" stroke="#ffffff" stroke-opacity="0.4" stroke-width="1.5"/>
        <circle r="${RNO}" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-dasharray="2 4"/>
        ${guides.join('')}${bandSvg}${spokes.join('')}
        <circle r="10" fill="#000"/>
        ${[['Yes', R], ['Maybe', RMAYBE], ['—', R0], ['No', RNO]].map(([t, r]) => `<text x="5" y="${(-r + 13).toFixed(0)}" font-size="11" fill="#c4b5fd" font-family="Inter, sans-serif" pointer-events="none">${t}</text>`).join('')}
        ${labels.join('')}
      </svg>
      ${controls}
      <div class="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-zinc-300">${legend}</div>
      <p class="text-[11px] text-zinc-500 text-center max-w-2xl mx-auto">One spoke per checklist item, in the order of the checklist. Length only mirrors the answer you picked — Yes reaches the outer ring, Maybe and Fantasy only (striped violet) the middle, No points inward (hatched), and Unsure / Don't know shows as a small diamond on the baseline. Nothing is added up or scored, and hard limits never appear.</p>
    </div>`;
  }
};
