// Beta actions: concept records, private boundaries, map interactions, export + delete.
import { VAULT_STORAGE_KEY } from '../config.js';
import {
  toggleListValue, setRecordField, clearRecord, defaultBeta, defaultBetaPrivate, buildBetaExport, hasBetaData
} from './store.js';
import { BOUNDARY_STATUS_OPTIONS } from './field-options.js';
import { parseBetaImport, applyBetaImport, IMPORT_MAX_BYTES } from './import.js';

const SCALAR_FIELDS = new Set(['time_context', 'experience', 'enjoyment', 'note']);

export const betaActionMethods = {
  // ---- Concept records ----------------------------------------------------
  betaConceptToggle(conceptId, field, value) {
    if (!this.betaContent.conceptById[conceptId]) return;
    toggleListValue(this.beta, conceptId, field, value);
    this.betaSave();
    this.renderBeta();
  },

  betaConceptSet(conceptId, field, elOrValue) {
    if (!this.betaContent.conceptById[conceptId] || !SCALAR_FIELDS.has(field)) return;
    let v = elOrValue && typeof elOrValue === 'object' ? elOrValue.value : elOrValue;
    if (field === 'enjoyment' && (v === '' || v === 'null')) v = null;
    setRecordField(this.beta, conceptId, field, v);
    this.betaSave();
    if (field !== 'note') this.renderBeta(); // notes save on change without stealing focus
  },

  betaConceptClear(conceptId) {
    clearRecord(this.beta, conceptId);
    this.betaSave();
    this.showToast('Answer cleared — this concept is unanswered again');
    this.renderBeta();
  },

  betaExpandConcept(conceptId) {
    this.betaOpenConcept = this.betaOpenConcept === conceptId ? null : conceptId;
    this.renderBeta();
  },

  // ---- Private per-concept boundaries (betaPrivate only) -------------------
  betaBoundarySet(conceptId, el) {
    const status = el.value;
    if (!BOUNDARY_STATUS_OPTIONS.some(o => o.id === status)) return;
    if (!this.betaEnsurePrivateOk(() => this.betaBoundarySet(conceptId, { value: status }))) return;
    const cur = this.betaPrivate.conceptBoundaries[conceptId] || {};
    if (status === 'not_disclosed' && !cur.details) delete this.betaPrivate.conceptBoundaries[conceptId];
    else this.betaPrivate.conceptBoundaries[conceptId] = { ...cur, status, shareable: false, updated_at: new Date().toISOString() };
    this.betaPrivate.updatedAt = new Date().toISOString();
    this.betaSave();
    this.renderBeta();
  },

  betaBoundaryDetails(conceptId, el) {
    const raw = el.value;
    if (!this.betaEnsurePrivateOk(() => this.betaBoundaryDetails(conceptId, { value: raw }))) return;
    const details = raw.trim() ? raw : null;
    const cur = this.betaPrivate.conceptBoundaries[conceptId] || { status: 'not_disclosed' };
    if (!details && cur.status === 'not_disclosed') delete this.betaPrivate.conceptBoundaries[conceptId];
    else this.betaPrivate.conceptBoundaries[conceptId] = { ...cur, details, shareable: false, updated_at: new Date().toISOString() };
    this.betaPrivate.updatedAt = new Date().toISOString();
    this.betaSave();
  },

  // ---- Map interactions (view-only state; never touch answers) -------------
  betaSelectNode(id) {
    if (this.betaMapDragged) return; // a drag, not a tap
    this.betaMap.selected = id;
    this.betaMap.editing = false;
    this.renderBeta();
    document.getElementById('betaMapDetail')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  },

  betaMapEdit(on) {
    this.betaMap.editing = Boolean(on);
    this.renderBeta();
  },

  betaMapSetMode(mode) {
    this.betaMap.mode = ['graph', 'brain', 'wheel', 'radar', 'grid', 'list', 'reference'].includes(mode) ? mode : 'graph';
    this.renderBeta();
  },

  betaMapToggleFilter(kind, id) {
    const key = kind === 'domain' ? 'domains' : 'states';
    if (id === '__all') this.betaMap[key] = null;
    else {
      const set = new Set(this.betaMap[key] || []);
      set.has(id) ? set.delete(id) : set.add(id);
      this.betaMap[key] = set.size ? [...set] : null;
    }
    if (kind === 'domain') this.betaMap.view = null; // refit to the new set of areas
    this.renderBeta();
  },

  betaMapToggleUnanswered() {
    this.betaMap.showUnanswered = !this.betaMap.showUnanswered;
    this.renderBeta();
  },

  betaMapToggleCollapse(domainId) {
    const set = new Set(this.betaMap.collapsed);
    if (domainId === '__all') this.betaMap.collapsed = set.size ? [] : this.betaContent.domains.map(d => d.id);
    else {
      set.has(domainId) ? set.delete(domainId) : set.add(domainId);
      this.betaMap.collapsed = [...set];
    }
    this.betaMap.view = null;
    this.renderBeta();
  },

  betaMapToggleFilters() {
    this.betaMap.filtersOpen = !this.betaMap.filtersOpen;
    this.renderBeta();
  },

  betaMapSearch(el) {
    this.betaMap.search = el.value;
    if (['graph', 'list'].includes(this.betaMap.mode)) this.betaRefreshMapParts(); // cheap partial refresh
    else this.renderBeta(); // other views re-render; renderBeta restores focus to the search box
  },

  // ---- Export + delete ----------------------------------------------------
  betaBuildExportText() {
    const include = Boolean(document.getElementById('betaExportPrivate')?.checked);
    return JSON.stringify(buildBetaExport(this.beta, this.betaPrivate, {
      includePrivate: include,
      contentVersion: this.betaContent?.schema_version
    }), null, 2);
  },

  betaShowExport() {
    const out = document.getElementById('betaExportText');
    if (out) {
      out.value = this.betaBuildExportText();
      out.classList.remove('hidden');
    }
  },

  betaDownloadExport() {
    const text = this.betaBuildExportText();
    try {
      const blob = new Blob([text], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `kinksyn-beta-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      this.showToast('Export downloaded — it is not encrypted');
    } catch (e) {
      this.betaShowExport();
    }
    this.betaShowExport(); // also show it, for browsers/frames that block downloads
  },

  async betaDeleteAll() {
    if (this.betaDemo) this.betaExitDemo(); // delete acts on your real answers, never on a demo
    if (!this.betaConfirmDelete) {
      this.betaConfirmDelete = true;
      this.renderBeta();
      return;
    }
    this.beta = defaultBeta();
    this.betaPrivate = defaultBetaPrivate();
    this.resetBetaViewState();
    this.nego = null;
    this.betaConfirmDelete = false;
    // A private write the user started but never finished must not be replayed after a delete,
    // and the 'continue without encryption' choice is asked again.
    this.betaPrivatePendingNext = null;
    this.betaPrivateOkSession = false;
    // Invalidate any encrypted save still running with the old answers, so it can't write them back.
    const done = this.cancelPendingVaultWrites();
    const legacyLeft = this.vaultProfile() || this.journalEntries.length || this.snapshots.length || this.savedPartners.length;
    this.showToast('Beta answers and private notes deleted from this device');
    this.betaGo('gate');
    if (this.vaultStatus === 'locked') return; // nothing of ours on disk to rewrite while locked
    if (!legacyLeft) {
      localStorage.removeItem(VAULT_STORAGE_KEY);
      this.vaultPassphrase = null;
      this.vaultStatus = 'empty';
    }
    await done;
    if (legacyLeft) {
      await this.persistVault(); // rewrites the vault with empty beta data, legacy data kept
    } else {
      localStorage.removeItem(VAULT_STORAGE_KEY);
      this.vaultPassphrase = null;
      this.vaultStatus = 'empty';
      this.renderHeader();
    }
  },

  // View state that could hint at deleted answers (areas picked, search text, open panels).
  resetBetaViewState() {
    this.betaMap = {
      ...this.betaMap,
      selected: null, rot: null, wheelChecklist: false, radarAll: false, domains: null, states: null,
      showUnanswered: true, collapsed: [], search: '', editing: false, filtersOpen: false, view: null, initialized: false,
      wheelArea: null, radarSplit: false, radarArea: null
    };
    this.betaChecklistUi = null;
    this.betaArchetypeUi = null;
    this.betaExportUi = null;
    this.beta3dLayout = null;
    this.betaOpenConcept = null;
    this.betaNotebookOpen = false;
    this.betaDeepModule = null;
    this.betaImportPreview = null;
  },

  // ---- Import / restore (js/beta/import.js validates; nothing applies before the preview) ----
  betaImportText(text) {
    const parsed = parseBetaImport(String(text || ''), this.betaContent);
    this.betaImportPreview = parsed.ok ? parsed : null;
    this.betaImportError = parsed.ok ? null : parsed.error;
    this.renderBeta();
    document.getElementById(parsed.ok ? 'betaImportPreview' : 'betaImportErrorMsg')?.scrollIntoView({ block: 'nearest' });
  },

  betaImportFile(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    if (file.size > IMPORT_MAX_BYTES) {
      this.betaImportPreview = null;
      this.betaImportError = 'File is too large for a beta export.';
      this.renderBeta();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.betaImportText(reader.result);
    reader.onerror = () => { this.betaImportError = 'Could not read that file.'; this.renderBeta(); };
    reader.readAsText(file);
  },

  betaCancelImport() {
    this.betaImportPreview = null;
    this.betaImportError = null;
    this.renderBeta();
  },

  betaApplyImport() {
    const parsed = this.betaImportPreview;
    if (!parsed) return;
    if (this.betaDemo) this.betaExitDemo(); // import into your real answers
    const includePrivate = Boolean(parsed.private && document.getElementById('betaImportPrivate')?.checked);
    const mode = document.querySelector('input[name="betaImportMode"]:checked')?.value === 'replace' ? 'replace' : 'merge';
    const run = () => {
      const next = applyBetaImport(this.beta, this.betaPrivate, parsed, { mode, includePrivate });
      this.beta = next.beta;
      this.betaPrivate = next.betaPrivate;
      this.betaImportPreview = null;
      this.betaImportError = null;
      this.betaMap = { ...this.betaMap, selected: null, view: null };
      this.betaSave();
      this.showToast(`Import applied (${mode === 'replace' ? 'replaced' : 'merged'}${includePrivate ? ', incl. private boundaries' : ''})`);
      this.renderBeta();
    };
    if (includePrivate && !this.betaEnsurePrivateOk(run)) return;
    run();
  },

  betaHasData() {
    return hasBetaData(this.beta, this.betaPrivate);
  }
};
