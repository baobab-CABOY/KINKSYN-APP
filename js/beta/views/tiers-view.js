// My tiers (0.13.0): the person's own answers, stacked. Owner rule 2026-12-23: only their own interests, only
// words they picked, never a number or a score, never a person, never consent. "Not for me" is not a low tier:
// it sits outside, folded. Reads `this.beta` only, so private limits can't appear here or in the image.
import { esc, answerChips } from './ui-kit.js';
import { ANSWER_LOOK } from '../answers.js';

export const TIER_ROWS = [
  { id: 'enjoy_or_would_choose_again', letter: 'A+' }, { id: 'appealing', letter: 'A' },
  { id: 'want_to_explore', letter: 'B' }, { id: 'curious', letter: 'C' }
];
export const ASIDE = ['fantasy_only', 'unsure', 'not_interested'];
const IMAGE_ASIDE = ['fantasy_only', 'not_interested']; // never in the image unless ticked

// Pure. → { stateId: [{ id, label }] } in the person's own order ("Put first" wins, then content order).
export function tierGroups(content, beta, visible = null) {
  const rank = new Map((beta.tierOrder || []).map((id, i) => [id, i]));
  const out = Object.fromEntries([...TIER_ROWS.map(t => t.id), ...ASIDE].map(id => [id, []]));
  content.concepts.forEach((k, i) => {
    const s = beta.responses[k.id]?.relationship_states?.[0];
    if (out[s] && (!visible || visible.has(k.id))) out[s].push({ id: k.id, label: k.label, r: rank.has(k.id) ? rank.get(k.id) - 1e6 : i });
  });
  Object.values(out).forEach(l => l.sort((a, b) => a.r - b.r));
  return out;
}

// Pure: standalone picture. Rows wrap; names are cut only when they could never fit.
export function tiersSvg(content, beta, { letters = false, aside = [], visible = null } = {}) {
  const g = tierGroups(content, beta, visible);
  const W = 1000, L = 210, H = 46, GAP = 10, F = 21;
  const rows = [...TIER_ROWS, ...IMAGE_ASIDE.filter(id => aside.includes(id)).map(id => ({ id }))].filter(t => g[t.id].length);
  let y = 96, body = `<text x="40" y="58" font-size="36" font-weight="700" fill="#ffffff" data-brand="1" font-family="Inter, Helvetica, Arial, sans-serif">My tiers</text>`;
  if (!rows.length) body += `<text x="40" y="130" font-size="24" fill="#d4d4d8" font-family="Inter, Helvetica, Arial, sans-serif">Nothing here yet</text>`;
  for (const t of rows) {
    const c = ANSWER_LOOK[t.id].color;
    let x = L + 24, line = 0, chips = '';
    for (const k of g[t.id]) {
      const text = k.label.length > 54 ? `${k.label.slice(0, 53)}…` : k.label;
      const w = Math.min(W - L - 64, Math.round(text.length * F * 0.56) + 32);
      if (x + w > W - 40 && x > L + 24) { x = L + 24; line++; }
      const cy = y + 14 + line * (H + GAP);
      chips += `<rect x="${x}" y="${cy}" width="${w}" height="${H}" rx="12" fill="${c}" fill-opacity=".2" stroke="${c}" stroke-opacity=".6"/><text x="${x + w / 2}" y="${cy + 30}" text-anchor="middle" font-size="${F}" fill="#ffffff" font-family="Inter, Helvetica, Arial, sans-serif">${esc(text)}</text>`;
      x += w + GAP;
    }
    const h = 28 + (line + 1) * (H + GAP) - GAP;
    const label = content.stateById[t.id].label;
    body += `<rect x="28" y="${y}" width="${W - 56}" height="${h}" rx="18" fill="#101017"/><rect x="28" y="${y}" width="${L - 28}" height="${h}" rx="18" fill="${c}"/>`
      + (letters && t.letter ? `<text x="${28 + (L - 28) / 2}" y="${y + h / 2 + 2}" text-anchor="middle" font-size="30" font-weight="700" fill="#0b0b10" font-family="Inter, Helvetica, Arial, sans-serif">${t.letter}</text><text x="${28 + (L - 28) / 2}" y="${y + h / 2 + 26}" text-anchor="middle" font-size="18" fill="#0b0b10" font-family="Inter, Helvetica, Arial, sans-serif">${esc(label)}</text>`
        : `<text x="${28 + (L - 28) / 2}" y="${y + h / 2 + 8}" text-anchor="middle" font-size="24" font-weight="700" fill="#0b0b10" font-family="Inter, Helvetica, Arial, sans-serif">${esc(label)}</text>`) + chips;
    y += h + 14;
  }
  return `<svg viewBox="0 0 ${W} ${y + 14}">${body}</svg>`;
}

export const betaTiersView = {
  tiersState() { return (this.tiersUi = this.tiersUi || { letters: false, pick: null, aside: [] }); },

  renderBetaTiers() {
    const c = this.betaContent, ui = this.tiersState();
    const { visible, matches } = this.betaMapModel();
    const g = tierGroups(c, this.beta, matches ? new Set([...visible].filter(id => matches.has(id))) : visible);
    const chip = (k, id) => `<button type="button" onclick="app.tierPick('${k.id}')" aria-pressed="${ui.pick === k.id}" data-tier-item="${k.id}" class="tier-chip" style="--c:${ANSWER_LOOK[id].color}">${esc(k.label)}</button>`;
    const editor = id => {
      const k = g[id].find(x => x.id === ui.pick);
      if (!k) return '';
      return `<div class="tier-edit" data-tier-edit="${k.id}"><p class="text-base font-semibold text-white">${esc(k.label)}</p>
        <p class="text-sm text-zinc-300">Moving it changes your answer.</p>
        ${answerChips(c, id, s => (s === id ? 'app.tierPick(null)' : `app.tierMove('${k.id}','${s}')`), k.label)}
        <div class="flex flex-wrap gap-2"><button type="button" onclick="app.tierFirst('${k.id}')" class="act-btn">Put first</button>
        <button type="button" onclick="app.betaMap.mode='list'; app.betaSelectNode('${k.id}')" class="act-btn">More about it</button>
        <button type="button" onclick="app.tierPick(null)" class="act-btn">Close</button></div></div>`;
    };
    const rows = TIER_ROWS.map(t => `<section class="tier-row" style="--c:${ANSWER_LOOK[t.id].color}" data-tier="${t.id}">
      <h3 class="tier-name">${ui.letters ? `<span class="tier-letter">${t.letter}</span>` : ''}${esc(c.stateById[t.id].label)}</h3>
      <div class="tier-items">${g[t.id].map(k => chip(k, t.id)).join('') || '<span class="text-sm text-zinc-400 self-center">Nothing here yet</span>'}</div>${editor(t.id)}</section>`).join('');
    const asides = ASIDE.filter(id => g[id].length).map(id => `<details class="tier-aside" data-tier="${id}" ${g[id].some(k => k.id === ui.pick) || ui.open === id ? 'open' : ''}>
      <summary>${esc(c.stateById[id].label)}</summary><div class="tier-items">${g[id].map(k => chip(k, id)).join('')}</div>${editor(id)}</details>`).join('');
    return `<div id="betaTiers" class="p-3 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2"><p class="text-sm text-zinc-300">Your answers, favourites on top.</p>
        <div class="flex gap-2"><button type="button" onclick="app.tierLetters()" aria-pressed="${ui.letters}" class="act-btn">Letters ${ui.letters ? 'on' : 'off'}</button>${this.renderBetaExportButton('tiers')}</div></div>
      ${this.renderBetaExportPanel('tiers')}
      ${rows}${asides}</div>`;
  },

  tierPick(id) { const ui = this.tiersState(); ui.pick = ui.pick === id ? null : id; this.renderBeta(); },
  tierLetters() { const ui = this.tiersState(); ui.letters = !ui.letters; this.renderBeta(); },
  tierMove(id, state) { this.tiersState().pick = null; this.betaConceptToggle(id, 'relationship_states', state); this.showToast(`Moved to ${this.betaContent.stateById[state].label}`); },
  tierFirst(id) {
    this.beta.tierOrder = [id, ...(this.beta.tierOrder || []).filter(x => x !== id)];
    this.tiersState().pick = null;
    this.betaSave();
    this.renderBeta();
  },
  tierAside(id, on) { const ui = this.tiersState(); ui.aside = on ? [...new Set([...ui.aside, id])] : ui.aside.filter(x => x !== id); },
  tiersImageMarkup() { const ui = this.tiersState(); return tiersSvg(this.betaContent, this.beta, { letters: ui.letters, aside: ui.aside }); },
  // Extra choices in the "Save as image" panel.
  renderTiersImageChoices() {
    const ui = this.tiersState();
    return `<p class="text-sm text-zinc-200">In the picture: Love it, Yes, Want to try, Maybe.</p>${IMAGE_ASIDE.map(id => `<label class="flex items-center gap-2 text-sm text-zinc-200 min-h-[44px]"><input type="checkbox" class="w-5 h-5 accent-purple-500" ${ui.aside.includes(id) ? 'checked' : ''} onchange="app.tierAside('${id}', this.checked)" data-tier-aside="${id}"/>Also show “${esc(this.betaContent.stateById[id].label)}”</label>`).join('')}`;
  }
};
