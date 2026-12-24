// One 18+ screen for the whole app, shared links included. Help and the legal pages stay open before it.
// The confirmation is a date in ks_device_prefs (no answers); wiping the vault forgets it.
import { readPrefs, writePrefs } from './backup.js';

export const frontDoorMethods = {
  adultConfirmed() {
    return Boolean(readPrefs().adultAt || this.adultSession);
  },

  confirmAdult() {
    if (!document.getElementById('adultCheck')?.checked) {
      const m = document.getElementById('adultMsg');
      if (m) m.textContent = 'Please confirm that you are 18 or older.';
      return;
    }
    this.adultSession = true; // still works when storage is blocked
    writePrefs({ adultAt: Date.now() });
    this.render();
    window.scrollTo(0, 0);
  },

  renderFrontDoor() {
    return `<div class="flex-1 bg-grid-pattern flex items-center justify-center px-4 py-8" data-front-door>
      <div class="glass-panel max-w-md w-full rounded-2xl border border-white/15 p-5 sm:p-7 space-y-5">
        <div class="text-center space-y-3"><img src="assets/logo.png" alt="" class="w-20 h-20 mx-auto" />
          <h1 class="text-2xl font-bold text-white">Kinky Synapses</h1>
          <p class="text-sm text-zinc-200">For adults only. This app speaks openly about kink, sex and risk.</p></div>
        <ul class="text-sm text-zinc-200 space-y-2 list-disc pl-5 leading-relaxed">
          <li>Your answers stay in this browser. We never receive them.</li>
          <li>An answer here is never consent. Consent happens between people, every time.</li>
          <li>The content is still being reviewed. It is general information, not medical, legal or therapy advice.</li>
        </ul>
        <label class="flex items-center gap-3 p-3 rounded-xl bg-black/40 border border-white/20 cursor-pointer min-h-[52px]">
          <input id="adultCheck" type="checkbox" class="w-6 h-6 accent-purple-500" /><span class="text-base text-white">I am 18 or older</span></label>
        <p id="adultMsg" role="alert" class="text-sm text-amber-200"></p>
        <div class="flex flex-wrap gap-2"><button type="button" onclick="app.confirmAdult()" class="act-btn act-main">Enter</button>
          <a href="https://www.wikipedia.org" rel="noreferrer" class="act-btn">Leave</a></div>
        <p class="text-xs text-zinc-300">By entering you accept the <a class="underline" href="terms.html">terms</a>. Read how <a class="underline" href="privacy.html">privacy</a> works.</p>
      </div></div>`;
  }
};
