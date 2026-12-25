// Boot, routing/render, header, modals, toasts.

export const shellMethods = {
  init() {
    this.checkLocalVaultOnBoot();
    this.initModalA11y();
    this.initBackButton();
    this.initResize();
    this.initQuickHide();
    try {
      const hash = window.location.hash || '';
      if (hash.includes('synapse=')) {
        // Clear the link from the address bar first, so reloads/re-renders never re-import it.
        try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) { /* sandboxed */ }
        const decoded = this.decodeProfile(hash);
        if (!decoded) {
          this.showToast('That shared map link could not be read');
        } else { // never adopted as your own map, never saved
          this.sharedOld = decoded;
          this.openOlderMap(true);
          return;
        }
      }
    } catch (err) {
      console.warn('Hash parse skipped:', err);
    }

    this.view = 'landing';
    this.render();
  },

  // Turning the phone refits the map to its new width.
  initResize() {
    let w = window.innerWidth, timer;
    window.addEventListener('resize', () => {
      if (window.innerWidth === w) return;
      w = window.innerWidth; clearTimeout(timer);
      timer = setTimeout(() => { if (this.view === 'beta' && this.betaRoute === 'map' && !this.betaMap.editing) { this.betaMap.view = null; this.renderBeta(); } }, 200);
    });
  },

  // The rope logo goes one step up: any page → the six moons → the start page.
  goUp() { if (this.view === 'beta' && this.betaRoute !== 'home') this.betaGo('home'); else this.goHome(); },
  goHome() {
    if (this.betaDemo) this.betaExitDemo(true); // the start page always leads to your own answers
    this.view = 'landing';
    this.render();
  },

  // ---- Modals (static, index.html): dialog semantics, Escape/backdrop close, focus in + back ----------
  initModalA11y() {
    if (this.modalA11yReady) return;
    this.modalA11yReady = true;
    const ids = ['vaultModal', 'ethicsModal', 'helpModal'];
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
    return ['helpModal', 'ethicsModal', 'vaultModal']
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
      el.className = `min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 ${tones[b.variant || 'ghost']}`;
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
      ? 'px-2.5 py-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 hover:bg-amber-500/25 text-xs font-mono text-amber-200 transition'
      : 'px-2.5 py-1.5 rounded-lg border border-teal-500/35 bg-teal-500/10 hover:bg-teal-500/20 text-xs font-mono text-teal-200 transition';

    header.innerHTML = `<button type="button" onclick="app.openVaultModal()" class="${vaultBtnClass}">${vaultBadgeText}</button>`;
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
    } else if (this.view === 'older') {
      root.innerHTML = this.renderOlderMap();
    } else if (this.view === 'beta') {
      if (!this.betaContent) {
        this.openBeta(this.betaRoute || 'home');
        return;
      }
      root.innerHTML = this.renderBetaView();
      this.afterBetaRender();
    }
    this.rememberScreen();
    clearTimeout(this.backupTimer);
    this.backupTimer = setTimeout(() => this.maybeBackupPopup(), 1200);
  },
};
