// Full backup of the vault as one passphrase-protected file, restore, reminder, and storage protection.
// File: { app, kind, v, createdAt, envelope } — envelope = vaultCrypto output (AES-GCM). Never written in plain text.
import { VAULT_STORAGE_KEY } from '../config.js';
import { vaultCrypto } from '../core/crypto.js';
import { escapeHtml } from '../core/utils.js';
import { hasBetaData } from '../beta/store.js';

export const BACKUP_KIND = 'vault-backup';
export const BACKUP_MAX_BYTES = 20 * 1024 * 1024;
const PREFS_KEY = 'ks_device_prefs'; // dates only, never answers
const DAY = 86400000;
const MIN_PASS = 8;

export function readPrefs() {
  try { const p = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); return p && typeof p === 'object' ? p : {}; } catch (_) { return {}; }
}
export function writePrefs(patch) {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify({ ...readPrefs(), ...patch })); } catch (_) { /* storage off */ }
}

const isEnvelope = e => Boolean(e && typeof e === 'object' && e.encrypted === true && ['salt', 'iv', 'cipher'].every(k => typeof e[k] === 'string'));

// Pure: text → { ok, envelope, createdAt } or { ok: false, error }.
export function parseBackup(text) {
  try {
    const f = JSON.parse(String(text || ''));
    if (f?.kind !== BACKUP_KIND || !isEnvelope(f.envelope)) return { ok: false, error: 'This is not a backup file from this app.' };
    return { ok: true, envelope: f.envelope, createdAt: typeof f.createdAt === 'string' ? f.createdAt : null };
  } catch (_) {
    return { ok: false, error: 'This file could not be read. It may be damaged.' };
  }
}

export const buildBackup = (envelope, now = new Date()) =>
  JSON.stringify({ app: 'kinky-synapses', kind: BACKUP_KIND, v: 1, createdAt: now.toISOString(), envelope });

// Pure: should the home page suggest a backup?
export function backupDue(prefs, hasData, now = Date.now()) {
  if (!hasData || (prefs.backupLaterAt && now - prefs.backupLaterAt < 14 * DAY)) return false;
  return !prefs.lastBackupAt || now - prefs.lastBackupAt > 30 * DAY;
}

const summary = d => {
  const n = o => Object.keys(o || {}).length;
  return [
    `${n(d.beta?.responses)} kinks`, `${n(d.beta?.checklist)} checklist acts`, d.profile ? 'a classic map' : null,
    d.journalEntries?.length ? `${d.journalEntries.length} journal notes` : null, d.savedPartners?.length ? `${d.savedPartners.length} saved partners` : null
  ].filter(Boolean).join(', ');
};

export const backupMethods = {
  isIosBrowser() {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return ios && !(navigator.standalone || matchMedia('(display-mode: standalone)').matches);
  },

  vaultHasData() {
    if (this.vaultStatus === 'locked') return true;
    const b = this.betaDemo ? this.betaDemo.stash.beta : this.beta, p = this.betaDemo ? this.betaDemo.stash.betaPrivate : this.betaPrivate;
    return Boolean(this.vaultProfile() || hasBetaData({ ...b, ageConfirmedAt: null }, p)); // the 18+ date alone is not data
  },

  // Ask the browser not to clear our storage on its own. It may say no; nothing is promised in the UI.
  protectStorage() {
    if (this.storageAsked) return;
    this.storageAsked = true;
    try { navigator.storage?.persist?.().catch(() => {}); } catch (_) { /* unsupported */ }
  },

  renderBackupSection() {
    const last = readPrefs().lastBackupAt;
    const locked = this.vaultStatus === 'locked';
    const samePass = Boolean(this.vaultPassphrase);
    return `<section class="p-3.5 rounded-xl bg-black/45 border border-white/[0.12] space-y-3" id="backupSection">
      <div><h4 class="text-sm font-semibold text-white">Backup file</h4>
        <p class="text-xs text-zinc-300 leading-relaxed mt-1">Your answers live only in this browser. ${this.isIosBrowser()
          ? '<strong class="text-amber-200">On iPhone and iPad, Safari can erase them after 7 days of use without a visit here.</strong> '
          : 'Clearing browser data or losing the device erases them. '}A backup file lets you bring everything back, here or on another device.</p>
        <p class="text-xs text-zinc-400 mt-1">Last backup from this browser: ${last ? escapeHtml(new Date(last).toLocaleDateString()) : 'none yet'}</p></div>
      ${!this.vaultHasData() ? '<p class="text-xs text-zinc-400">Nothing to back up yet.</p>' : locked || samePass
        ? `<p class="text-xs text-zinc-300">The file is locked with your vault passphrase. Without it, nobody can open the file, you included.</p>
           <button type="button" onclick="app.backupSave()" class="act-btn act-main">Save a backup file</button>`
        : `<label for="backupPass" class="block text-xs text-zinc-200">Choose a passphrase for the file (${MIN_PASS} characters or more). If you forget it, the file cannot be opened.</label>
           <input id="backupPass" type="password" autocomplete="new-password" class="act-input" />
           <button type="button" onclick="app.backupSave(document.getElementById('backupPass').value)" class="act-btn act-main">Save a backup file</button>`}
      <details class="pt-1"><summary class="cursor-pointer text-sm text-zinc-100 min-h-[44px] flex items-center">Bring back a backup</summary>
        <div class="space-y-2.5 pt-1">
          <label for="restoreFile" class="block text-xs text-zinc-200">Backup file</label>
          <input id="restoreFile" type="file" accept="application/json,.json" class="text-xs text-zinc-200" />
          <label for="restorePass" class="block text-xs text-zinc-200">Passphrase of that file</label>
          <input id="restorePass" type="password" autocomplete="off" class="act-input" />
          <button type="button" onclick="app.backupCheck()" class="act-btn">Check the file</button>
          <p id="restoreMsg" role="status" class="text-xs text-amber-200"></p>
        </div></details>
      <details><summary class="cursor-pointer text-sm text-zinc-100 min-h-[44px] flex items-center">Keep it on your home screen</summary>
        <p class="text-xs text-zinc-300 leading-relaxed">iPhone: in Safari, tap Share, then "Add to Home Screen". Android: browser menu, then "Add to Home screen". On iPhone, the home-screen version starts empty: save a backup here first, then bring it back there. The icon says only "Synapses".</p></details>
    </section>`;
  },

  async backupSave(passphrase = '') {
    let envelope;
    try {
      if (this.vaultStatus === 'locked') {
        envelope = JSON.parse(localStorage.getItem(VAULT_STORAGE_KEY)); // already encrypted: copied as it is
      } else {
        const pass = this.vaultPassphrase || String(passphrase || '').trim();
        if (pass.length < MIN_PASS && !this.vaultPassphrase) {
          this.showToast(`Use ${MIN_PASS} characters or more`);
          document.getElementById('backupPass')?.focus();
          return false;
        }
        envelope = await vaultCrypto.encryptPayload(this.vaultPayload(), pass);
      }
      const name = `synapses-backup-${new Date().toISOString().slice(0, 10)}.json`;
      const file = new File([buildBackup(envelope)], name, { type: 'application/json' });
      const standalone = navigator.standalone && navigator.canShare?.({ files: [file] });
      if (standalone) await navigator.share({ files: [file] }); // iPhone home-screen apps cannot download
      else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(file);
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      }
    } catch (e) {
      if (e?.name !== 'AbortError') this.showToast('The backup could not be made. Nothing was changed.');
      return false;
    }
    writePrefs({ lastBackupAt: Date.now() });
    this.renderVaultModal();
    if (this.view === 'landing') this.render();
    this.showToast('Backup made. Check that you can find the file.');
    return true;
  },

  async backupCheck() {
    const file = document.getElementById('restoreFile')?.files?.[0];
    const pass = String(document.getElementById('restorePass')?.value || '').trim();
    const say = t => { const m = document.getElementById('restoreMsg'); if (m) m.textContent = t; };
    if (!file) return say('Choose a backup file first.');
    if (file.size > BACKUP_MAX_BYTES) return say('This file is too large to be a backup.');
    const parsed = parseBackup(await file.text());
    if (!parsed.ok) return say(parsed.error);
    return this.backupOpen(parsed, pass, say);
  },

  async backupOpen(parsed, pass, say = () => {}) {
    let data;
    say('Opening…');
    try { data = await vaultCrypto.decryptPayload(parsed.envelope, pass); } catch (_) { return say('Wrong passphrase, or the file is damaged. Nothing was changed.'); }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return say('This file has no answers in it. Nothing was changed.');
    say('');
    const had = this.vaultHasData();
    const when = parsed.createdAt ? new Date(parsed.createdAt).toLocaleDateString() : 'unknown date';
    const choice = await this.askInPage({
      title: 'Bring back this backup?',
      text: `Backup from ${when}: ${summary(data)}.${had ? ' It replaces everything saved in this browser now. This cannot be undone.' : ''} ${this.vaultPassphrase ? 'Your current passphrase stays.' : 'This browser will be locked with the passphrase of the file.'}`,
      buttons: [{ id: 'cancel', label: 'Cancel', variant: 'ghost' }, { id: 'go', label: had ? 'Replace what is here' : 'Bring it back', variant: had ? 'danger' : 'teal' }]
    });
    if (choice !== 'go') return undefined;
    const keep = localStorage.getItem(VAULT_STORAGE_KEY);
    await this.cancelPendingVaultWrites();
    try {
      this.betaDemo = null;
      this.profile = null; this.partnerProfile = null; this.snapshots = []; this.journalEntries = []; this.savedPartners = [];
      this.resetBetaViewState?.();
      this.hydrateVaultData(data);
      this.vaultStatus = 'unlocked';
      await this.writeVaultNow(this.vaultPassphrase || pass);
    } catch (e) {
      console.error('Restore error:', e);
      if (keep !== null) localStorage.setItem(VAULT_STORAGE_KEY, keep);
      this.showToast('The backup could not be loaded. What was saved here is untouched. Reload the page.');
      return false;
    }
    this.closeModal('vaultModal');
    this.destroyGraph();
    this.view = 'landing';
    this.render();
    this.showToast('Your backup is back');
    return true;
  },

  // "Wipe" asks first, and offers the backup.
  async askWipe() {
    const choice = await this.askInPage({
      title: 'Delete everything saved here?',
      text: 'Your map, answers, notes, limits and saved partners will be erased from this browser. This cannot be undone. Backup files you saved are not touched.',
      buttons: [{ id: 'cancel', label: 'Keep my data', variant: 'teal' }, { id: 'wipe', label: 'Delete everything', variant: 'danger' }]
    });
    if (choice !== 'wipe') return;
    await this.wipeLocalVault();
    try { localStorage.removeItem(PREFS_KEY); } catch (_) { /* storage off */ }
  },

  hasMapAnswers() {
    const b = this.betaDemo ? this.betaDemo.stash.beta : this.beta, p = this.betaDemo ? this.betaDemo.stash.betaPrivate : this.betaPrivate;
    return hasBetaData({ ...b, ageConfirmedAt: null }, p);
  },

  // Backup reminder as a small pop-up: at most once per visit, only on a calm page (start page or home),
  // never over another window, the 18+ screen, the quick-hide cover or a demo.
  async maybeBackupPopup() {
    if (this.backupAsked || this.ephemeralProfile || this.betaDemo || this.inpageResolve || !this.adultConfirmed()) return;
    if (!(this.view === 'landing' || (this.view === 'beta' && this.betaRoute === 'home'))) return;
    if (document.querySelector('[role="dialog"]:not(.hidden)') || document.getElementById('hideCover')?.hidden === false) return;
    if (!backupDue(readPrefs(), this.vaultHasData())) return;
    this.backupAsked = true;
    const choice = await this.askInPage({
      title: 'Keep your map safe',
      text: `${this.isIosBrowser() ? 'Safari can erase what is saved here after 7 days without a visit.' : 'Your answers live only in this browser.'} A backup file takes a minute.`,
      buttons: [{ id: 'later', label: 'Later', variant: 'ghost' }, { id: 'go', label: 'Make a backup', variant: 'teal' }]
    });
    if (choice === 'go') { this.openVaultModal(); document.getElementById('backupSection')?.scrollIntoView(); } else writePrefs({ backupLaterAt: Date.now() });
  }
};
