// Image export for the wheel and radargram: SVG in the page → standalone SVG → canvas → PNG.
// A sensitive-content warning is always shown first (in-page, Cancel / Save image / Open image).
// The SVG is built from `this.beta` only, so private boundaries and hard limits are never in it;
// on top of that every id / data-* / handler / <title> is stripped before rasterising.
// Downloads are blocked on some hosts (claude.ai artifact sandbox), so "Open image" shows the PNG in-page.
import { esc } from './views/ui-kit.js';
import { SUPPORTER_LOOK } from '../config.js';

export const EXPORT_BG = '#09090e';
export const EXPORT_KINDS = { wheel: { svgId: 'betaWheel', title: 'Wheel' }, radar: { svgId: 'betaRadar', title: 'Radargram' }, tiers: { svgId: null, title: 'Tiers' } };

// Pure: strip interactivity, ids, data attributes and tooltips. With `neutral`, also drop branding/title marks.
export function sanitizeSvgMarkup(markup, { neutral = false } = {}) {
  let s = String(markup);
  s = s.replace(/<title>[\s\S]*?<\/title>/g, '');
  if (neutral) s = s.replace(/<text\b[^>]*\bdata-brand="1"[^>]*>[\s\S]*?<\/text>/g, '');
  s = s.replace(/\s(?:on[a-z]+|tabindex|role|class|style|aria-[a-z-]+|data-[a-z0-9-]+|focusable)="[^"]*"/gi, '');
  return s;
}

// Pure: wrap sanitized markup as a standalone, sized SVG with a dark background (+ footer unless neutral).
export function buildExportSvg(markup, { neutral = false, title = '', size = 1600, supporter = false } = {}) {
  const clean = sanitizeSvgMarkup(markup, { neutral });
  const vb = (clean.match(/viewBox="([^"]+)"/) || [])[1] || '0 0 800 800';
  const [x, y, w, h] = vb.trim().split(/[\s,]+/).map(Number);
  const footer = neutral ? 0 : Math.round(h * 0.07);
  const H = h + footer;
  if (supporter && !neutral) return supporterFrame({ inner: clean.replace(/^[\s\S]*?<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, ''), x, y, w, h, size, title });
  const outW = size, outH = Math.round((size * H) / w);
  const inner = clean.replace(/^[\s\S]*?<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const foot = neutral ? '' : `<text x="${x + w / 2}" y="${y + h + footer * 0.62}" text-anchor="middle" font-size="${(footer * 0.34).toFixed(1)}" fill="#a1a1aa" font-family="Inter, Helvetica, Arial, sans-serif" letter-spacing="2">KINKY SYNAPSES · ${esc(title.toUpperCase())} · PRIVATE</text>`;
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${x} ${y} ${w} ${H}" width="${outW}" height="${outH}">`
      + `<rect x="${x}" y="${y}" width="${w}" height="${H}" fill="${EXPORT_BG}"/>${inner}${foot}</svg>`,
    width: outW,
    height: outH
  };
}

// The supporter look: same content, a gold rope around it. A picture's frame only: never more data, never a rank.
export function supporterFrame({ inner, x, y, w, h, size, title }) {
  const m = w * 0.075, foot = w * 0.085, X = x - m, Y = y - m, W = w + 2 * m, H = h + 2 * m + foot;
  const a = w * 0.026, r = w * 0.05, S = w * 0.03; // rope inset, corner, strand length
  const rope = (() => {
    const L = X + a, T = Y + a, R = X + W - a, B = Y + H - a, pts = [];
    const side = (x1, y1, x2, y2) => { const d = Math.hypot(x2 - x1, y2 - y1), n = Math.round(d / S); for (let i = 0; i < n; i++) pts.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n]); };
    const turn = (cx, cy, from) => { const n = Math.round((Math.PI * r / 2) / S); for (let i = 0; i < n; i++) { const t = (from + 90 * i / n) * Math.PI / 180; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } };
    side(L + r, T, R - r, T); turn(R - r, T + r, 270); side(R, T + r, R, B - r); turn(R - r, B - r, 0); side(R - r, B, L + r, B); turn(L + r, B - r, 90); side(L, B - r, L, T + r); turn(L + r, T + r, 180);
    return pts.map(([px, py], i) => { const [nx, ny] = pts[(i + 1) % pts.length], g = Math.atan2(ny - py, nx - px) * 180 / Math.PI + 32;
      return `<ellipse cx="${((px + nx) / 2).toFixed(1)}" cy="${((py + ny) / 2).toFixed(1)}" rx="${(S * 0.72).toFixed(1)}" ry="${(S * 0.27).toFixed(1)}" fill="url(#ksGold)" stroke="#3b2607" stroke-width="${(S * 0.06).toFixed(1)}" transform="rotate(${g.toFixed(1)} ${((px + nx) / 2).toFixed(1)} ${((py + ny) / 2).toFixed(1)})"/>`; }).join('');
  })();
  const ty = y + h + m * 0.2 + foot * 0.55, font = 'font-family="Inter, Helvetica, Arial, sans-serif"';
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${X} ${Y} ${W} ${H}" width="${size}" height="${Math.round(size * H / W)}"><defs><linearGradient id="ksGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".45" stop-color="#e0ac45"/><stop offset="1" stop-color="#8a5a12"/></linearGradient><radialGradient id="ksGlow" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#2a1a3d"/><stop offset="1" stop-color="#08080c"/></radialGradient></defs>`
      + `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="url(#ksGlow)"/>${inner}${rope}`
      + `<text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-size="${(w * 0.024).toFixed(1)}" fill="#f0cf85" ${font} letter-spacing="${(w * 0.004).toFixed(1)}">${esc(title)} · Kinky Synapses</text>`
      + `<text x="${x + w / 2}" y="${ty + w * 0.032}" text-anchor="middle" font-size="${(w * 0.017).toFixed(1)}" fill="#c9a35a" ${font} letter-spacing="${(w * 0.006).toFixed(1)}">SUPPORTER</text></svg>`,
    width: size, height: Math.round(size * H / W)
  };
}

export function exportFileName(kind, neutral, date = new Date()) {
  const d = date.toISOString().slice(0, 10);
  return neutral ? `image-${d}.png` : `kinky-synapses-${kind}-${d}.png`;
}

function rasterize(svg, width, height) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = EXPORT_BG;
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      } catch (e) { reject(e); }
    };
    img.onerror = () => reject(new Error('Could not draw the image'));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

export const betaExportImageMethods = {
  betaExportImageStart(kind) {
    if (!EXPORT_KINDS[kind]) return;
    this.betaExportUi = { kind, step: 'warn', neutral: false, dataUrl: null, show: false, busy: false, error: null };
    this.renderBeta();
    document.getElementById('betaExportPanel')?.focus();
  },

  betaExportImageCancel() {
    this.betaExportUi = null; // also drops the generated PNG from memory
    this.renderBeta();
  },

  betaExportSetNeutral(on) {
    if (this.betaExportUi) this.betaExportUi.neutral = Boolean(on);
  },

  // The exact standalone SVG that is rasterised (exposed for tests).
  betaExportSvgMarkup(kind = this.betaExportUi?.kind) {
    const k = EXPORT_KINDS[kind];
    const el = k && k.svgId && document.getElementById(k.svgId);
    if (!el && kind !== 'tiers') return null;
    const markup = el ? new XMLSerializer().serializeToString(el) : this.tiersImageMarkup();
    return buildExportSvg(markup, { neutral: Boolean(this.betaExportUi?.neutral), title: k.title, supporter: SUPPORTER_LOOK });
  },

  async betaExportImageSave(openInPage = false) {
    const ui = this.betaExportUi;
    if (!ui || ui.busy) return;
    const built = this.betaExportSvgMarkup(ui.kind);
    if (!built) return;
    ui.busy = true;
    try {
      ui.dataUrl = await rasterize(built.svg, built.width, built.height);
      ui.step = 'done';
      ui.error = null;
      ui.show = Boolean(openInPage);
      if (!openInPage) {
        const a = document.createElement('a');
        a.href = ui.dataUrl;
        a.download = exportFileName(ui.kind, ui.neutral);
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch (e) {
      ui.error = 'The image could not be created in this browser.';
    } finally {
      ui.busy = false;
    }
    if (this.betaExportUi === ui) this.renderBeta();
  },

  betaExportToggleShow() {
    if (!this.betaExportUi?.dataUrl) return;
    this.betaExportUi.show = !this.betaExportUi.show;
    this.renderBeta();
  },

  renderBetaExportButton(kind) {
    return `<button type="button" onclick="app.betaExportImageStart('${kind}')" data-focus-key="export:${kind}:start"
      class="min-h-[44px] px-3 rounded-lg border border-white/15 bg-black/40 text-xs font-mono text-zinc-200 hover:bg-white/[0.06]">Save as image…</button>`;
  },

  renderBetaExportPanel(kind) {
    const ui = this.betaExportUi;
    if (!ui || ui.kind !== kind) return '';
    const btn = (label, onclick, primary = false, key = '') => `<button type="button" onclick="${onclick}" ${key ? `data-focus-key="export:${key}"` : ''}
      class="min-h-[44px] px-3 rounded-lg border text-xs ${primary ? 'border-purple-500 bg-purple-600 text-white' : 'border-white/15 bg-black/40 text-zinc-200'}">${label}</button>`;
    const what = EXPORT_KINDS[kind].title.toLowerCase();
    if (ui.step === 'warn') {
      return `<div id="betaExportPanel" tabindex="-1" role="region" aria-labelledby="betaExportTitle" data-export-step="warn"
        class="mx-2 sm:mx-4 mt-2 p-3 rounded-xl border border-amber-400/40 bg-amber-500/[0.07] space-y-2 focus:outline-none">
        <h3 id="betaExportTitle" class="text-sm font-semibold text-amber-100">Before you save: this image shows private interests</h3>
        <p class="text-xs text-zinc-200">This picture of your ${what} shows your answers. Anyone who sees it — or any app or cloud backup that syncs your photos and downloads — can read it. Private boundaries, hard limits and notes are never included.</p>
        ${kind === 'tiers' ? this.renderTiersImageChoices() : ''}
        <label class="flex items-center gap-2 text-xs text-zinc-200"><input id="betaExportNeutral" type="checkbox" class="w-4 h-4 accent-purple-500" ${ui.neutral ? 'checked' : ''}
          onchange="app.betaExportSetNeutral(this.checked)"/>Neutral image: no app name, title or footer (and a neutral file name)</label>
        <div class="flex flex-wrap gap-2">${btn('Cancel', 'app.betaExportImageCancel()', false, 'cancel')}${btn('Save image', 'app.betaExportImageSave(false)', true, 'save')}${btn('Open image', 'app.betaExportImageSave(true)', false, 'open')}</div>
        <p class="text-xs text-zinc-400">“Open image” shows it on this page instead — long-press (phone) or right-click to save it, useful where downloads are blocked.</p>
      </div>`;
    }
    return `<div id="betaExportPanel" tabindex="-1" role="region" aria-labelledby="betaExportTitle" data-export-step="done"
      class="mx-2 sm:mx-4 mt-2 p-3 rounded-xl border border-white/15 bg-black/50 space-y-2 focus:outline-none">
      <h3 id="betaExportTitle" class="text-sm font-semibold text-white">${ui.error ? 'Image not created' : 'Image created'}</h3>
      <p class="text-xs text-zinc-300">${ui.error ? esc(ui.error) : 'If nothing was downloaded (some hosts block downloads), open the image and long-press or right-click it to save. Close removes it from this page.'}</p>
      <div class="flex flex-wrap gap-2">${ui.dataUrl ? btn(ui.show ? 'Hide image' : 'Open image', 'app.betaExportToggleShow()', false, 'toggle') : ''}${btn('Close', 'app.betaExportImageCancel()', true, 'close')}</div>
      ${ui.show && ui.dataUrl ? `<img id="betaExportImg" src="${ui.dataUrl}" alt="Exported image of your ${what}" class="block w-full max-w-[640px] mx-auto rounded-lg border border-white/10"/>` : ''}
    </div>`;
  }
};
