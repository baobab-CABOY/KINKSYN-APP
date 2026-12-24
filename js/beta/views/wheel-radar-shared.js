// Shared pure helpers for the wheel and radargram views (geometry, answer → segment/spoke kind).
// No numbers, totals or scores: wheel segments show non-ordered kinds; radar spokes mirror single answers.
import { esc } from './ui-kit.js';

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

export const pt = (r, a) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
export const arc = (r0, r1, a0, a1) => {
  if (a1 - a0 >= Math.PI * 2 - 1e-6) return ringPath(r0, r1); // a full circle can't be one SVG arc
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${pt(r1, a0)} A${r1} ${r1} 0 ${large} 1 ${pt(r1, a1)} L${pt(r0, a1)} A${r0} ${r0} 0 ${large} 0 ${pt(r0, a0)} Z`;
};
export const ringPath = (r0, r1) => `M${r1} 0 A${r1} ${r1} 0 1 1 ${-r1} 0 A${r1} ${r1} 0 1 1 ${r1} 0 Z M${r0} 0 A${r0} ${r0} 0 1 0 ${-r0} 0 A${r0} ${r0} 0 1 0 ${r0} 0 Z`;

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
export const textArc = (r, a0, a1) => {
  const mid = (a0 + a1) / 2;
  const lower = Math.sin(mid) > 0.05;
  return lower ? `M${pt(r, a1)} A${r} ${r} 0 0 0 ${pt(r, a0)}` : `M${pt(r, a0)} A${r} ${r} 0 0 1 ${pt(r, a1)}`;
};
export const HATCH = id => `<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#16161c"/><line x1="0" y1="0" x2="0" y2="7" stroke="#6b6b75" stroke-width="2.4"/></pattern>`;

export const FANTASY = id => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="8" height="8" fill="#2e1065"/><line x1="0" y1="0" x2="0" y2="8" stroke="#a78bfa" stroke-width="3"/></pattern>`;

// Brightness follows the person's own word (Love it > Yes > Want to try > Maybe). View only, never a number.
const LIT = [0.95, 0.4, 0.62, 0.82, 1];
export function segStyle(kind, color, warmth = 0, edge = true) {
  return {
    interest: `fill="${color}" fill-opacity="${LIT[warmth]}"${warmth === 4 && edge ? ' stroke="#fff" stroke-width="2"' : ''}`,
    fantasy: 'fill="url(#wFant)"',
    lit: `fill="${color}" fill-opacity="0.55"`,
    no: 'fill="url(#wHatch)"',
    unsure: `fill="${color}" fill-opacity="0.16" stroke="#e4e4e7" stroke-width="1.3" stroke-dasharray="3 3"`,
    none: `fill="${color}" fill-opacity="0.16"`
  }[kind];
}

export function radialLabel(text, angle, r, { size = 12, max = 28, fill = '#e4e4e7', weight = 500, wrap = false } = {}) {
  let deg = (angle * 180) / Math.PI;
  const left = Math.cos(angle) < 0;
  if (left) deg += 180;
  const cut = x => (x.length > max ? `${x.slice(0, max - 1)}…` : x);
  let lines = [cut(text)];
  if (wrap && text.length > max) { // two lines instead of cutting the words
    const words = text.split(' ');
    let a = words.shift();
    while (words.length && `${a} ${words[0]}`.length <= max) a += ` ${words.shift()}`;
    lines = words.length ? [a, cut(words.join(' '))] : [cut(a)];
  }
  const x = Math.cos(angle) * r, y = Math.sin(angle) * r;
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${deg.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"
    text-anchor="${left ? 'end' : 'start'}" dominant-baseline="middle" font-size="${size}" font-weight="${weight}" fill="${fill}"
    font-family="Inter, sans-serif" pointer-events="none">${lines.length === 1 ? esc(lines[0]) : lines.map((l, i) => `<tspan x="${x.toFixed(1)}" dy="${i ? size * 1.05 : -size * 0.5}">${esc(l)}</tspan>`).join('')}</text>`;
}

