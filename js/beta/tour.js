// Guided tour of a demo (0.13.0): one short card at the bottom, one thing lit at a time.
// Every step is a real screen filled in by the made-up person. Nothing here is ever saved.
import { esc } from './views/ui-kit.js';

const map = mode => app => { app.betaRoute = 'map'; app.betaMap.mode = mode; app.betaMap.selected = null; app.betaMap.filtersOpen = false; };
const tool = id => app => { app.betaRoute = 'toolkit'; const ui = app.tkState(); Object.assign(ui, { tool: id, draft: {}, editing: null, pickQuery: '', signalsFull: false }); };

export const TOUR = [
  { id: 'map', title: 'A map of what they like', text: 'Each light is a kink they answered. Brighter means a warmer answer. Tap an area to open it.', target: '#betaSvg', go: map('graph') },
  { id: 'views', title: 'Same answers, other views', text: 'A wheel, a list, a 3D brain. Use the one you read best.', target: '.view-tabs', go: map('wheel') },
  { id: 'tiers', title: 'Their tiers', text: 'Favourites on top, in their own words. Tap a kink to move it.', target: '#betaTiers', go: map('tiers') },
  { id: 'show', title: 'Show less, see more', text: 'Slide right to keep only the strongest answers. Filters picks areas and words. It works on every view.', target: '#betaShowBar', go: map('grid') },
  { id: 'negotiate', title: 'Two people, one page', text: 'They answer together on one screen. The app sorts it: both want it, talk first, or leave it out.', target: '[data-nego-zones]', go: (app) => { app.betaRoute = 'negotiate'; app.tourNego(); } },
  { id: 'plan', title: 'The scene plan', text: 'Who, what, how long, and what happens after. It can start from what you two agreed on.', target: '[data-tool-page]', go: tool('TL_PLAN') },
  { id: 'signals', title: 'Stop, slow, go', text: 'Your words and your silent signals, with a full-screen card to show before you start.', target: '[data-tool-page]', go: tool('TL_SIGNALS') },
  { id: 'care', title: 'Landing softly', text: 'What each of you needs after, written down before you need it.', target: '[data-tool-page]', go: tool('TL_AFTERCARE') },
  { id: 'home', title: 'One home, six spaces', text: 'Every tool sits in a moon: map, learn, negotiate, play, care, reflect. The middle takes the colours of the answers.', target: '.moon-stage', go: app => { app.betaRoute = 'home'; app.homeGuide = null; } },
  { id: 'yours', title: 'Your turn', text: 'Yours starts empty and stays in this browser.', last: true, target: '.moon-stage', go: app => { app.betaRoute = 'home'; app.homeGuide = null; } }
];

export const tourMethods = {
  demoTour: null, // step number while the tour is open

  async demoStart(kind) {
    this.skipScreen = true; // Back goes straight to the start page
    try { await this.betaOpenDemo(kind); } finally { this.skipScreen = false; }
    if (this.betaDemo) this.tourGo(0);
  },

  tourNego() { if (!this.nego) { this.negoLoadDemo('first_date', true); this.tourOwnsNego = true; } },
  // The tour's example talk leaves with the tour, so it never waits under "Continue negotiating".
  tourDropNego() { if (this.tourOwnsNego) { this.nego = null; this.tourOwnsNego = false; } },

  // Puts the app on the screen of step i (no drawing). Also used by the Back button.
  tourApply(i) {
    this.demoTour = i;
    this.tourSeen = null;
    if (TOUR[i].id !== 'negotiate') this.tourDropNego();
    TOUR[i].go(this);
  },
  tourGo(i) {
    if (!this.betaDemo || !TOUR[i]) { this.tourEnd(); return; }
    this.tourApply(i);
    this.render();
    document.getElementById('tourNext')?.focus({ preventScroll: true });
  },
  tourEnd() {
    this.demoTour = null;
    if (this.tourOwnsNego && this.betaRoute === 'negotiate') this.betaRoute = 'map';
    this.tourDropNego();
    this.render();
  },
  tourMakeMine() {
    this.demoTour = null;
    this.tourDropNego();
    this.skipScreen = true;
    this.betaExitDemo(true);
    this.skipScreen = false;
    this.betaGo(this.hasMapAnswers() ? 'map' : 'snapshot');
  },

  renderTourCard() {
    const i = this.demoTour;
    const s = Number.isInteger(i) && this.betaDemo ? TOUR[i] : null;
    if (!s) return '';
    return `<div class="tour-space" aria-hidden="true"></div>
      <div class="tour-card" data-tour-step="${s.id}" role="region" aria-label="Tour" aria-live="polite">
        <div class="flex items-start justify-between gap-3"><h2 class="text-lg font-semibold text-white">${esc(s.title)}</h2>
          <button type="button" onclick="app.tourEnd()" class="tour-x" aria-label="Close the tour">✕</button></div>
        <p class="text-base text-zinc-200 leading-relaxed">${esc(s.text)}</p>
        <div class="tour-bar" role="img" aria-label="Step ${i + 1} of ${TOUR.length}">${TOUR.map((_, n) => `<i class="${n <= i ? 'on' : ''}"></i>`).join('')}</div>
        <div class="flex gap-2.5">
          ${i ? `<button type="button" onclick="app.tourGo(${i - 1})" class="moon-ghost px-5">Back</button>` : ''}
          ${s.last ? `<button type="button" onclick="app.tourMakeMine()" id="tourNext" class="moon-main flex-1" data-tour-mine>${this.demoHasOwn() ? 'Back to my map' : 'Make my own map'}</button>`
    : `<button type="button" onclick="app.tourGo(${i + 1})" id="tourNext" class="moon-main flex-1">Next</button>`}
        </div>
        ${s.last ? '<button type="button" onclick="app.tourEnd()" class="moon-link w-full text-base">Keep looking around</button>' : ''}
      </div>`;
  },
  demoHasOwn() { const b = this.betaDemo?.stash?.beta; return Boolean(b && (Object.keys(b.responses).length || Object.keys(b.checklist).length || Object.keys(b.domainResponses).length)); },

  // After each drawing: light the target and bring it above the card.
  afterTourRender() {
    document.querySelectorAll('.tour-lit').forEach(e => e.classList.remove('tour-lit'));
    if (!Number.isInteger(this.demoTour) || !this.betaDemo) return;
    const el = document.querySelector(TOUR[this.demoTour].target);
    if (!el) return;
    el.classList.add('tour-lit');
    if (this.tourSeen === this.demoTour) return; // an answer tap must not move the page
    this.tourSeen = this.demoTour;
    requestAnimationFrame(() => { const top = el.getBoundingClientRect().top + window.scrollY - 76; window.scrollTo(0, Math.max(0, top)); });
  }
};
