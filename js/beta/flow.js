// Beta flow: entry (locked-vault), routing, Snapshot + Deep Map answer handlers.
// Answers never touch legacy app.profile / computeProfile / Dyad.
import { readPrefs } from '../features/backup.js';
import { loadBetaContent, questionOptions, deepQuestionById } from './content.js';
import { PRIVATE_WRITE_PROMPT } from '../config.js';
import { buildDemoProfile, DEMO_KINDS } from './demo-profiles.js';
import { demoToolkit } from './journeys.js';
import { toggleDomainState } from './store.js';
import { toggleExclusive } from './answers.js';

const PRIVATE_MODULES = new Set(['DEEP_H']); // also flagged in JSON via private_by_default

// SNAP_08 option → where the Snapshot finish button goes. Unmapped options fall back to the map.
const SNAP_NEXT = {
  'Explore my map': { route: 'map', toast: 'Saved — here is your map' },
  'Learn vocabulary': { route: 'words', toast: 'Saved — here is the vocabulary reference' },
  'Complete the Deep Map': { route: 'deep', toast: 'Saved — here is the longer questionnaire' },
  'Reflect privately': { route: 'deep', module: 'DEEP_H', toast: 'Saved — your private notebook is below' },
  'Prepare a conversation': { route: 'toolkit', phase: 'talk', toast: 'Saved — here are the tools for talking it through' },
  'Explore community': { route: 'library', article: 'LIB_COMMUNITY', toast: 'Saved — a first read on community and events' },
  'Stop here for now': { route: 'home', toast: 'Saved — come back any time' },
  default: { route: 'map', toast: 'Saved — here is your map' }
};

// ---- Focus restore helpers (renderBeta) ------------------------------------
const FOCUS_ATTRS = ['data-focus-key', 'onclick', 'onchange', 'oninput'];
function focusRef(el, root) {
  if (el.id) return { id: el.id };
  for (const attr of FOCUS_ATTRS) {
    const val = el.getAttribute(attr);
    if (val) {
      const same = [...root.querySelectorAll(`[${attr}]`)].filter(x => x.getAttribute(attr) === val);
      return { attr, val, index: Math.max(0, same.indexOf(el)) };
    }
  }
  return null;
}
function findFocusRef(ref, root) {
  if (ref.id) return document.getElementById(ref.id);
  const same = [...root.querySelectorAll(`[${ref.attr}]`)].filter(x => x.getAttribute(ref.attr) === ref.val);
  return same[ref.index] || same[0] || null;
}

export const betaFlowMethods = {
  async openBeta(route = 'home') {
    if (this.vaultStatus === 'locked') {
      // Saving now would overwrite the encrypted vault; unlock first.
      this.pendingViewAfterUnlock = 'beta';
      this.openVaultModal();
      this.showToast('Unlock your vault first so your answers are saved with it');
      return;
    }
    try {
      this.betaContent = await loadBetaContent();
    } catch (err) {
      console.error(err);
      this.showToast('Could not load the questions. Check your connection.');
      return;
    }
    this.beta.content_version = this.betaContent.schema_version;
    this.view = 'beta';
    // The 18+ screen is app-wide (front-door.js); the date is kept with the answers as before.
    if (!this.beta.ageConfirmedAt && this.adultConfirmed()) this.beta.ageConfirmedAt = new Date(readPrefs().adultAt || Date.now()).toISOString();
    this.betaRoute = route;
    this.render();
  },

  // ---- Demo profiles (never saved: the real answers wait in betaDemo.stash; see vault.js) ----
  async betaOpenDemo(kind) {
    if (this.view !== 'beta' || !this.betaContent) {
      const skip = this.skipScreen;
      this.skipScreen = true; // Back from a demo goes to where the person was, not through an empty map
      try { await this.openBeta('map'); } finally { this.skipScreen = skip; }
    }
    if (this.view !== 'beta') return; // locked vault or load error
    this.betaLoadDemo(kind);
  },

  betaLoadDemo(kind) {
    if (!DEMO_KINDS.some(k => k.id === kind) || !this.betaContent) return;
    const fresh = !this.betaDemo;
    if (fresh) this.betaDemo = { kind, map: { ...this.betaMap }, stash: { beta: this.beta, betaPrivate: this.betaPrivate } };
    this.betaDemo.journey = null; // switching from an example journey to a demo keeps the same stash
    const { beta, betaPrivate } = buildDemoProfile(this.betaContent, kind);
    this.betaDemo.kind = kind;
    this.beta = beta;
    this.betaPrivate = { ...betaPrivate, toolkit: demoToolkit(kind) }; // so every tool has something to look at
    this.betaMap.selected = null;
    if (fresh) { // a demo starts on its map, with nothing filtered away
      Object.assign(this.betaMap, { domains: null, states: null, showUnanswered: true, collapsed: [], expanded: [], minWarmth: 0, search: '', view: null, initialized: true });
      this.betaRoute = 'map';
    }
    this.render();
  },

  betaExitDemo(quiet = false) {
    if (!this.betaDemo) return;
    this.demoTour = null;
    this.tourDropNego();
    this.beta = this.betaDemo.stash.beta;
    this.betaPrivate = this.betaDemo.stash.betaPrivate;
    const { map } = this.betaDemo;
    if (map) this.betaMap = map;
    this.betaDemo = null;
    this.betaMap.selected = null;
    this.render();
    if (!quiet) this.showToast('Back to your own answers');
  },

  // Every kink explained (Learn). Not one of the map's tabs, so any other way to the map leaves it.
  betaWords() { this.betaGo('map'); this.betaMap.mode = 'reference'; this.render(); },

  betaGo(route, moduleId = null) {
    if (this.betaMap.mode === 'reference') Object.assign(this.betaMap, { mode: 'graph', search: '' });
    this.demoTour = null; // walking off on your own closes the tour
    this.betaRoute = route;
    if (route === 'deep') {
      this.betaDeepModule = moduleId;
      if (moduleId) this.beta.deep.lastModule = moduleId;
      if (moduleId !== 'DEEP_H') this.betaNotebookOpen = false;
    }
    this.betaConfirmDelete = false;
    this.render();
    window.scrollTo(0, 0);
  },

  // Re-render the beta view without losing scroll position (answers re-render on every tap).
  renderBeta() {
    if (this.view !== 'beta') return;
    const y = window.scrollY;
    // Keep keyboard focus across the re-render: by id, else by data-focus-key (ui-kit chip/button),
    // else by the onclick/onchange string; duplicates are matched by their position among equals.
    const root = document.getElementById('appRoot');
    const active = document.activeElement;
    const ref = root && active && active !== document.body && root.contains(active) ? focusRef(active, root) : null;
    const caret = ref && typeof active.selectionStart === 'number' ? active.selectionStart : null;
    if (root) root.innerHTML = this.renderBetaView();
    this.afterBetaRender();
    this.rememberScreen();
    window.scrollTo(0, y);
    if (ref) {
      const el = findFocusRef(ref, root);
      if (el) {
        el.focus({ preventScroll: true });
        if (caret !== null && el.setSelectionRange) try { el.setSelectionRange(caret, caret); } catch (_) { /* ignore */ }
      }
    }
  },

  betaSave() {
    this.beta.updatedAt = new Date().toISOString();
    this.persistVault();
  },

  // ---- Snapshot -----------------------------------------------------------
  betaSnapGo(step) {
    const n = this.betaContent.questionnaires.snapshot.questions.length;
    this.beta.snapshot.step = Math.max(0, Math.min(n - 1, step));
    this.betaSave();
    this.renderBeta();
    window.scrollTo(0, 0);
  },

  // SNAP_08 ("What would you like to do next?") picks where "Save & see my map" goes.
  betaSnapFinish() {
    this.beta.snapshot.completedAt = new Date().toISOString();
    this.betaSave();
    const next = SNAP_NEXT[this.beta.snapshot.answers.SNAP_08?.value] || SNAP_NEXT.default;
    this.showToast(next.toast);
    if (next.route === 'words') this.betaWords();
    else if (next.route === 'deep') this.betaGo('deep', next.module || null);
    else if (next.route === 'toolkit') this.tkHome(next.phase);
    else if (next.route === 'library') this.libOpen(next.article);
    else this.betaGo(next.route);
  },

  // True when any concept, area or checklist answer exists (for empty states, e.g. map-view).
  betaHasAnyAnswers() {
    const b = this.beta || {};
    return Object.keys(b.responses || {}).length > 0
      || Object.keys(b.domainResponses || {}).length > 0
      || Object.keys(b.checklist || {}).length > 0;
  },

  // ---- Passphrase prompt before the first private write (owner decision) ----
  // Returns true when it is OK to write to betaPrivate now (a passphrase is set, or the user chose to
  // continue without encryption earlier this session). Otherwise shows an in-page prompt and returns false;
  // `next` runs after the user continues without encryption, or after they save with a passphrase.
  betaEnsurePrivateOk(next) {
    const promptOn = this.privatePromptEnabled ?? PRIVATE_WRITE_PROMPT; // tests can turn it on per page
    // Demos and example journeys are never saved, so there is nothing to encrypt.
    if (!promptOn || this.vaultPassphrase || this.betaPrivateOkSession || this.betaDemo) return true;
    this.askInPage({
      title: 'Encrypt your private notes first?',
      text: 'Private boundaries and the notebook are the most sensitive part. Right now everything is saved in this browser without encryption. Set a passphrase so they are stored encrypted (it cannot be recovered if forgotten), or continue without encryption for this session.',
      buttons: [
        { id: 'pass', label: 'Set a passphrase (recommended)', variant: 'teal' },
        { id: 'plain', label: 'Continue without encryption' }
      ]
    }).then(choice => {
      if (choice === 'plain') {
        this.betaPrivateOkSession = true;
        if (typeof next === 'function') next();
      } else if (choice === 'pass') {
        this.betaPrivatePendingNext = typeof next === 'function' ? next : null;
        this.openVaultModal();
      } else {
        this.renderBeta(); // dismissed: put controls (e.g. a boundary select) back to the stored value
      }
    });
    return false;
  },

  // Called by the vault after a save; runs a private write that waited for a passphrase.
  betaRunPendingPrivateWrite() {
    const next = this.betaPrivatePendingNext;
    if (!next || !this.vaultPassphrase) return;
    this.betaPrivatePendingNext = null;
    this.closeModal('vaultModal');
    next();
  },

  // ---- Generic answers (Snapshot + Deep Map) ------------------------------
  betaQuestion(qid) {
    return this.betaContent.snapshotQuestionById[qid] || deepQuestionById(this.betaContent)[qid];
  },

  betaAnswerStore(qid) {
    const q = this.betaQuestion(qid);
    if (q.module_id && PRIVATE_MODULES.has(q.module_id)) {
      this.betaPrivate.updatedAt = new Date().toISOString();
      return this.betaPrivate.notebook;
    }
    return qid.startsWith('SNAP_') ? this.beta.snapshot.answers : this.beta.deep.answers;
  },

  betaToggleOption(qid, idx) {
    if (this.betaIsPrivateQuestion(qid) && !this.betaEnsurePrivateOk(() => this.betaToggleOption(qid, idx))) return;
    const q = this.betaQuestion(qid);
    const opt = questionOptions(this.betaContent, q)[idx];
    if (!opt) return;
    const store = this.betaAnswerStore(qid);
    const vals = new Set(toggleExclusive(store[qid]?.values || [], opt.value));
    const text = store[qid]?.text;
    if (vals.size || text) store[qid] = { ...(vals.size ? { values: [...vals] } : {}), ...(text ? { text } : {}), item_version: '1.0' };
    else delete store[qid];
    this.betaSave();
    this.renderBeta();
  },

  betaPickOption(qid, idx) {
    if (this.betaIsPrivateQuestion(qid) && !this.betaEnsurePrivateOk(() => this.betaPickOption(qid, idx))) return;
    const q = this.betaQuestion(qid);
    const opt = questionOptions(this.betaContent, q)[idx];
    if (!opt) return;
    const store = this.betaAnswerStore(qid);
    const cur = store[qid] || {};
    if (cur.value === opt.value) {
      // tap again = unselect (skipping is always allowed)
      const rest = { ...cur };
      delete rest.value;
      if (rest.text) store[qid] = rest; else delete store[qid];
    } else {
      store[qid] = { ...cur, value: opt.value, item_version: '1.0' };
    }
    this.betaSave();
    this.renderBeta();
  },

  betaSetText(qid, el) {
    if (this.betaIsPrivateQuestion(qid)) {
      const value = el ? el.value : '';
      if (!this.betaEnsurePrivateOk(() => this.betaSetText(qid, { value }))) return;
    }
    const store = this.betaAnswerStore(qid);
    const text = el && el.value.trim() ? el.value : '';
    const cur = { ...(store[qid] || {}) };
    if (text) cur.text = text; else delete cur.text;
    if (Object.keys(cur).filter(k => k !== 'item_version').length) store[qid] = { ...cur, item_version: '1.0' };
    else delete store[qid];
    this.betaSave();
  },

  betaClearAnswer(qid) {
    const store = this.betaAnswerStore(qid);
    delete store[qid];
    this.betaSave();
    this.renderBeta();
  },

  betaToggleDomainState(domainId, stateId) {
    toggleDomainState(this.beta, domainId, stateId);
    this.betaSave();
    this.renderBeta();
  },

  betaOpenNotebook() {
    if (!this.betaEnsurePrivateOk(() => this.betaOpenNotebook())) return;
    this.betaNotebookOpen = true;
    this.renderBeta();
  },

  betaIsPrivateQuestion(qid) {
    const q = this.betaQuestion(qid);
    return Boolean(q && q.module_id && PRIVATE_MODULES.has(q.module_id));
  }
};
