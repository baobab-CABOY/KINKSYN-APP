// Local vault (localStorage, optional encryption) + snapshots + vault modal.
import { VAULT_STORAGE_KEY } from '../config.js';
import { vaultCrypto } from '../core/crypto.js';
import { DRIVERS } from '../data/nodes.js';
import { escapeHtml } from '../core/utils.js';
import { normalizeBeta, normalizeBetaPrivate, hasBetaData } from '../beta/store.js';

// Vault payload schema. v1 (implicit) = legacy only; v2 adds `beta` + `betaPrivate` (see docs/ARCHITECTURE.md).
export const VAULT_SCHEMA_VERSION = 2;

export const vaultMethods = {
  checkLocalVaultOnBoot() {
    try {
      const raw = localStorage.getItem(VAULT_STORAGE_KEY);
      if (!raw) {
        this.vaultStatus = 'empty';
        return;
      }
      const parsed = JSON.parse(raw);
      if (parsed.encrypted) {
        this.vaultStatus = 'locked';
      } else if (parsed.data) {
        this.hydrateVaultData(parsed.data);
        this.vaultStatus = 'unlocked';
      }
    } catch (e) {
      this.vaultStatus = 'empty';
    }
  },

  hydrateVaultData(data) {
    this.exitEphemeralProfile?.(); // a demo/preview on screen never survives loading the real vault
    // Keep fields this version doesn't know about, so a newer/older vault never loses data on re-save.
    this.vaultExtras = Object.fromEntries(Object.entries(data || {}).filter(([k]) => !['profile', 'snapshots', 'journalEntries', 'savedPartners', 'beta', 'betaPrivate', 'schemaVersion', 'updatedAt'].includes(k)));
    this.beta = normalizeBeta(data.beta);
    this.betaPrivate = normalizeBetaPrivate(data.betaPrivate);
    if (data.profile) this.profile = data.profile;
    if (Array.isArray(data.snapshots)) this.snapshots = data.snapshots;
    if (Array.isArray(data.journalEntries)) this.journalEntries = data.journalEntries;
    if (Array.isArray(data.savedPartners)) this.savedPartners = data.savedPartners;
    if (this.profile) {
      const sortedDrivers = Object.keys(DRIVERS).sort((a, b) => (this.profile.nodes[b]?.score || 0) - (this.profile.nodes[a]?.score || 0));
      this.selectedNodeId = sortedDrivers[0] || 'surrender';
    }
  },

  async persistVault(customPassphrase = undefined) {
    // Never overwrite an encrypted vault that hasn't been unlocked in this session.
    if (this.vaultStatus === 'locked') {
      this.showToast('Vault is locked — unlock it to save changes');
      return;
    }
    if (!this.vaultProfile() && !hasBetaData(this.beta, this.betaPrivate)) return;
    // Serialize + coalesce writes: encryption is async and slow, so overlapping saves could land out of
    // order and leave an older state on disk. One write runs at a time; the last one reads the latest state.
    if (customPassphrase !== undefined) this.persistPassOverride = customPassphrase;
    if (this.persistPending) {
      this.persistAgain = true;
      return this.persistPending;
    }
    this.persistPending = (async () => {
      do {
        this.persistAgain = false;
        const pass = this.persistPassOverride;
        this.persistPassOverride = undefined;
        await this.writeVaultNow(pass);
      } while (this.persistAgain);
      this.persistPending = null;
    })();
    return this.persistPending;
  },

  // Wipe/delete bump this counter. A write that started before the bump (e.g. still inside PBKDF2/AES)
  // sees a different value when it finishes and drops its result instead of resurrecting deleted data.
  async cancelPendingVaultWrites() {
    this.vaultGeneration = (this.vaultGeneration || 0) + 1;
    this.persistAgain = false;
    this.persistPassOverride = undefined;
    const pending = this.persistPending;
    if (pending) {
      try { await pending; } catch (_) { /* the write reports its own error */ }
    }
  },

  // The classic profile that belongs on disk. While a demo or a shared-map preview is shown, the
  // on-screen profile is temporary and the saved one is kept aside (see quiz.js / shell.js).
  vaultProfile() {
    return this.ephemeralProfile ? this.ephemeralProfile.stash : this.profile;
  },

  // Everything that belongs on disk (also the content of a backup file, see backup.js).
  vaultPayload() {
    return {
      ...(this.vaultExtras || {}),
      schemaVersion: VAULT_SCHEMA_VERSION,
      beta: this.betaDemo ? this.betaDemo.stash.beta : this.beta, // a demo is never written
      betaPrivate: this.betaDemo ? this.betaDemo.stash.betaPrivate : this.betaPrivate,
      profile: this.vaultProfile() || null,
      snapshots: this.snapshots,
      journalEntries: this.journalEntries,
      savedPartners: this.savedPartners,
      updatedAt: Date.now()
    };
  },

  async writeVaultNow(customPassphrase = undefined) {
    const generation = this.vaultGeneration || 0;
    const passToUse = customPassphrase !== undefined ? customPassphrase : this.vaultPassphrase;
    const payload = this.vaultPayload();

    try {
      if (passToUse && passToUse.trim().length > 0 && window.crypto?.subtle) {
        const envelope = await vaultCrypto.encryptPayload(payload, passToUse.trim());
        if (generation !== (this.vaultGeneration || 0)) return; // wiped/deleted while encrypting
        localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(envelope));
        this.vaultPassphrase = passToUse.trim();
        this.vaultStatus = 'unlocked';
      } else {
        if (generation !== (this.vaultGeneration || 0)) return;
        localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify({ encrypted: false, data: payload }));
        this.vaultPassphrase = null;
        this.vaultStatus = 'unlocked';
      }
      this.protectStorage?.();
      this.renderHeader();
    } catch (err) {
      console.error('Vault save error:', err);
      this.showToast('Could not save to local device storage');
    }
  },

  async unlockVaultWithPassphrase(passphrase) {
    let data;
    let oldKey = false;
    try {
      const raw = localStorage.getItem(VAULT_STORAGE_KEY);
      if (!raw) return false;
      const envelope = JSON.parse(raw);
      data = await vaultCrypto.decryptPayload(envelope, String(passphrase || '').trim());
      oldKey = envelope.iter === undefined;
    } catch (e) {
      this.showToast('Incorrect passphrase — decryption failed');
      return false;
    }
    try {
      this.hydrateVaultData(data);
    } catch (e) {
      console.error('Vault hydrate error:', e);
      this.showToast('Vault decrypted but could not be loaded — nothing was changed on disk');
      return false;
    }
    this.vaultPassphrase = String(passphrase).trim();
    this.vaultStatus = 'unlocked';
    if (this.sharedPartnerPending && this.profile) {
      this.partnerProfile = this.sharedPartnerPending; // shared link opened while locked: now an overlay
      this.sharedPartnerPending = null;
    }
    this.closeModal('vaultModal');
    this.view = this.pendingViewAfterUnlock || (this.profile ? 'graph' : 'landing');
    this.pendingViewAfterUnlock = null;
    this.render();
    this.showToast('Encrypted local vault unlocked');
    if (oldKey) this.persistVault(); // re-save with the stronger key settings
    return true;
  },

  // Vault modal "Save": empty field = keep the current setting (never silently drops encryption).
  vaultSaveFromModal() {
    const input = document.getElementById('setVaultPassInput');
    const typed = input ? input.value : '';
    if (input) input.value = '';
    const pass = typed && typed.trim() ? typed : undefined;
    const p = this.persistVault(pass);
    return Promise.resolve(p).then(() => {
      this.renderVaultModal();
      this.betaRunPendingPrivateWrite?.(); // a private beta write that waited for a passphrase
      if (!this.vaultProfile() && !this.betaHasData?.()) this.showToast('Nothing to save yet');
      else this.showToast(this.vaultPassphrase ? 'Saved to the local vault (encrypted)' : 'Saved to the local vault (not encrypted)');
    });
  },

  async vaultRemoveEncryption() {
    const choice = await this.askInPage({
      title: 'Remove encryption?',
      text: 'Your profile, journal, snapshots and beta answers (including private boundaries) will be stored in this browser as readable plain text. Anyone with access to this browser profile could read them.',
      buttons: [{ id: 'cancel', label: 'Keep encryption', variant: 'teal' }, { id: 'remove', label: 'Remove encryption', variant: 'danger' }]
    });
    if (choice !== 'remove') return;
    this.betaPrivateOkSession = false; // ask again before the next private write
    await this.persistVault('');
    this.renderVaultModal();
    this.showToast('Encryption removed — vault saved as plain text');
  },

  async wipeLocalVault() {
    // Order matters: clear memory, invalidate in-flight writes, remove, wait for them, remove again.
    localStorage.removeItem(VAULT_STORAGE_KEY);
    this.vaultPassphrase = null;
    vaultCrypto.forgetKey();
    this.vaultStatus = 'empty';
    // Clear in-memory copies too, so a later edit can't silently re-save wiped data.
    this.ephemeralProfile = null;
    this.sharedPartnerPending = null;
    this.profile = null;
    this.partnerProfile = null;
    this.beta = normalizeBeta(null);
    this.betaPrivate = normalizeBetaPrivate(null);
    this.vaultExtras = {};
    this.betaPrivatePendingNext = null; // never replay an abandoned private write after a wipe
    this.betaPrivateOkSession = false;
    this.snapshots = [];
    this.journalEntries = [];
    this.savedPartners = [];
    this.resetBetaViewState?.();
    const done = this.cancelPendingVaultWrites();
    localStorage.removeItem(VAULT_STORAGE_KEY);
    this.closeModal('vaultModal');
    this.destroyGraph();
    this.view = 'landing';
    this.render();
    await done;
    localStorage.removeItem(VAULT_STORAGE_KEY);
    this.vaultPassphrase = null;
    this.vaultStatus = 'empty';
    this.renderHeader();
    this.showToast('Local device vault wiped');
  },

  captureSnapshot() {
    if (!this.profile) return;
    if (this.ephemeralProfile) {
      this.showToast('Snapshots are off while a demo or preview map is shown');
      return;
    }
    const labelInput = document.getElementById('snapshotLabelInput');
    const label = labelInput && labelInput.value.trim()
      ? labelInput.value.trim()
      : `Map Checkpoint #${this.snapshots.length + 1}`;
    const snap = {
      id: `snap_${Date.now()}`,
      label,
      timestamp: Date.now(),
      archetype: this.getArchetypeTitle(this.profile),
      nodes: JSON.parse(JSON.stringify(this.profile.nodes))
    };
    this.snapshots.unshift(snap);
    if (this.snapshots.length > 15) this.snapshots.pop();
    this.persistVault();
    this.renderVaultModal();
    this.showToast(`Saved snapshot: ${label}`);
  },

  restoreSnapshot(snapId) {
    const snap = this.snapshots.find(s => s.id === snapId);
    if (!snap || !this.profile) return;
    this.profile.nodes = JSON.parse(JSON.stringify(snap.nodes));
    this.profile.timestamp = Date.now();
    this.persistVault();
    if (this.graphEngine) {
      this.initGraphCanvas();
    }
    this.renderInsightPanel();
    this.closeModal('vaultModal');
    this.showToast(`Restored map from "${snap.label}"`);
  },

  openVaultModal() {
    const m = document.getElementById('vaultModal');
    if (m) {
      this.renderVaultModal();
      m.classList.remove('hidden');
      m.classList.add('flex');
    }
  },

  renderVaultModal() {
    const body = document.getElementById('vaultModalBody');
    if (!body) return;
    const status = document.getElementById('vaultModalStatus');
    const encrypted = this.vaultStatus === 'locked' || Boolean(this.vaultPassphrase);
    const saved = this.vaultStatus !== 'empty';
    if (status) {
      status.textContent = this.vaultStatus === 'locked' ? 'Device storage · Encrypted (AES-256-GCM) · locked'
        : encrypted ? 'Device storage · Encrypted (AES-256-GCM)'
        : saved ? 'Device storage · Not encrypted' : 'Device storage · Nothing saved yet';
      status.className = `font-mono text-[10px] uppercase tracking-widest ${encrypted ? 'text-teal-400' : 'text-amber-300'}`;
    }

    if (this.vaultStatus === 'locked') {
      body.innerHTML = `
        <div class="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-3">
          <div class="font-mono text-xs text-amber-300 uppercase">Vault Locked (AES-256-GCM Encrypted)</div>
          <p class="text-xs text-zinc-300 leading-relaxed">
            An encrypted Kinky Synapses profile, experience journal, and snapshot history is stored locally on this device. Enter your passphrase to decrypt it in memory.
          </p>
          <div class="flex flex-col sm:flex-row gap-2">
            <label for="unlockVaultInput" class="sr-only">Vault passphrase</label>
            <input id="unlockVaultInput" type="password" autocomplete="current-password" placeholder="Enter vault passphrase..." onkeydown="if(event.key==='Enter')app.unlockVaultWithPassphrase(this.value)" class="flex-1 bg-black/70 border border-white/15 rounded-xl px-3.5 py-2.5 font-mono text-xs text-white focus:outline-none focus:border-teal-400" />
            <button type="button" onclick="app.unlockVaultWithPassphrase(document.getElementById('unlockVaultInput').value)" class="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-mono font-semibold transition">
              Unlock Vault
            </button>
          </div>
          <div class="pt-2 border-t border-white/[0.06] flex justify-between items-center">
            <span class="text-[11px] text-zinc-500">Forgot passphrase? It cannot be recovered; the data can only be reset.</span>
            <button type="button" onclick="app.askWipe()" class="text-[11px] font-mono text-rose-400 hover:underline">Reset Vault</button>
          </div>
        </div>
        ${this.renderBackupSection()}
      `;
      return;
    }

    // The passphrase is never written into the DOM: the field always starts empty.
    const stateLabel = encrypted ? 'Encrypted (AES-256-GCM)' : saved ? 'Saved locally — not encrypted' : 'Not yet saved';
    body.innerHTML = `
      <!-- Save / Encrypt Current Living Map -->
      <div class="p-3.5 rounded-xl bg-teal-500/[0.06] border border-teal-500/25 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="font-mono text-[11px] uppercase tracking-wider text-teal-300">01 // Device Vault Persistence</span>
          <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-black/50 ${encrypted ? 'text-teal-200' : 'text-amber-200'}">${stateLabel}</span>
        </div>
        <p class="text-xs text-zinc-300 leading-relaxed">
          ${encrypted
            ? 'Your vault on this device is encrypted with your passphrase. Type a new passphrase to change it, or leave the field empty to save with the current one.'
            : 'Saved in this browser as plain text. Enter a passphrase to encrypt your map, journal, partner roster and beta answers (AES-256-GCM). It cannot be recovered if you forget it.'}
        </p>
        <div class="flex flex-col sm:flex-row gap-2">
          <label for="setVaultPassInput" class="sr-only">${encrypted ? 'New passphrase (leave empty to keep current)' : 'Passphrase (optional)'}</label>
          <input id="setVaultPassInput" type="password" autocomplete="new-password" value="" placeholder="${encrypted ? 'New passphrase (leave empty to keep current)' : 'Passphrase to encrypt (optional)'}" class="flex-1 bg-black/65 border border-white/10 rounded-xl px-3 py-2 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-teal-400" />
          <button type="button" onclick="app.vaultSaveFromModal()" class="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-mono font-semibold transition shrink-0">Save to vault</button>
        </div>
        ${encrypted ? `<div class="text-right"><button type="button" onclick="app.vaultRemoveEncryption()" class="text-[11px] font-mono text-amber-300 hover:underline">Remove encryption…</button></div>` : ''}
      </div>

      ${this.renderBackupSection()}

      ${this.renderLockSection()}

      <!-- Time-Lapse Evolution Snapshots -->
      <div class="p-3.5 rounded-xl bg-black/45 border border-white/[0.08] space-y-3">
        <div class="flex items-center justify-between">
          <span class="font-mono text-[11px] uppercase tracking-wider text-purple-300">02 // Time-Lapse Evolution Snapshots (${this.snapshots.length})</span>
          <span class="font-mono text-[10px] text-zinc-500">Track Desire Shifts</span>
        </div>
        <div class="flex flex-col sm:flex-row gap-2">
          <label for="snapshotLabelInput" class="sr-only">Checkpoint label</label>
          <input id="snapshotLabelInput" type="text" maxlength="32" placeholder="Checkpoint label (e.g., Autumn Exploration)" class="flex-1 bg-black/65 border border-white/10 rounded-xl px-3 py-2 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none" />
          <button type="button" onclick="app.captureSnapshot()" class="px-3.5 py-2 rounded-xl bg-purple-600/80 hover:bg-purple-500 text-white text-xs font-mono font-medium transition shrink-0">
            + Capture Snapshot
          </button>
        </div>

        <div class="space-y-2 max-h-56 overflow-y-auto pr-1">
          ${this.snapshots.length === 0 ? `
            <div class="text-xs text-zinc-500 py-3 text-center font-mono">No snapshots captured yet. Capture one before or after refining nodes.</div>
          ` : this.snapshots.map(s => {
            const dateStr = new Date(s.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            const safeId = /^[\w-]+$/.test(String(s.id)) ? String(s.id) : null; // ids go into onclick
            return `
              <div class="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07] flex items-center justify-between gap-3">
                <div class="min-w-0">
                  <div class="text-xs font-semibold text-zinc-100 truncate">${escapeHtml(s.label)}</div>
                  <div class="font-mono text-[10px] text-zinc-400 truncate">${escapeHtml(dateStr)} · ${escapeHtml(s.archetype)}</div>
                </div>
                ${safeId ? `<button type="button" onclick="app.restoreSnapshot('${safeId}')" class="px-2.5 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-[10px] font-mono text-purple-200 shrink-0 transition">
                  Restore
                </button>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Wipe Option -->
      <div class="flex items-center justify-between pt-1 text-[11px] font-mono text-zinc-500">
        <span>Journal Entries Stored: ${this.journalEntries.length} · Saved Partners: ${this.savedPartners.length}</span>
        <button type="button" onclick="app.askWipe()" class="text-rose-400 hover:underline">Wipe Local Data</button>
      </div>
    `;
  },
};
