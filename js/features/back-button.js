// The phone's Back button goes to the last screen of the app instead of leaving it.
// The address never changes and the browser's history only gets a number: the list of screens stays in memory.
const screens = [];
let at = -1, moving = false;

const KEYS = ['view', 'betaRoute', 'betaSpace', 'betaDeepModule'];
const snap = app => JSON.stringify({ ...Object.fromEntries(KEYS.map(k => [k, app[k] ?? null])), step: app.view === 'beta' && app.betaRoute === 'snapshot' ? app.beta.snapshot.step : null,
  tool: app.tkUi?.tool || null, article: app.libUi?.article || null, root: app.libUi?.root || null, journey: app.journeyUi?.open || null, chapter: app.tutorialUi?.chapter ?? null, demo: Boolean(app.betaDemo), tour: app.demoTour ?? null });

export const backButtonMethods = {
  // Called after each render: remembers the screen when it is a new one.
  rememberScreen() {
    if (moving || this.skipScreen || !this.adultConfirmed() || !['landing', 'beta', 'older'].includes(this.view)) return;
    const s = snap(this);
    if (s === screens[at]) return;
    screens.length = at + 1; screens.push(s); at++;
    try { history[at === 0 ? 'replaceState' : 'pushState']({ ks: at }, ''); } catch (_) { /* not allowed here */ }
  },

  initBackButton() {
    if (this.backReady) return;
    this.backReady = true;
    window.addEventListener('popstate', async e => {
      const to = Number.isInteger(e.state?.ks) ? e.state.ks : -1;
      if (to < 0 || !screens[to]) return;
      const stay = () => { try { history.pushState({ ks: at }, ''); } catch (_) { /* ignore */ } };
      if (this.isHidden() || this.vaultStatus === 'locked') { if (to < at) stay(); return; } // never uncovers a hidden or locked screen
      const open = [...document.querySelectorAll('[role="dialog"]')].filter(d => !d.classList.contains('hidden')).pop();
      if (open && to < at) { // Back closes the window on top first
        if (open.id === 'inpageDialog') this.closeInPage(null); else this.closeModal(open.id);
        stay(); return;
      }
      const s = JSON.parse(screens[to]);
      at = to; moving = true;
      try {
        if (this.betaDemo && !s.demo) this.betaExitDemo();
        if (s.view === 'landing') { this.goHome(); }
        else if (s.view === 'older') { this.openOlderMap(Boolean(this.sharedOld)); }
        else if (s.tour !== null && this.betaDemo) { this.view = 'beta'; this.tourApply(s.tour); this.render(); }
        else {
          KEYS.forEach(k => { this[k] = s[k]; });
          if (s.step !== null) this.beta.snapshot.step = s.step;
          this.betaNotebookOpen = false;
          if (this.tkUi) { if (this.tkUi.tool !== s.tool) { this.tkUi.draft = {}; this.tkUi.editing = null; } this.tkUi.tool = s.tool; }
          if (this.libUi) { this.libUi.article = s.article; this.libUi.root = s.root; }
          if (this.journeyUi) this.journeyUi.open = s.journey;
          if (this.tutorialUi) this.tutorialUi.chapter = s.chapter;
          this.homeGuide = null; this.demoTour = null; this.tourDropNego();
          this.render();
        }
        window.scrollTo(0, 0);
      } finally { moving = false; }
      screens[at] = snap(this);
    });
  }
};
