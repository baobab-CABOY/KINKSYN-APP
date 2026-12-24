// Supporter frames for saved images (0.13.1). PURE. A frame changes the border and nothing else: never more data,
// never a rank. Switched off (config SUPPORTER_LOOK); owner decision 2026-12-24: keep the gold rope, offer more choices.
import { SPACES } from '../data/spaces-v1.js';

const f1 = n => n.toFixed(1);
const FONT = 'font-family="Inter, Helvetica, Arial, sans-serif"';

// Points along a rounded rectangle, evenly spaced: [x, y, angle°].
export function around({ X, Y, W, H, a, r, step }) {
  const L = X + a, T = Y + a, R = X + W - a, B = Y + H - a, sw = R - L - 2 * r, sh = B - T - 2 * r, q = Math.PI * r / 2;
  const total = 2 * (sw + sh) + 4 * q, n = Math.max(8, Math.round(total / step / 2) * 2), out = [];
  const parts = [[sw, d => [L + r + d, T, 0]], [q, d => arc(R - r, T + r, 270, d)], [sh, d => [R, T + r + d, 90]], [q, d => arc(R - r, B - r, 0, d)],
    [sw, d => [R - r - d, B, 180]], [q, d => arc(L + r, B - r, 90, d)], [sh, d => [L, B - r - d, 270]], [q, d => arc(L + r, T + r, 180, d)]];
  function arc(cx, cy, from, d) { const t = (from + 90 * d / q) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t), from + 90 * d / q + 90]; }
  for (let i = 0; i < n; i++) { let d = total * i / n; for (const [len, at] of parts) { if (d < len) { out.push(at(d)); break; } d -= len; } }
  return out;
}
const rect = (g, a, r, extra) => `<rect x="${f1(g.X + a)}" y="${f1(g.Y + a)}" width="${f1(g.W - 2 * a)}" height="${f1(g.H - 2 * a)}" rx="${f1(r)}" fill="none" ${extra}/>`;
const lin = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rope = (g, a, s, fill, edge) => around({ ...g, a, r: g.w * 0.05, step: s }).map(([x, y, t]) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(s * 0.72)}" ry="${f1(s * 0.27)}" fill="url(#${fill})" stroke="${edge}" stroke-width="${f1(s * 0.06)}" transform="rotate(${f1(t + 32)} ${f1(x)} ${f1(y)})"/>`).join('');
function dice(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

export const SUPPORTER_FRAMES = [
  { id: 'gold', name: 'Gold rope', ink: '#f0cf85', soft: '#c9a35a', glow: '#2a1a3d',
    defs: lin('sfGold', [[0, '#fff1c2'], [0.45, '#e0ac45'], [1, '#8a5a12']]),
    draw: g => rope(g, g.w * 0.026, g.w * 0.03, 'sfGold', '#3b2607') },
  { id: 'red', name: 'Red rope', ink: '#ffb4b4', soft: '#e06c6c', glow: '#33101a',
    defs: lin('sfRed', [[0, '#ff9a8f'], [0.45, '#d1263a'], [1, '#6d0a1a']]),
    draw: g => rope(g, g.w * 0.018, g.w * 0.02, 'sfRed', '#3a0510') + rope(g, g.w * 0.037, g.w * 0.02, 'sfRed', '#3a0510') },
  { id: 'steel', name: 'Steel chain', ink: '#e5e9f0', soft: '#a3adbd', glow: '#16202e',
    defs: lin('sfSteel', [[0, '#ffffff'], [0.5, '#9aa5b5'], [1, '#4b5563']]),
    draw: g => { const s = g.w * 0.03, b = s * 0.24; return around({ ...g, a: g.w * 0.028, r: g.w * 0.06, step: s }).map(([x, y, t], i) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(t)})">${i % 2
      ? `<rect x="${f1(-s * 0.75)}" y="${f1(-b / 2)}" width="${f1(s * 1.5)}" height="${f1(b)}" rx="${f1(b / 2)}" fill="#cbd5e1" stroke="#111827" stroke-width="${f1(b * 0.2)}"/>`
      : `<rect x="${f1(-s * 0.82)}" y="${f1(-s * 0.42)}" width="${f1(s * 1.64)}" height="${f1(s * 0.84)}" rx="${f1(s * 0.42)}" fill="none" stroke="#111827" stroke-width="${f1(b * 1.35)}"/><rect x="${f1(-s * 0.82)}" y="${f1(-s * 0.42)}" width="${f1(s * 1.64)}" height="${f1(s * 0.84)}" rx="${f1(s * 0.42)}" fill="none" stroke="#c3ccd9" stroke-width="${f1(b)}"/>`}</g>`).join(''); } },
  { id: 'leather', name: 'Leather', ink: '#f1dcc4', soft: '#b99673', glow: '#1d1512',
    defs: lin('sfHide', [[0, '#3a2a22'], [0.5, '#211713'], [1, '#120c0a']]) + '<radialGradient id="sfStud" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#b8b8c0"/><stop offset="1" stop-color="#4a4a52"/></radialGradient>',
    draw: g => { const u = g.w, band = u * 0.046, m = u * 0.03;
      const stitch = a => rect(g, a, u * 0.03, `stroke="#e9cfae" stroke-width="${f1(u * 0.0032)}" stroke-dasharray="${f1(u * 0.012)} ${f1(u * 0.008)}" stroke-linecap="round"`);
      const studs = around({ ...g, a: m, r: u * 0.035, step: u * 0.115 }).map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(u * 0.0105)}" fill="url(#sfStud)" stroke="#0a0706" stroke-width="${f1(u * 0.002)}"/>`).join('');
      return rect(g, m, u * 0.035, `stroke="#0a0706" stroke-width="${f1(band * 1.12)}"`) + rect(g, m, u * 0.035, `stroke="url(#sfHide)" stroke-width="${f1(band)}"`) + stitch(m - band * 0.33) + stitch(m + band * 0.33) + studs; } },
  { id: 'moons', name: 'Moon cycle', ink: '#ece4fb', soft: '#b7a6de', glow: '#1c1636',
    defs: '<radialGradient id="sfMoon" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ece4fb"/><stop offset="1" stop-color="#a99bd0"/></radialGradient>',
    draw: g => { const u = g.w, a = u * 0.034, size = u * 0.036, k = size / 64;
      const n = around({ ...g, a, r: u * 0.05, step: u * 0.105 }), dots = around({ ...g, a, r: u * 0.05, step: u * 0.0131 });
      return dots.map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(u * 0.0011)}" fill="#c4b5fd" opacity=".75"/>`).join('')
        + n.map(([x, y], i) => `<g transform="translate(${f1(x - size / 2)} ${f1(y - size / 2)}) scale(${k.toFixed(4)})"><circle cx="32" cy="32" r="42" fill="#0b0912"/><circle cx="32" cy="32" r="29" fill="#0b0b11" stroke="#8f82b8" stroke-width="2"/><path d="${SPACES[i % SPACES.length].moon}" fill="url(#sfMoon)"/></g>`).join(''); } },
  { id: 'synapse', name: 'Synapses', ink: '#d8f7f1', soft: '#8fd8cc', glow: '#101c2c', defs: '',
    draw: g => { const u = g.w, rnd = dice(20261224), tones = ['#5eead4', '#a78bfa', '#fb7185', '#7dd3fc'];
      let s = '';
      for (let k = 0; k < 4; k++) {
        const ph = rnd() * 6.28, turns = 9 + k * 4, amp = u * (0.008 + 0.005 * rnd()), p = around({ ...g, a: u * 0.032, r: u * 0.05, step: u * 0.008 });
        const line = p.map(([x, y, t], i) => { const o = amp * Math.sin(ph + turns * 6.283 * i / p.length) + amp * 0.4 * Math.sin(ph * 2 + turns * 2 * 6.283 * i / p.length), z = (t + 90) * Math.PI / 180; return [x + o * Math.cos(z), y + o * Math.sin(z)]; });
        const d = `M${line.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}Z`;
        s += `<path d="${d}" fill="none" stroke="${tones[k]}" stroke-width="${f1(u * 0.007)}" opacity=".14"/><path d="${d}" fill="none" stroke="${tones[k]}" stroke-width="${f1(u * 0.0017)}" opacity=".9"/>`;
        for (let i = 0; i < 12; i++) { const [x, y] = line[Math.floor(rnd() * line.length)], r = u * (0.0022 + 0.0026 * rnd()); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 3.2)}" fill="${tones[k]}" opacity=".22"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#ffffff"/>`; }
      }
      return s; } }
];
export const frameById = Object.fromEntries(SUPPORTER_FRAMES.map(f => [f.id, f]));

// Same content, framed. `title` must already be escaped.
export function supporterFrame({ inner, x, y, w, h, size, title, frame = 'gold' }) {
  const k = frameById[frame] || frameById.gold;
  const m = w * 0.08, foot = w * 0.085, X = x - m, Y = y - m, W = w + 2 * m, H = h + 2 * m + foot;
  const ty = y + h + m * 0.2 + foot * 0.55, height = Math.round(size * H / W);
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${X} ${Y} ${W} ${H}" width="${size}" height="${height}"><defs>${k.defs}<radialGradient id="sfGlow" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="${k.glow}"/><stop offset="1" stop-color="#08080c"/></radialGradient></defs>`
      + `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="url(#sfGlow)"/>${inner}${k.draw({ X, Y, W, H, w })}`
      + `<text x="${x + w / 2}" y="${f1(ty)}" text-anchor="middle" font-size="${f1(w * 0.024)}" fill="${k.ink}" ${FONT} letter-spacing="${f1(w * 0.004)}">${title} · Kinky Synapses</text>`
      + `<text x="${x + w / 2}" y="${f1(ty + w * 0.032)}" text-anchor="middle" font-size="${f1(w * 0.017)}" fill="${k.soft}" ${FONT} letter-spacing="${f1(w * 0.006)}">SUPPORTER</text></svg>`,
    width: size, height
  };
}
