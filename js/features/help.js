// Help window: reachable from every screen, before the 18+ check and with a locked vault. Reads no personal data.
// Numbers were checked on HELP_CHECKED at the linked official pages. Re-check them when this file changes.
import { esc, card } from '../beta/views/ui-kit.js';

export const HELP_CHECKED = '2026-12-23';
const link = (href, label) => `<a href="${esc(href)}" ${href.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''} class="help-link">${esc(label)}</a>`;

export const HELP_LINES = {
  distress: [
    { where: 'Canada and US', what: 'Suicide or emotional crisis, day and night', links: [['tel:988', 'Call 9-8-8'], ['sms:988', 'Text 9-8-8']], source: 'https://988.ca/get-help/what-to-expect' },
    { where: 'Other countries', what: 'Find a free line near you', links: [['https://findahelpline.com', 'findahelpline.com']], source: 'https://findahelpline.com' }
  ],
  unsafe: [
    { where: 'Quebec', what: 'SOS violence conjugale, day and night, French and English', links: [['tel:18003639010', 'Call 1-800-363-9010']], source: 'https://sosviolenceconjugale.ca/en/i-need-help' },
    { where: 'Canada', what: 'Lines in every province and territory', links: [['https://www.canada.ca/en/women-gender-equality/gender-based-violence/crisis-lines.html', 'See the list']], source: 'https://www.canada.ca' },
    { where: 'US', what: 'National Domestic Violence Hotline, day and night', links: [['tel:18007997233', 'Call 1-800-799-7233'], ['https://www.thehotline.org', 'Chat']], source: 'https://www.thehotline.org' },
    { where: 'Other countries', what: 'Find a line near you', links: [['https://findahelpline.com', 'findahelpline.com']], source: 'https://findahelpline.com' }
  ]
};

const lines = list => `<ul class="space-y-2">${list.map(l => `<li class="p-3 rounded-xl bg-black/40 border border-white/10">
  <div class="text-sm text-white font-semibold">${esc(l.where)}</div><div class="text-xs text-zinc-300">${esc(l.what)}</div>
  <div class="flex flex-wrap gap-2 mt-2">${l.links.map(([h, t]) => link(h, t)).join('')}</div></li>`).join('')}</ul>`;

export const helpMethods = {
  helpPart: null, // null | 'body' | 'distress' | 'unsafe'

  openHelp(part = null) {
    // Help comes first: close whatever window is open, so it can never sit underneath.
    if (this.inpageResolve) this.closeInPage(null);
    document.querySelectorAll('[role="dialog"].fixed:not(.hidden)').forEach(d => { if (d.id && d.id !== 'helpModal' && d.id !== 'inpageDialog') this.closeModal(d.id); });
    const m = document.getElementById('helpModal');
    if (!m) return;
    this.helpPart = part;
    this.renderHelp();
    m.classList.remove('hidden');
    m.classList.add('flex');
  },

  helpGo(part) {
    this.helpPart = part;
    this.renderHelp();
    const box = document.getElementById('helpModalBody');
    box?.parentElement?.scrollTo(0, 0);
    box?.querySelector('button, a')?.focus({ preventScroll: true });
  },

  renderHelp() {
    const box = document.getElementById('helpModalBody');
    if (!box) return;
    const call = `<div class="p-3 rounded-xl border border-rose-400/50 bg-rose-500/10 space-y-2">
      <p class="text-sm text-white font-semibold">In danger right now, or someone is badly hurt?</p>
      <div class="flex flex-wrap gap-2">${link('tel:911', 'Call 911 (Canada, US)')}${link('tel:112', 'Call 112 (EU)')}</div></div>`;
    const back = '<button type="button" onclick="app.helpGo(null)" class="help-back">Back to all help</button>';
    const choice = (id, title, text) => `<button type="button" onclick="app.helpGo('${id}')" class="help-choice"><span class="block text-base text-white font-semibold">${esc(title)}</span><span class="block text-sm text-zinc-300 mt-0.5">${esc(text)}</span></button>`;
    const checked = `<p class="text-xs text-zinc-400">Numbers checked ${HELP_CHECKED}. This app does not call or tell anyone for you, and does not record that you opened this.</p>`;
    const views = {
      body: () => `${back}${this.renderEmergencyCards()}`,
      distress: () => `${back}
        ${card(`<p class="text-sm text-zinc-100 leading-relaxed">What you feel is real, and you don't have to handle it alone. A low mood after a scene is common and usually passes in a few days. If you are thinking about ending your life or hurting yourself, talk to someone now.</p>`)}
        ${lines(HELP_LINES.distress)}
        ${card(`<p class="text-sm text-white font-semibold">While you wait or decide</p><ul class="list-disc pl-5 mt-2 space-y-1.5 text-sm text-zinc-100">
          <li>Message one person you trust. "Can you stay with me for a bit?" is enough.</li>
          <li>Go where other people are, or ask someone to come over.</li>
          <li>Put anything you could hurt yourself with out of reach, or give it to someone.</li>
          <li>You don't have to explain the kink part to get help.</li></ul>`)}${checked}`,
      unsafe: () => `${back}
        ${card(`<p class="text-sm text-zinc-100 leading-relaxed">Kink never makes it okay to ignore a no, a safeword or a limit. It is not your fault. You can stop, leave, and talk to someone even if you agreed at first, and even if you are not sure what to call it.</p>`)}
        ${lines(HELP_LINES.unsafe)}
        ${card(`<p class="text-sm text-white font-semibold">If they might check your phone</p><ul class="list-disc pl-5 mt-2 space-y-1.5 text-sm text-zinc-100">
          <li>Calls and texts stay in your phone's history. Use another phone if you can.</li>
          <li>This page can stay in your browser history.</li>
          <li>Tell someone you trust where you are.</li></ul>`)}${checked}`
    };
    box.innerHTML = `${call}${this.helpPart ? views[this.helpPart]() : `
      ${choice('body', 'Something is wrong with a body', 'Choking, fainting, numbness, bleeding, burns, stuck, too much alcohol or drugs')}
      ${choice('distress', 'I\'m not okay', 'Overwhelmed, very low, or thinking about hurting yourself')}
      ${choice('unsafe', 'I don\'t feel safe with someone', 'A limit was ignored, someone is pushing, controlling or scaring you')}
      ${checked}`}`;
  }
};
