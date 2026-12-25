// Small HTML helpers shared by beta views. All text passes through escapeHtml.
import { escapeHtml } from '../../core/utils.js';
import { MAIN_ANSWERS, ANSWER_LOOK } from '../answers.js';

export const esc = escapeHtml;

// Stable key used by renderBeta (flow.js) to put keyboard focus back on the same control after a
// re-render. Defaults to the onclick string (ids/indices only), so equal actions share a key; renderBeta
// disambiguates duplicates by their order on the page.
export const focusKeyAttr = (key) => `data-focus-key="${esc(key)}"`;

// Toggle chip. `onclick` must be a trusted JS string (ids/indices only, never user text).
export function chip(label, selected, onclick, { title = '', tone = 'purple', focusKey = '' } = {}) {
  const on = {
    purple: 'border-purple-400/80 bg-purple-500/25 text-white',
    teal: 'border-teal-400/80 bg-teal-500/20 text-white',
    rose: 'border-rose-400/70 bg-rose-500/20 text-white'
  }[tone];
  return `<button type="button" onclick="${onclick}" ${focusKeyAttr(focusKey || onclick)} aria-pressed="${selected ? 'true' : 'false'}" ${title ? `title="${esc(title)}"` : ''}
    class="min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-[13px] text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 ${
      selected ? on : 'border-white/10 bg-black/40 text-zinc-300 hover:bg-white/[0.06]'
    }">${selected ? '<span aria-hidden="true">✓ </span>' : ''}${esc(label)}</button>`;
}

// Page title: the name first, one short line, then quiet facts (minutes, counts). `more` = the full small print, folded.
export function sectionTitle(meta, title, sub = '', more = '') {
  return `<div class="page-head">
    <h2 class="page-title">${esc(title)}</h2>
    ${sub ? `<p class="page-sub">${esc(sub)}</p>` : ''}
    ${meta ? `<p class="page-meta">${esc(meta)}</p>` : ''}
    ${more ? `<details class="page-more"><summary>Good to know</summary><p>${esc(more)}</p></details>` : ''}
  </div>`;
}

export function button(label, onclick, variant = 'ghost', extra = '', focusKey = '') {
  const cls = {
    primary: 'bg-purple-600 hover:bg-purple-500 text-white border-purple-500',
    teal: 'bg-teal-600 hover:bg-teal-500 text-white border-teal-500',
    ghost: 'bg-white/[0.04] hover:bg-white/[0.09] text-zinc-200 border-white/10',
    danger: 'bg-rose-600/80 hover:bg-rose-600 text-white border-rose-500'
  }[variant];
  return `<button type="button" onclick="${onclick}" ${focusKeyAttr(focusKey || onclick)} ${extra} class="min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 ${cls}">${esc(label)}</button>`;
}

export const card = (inner, extra = '') => `<div class="glass-panel rounded-2xl border border-white/10 p-4 sm:p-5 ${extra}">${inner}</div>`;

// The seven main answers as one-choice buttons (sign + colour + word). `call(id)` returns the onclick string.
export function answerChips(content, current, call, name = '') {
  return `<div class="flex flex-wrap gap-1.5" role="group" aria-label="${esc(name ? `Your answer: ${name}` : 'Your answer')}">${MAIN_ANSWERS.map(id => {
    const on = current === id, look = ANSWER_LOOK[id], onclick = call(id);
    return `<button type="button" onclick="${onclick}" ${focusKeyAttr(onclick)} aria-pressed="${on}" class="answer-chip" style="--c:${look.color}">
      <span aria-hidden="true" class="answer-sign">${look.sign}</span>${esc(content.stateById[id].label)}</button>`;
  }).join('')}</div>`;
}
