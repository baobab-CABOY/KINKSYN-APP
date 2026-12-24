// Boot, routing/render, header, modals, toasts, graph lens/filter controls.
import { DRIVERS } from '../data/nodes.js';
import { NeuralGraphEngine } from '../graph/engine.js';

export const shellMethods = {
  init() {
    this.checkLocalVaultOnBoot();
    this.initModalA11y();
    this.initQuickHide();
    try {
      const hash = window.location.hash || '';
      if (hash.includes('synapse=')) {
        // Clear the link from the address bar first, so reloads/re-renders never re-import it.
        try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) { /* sandboxed */ }
        const decoded = this.decodeProfile(hash);
        if (!decoded) {
          this.showToast('That shared map link could not be read');
        } else if (this.profile) {
          this.partnerProfile = decoded;
          this.view = 'graph';
          this.render();
          this.showToast('Loaded shared partner map into active overlay');
          return;
        } else {
          // No own profile (or the vault is locked): never adopt someone else's map as yours.
          this.sharedPartnerPending = decoded;
          this.view = 'landing';
          this.render();
          this.showToast('Shared partner map opened — not saved, not your profile');
          return;
        }
      }
    } catch (err) {
      console.warn('Hash parse skipped:', err);
    }

    if (this.vaultStatus === 'unlocked' && this.profile) {
      this.view = 'graph';
    } else {
      this.view = 'landing';
    }
    this.render();
  },

  // ---- Temporary profiles (demo, shared-map preview): shown, never saved -----
  // While active, `this.profile` is the temporary map and the real one waits in `ephemeralProfile.stash`;
  // vault writes always use the stash (vault.js vaultProfile()).
  enterEphemeralProfile(kind, profile = null) {
    if (!this.ephemeralProfile) this.ephemeralProfile = { kind, stash: this.profile, stashPartner: this.partnerProfile };
    else this.ephemeralProfile.kind = kind;
    if (profile) this.profile = profile;
  },

  exitEphemeralProfile() {
    const e = this.ephemeralProfile;
    if (!e) return;
    this.ephemeralProfile = null;
    this.profile = e.stash;
    this.partnerProfile = e.stashPartner || null;
  },

  previewSharedPartner() {
    const shared = this.sharedPartnerPending;
    if (!shared) return;
    this.enterEphemeralProfile('preview', JSON.parse(JSON.stringify(shared)));
    this.partnerProfile = null;
    const sorted = Object.keys(DRIVERS).sort((a, b) => (shared.nodes[b]?.score || 0) - (shared.nodes[a]?.score || 0));
    this.selectedNodeId = sorted[0] || 'surrender';
    this.view = 'graph';
    this.render();
  },

  dismissSharedPartner() {
    this.sharedPartnerPending = null;
    this.render();
  },

  goHome() {
    this.exitEphemeralProfile();
    this.destroyGraph();
    this.view = 'landing';
    this.render();
  },

  // ---- Modals (static, index.html): dialog semantics, Escape/backdrop close, focus in + back ----------
  initModalA11y() {
    if (this.modalA11yReady) return;
    this.modalA11yReady = true;
    const ids = ['vaultModal', 'ethicsModal', 'pngModal', 'shareModal', 'helpModal'];
    ids.forEach(id => {
      const m = document.getElementById(id);
      if (!m) return;
      m.addEventListener('mousedown', e => { m.dataset.downOnBackdrop = e.target === m ? '1' : ''; });
      m.addEventListener('click', e => {
        if (e.target === m && m.dataset.downOnBackdrop === '1') this.closeModal(id);
      });
      // Opening code just toggles classes; watch them to move focus in on open and back on close.
      new MutationObserver(() => {
        const open = !m.classList.contains('hidden');
        if (open && !m.dataset.open) {
          m.dataset.open = '1';
          const a = document.activeElement;
          this.modalReturnFocus = this.modalReturnFocus || {};
          this.modalReturnFocus[id] = { el: a, onclick: a?.getAttribute?.('onclick') || null };
          setTimeout(() => this.focusFirstIn(m), 0);
        } else if (!open && m.dataset.open) {
          delete m.dataset.open;
          this.restoreFocus(this.modalReturnFocus?.[id]);
        }
      }).observe(m, { attributes: true, attributeFilter: ['class'] });
    });
    document.addEventListener('keydown', e => {
      const top = this.topDialog();
      if (!top) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (top.id === 'inpageDialog') this.closeInPage(null);
        else this.closeModal(top.id);
      } else if (e.key === 'Tab') {
        const f = this.focusables(top);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (!top.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  },

  topDialog() {
    const inpage = document.getElementById('inpageDialog');
    if (inpage && !inpage.classList.contains('hidden')) return inpage;
    return ['helpModal', 'shareModal', 'pngModal', 'ethicsModal', 'vaultModal']
      .map(id => document.getElementById(id))
      .find(m => m && !m.classList.contains('hidden')) || null;
  },

  focusables(root) {
    return [...root.querySelectorAll('button, [href], input:not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])')]
      .filter(el => !el.disabled && el.offsetParent !== null);
  },

  focusFirstIn(root) {
    const pref = root.querySelector('[data-autofocus]') || root.querySelector('input:not([type=hidden]):not([readonly]), select, textarea');
    const target = pref || this.focusables(root)[0];
    if (target) target.focus({ preventScroll: true });
  },

  restoreFocus(saved) {
    if (!saved) return;
    let el = saved.el;
    // The trigger may have been re-rendered meanwhile (e.g. header after a save): find its twin.
    if ((!el || !document.contains(el)) && saved.onclick) {
      el = [...document.querySelectorAll('[onclick]')].find(x => x.getAttribute('onclick') === saved.onclick);
    }
    if (el && document.contains(el) && el.focus) el.focus({ preventScroll: true });
  },

  closeModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) {
      m.classList.add('hidden');
      m.classList.remove('flex');
    }
  },

  openEthicsModal() {
    const m = document.getElementById('ethicsModal');
    if (m) {
      m.classList.remove('hidden');
      m.classList.add('flex');
    }
  },

  // ---- In-page confirm (replaces window.confirm) ---------------------------
  // askInPage({ title, text, buttons: [{ id, label, variant }] }) → Promise<id | null> (null = dismissed).
  // Title/text/labels are set with textContent, never as HTML.
  askInPage({ title, text = '', buttons = [] }) {
    if (this.inpageResolve) this.closeInPage(null);
    let d = document.getElementById('inpageDialog');
    if (!d) {
      d = document.createElement('div');
      d.id = 'inpageDialog';
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', 'inpageDialogTitle');
      d.setAttribute('aria-describedby', 'inpageDialogText');
      d.className = 'fixed inset-0 z-[60] hidden items-center justify-center p-4 bg-black/80';
      d.innerHTML = `<div class="glass-panel rounded-2xl max-w-md w-full p-5 border border-white/15 shadow-2xl space-y-3">
          <h3 id="inpageDialogTitle" class="text-base font-semibold text-white"></h3>
          <p id="inpageDialogText" class="text-sm text-zinc-300 leading-relaxed"></p>
          <div id="inpageDialogButtons" class="flex flex-wrap gap-2 pt-1"></div>
        </div>`;
      d.addEventListener('click', e => { if (e.target === d) this.closeInPage(null); });
      document.body.appendChild(d);
    }
    d.querySelector('#inpageDialogTitle').textContent = title;
    d.querySelector('#inpageDialogText').textContent = text;
    const row = d.querySelector('#inpageDialogButtons');
    row.innerHTML = '';
    const tones = {
      primary: 'bg-purple-600 hover:bg-purple-500 text-white border-purple-500',
      teal: 'bg-teal-600 hover:bg-teal-500 text-white border-teal-500',
      danger: 'bg-rose-600/80 hover:bg-rose-600 text-white border-rose-500',
      ghost: 'bg-white/[0.04] hover:bg-white/[0.09] text-zinc-200 border-white/10'
    };
    buttons.forEach(b => {
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = b.label;
      el.dataset.choice = b.id;
      el.className = `min-h-[42px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 ${tones[b.variant || 'ghost']}`;
      el.addEventListener('click', () => this.closeInPage(b.id));
      row.appendChild(el);
    });
    const a = document.activeElement;
    this.inpageReturn = { el: a, onclick: a?.getAttribute?.('onclick') || null };
    d.classList.remove('hidden');
    d.classList.add('flex');
    setTimeout(() => row.querySelector('button')?.focus(), 0);
    return new Promise(resolve => { this.inpageResolve = resolve; });
  },

  closeInPage(choice) {
    const d = document.getElementById('inpageDialog');
    if (d) { d.classList.add('hidden'); d.classList.remove('flex'); }
    const resolve = this.inpageResolve;
    this.inpageResolve = null;
    const ret = this.inpageReturn;
    this.inpageReturn = null;
    // Restore focus first; the caller may then move it (e.g. by opening another dialog).
    if (!this.topDialog()) this.restoreFocus(ret);
    if (resolve) resolve(choice);
  },

  setDrawerTab(tab) {
    this.drawerTab = tab;
    this.renderInsightPanel();
  },

  setFilterMode(mode) {
    this.filterMode = mode;
    if (this.graphEngine) {
      this.graphEngine.setFilterMode(mode);
    }
    document.querySelectorAll('[data-filter-btn]').forEach(btn => {
      const isMatch = btn.getAttribute('data-filter-btn') === mode;
      btn.className = isMatch
        ? 'px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-mono font-medium bg-purple-500/25 text-purple-200 border border-purple-500/40 transition'
        : 'px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-mono text-zinc-400 hover:text-zinc-200 hover:bg-white/5 border border-transparent transition';
    });
  },

  setPolarityView(mode) {
    this.polarityView = mode;
    if (this.graphEngine) {
      this.graphEngine.setPolarityView(mode);
    }
    document.querySelectorAll('[data-polarity-btn]').forEach(btn => {
      const btnMode = btn.getAttribute('data-polarity-btn');
      const isActive = btnMode === mode;
      if (!isActive) {
        btn.className = 'flex-1 sm:flex-initial justify-center px-3.5 sm:px-5 py-2 rounded-xl text-xs font-mono text-zinc-400 hover:text-zinc-200 transition flex items-center gap-1.5 sm:gap-2 border border-transparent';
      } else if (mode === 'receiving') {
        btn.className = 'flex-1 sm:flex-initial justify-center px-3.5 sm:px-5 py-2 rounded-xl text-xs font-mono font-semibold bg-indigo-500/25 text-indigo-200 border border-indigo-400/60 shadow-[0_0_18px_rgba(129,140,248,0.32)] transition flex items-center gap-1.5 sm:gap-2';
      } else if (mode === 'giving') {
        btn.className = 'flex-1 sm:flex-initial justify-center px-3.5 sm:px-5 py-2 rounded-xl text-xs font-mono font-semibold bg-rose-500/25 text-rose-200 border border-rose-400/60 shadow-[0_0_18px_rgba(244,63,94,0.32)] transition flex items-center gap-1.5 sm:gap-2';
      } else {
        btn.className = 'flex-1 sm:flex-initial justify-center px-3.5 sm:px-5 py-2 rounded-xl text-xs font-mono font-semibold bg-gradient-to-r from-indigo-500/25 via-fuchsia-500/25 to-rose-500/25 text-white border border-fuchsia-400/60 shadow-[0_0_20px_rgba(232,121,249,0.3)] transition flex items-center gap-1.5 sm:gap-2';
      }
    });
    this.renderInsightPanel();
  },

  selectGraphNode(nodeId) {
    this.selectedNodeId = nodeId;
    this.renderInsightPanel();
  },

  showToast(msg) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'glass-panel border border-purple-500/35 text-zinc-100 text-xs font-mono px-3.5 py-2.5 rounded-xl shadow-xl animate-enter';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2400);
  },

  destroyGraph() {
    if (this.graphEngine) {
      this.graphEngine.destroy();
      this.graphEngine = null;
    }
  },

  renderHeader() {
    const header = document.getElementById('headerControls');
    if (!header) return;
    if (!this.adultConfirmed()) { header.innerHTML = ''; return; }

    const vaultBadgeText = this.vaultStatus === 'locked'
      ? 'Unlock Vault'
      : this.vaultStatus === 'unlocked'
      ? 'Vault ●'
      : 'Vault';

    const vaultBtnClass = this.vaultStatus === 'locked'
      ? 'px-2.5 py-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 hover:bg-amber-500/25 text-[11px] font-mono text-amber-200 transition'
      : 'px-2.5 py-1.5 rounded-lg border border-teal-500/35 bg-teal-500/10 hover:bg-teal-500/20 text-[11px] font-mono text-teal-200 transition';

    if (this.view === 'beta') {
      header.innerHTML = `
        <button type="button" onclick="app.openVaultModal()" class="${vaultBtnClass}">
          ${vaultBadgeText}
        </button>
        <button type="button" onclick="app.goHome()" class="px-2.5 py-1.5 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] text-[11px] font-mono text-zinc-300 transition">
          Classic
        </button>
      `;
      return;
    }

    if (this.view === 'landing') {
      header.innerHTML = `
        <button type="button" onclick="app.openVaultModal()" class="${vaultBtnClass}">
          ${vaultBadgeText}
        </button>
        <button type="button" onclick="app.openEthicsModal()" class="px-2.5 py-1.5 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] text-[11px] font-mono text-zinc-300 transition">
          Charter
        </button>
        <button type="button" onclick="app.loadDemoProfile()" class="px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-purple-400/40 bg-white/[0.03] text-[11px] font-mono text-zinc-300 hover:text-white transition">
          Demo
        </button>
      `;
    } else if (this.view === 'quiz') {
      header.innerHTML = `
        <button type="button" onclick="app.finishEarlyAndViewMap()" class="px-2.5 py-1.5 rounded-lg border border-purple-500/35 bg-purple-500/15 hover:bg-purple-500/25 text-[11px] font-mono text-purple-200 transition">
          View Map Now
        </button>
        <button type="button" onclick="app.quitQuiz()" class="px-2 py-1.5 rounded-lg text-xs font-mono text-zinc-400 hover:text-white transition">
          Exit
        </button>
      `;
    } else if (this.view === 'graph') {
      header.innerHTML = `
        <button type="button" onclick="app.openVaultModal()" class="${vaultBtnClass}">
          ${vaultBadgeText}
        </button>
        <button type="button" onclick="app.openPngExportModal()" class="px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[11px] font-mono text-zinc-100 transition">
          1-Pager
        </button>
        <button type="button" onclick="app.openShareModal()" class="px-2.5 sm:px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-mono font-medium shadow-[0_0_16px_rgba(168,85,247,0.35)] transition">
          Dyad
        </button>
      `;
    }
  },

  render() {
    const root = document.getElementById('appRoot');
    if (!root) return;
    this.renderHeader();

    if (!this.adultConfirmed()) { // nothing else shows before the 18+ screen, whatever the view
      root.innerHTML = this.renderFrontDoor();
      return;
    }
    if (this.view === 'landing') {
      root.innerHTML = this.renderLandingView();
    } else if (this.view === 'quiz') {
      root.innerHTML = this.renderQuizView();
    } else if (this.view === 'graph') {
      root.innerHTML = this.renderGraphView();
      this.renderInsightPanel();
      requestAnimationFrame(() => this.initGraphCanvas());
    } else if (this.view === 'beta') {
      if (!this.betaContent) {
        this.openBeta(this.betaRoute || 'home');
        return;
      }
      root.innerHTML = this.renderBetaView();
      this.afterBetaRender();
    }
  },

  initGraphCanvas() {
    this.destroyGraph();
    const canvas = document.getElementById('neuralCanvas');
    if (!canvas || !this.profile) return;
    this.graphEngine = new NeuralGraphEngine(canvas, this.profile, this.partnerProfile, (nodeId) => {
      this.selectGraphNode(nodeId);
    });
    this.graphEngine.setPolarityView(this.polarityView);
    this.graphEngine.setFilterMode(this.filterMode);
  },
};
