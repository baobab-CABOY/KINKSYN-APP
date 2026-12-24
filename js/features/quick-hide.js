// Quick hide: one tap to a plain "Notes" page. With a passphrase it also locks the vault (saves, then reloads, so nothing
// stays in memory or in the page). Auto-lock after a pause. Curtain while the app is in the background.
import { readPrefs, writePrefs } from './backup.js';

const FLAG = 'ks_hidden'; // sessionStorage: still hidden after a reload (see the inline script in index.html)
const TITLE = 'Kinky Synapses · Map your kinks';
export const LOCK_CHOICES = [[1, '1 minute'], [5, '5 minutes'], [15, '15 minutes'], [0, 'Never']];

// Pure: is it time to lock?
export const lockDue = (minutes, lastActive, now) => minutes > 0 && now - lastActive >= minutes * 60000;

const setFlag = on => { try { on ? sessionStorage.setItem(FLAG, '1') : sessionStorage.removeItem(FLAG); } catch (_) { /* storage off */ } };

export const quickHideMethods = {
  lastActive: Date.now(),

  initQuickHide() {
    if (this.quickHideReady) return;
    this.quickHideReady = true;
    const touch = () => { this.lastActive = Date.now(); };
    ['pointerdown', 'keydown', 'scroll', 'input'].forEach(e => window.addEventListener(e, touch, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', () => {
      document.documentElement.classList.toggle('ks-curtain', document.hidden); // app switcher shows a blank page
      if (!document.hidden) this.idleCheck();
    });
    setInterval(() => this.idleCheck(), 15000);
  },

  isHidden() { return document.documentElement.classList.contains('ks-hidden'); },

  lockMinutes() {
    const m = readPrefs().lockMinutes;
    return LOCK_CHOICES.some(([v]) => v === m) ? m : 5;
  },

  setLockMinutes(v) {
    writePrefs({ lockMinutes: Number(v) });
    this.showToast(Number(v) ? 'Auto-lock changed' : 'Auto-lock is off');
  },

  // Cards people keep open during a scene must never disappear by themselves.
  inUseDuringScene() {
    const help = document.getElementById('helpModal');
    return Boolean(this.negoCardFullWho || (this.view === 'beta' && this.betaRoute === 'toolkit' && ['TL_SIGNALS', 'TL_EMERGENCY', 'TL_HEALTH'].includes(this.tkUi?.tool))
      || (help && !help.classList.contains('hidden')));
  },

  // Work that exists only in memory: locking would lose it.
  hasUnsavedWork() {
    return Boolean(this.nego || this.negoDraft || Object.keys(this.tkUi?.draft || {}).length);
  },

  idleCheck(now = Date.now()) {
    if (!this.vaultPassphrase || this.isHidden() || this.inUseDuringScene()) return false;
    if (!lockDue(this.lockMinutes(), this.lastActive, now)) return false;
    this.quickHide();
    return true;
  },

  async quickHide() {
    setFlag(true);
    document.documentElement.classList.add('ks-hidden');
    document.title = 'Notes';
    document.getElementById('hideBack')?.focus({ preventScroll: true });
    if (!this.vaultPassphrase || this.hasUnsavedWork()) return; // hidden, not locked
    const pending = this.persistPending;
    if (pending) { try { await pending; } catch (_) { /* the write reports its own error */ } }
    if (this.isHidden()) location.reload(); // forgets the passphrase and every answer in memory
  },

  quickHideBack() {
    setFlag(false);
    this.lastActive = Date.now();
    document.documentElement.classList.remove('ks-hidden');
    document.title = TITLE;
  },

  renderLockSection() {
    const now = this.lockMinutes();
    return `<section class="p-3.5 rounded-xl bg-black/45 border border-white/[0.12] space-y-2">
      <h4 class="text-sm font-semibold text-white">Hide and lock</h4>
      <p class="text-xs text-zinc-300 leading-relaxed"><strong>Hide</strong>, at the top of every screen, shows a plain "Notes" page. "New note" brings you back. ${this.vaultPassphrase
        ? 'It also locks your vault, unless you are in the middle of something unsaved.'
        : 'Without a passphrase it only hides: anyone who taps "New note" gets in. Set a passphrase to lock it too.'}</p>
      ${this.vaultPassphrase ? `<label for="lockMinutes" class="block text-xs text-zinc-200">Lock by itself after a pause of</label>
      <select id="lockMinutes" onchange="app.setLockMinutes(this.value)" class="act-input">${LOCK_CHOICES.map(([v, t]) => `<option value="${v}" ${v === now ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <p class="text-xs text-zinc-400">Signals, health and emergency cards stay open during a scene.</p>` : ''}
      <p class="text-xs text-zinc-400">Hiding does not clear your browser history.</p></section>`;
  }
};
