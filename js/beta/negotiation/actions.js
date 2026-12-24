// Negotiation actions mixin (app.nego* methods). Session state: app.nego, app.negoDraft.
// Saved negotiations (explicit, both agree) → app.betaPrivate.negotiations. Never touches beta map, share links or Dyad.
import { newNegotiation, parsePartnerChecklist, cleanChecklist, buildSteps, summaryText, savedRecord } from './engine.js';
import { NEGOTIATION_DEMOS } from './demos.js';

const EXCLUSIVE = { health: 'none' }; // picking this option clears the others (and vice versa)

export const negotiationMethods = {
  negoDraftState() {
    this.negoDraft = this.negoDraft || { version: 'short', a: '', b: '', useA: null, checklistB: null, importMsg: '' };
    return this.negoDraft;
  },

  negoDraftSet(field, value, silent = false) {
    this.negoDraftState()[field] = value;
    if (!silent) this.renderBeta();
  },

  // useA: null = default (on whenever this device has checklist answers), true/false = chosen.
  negoUsesOwnChecklist() {
    const d = this.negoDraftState();
    return d.useA !== false && Object.keys(this.beta.checklist || {}).length > 0;
  },

  negoValidIds() { return new Set(this.betaContent.checklist.items.map(it => it.id)); },

  negoImportText() {
    const el = document.getElementById('negoImportText');
    this.negoApplyImport(el ? el.value : '');
  },

  negoImportFile(input) {
    const f = input?.files?.[0];
    if (!f) return;
    f.text().then(t => this.negoApplyImport(t));
  },

  negoApplyImport(text) {
    const d = this.negoDraftState();
    try {
      d.checklistB = parsePartnerChecklist(text, this.negoValidIds());
      d.importMsg = '';
    } catch (err) {
      d.checklistB = null;
      d.importMsg = err.message;
    }
    this.renderBeta();
  },

  negoStart() {
    const d = this.negoDraftState();
    this.nego = newNegotiation({
      version: d.version, names: { a: d.a, b: d.b },
      checklistA: this.negoUsesOwnChecklist() ? cleanChecklist(this.beta.checklist, this.negoValidIds()) : null,
      checklistB: d.checklistB
    });
    this.negoDraft = null;
    this.betaGo('negotiate');
  },

  negoLoadDemo(id, quiet = false) { // quiet: the tour draws the screen itself
    const demo = NEGOTIATION_DEMOS.find(x => x.id === id);
    if (!demo) return;
    this.nego = demo.build();
    this.nego.demoId = id;
    this.nego.step = buildSteps(this.nego, this.betaContent).length - 1;
    if (!quiet) this.betaGo('negotiate');
  },

  negoExit() {
    this.nego = null;
    this.negoCardFullWho = null;
    this.betaGo('negotiate');
  },

  negoStep(delta) {
    const steps = buildSteps(this.nego, this.betaContent);
    this.nego.step = Math.max(0, Math.min(steps.length - 1, this.nego.step + delta));
    this.render();
    window.scrollTo(0, 0);
  },

  negoGoStep(i) {
    this.nego.step = i;
    this.render();
    window.scrollTo(0, 0);
  },

  negoSlot(qid, who) {
    const a = this.nego.answers;
    a[qid] = a[qid] || {};
    return a[qid];
  },

  negoPick(qid, who, opt) {
    const slot = this.negoSlot(qid, who);
    slot[who] = slot[who] === opt ? null : opt;
    this.renderBeta();
  },

  negoToggle(qid, who, opt) {
    const slot = this.negoSlot(qid, who);
    const set = new Set(Array.isArray(slot[who]) ? slot[who] : []);
    if (set.has(opt)) set.delete(opt);
    else {
      set.add(opt);
      const ex = EXCLUSIVE[qid];
      if (ex && opt === ex) [...set].forEach(v => v !== ex && set.delete(v));
      else if (ex) set.delete(ex);
    }
    slot[who] = [...set];
    this.renderBeta();
  },

  // Text boxes don't re-render (keeps the caret); they are read on the next render.
  negoText(key, who, value) {
    this.negoSlot(key, who)[who] = value;
  },

  negoAct(itemId, who, val) {
    const acts = this.nego.answers.activities;
    const cur = { ...(acts[itemId] || {}) };
    cur[who] = cur[who] === val ? null : val;
    if (!cur.a && !cur.b) delete acts[itemId];
    else acts[itemId] = cur;
    this.renderBeta();
  },

  negoSafety(itemId, choice) {
    const s = new Set(this.nego.answers.safety[itemId] || []);
    if (s.has(choice)) s.delete(choice);
    else {
      s.add(choice);
      if (choice === 'skip') [...s].forEach(v => v !== 'skip' && s.delete(v));
      else s.delete('skip');
    }
    this.nego.answers.safety[itemId] = [...s];
    this.renderBeta();
  },

  negoSet(field, value) {
    if (!['showAll', 'search'].includes(field)) return;
    this.nego[field] = value;
    this.renderBeta();
  },

  negoCopy() {
    const text = summaryText(this.nego, this.betaContent);
    const done = () => this.showToast('Copied — paste it somewhere private');
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => this.showToast('Could not copy'));
    else this.showToast('Clipboard not available');
  },

  negoSave() {
    const box = document.getElementById('negoSaveConsent');
    if (!box || !box.checked) { this.showToast('Tick the box first: you both need to agree to save'); return; }
    if (this.nego.demoId) return;
    const rec = savedRecord(this.nego);
    this.betaPrivate.negotiations = [rec, ...(this.betaPrivate.negotiations || [])].slice(0, 50);
    this.betaPrivate.updatedAt = new Date().toISOString();
    this.nego.savedId = rec.id;
    this.betaSave();
    this.showToast('Saved privately on this device');
  },

  negoOpenSaved(id) {
    const rec = (this.betaPrivate.negotiations || []).find(x => x.id === id);
    if (!rec) return;
    const n = newNegotiation({ version: rec.version, names: rec.names });
    n.answers = { activities: {}, safety: {}, ...structuredClone(rec.answers || {}) };
    n.step = buildSteps(n, this.betaContent).length - 1;
    this.nego = n;
    this.betaGo('negotiate');
  },

  negoDeleteSaved(id) {
    this.betaPrivate.negotiations = (this.betaPrivate.negotiations || []).filter(x => x.id !== id);
    this.betaPrivate.updatedAt = new Date().toISOString();
    this.betaSave();
    this.renderBeta();
  }
};
