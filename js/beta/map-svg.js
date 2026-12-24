// SVG rendering of the Neural Node Map. Pure string builders (no DOM).
// Encoding (spec §3): each relationship state adds its own cue; cues stack. Size is fixed by node type.
import { esc } from './views/ui-kit.js';
import { DOMAIN_COLORS } from './field-options.js';
import { GLOW, EDGE, warmthOf } from './intensity.js';

export const NODE_R = { domain: 24, concept: 11 };
const NEUTRAL_FILL = '#26262f';
const NEUTRAL_STROKE = '#5b5b66';

// "Power, authority & exchange" → "Power" (radial view; the full name is in the tooltip and detail panel).
export const domainShort = s => s.split(/[,&]/)[0].trim();
const short = (s, n = 24) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

// Decorations for a set of states around a node of radius r. Returns SVG markup (centered at 0,0).
export function stateDecorations(states, r, color) {
  const has = s => states.includes(s);
  const out = [];
  if (has('fantasy_only')) out.push(`<circle r="${r + 11}" fill="url(#betaHalo)"/>`);
  if (has('unsure')) out.push(`<circle r="${r + 13}" fill="none" stroke="#a1a1aa" stroke-width="1.2" stroke-dasharray="3 3"/>`);
  if (has('open_under_conditions')) out.push(`<circle r="${r + 9.5}" fill="none" stroke="#e4e4e7" stroke-width="2" stroke-dasharray="7 4"/>`);
  if (has('curious')) out.push(`<circle r="${r + 6}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="0.1 4.2"/>`);
  if (has('currently_practice')) out.push(`<circle r="${r + 3}" fill="none" stroke="#ffffff" stroke-width="1.2"/>`);
  return out.join('');
}

export function stateMarkers(states, r) {
  const has = s => states.includes(s);
  const out = [];
  if (has('tried_before')) out.push(`<rect x="${-r - 4}" y="${-r - 4}" width="6" height="6" fill="#fde68a" stroke="#0b0b10" stroke-width="1"/>`);
  if (has('enjoy_or_would_choose_again')) out.push(`<circle cx="${r + 1}" cy="${r + 1}" r="3.2" fill="#34d399" stroke="#0b0b10" stroke-width="1"/>`);
  if (has('prefer_not_to_answer')) out.push(`<path d="M ${r + 1} ${-r - 6} l 4 4 l -4 4 l -4 -4 z" fill="none" stroke="#d4d4d8" stroke-width="1.2"/>`);
  const glyph = (has('unfamiliar') ? '?' : '') + (has('not_interested') ? '−' : '');
  if (glyph) out.push(`<text y="4" text-anchor="middle" font-size="${r > 15 ? 15 : 11}" font-weight="700" fill="#f4f4f5" font-family="Inter, sans-serif" pointer-events="none">${glyph}</text>`);
  return out.join('');
}

export function baseCircle(states, answered, r, color) {
  const has = s => states.includes(s);
  const fill = !answered ? NEUTRAL_FILL : has('appealing') || has('enjoy_or_would_choose_again') ? color : '#14141c';
  let stroke = answered ? color : NEUTRAL_STROKE;
  let width = answered ? 1.6 : 1;
  if (has('not_interested')) { stroke = '#71717a'; width = 1.4; }
  if (has('want_to_explore')) { stroke = '#ffffff'; width = 3; }
  return `<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
}

export function nodeAriaLabel(n, stateById) {
  const kind = n.type === 'domain' ? 'Area' : 'Concept';
  const st = n.relationship_states.length ? n.relationship_states.map(s => stateById[s]?.label || s).join(', ') : 'not answered';
  return `${kind}: ${n.label}. ${st}.`;
}

// Answers that read as "into it" glow; how much depends on the words picked (intensity.js — view only).
export const GLOW_STATES = ['appealing', 'enjoy_or_would_choose_again', 'currently_practice', 'want_to_explore'];
export const isLit = states => states.some(s => GLOW_STATES.includes(s));
const gid = color => `bg${color.replace('#', '')}`;
// Soft glow = a radial gradient per colour (much cheaper to pan/zoom than a blur filter on every node).
function glowSvg(color, r, warmth) {
  const g = GLOW[warmth];
  return g ? `<circle r="${r + g.pad}" fill="url(#${gid(color)})" opacity="${g.op}" class="beta-glow" data-w="${warmth}" pointer-events="none"/>` : '';
}

// Label outside the ring, along the radius (radial layout); falls back to a label under the node.
function radialLabel(n, r, angle, answered, selected) {
  const deg = (angle * 180) / Math.PI;
  const left = Math.cos(angle) < 0;
  const off = r + 9;
  return `<text class="${!answered && !selected ? 'beta-lbl-minor' : ''}" transform="rotate(${(left ? deg + 180 : deg).toFixed(1)})" x="${left ? -off : off}" y="3.5"
      text-anchor="${left ? 'end' : 'start'}" font-family="Inter, sans-serif" style="font-size:calc(11px * var(--ls, 1))"
      fill="${answered ? '#f4f4f5' : '#8b8b96'}" pointer-events="none">${esc(short(n.label, 25))}</text>`;
}

export function renderNodeSvg(n, p, { selected, dimmed, collapsed, stateById, radial = false, warmth = null }) {
  const r = NODE_R[n.type];
  const answered = n.answer_status === 'answered';
  const states = n.relationship_states;
  const color = answered ? n.color : NEUTRAL_STROKE;
  const w = warmth ?? (radial ? warmthOf(states) : 0);
  const label = radial && n.type === 'concept' && Number.isFinite(p.a) ? radialLabel(n, r, p.a, answered, selected)
    : `<text class="${n.type === 'concept' && !answered && !selected ? 'beta-lbl-minor' : ''}" y="${r + 15 + (states.length ? 6 : 0)}" text-anchor="middle" font-family="Inter, sans-serif"
      style="font-size:calc(${n.type === 'domain' ? 12.5 : 10.5}px * var(--ls, 1))" font-weight="${n.type === 'domain' ? 600 : 400}"
      fill="${answered ? '#f4f4f5' : '#a1a1aa'}" pointer-events="none"${radial && n.type === 'domain' ? ' paint-order="stroke" stroke="#07070c" stroke-width="4"' : ''}>${esc(radial && n.type === 'domain' ? domainShort(n.label) : short(n.label, n.type === 'domain' ? 30 : 24))}</text>`;
  return `<g class="beta-node" data-id="${n.id}" data-status="${n.answer_status}" data-states="${states.join(' ')}" data-w="${w}"
      transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})" opacity="${dimmed ? 0.22 : 1}"
      tabindex="0" role="button" aria-label="${esc(nodeAriaLabel(n, stateById))}"
      onclick="app.betaSelectNode('${n.id}')"
      onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();app.betaSelectNode('${n.id}')}">
    <title>${esc(n.label)}</title>
    ${glowSvg(n.color, r, w)}
    ${selected ? `<circle r="${r + 18}" fill="none" stroke="#ffffff" stroke-opacity="0.75" stroke-width="1.5"/>` : ''}
    <circle r="${r + 16}" fill="transparent"/>
    <circle class="beta-focus" r="${r + 21}" fill="none" stroke="#c4b5fd" stroke-width="2.5" stroke-dasharray="5 3"/>
    ${stateDecorations(states, r, color)}
    ${baseCircle(states, answered, r, n.color)}
    ${n.type === 'domain' && !answered ? `<circle r="${r - 7}" fill="none" stroke="${n.color}" stroke-opacity="0.55" stroke-width="2"/>` : ''}
    ${stateMarkers(states, r)}
    ${collapsed ? `<text y="5" text-anchor="middle" font-size="15" fill="#fff" pointer-events="none">+</text>` : ''}
    ${label}
  </g>`;
}

export function renderEdgesSvg(model, pos, visible, selectedId) {
  return model.edges.filter(e => visible.has(e.source) && visible.has(e.target)).map(e => {
    const a = pos[e.source], b = pos[e.target];
    const hi = selectedId && (e.source === selectedId || e.target === selectedId);
    // Uniform thickness: edges mean taxonomy membership only, never strength.
    return `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}"
      stroke="${hi ? '#e9d5ff' : '#ffffff'}" stroke-opacity="${hi ? 0.7 : 0.12}" stroke-width="1.2"
      ${e.type === 'related_to' ? 'stroke-dasharray="4 4"' : ''}/>`;
  }).join('');
}

// Neural-style edges for the radial layout: core → areas, area → its concepts (curved),
// and faint curves to a concept's other areas. Width/brightness = how warm the person's own words are (view-only, intensity.js).
export function renderRadialEdgesSvg(model, pos, visible, selectedId, hubW = {}) {
  const byId = Object.fromEntries(model.nodes.map(n => [n.id, n]));
  const out = [];
  model.nodes.filter(n => n.type === 'domain' && visible.has(n.id)).forEach(d => {
    const p = pos[d.id];
    const e = EDGE[hubW[d.id] || 0];
    const on = d.answer_status === 'answered' || hubW[d.id] > 0;
    out.push(`<line x1="0" y1="0" x2="${p.x}" y2="${p.y}" stroke="${d.color}" stroke-opacity="${on ? Math.max(0.2, e.op) : 0.1}" stroke-width="${(e.w + 0.3).toFixed(1)}"/>`);
  });
  model.edges.filter(e => e.type === 'belongs_to' && visible.has(e.source) && visible.has(e.target)).forEach(e => {
    const k = byId[e.source], d = byId[e.target];
    const a = pos[k.id], b = pos[d.id];
    const primary = k.domain_ids[0] === d.id;
    const hi = selectedId && (selectedId === k.id || selectedId === d.id);
    const w = warmthOf(k.relationship_states);
    const mid = 390;
    const ca = Math.atan2(a.y, a.x), cb = Math.atan2(b.y, b.x);
    const path = primary
      ? `M ${b.x} ${b.y} C ${(Math.cos(cb) * mid).toFixed(1)} ${(Math.sin(cb) * mid).toFixed(1)}, ${(Math.cos(ca) * mid).toFixed(1)} ${(Math.sin(ca) * mid).toFixed(1)}, ${a.x} ${a.y}`
      : `M ${b.x} ${b.y} Q ${((a.x + b.x) * 0.18).toFixed(1)} ${((a.y + b.y) * 0.18).toFixed(1)}, ${a.x} ${a.y}`;
    // Strength follows the person's own words (view-only emphasis): "Love it" paths are thick and bright.
    const st = k.answer_status === 'answered' ? EDGE[w] : { op: 0.06, w: 1 };
    const op = hi ? 0.95 : primary ? st.op : st.op * 0.3;
    out.push(`<path d="${path}" fill="none" stroke="${hi ? '#f5f3ff' : d.color}" stroke-opacity="${op.toFixed(2)}" stroke-width="${(hi ? Math.max(1.8, st.w) : primary ? st.w : 1).toFixed(1)}" data-w="${w}"${primary ? '' : ' stroke-dasharray="3 5"'}/>`);
  });
  return out.join('');
}

// Decorative background + central core for the radial view (no data).
export function radialBackdrop() {
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stars = Array.from({ length: 140 }, () => `<circle cx="${(rnd() * 1800 - 900).toFixed(0)}" cy="${(rnd() * 1800 - 900).toFixed(0)}" r="${(rnd() * 1.2 + 0.3).toFixed(2)}" fill="#ffffff" opacity="${(rnd() * 0.35 + 0.05).toFixed(2)}"/>`).join('');
  return `<g pointer-events="none">${stars}
    <circle r="560" fill="url(#betaNebula)"/>
    <circle r="270" fill="none" stroke="#ffffff" stroke-opacity="0.04"/><circle r="480" fill="none" stroke="#ffffff" stroke-opacity="0.04"/></g>`;
}
export function radialCore() {
  return `<g pointer-events="none"><circle r="30" fill="#f5f3ff" opacity="0.35" filter="url(#betaGlow)"/>
    <circle r="15" fill="#f5f3ff"/><text y="34" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" letter-spacing="2" fill="#c4b5fd">YOU</text></g>`;
}

export const SVG_DEFS = `<defs><filter id="betaGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7"/></filter>
  <radialGradient id="betaNebula"><stop offset="0%" stop-color="#7c3aed" stop-opacity="0.16"/><stop offset="60%" stop-color="#4c1d95" stop-opacity="0.06"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>${[...new Set([...Object.values(DOMAIN_COLORS), '#a1a1aa', '#5b5b66'])].map(c => `<radialGradient id="${gid(c)}"><stop offset="30%" stop-color="${c}" stop-opacity="1"/><stop offset="100%" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}<radialGradient id="betaHalo"><stop offset="40%" stop-color="#a78bfa" stop-opacity="0.55"/><stop offset="100%" stop-color="#a78bfa" stop-opacity="0"/></radialGradient></defs>`;

// Small legend icon for one state (or 'unanswered').
export function legendIcon(stateId) {
  const r = 7;
  const states = stateId === 'unanswered' ? [] : [stateId];
  return `<svg width="40" height="40" viewBox="-20 -20 40 40" aria-hidden="true">${SVG_DEFS}
    ${stateDecorations(states, r, '#c084fc')}${baseCircle(states, stateId !== 'unanswered', r, '#c084fc')}${stateMarkers(states, r)}</svg>`;
}
