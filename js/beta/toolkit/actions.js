// Toolkit + library actions (mixin on `app`). All tool data is private: every write goes through
// betaEnsurePrivateOk first and lands in betaPrivate.toolkit. Drafts of log entries stay in session UI state
// (`this.tkUi.draft`) until "Save". Handlers receive ids only; user text comes from the element value.
import { setCardField, applyField, saveLogEntry, deleteLogEntry, cycleZone, toggleSkillStep, markReviewed, toolDef, normalizeToolkit } from './store.js';
import { negotiationItems, recordText, kitFor, planItems, SCRIPTS } from './registry.js';

const freshUi = () => ({ tool: null, draft: {}, editing: null, search: '', riskItem: null, riskQuery: '', pickQuery: '', signalsFull: false, skillAll: false, scriptCopied: null, phase: null, view: 'cycle' });

export const toolkitActionMethods = {
  tkState() {
    if (!this.tkUi) this.tkUi = freshUi();
    return this.tkUi;
  },
  tk() {
    if (!this.betaPrivate.toolkit) this.betaPrivate.toolkit = normalizeToolkit(null);
    return this.betaPrivate.toolkit;
  },
  tkSave() {
    this.betaPrivate.updatedAt = new Date().toISOString();
    this.betaSave();
  },
  // Wrap a private write: ask about encryption first (once per session), then do it, save and re-render.
  tkWrite(fn, retry) {
    if (!this.betaEnsurePrivateOk(retry)) return false;
    fn(this.tk());
    this.tkSave();
    this.renderBeta();
    return true;
  },

  // ---- navigation ----
  tkOpen(toolId = null, opts = {}) {
    const ui = this.tkState();
    ui.tool = toolId && toolDef(toolId) ? toolId : null;
    ui.draft = opts.draft || {};
    ui.editing = null;
    ui.pickQuery = '';
    ui.signalsFull = false;
    if (opts.riskItem) ui.riskItem = opts.riskItem;
    this.betaGo('toolkit');
  },
  tkHome(phase = null) {
    const ui = this.tkState();
    ui.tool = null; ui.phase = phase;
    this.betaGo('toolkit');
    if (phase) setTimeout(() => document.getElementById(`tk-phase-${phase}`)?.scrollIntoView({ block: 'start' }), 0);
  },
  tkOpenRisk(itemId) { this.tkOpen('TL_RISK', { riskItem: itemId }); },
  // From a negotiation in progress or saved: start a Scene plan with its agreed activities.
  tkPlanFromNegotiation(savedId = null) {
    const saved = savedId ? (this.betaPrivate.negotiations || []).find(n => n.id === savedId) : null;
    const src = saved || this.nego;
    const items = src ? negotiationItems(src) : [];
    const names = src?.names ? `${src.names.a} & ${src.names.b}` : '';
    this.tkOpen('TL_PLAN', { draft: { ...(saved ? { nego: saved.id } : {}), ...(items.length ? { items } : {}), ...(names ? { with: names } : {}) } });
  },

  // ---- card tools (saved on every change) ----
  tkPick(toolId, fieldId, value) {
    const t = toolDef(toolId);
    if (t?.kind === 'log') { this.tkDraftPick(fieldId, value); return; }
    this.tkWrite(tk => setCardField(tk, toolId, fieldId, value), () => this.tkPick(toolId, fieldId, value));
  },
  tkText(toolId, fieldId, el) {
    const value = typeof el === 'string' ? el : el?.value || '';
    const t = toolDef(toolId);
    if (t?.kind === 'log') { this.tkDraftText(fieldId, value); return; }
    this.tkWrite(tk => setCardField(tk, toolId, fieldId, value), () => this.tkText(toolId, fieldId, value));
  },
  async tkClearCard(toolId) {
    const ok = await this.askInPage({ title: 'Clear this card?', text: 'Everything you filled in on this card is removed from this device.', buttons: [{ id: 'yes', label: 'Clear', variant: 'danger' }, { id: 'no', label: 'Cancel' }] });
    if (ok !== 'yes') return;
    delete this.tk().cards[toolId];
    this.tkSave(); this.renderBeta();
  },

  // ---- log tools (draft → save) ----
  tkDraftPick(fieldId, value) {
    const ui = this.tkState();
    ui.draft = applyField(toolDef(ui.tool), ui.draft, fieldId, value);
    this.renderBeta();
  },
  tkDraftText(fieldId, value) {
    const ui = this.tkState();
    ui.draft = applyField(toolDef(ui.tool), ui.draft, fieldId, value); // no re-render: keeps typing smooth
  },
  tkSaveEntry() {
    const ui = this.tkState();
    const toolId = ui.tool;
    // Pick up any text still in a focused field (onchange may not have fired yet).
    document.querySelectorAll('[data-tk-draft]').forEach(el => { ui.draft = applyField(toolDef(toolId), ui.draft, el.dataset.tkDraft, el.value); });
    if (!Object.keys(ui.draft).length) { this.showToast('Nothing to save yet'); return; }
    const ok = this.tkWrite(tk => { saveLogEntry(tk, toolId, ui.draft, ui.editing); }, () => this.tkSaveEntry());
    if (ok) { ui.draft = {}; ui.editing = null; this.showToast('Saved privately on this device'); this.renderBeta(); }
  },
  tkEditEntry(entryId) {
    const ui = this.tkState();
    const e = (this.tk().logs[ui.tool] || []).find(x => x.id === entryId);
    if (!e) return;
    ui.draft = structuredClone(e.fields); ui.editing = entryId;
    this.renderBeta();
    document.getElementById('tkForm')?.scrollIntoView({ block: 'start' });
  },
  tkCancelEdit() { const ui = this.tkState(); ui.draft = {}; ui.editing = null; this.renderBeta(); },
  async tkDeleteEntry(entryId) {
    const ui = this.tkState();
    const ok = await this.askInPage({ title: 'Delete this entry?', text: 'It is removed from this device. This cannot be undone.', buttons: [{ id: 'yes', label: 'Delete', variant: 'danger' }, { id: 'no', label: 'Cancel' }] });
    if (ok !== 'yes') return;
    deleteLogEntry(this.tk(), ui.tool, entryId);
    if (ui.editing === entryId) { ui.editing = null; ui.draft = {}; }
    this.tkSave(); this.renderBeta();
  },
  tkPickQuery(v) { this.tkState().pickQuery = String(v || '').slice(0, 60); this.renderBeta(); },

  // ---- custom tools ----
  tkZone(zoneId, state = null) { this.tkWrite(tk => cycleZone(tk, zoneId, state), () => this.tkZone(zoneId, state)); },
  tkBodyNote(el) { const v = el?.value || ''; this.tkWrite(tk => { tk.bodyMap.note = v.slice(0, 2000); }, () => this.tkBodyNote({ value: v })); },
  tkKitSource(src) { this.tkWrite(tk => { tk.kit = { source: src || null, checked: {} }; }, () => this.tkKitSource(src)); },
  tkKitCheck(kid) { this.tkWrite(tk => { if (tk.kit.checked[kid]) delete tk.kit.checked[kid]; else tk.kit.checked[kid] = true; }, () => this.tkKitCheck(kid)); },
  tkSkill(itemId, stepId) { this.tkWrite(tk => toggleSkillStep(tk, itemId, stepId), () => this.tkSkill(itemId, stepId)); },
  tkSkillAll(on) { this.tkState().skillAll = Boolean(on); this.renderBeta(); },
  tkReviewed(ids) { this.tkWrite(tk => markReviewed(tk, ids), () => this.tkReviewed(ids)); },
  tkMyLines(el) { const v = el?.value || ''; this.tkWrite(tk => { tk.myLines = v.slice(0, 2000); }, () => this.tkMyLines({ value: v })); },
  tkRisk(itemId) { this.tkState().riskItem = itemId; this.renderBeta(); },
  tkRiskQuery(v) { this.tkState().riskQuery = String(v || '').slice(0, 60); this.renderBeta(); },
  tkSearch(v) { this.tkState().search = String(v || '').slice(0, 80); this.renderBeta(); },
  tkSignalsFull(on) { this.tkState().signalsFull = Boolean(on); this.renderBeta(); },
  tkOpenResult(kind, id) {
    if (kind === 'article') this.libOpen(id);
    else if (kind === 'tool') this.tkOpen(id);
    else if (kind === 'item') this.tkOpenRisk(id);
    else if (kind === 'script') this.tkOpen('TL_SCRIPTS');
    else if (kind === 'emergency') this.tkOpen('TL_EMERGENCY');
    else if (kind === 'root') this.libOpenRoot(id);
    else if (kind === 'concept') { this.betaMap.selected = id; this.betaGo('map'); }
  },
  tkOpenChecklistItem(itemId) {
    const cid = this.betaContent.checklistById[itemId]?.concept_id;
    if (cid && this.betaOpenChecklist) this.betaOpenChecklist(cid); else this.betaGo('checklist');
  },

  // ---- copy (explicit tap only; text never leaves the device otherwise) ----
  async tkCopyText(text) {
    try { await navigator.clipboard.writeText(text); this.showToast('Copied — paste it where you choose'); }
    catch { this.tkState().copyFallback = text; this.renderBeta(); }
  },
  tkCopyCard(toolId) {
    const rec = this.tk().cards[toolId];
    if (!rec) return;
    this.tkCopyText(recordText(toolDef(toolId), rec.fields, this.betaContent));
  },
  tkCopyEntry(entryId) {
    const ui = this.tkState();
    const tool = toolDef(ui.tool);
    const e = (this.tk().logs[ui.tool] || []).find(x => x.id === entryId);
    if (!e) return;
    const extra = [];
    if (tool.id === 'TL_PLAN') {
      const items = planItems(e, this.betaPrivate.negotiations || []);
      const kit = kitFor(items, this.betaContent).map(k => `- ${k.label}`);
      if (kit.length) extra.push('', 'KIT', ...kit);
    }
    this.tkCopyText(recordText(tool, e.fields, this.betaContent, extra));
  },
  tkCopyLine(groupId, idx) {
    const line = SCRIPTS.find(s => s.id === groupId)?.lines[idx];
    if (line) this.tkCopyText(line);
  },

  // ---- library ----
  libState() {
    if (!this.libUi) this.libUi = { article: null, area: null, search: '' };
    return this.libUi;
  },
  libOpen(id = null) { const s = this.libState(); s.article = id; s.root = null; this.betaGo('library'); },
  libOpenRoot(id) { const s = this.libState(); s.root = id; s.article = null; this.betaGo('library'); },
  libRootJournal(rootId, el) {
    const v = typeof el === 'string' ? el : el?.value || '';
    this.tkWrite(tk => { if (v.trim()) tk.rootJournal[rootId] = v.slice(0, 2000); else delete tk.rootJournal[rootId]; }, () => this.libRootJournal(rootId, v));
  },
  libArea(area) { const s = this.libState(); s.area = s.area === area ? null : area; this.renderBeta(); },
  libSearch(v) { this.libState().search = String(v || '').slice(0, 80); this.renderBeta(); }
};
