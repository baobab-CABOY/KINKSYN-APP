// Flash cards view: one pocket card per person, live from the current answers (cards.js is the pure builder).
// Shown as a toggle panel on every step, on the summary, and full screen ("scene mode") for keeping during play.
import { esc, button } from './ui-kit.js';
import { flashCards, cardText } from '../negotiation/cards.js';

const SECTIONS = [
  ['never', '✕', 'Never / not today', 'text-rose-200', 'border-rose-500/40'],
  ['careful', '⚠', 'Careful', 'text-amber-200', 'border-amber-400/30'],
  ['loves', '♥', 'Loves', 'text-emerald-200', 'border-emerald-400/30'],
  ['after', '☁', 'Aftercare', 'text-sky-200', 'border-sky-400/30']
];

function renderCard(card, { big = false } = {}) {
  const t = big ? 'text-lg sm:text-xl' : 'text-xs';
  const sec = ([key, icon, title, tone, border]) => {
    const s = card[key];
    if (!s.shown.length) return '';
    return `<div class="rounded-xl border ${border} bg-black/30 p-2 ${big ? 'sm:p-4' : ''}" data-card-sec="${key}">
      <div class="font-mono text-[10px] ${big ? 'sm:text-xs' : ''} uppercase tracking-wider ${tone}">${icon} ${title}</div>
      <ul class="${t} text-zinc-100 leading-snug mt-1 space-y-0.5">${s.shown.map(x => `<li>${esc(x)}</li>`).join('')}${s.more ? `<li class="text-zinc-500">+${s.more} more</li>` : ''}</ul></div>`;
  };
  return `<div class="rounded-2xl border ${card.who === 'a' ? 'border-purple-400/50' : 'border-teal-400/50'} bg-[#0d0d14] p-3 ${big ? 'sm:p-6' : ''} space-y-2" data-nego-card="${card.who}">
    <div class="flex items-baseline justify-between gap-2">
      <div class="${big ? 'text-2xl sm:text-3xl' : 'text-base'} font-semibold ${card.who === 'a' ? 'text-purple-100' : 'text-teal-100'}">${esc(card.name)}</div>
      <div class="font-mono text-[10px] text-zinc-500">${card.role ? esc(card.role) : ''}</div>
    </div>
    ${card.blocked ? `<div class="rounded-xl bg-rose-600/30 border border-rose-500 p-2 ${big ? 'text-xl' : 'text-sm'} font-semibold text-rose-100 text-center">NOT TODAY</div>` : ''}
    <div class="rounded-xl bg-rose-500/15 border border-rose-400/60 p-2 ${big ? 'sm:p-3' : ''}">
      <div class="font-mono text-[10px] uppercase tracking-wider text-rose-300">Stop</div>
      <div class="${big ? 'text-xl sm:text-2xl' : 'text-sm'} font-semibold text-white">${esc(card.stop)}</div>
    </div>
    ${card.feel ? `<p class="${big ? 'text-base' : 'text-[11px]'} text-zinc-400 italic">${esc(card.feel)}</p>` : ''}
    <div class="grid ${big ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'} gap-2">${SECTIONS.map(sec).join('')}</div>
  </div>`;
}

export const betaNegotiationCardsView = {
  renderNegoCards({ heading = true } = {}) {
    const cards = flashCards(this.nego, this.betaContent);
    return `<section class="glass-panel rounded-2xl border border-white/10 p-3 sm:p-4 space-y-3" aria-label="Flash cards" data-nego-cards>
      ${heading ? `<div class="flex flex-wrap items-center justify-between gap-2">
        <div><h3 class="text-sm font-semibold text-white">Flash cards</h3>
        <p class="text-[11px] text-zinc-400">The essentials about each of you, updated as you answer. Keep your partner's card with you during the scene.</p></div>
        <div class="flex gap-2">${button('Scene mode', "app.negoCardFull('b')", 'primary')}${button('Copy cards', 'app.negoCopyCards()', 'ghost')}</div>
      </div>` : ''}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${cards.map(c => renderCard(c)).join('')}</div>
    </section>`;
  },

  // Full-screen overlay; lives in #appRoot so a re-render keeps it up to date.
  renderNegoCardFull() {
    if (!this.negoCardFullWho || !this.nego) return '';
    const cards = flashCards(this.nego, this.betaContent);
    const card = cards.find(c => c.who === this.negoCardFullWho);
    const other = cards.find(c => c.who !== this.negoCardFullWho);
    return `<div class="fixed inset-0 z-50 bg-black/95 overflow-y-auto p-3 sm:p-8" role="dialog" aria-modal="true" aria-label="Flash card" data-nego-fullcard="${card.who}">
      <div class="max-w-3xl mx-auto space-y-3">
        <div class="flex flex-wrap gap-2 justify-between items-center">
          <span class="font-mono text-[11px] text-zinc-400">About ${esc(card.name)} — for ${esc(card.partner)}</span>
          <span class="flex gap-2">${button(`Show ${other.name}'s card`, `app.negoCardFull('${other.who}')`)}${button('Close', 'app.negoCardFull(null)', 'primary')}<button type="button" onclick="app.quickHide()" class="hide-btn">Hide</button><button type="button" onclick="app.openHelp()" class="help-btn">Help</button></span>
        </div>
        ${renderCard(card, { big: true })}
        <p class="text-center text-xs text-zinc-500">Anyone can stop at any time. The card is a reminder, not permission.</p>
      </div>
    </div>`;
  },

  negoToggleCards() {
    this.negoCardsOpen = !this.negoCardsOpen;
    this.renderBeta();
  },

  negoCardFull(who) {
    this.negoCardFullWho = who;
    this.renderBeta();
    if (who) window.scrollTo(0, 0);
  },

  negoCopyCards() {
    const text = flashCards(this.nego, this.betaContent).map(cardText).join('\n\n');
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => this.showToast('Cards copied — keep them private'), () => this.showToast('Could not copy'));
    else this.showToast('Clipboard not available');
  }
};
