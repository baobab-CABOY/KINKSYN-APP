// Beta flow: entry (locked-vault + 18+ gate), routing, Snapshot + Deep Map answer handlers.
// Answers never touch legacy app.profile / computeProfile / Dyad.
import { loadBetaContent, questionOptions, deepQuestionById } from './content.js';
import { PRIVATE_WRITE_PROMPT } from '../config.js';
import { buildDemoProfile, DEMO_KINDS } from './demo-profiles.js';
import { toggleDomainState } from './store.js';

const PRIVATE_MODULES = new Set(['DEEP_H']); // also flagged in JSON via private_by_default

// SNAP_08 option → where the Snapshot finish button goes. Unmapped options fall back to the map.
const SNAP_NEXT = {
  'Explore my map': { route: 'map', toast: 'Snapshot saved — here is your map' },
  'Learn vocabulary': { route: 'map', mode: 'reference', toast: 'Snapshot saved — here is the vocabulary reference' },
  'Complete the Deep Map': { route: 'deep', toast: 'Snapshot saved — continue with the Deep Map' },
  'Reflect privately': { route: 'deep', module: 'DEEP_H', toast: 'Snapshot saved — your private notebook is below' },
  'Prepare a conversation': { route: 'toolkit', phase: 'talk', toast: 'Snapshot saved — here are the tools for talking it through' },
  'Explore community': { route: 'library', article: 'LIB_COMMUNITY', toast: 'Snapshot saved — a first read on community and events' },
  'Stop here for now': { route: 'home', toast: 'Snapshot saved — come back any time' },
  default: { route: 'map', toast: 'Snapshot saved — here is your map' }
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
      this.showToast('Unlock your vault first so beta answers are saved with it');
      return;
    }
    try {
      this.betaContent = await loadBetaContent();
    } catch (err) {
      console.error(err);
      this.showToast('Could not load beta content');
      return;
    }
    this.beta.content_version = this.betaContent.schema_version;
    this.destroyGraph();
    this.view = 'beta';
    this.betaRoute = this.beta.ageConfirmedAt ? route : 'gate';
    this.betaPendingRoute = route;
    this.render();
  },

  // ---- Demo profiles (never saved: the real answers wait in betaDemo.stash; see vault.js) ----
  async betaOpenDemo(kind) {
    if (this.view !== 'beta' || !this.betaContent) await this.openBeta('map');
    if (this.view !== 'beta') return; // locked vault or load error
    if (!this.beta.ageConfirmedAt && !this.betaDemo) { this.betaPendingDemo = kind; return; }
    this.betaLoadDemo(kind);
  },

  betaLoadDemo(kind) {
    if (!DEMO_KINDS.some(k => k.id === kind) || !this.betaContent) return;
    if (!this.betaDemo) this.betaDemo = { kind, stash: { beta: this.beta, betaPrivate: this.betaPrivate } };
    this.betaDemo.journey = null; // switching from an example journey to a demo keeps the same stash
    const { beta, betaPrivate } = buildDemoProfile(this.betaContent, kind);
    this.betaDemo.kind = kind;
    this.beta = beta;
    this.betaPrivate = betaPrivate;
    this.betaMap.selected = null;
    if (this.betaRoute === 'gate' || this.betaRoute === 'home' || this.betaRoute === 'data') this.betaRoute = 'map';
    this.render();
    this.showToast(`Demo: ${DEMO_KINDS.find(k => k.id === kind).label} — not saved`);
  },

  betaExitDemo() {
    if (!this.betaDemo) return;
    this.beta = this.betaDemo.stash.beta;
    this.betaPrivate = this.betaDemo.stash.betaPrivate;
    this.betaDemo = null;
    this.betaMap.selected = null;
    this.render();
    this.showToast('Back to your own answers');
  },

  betaConfirmAge() {
    const box = document.getElementById('betaAgeCheck');
    if (!box || !box.checked) {
      this.showToast('Please confirm you are 18 or older');
      return;
    }
    this.beta.ageConfirmedAt = new Date().toISOString();
    this.betaSave();
    if (this.betaPendingDemo) { const k = this.betaPendingDemo; this.betaPendingDemo = null; this.betaLoadDemo(k); return; }
    this.betaGo(this.betaPendingRoute && this.betaPendingRoute !== 'gate' ? this.betaPendingRoute : 'home');
  },

  betaGo(route, moduleId = null) {
    if (!this.beta.ageConfirmedAt) route = 'gate';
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
    if (next.mode) this.betaMap.mode = next.mode;
    this.showToast(next.toast);
    if (next.route === 'deep') this.betaGo('deep', next.module || null);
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
      text: 'Private boundaries and the notebook are the most sensitive part of this beta. Right now this vault is saved in this browser without encryption. Set a passphrase so they are stored encrypted (it cannot be recovered if forgotten), or continue without encryption for this session.',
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
    const vals = new Set(store[qid]?.values || []);
    vals.has(opt.value) ? vals.delete(opt.value) : vals.add(opt.value);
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
