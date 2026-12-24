// Beta shell: route dispatcher, sub-nav, home, "Your data" page.
import { esc, card, button, sectionTitle } from './ui-kit.js';
import { attachMapController } from '../map-controller.js';
import { attachBrain3D } from '../brain3d.js';
import { DEMO_KINDS } from '../demo-profiles.js';
import { toolkitCount } from '../toolkit/store.js';

export const betaShellView = {
  renderBetaView() {
    if (!this.betaContent) return '<div class="p-6 text-center font-mono text-xs text-zinc-400">Loading…</div>';
    const r = this.betaRoute;
    const body = r === 'snapshot' ? this.renderBetaSnapshot()
      : r === 'deep' ? this.renderBetaDeep()
      : r === 'map' ? this.renderBetaMap()
      : r === 'checklist' ? this.renderBetaChecklist()
      : r === 'archetypes' ? this.renderBetaArchetypes()
      : r === 'negotiate' ? this.renderBetaNegotiate()
      : r === 'toolkit' ? this.renderBetaToolkit()
      : r === 'library' ? this.renderBetaLibrary()
      : r === 'journeys' ? this.renderBetaJourneys()
      : r === 'tutorial' ? this.renderBetaTutorial()
      : r === 'data' ? this.renderBetaData()
      : r === 'voice' ? this.renderVoice()
      : r === 'space' ? this.renderBetaSpace()
      : this.renderBetaHome();
    const wide = r === 'map';
    // Animate only when the screen changes, not on every answer tap (avoids flicker).
    const key = `${r}|${this.betaSpace}|${this.betaDeepModule}|${this.beta.snapshot.step}|${this.nego ? this.nego.step : '-'}|${this.tkUi?.tool || '-'}|${this.libUi?.article || '-'}|${this.libUi?.root || '-'}|${this.journeyUi?.open || '-'}|${this.tutorialUi?.chapter ?? '-'}`;
    const animate = this.betaAnimKey !== key;
    this.betaAnimKey = key;
    return `
      <div class="flex-1 ${['home', 'space', 'voice'].includes(r) ? 'night' : 'bg-grid-pattern'} px-3 sm:px-6 py-4 sm:py-6">
        <div class="${wide ? 'max-w-7xl' : 'max-w-3xl'} mx-auto space-y-4 ${animate ? 'animate-enter' : ''}">
          ${this.renderBetaNav()}
          ${this.renderBetaDemoBar()}
          ${body}
        </div>
        ${this.renderTourCard()}
      </div>`;
  },

  afterBetaRender() {
    if (this.view !== 'beta') return;
    this.afterTourRender();
    if (this.betaRoute === 'home') this.afterHomeRender();
    if (this.betaRoute !== 'map') return;
    if (this.betaMap.mode === 'graph') attachMapController(this);
    if (this.betaMap.mode === 'brain') attachBrain3D(this);
  },

  // Demo banner (while a demo is on) — switch between the three, or go back to your own answers.
  renderBetaDemoBar() {
    if (!this.betaDemo) return '';
    if (this.betaDemo.journey) return this.renderJourneyBar();
    return `<div id="betaDemoBar" role="status" class="flex flex-wrap items-center gap-2 p-2.5 rounded-xl border border-amber-400/40 bg-amber-500/[0.08]">
      <span class="text-xs text-amber-100 font-medium mr-1">Demo</span>
      ${DEMO_KINDS.map(k => `<button type="button" onclick="app.betaLoadDemo('${k.id}')" aria-pressed="${this.betaDemo.kind === k.id}"
        class="px-2.5 py-1 rounded-lg border text-xs font-mono ${this.betaDemo.kind === k.id ? 'border-amber-300 bg-amber-400/25 text-white' : 'border-white/15 text-zinc-300 hover:text-white'}">${k.label}</button>`).join('')}
      ${this.demoTour === null ? '<button type="button" onclick="app.tourGo(0)" class="ml-auto px-2.5 py-1 rounded-lg border border-white/15 text-xs text-zinc-200 hover:bg-white/10">Tour</button>' : ''}
      <button type="button" onclick="app.betaExitDemo()" class="${this.demoTour === null ? '' : 'ml-auto'} px-2.5 py-1 rounded-lg border border-white/15 text-xs font-mono text-zinc-200 hover:bg-white/10" aria-label="Exit demo">Exit</button>
    </div>`;
  },

  betaStorageText() {
    if (this.vaultPassphrase) {
      return 'Saved only in this browser on this device, encrypted with your vault passphrase (AES-256-GCM). The passphrase stays in memory while this tab is open and cannot be recovered if lost.';
    }
    return 'Saved only in this browser on this device, <strong class="text-amber-200">without encryption</strong>. Anyone with access to this browser profile could read it. Set a vault passphrase to encrypt it.';
  },

  // Honest wording: since 0.7.1 the page loads no third-party code or fonts (prebuilt CSS, self-hosted fonts).
  betaThirdPartyText() {
    return 'This app sends your answers nowhere: no account, sync or analytics. Styles and fonts are part of the app itself, so the page loads nothing from other websites. Your host (GitHub Pages) still sees that you opened the app, like any website.';
  },

  renderBetaData() {
    const answered = Object.keys(this.beta.responses).length;
    const privateCount = Object.keys(this.betaPrivate.notebook).length + Object.keys(this.betaPrivate.conceptBoundaries).length + Object.keys(this.betaPrivate.checklistLimits || {}).length;
    const pv = this.betaImportPreview;
    const importCard = card(`<div class="space-y-3">
        <h3 class="text-sm font-semibold text-white">Import / restore (JSON)</h3>
        <p class="text-xs text-zinc-400">Load an export file made by this app. It is checked first: unknown items and values are left out, and nothing changes until you apply it.</p>
        <div class="flex flex-wrap items-center gap-2">
          <label class="text-xs text-zinc-300">Choose file <input id="betaImportFileInput" type="file" accept="application/json,.json" onchange="app.betaImportFile(this)" class="ml-1 text-xs text-zinc-300" /></label>
        </div>
        <label for="betaImportPaste" class="block text-xs text-zinc-400">…or paste the JSON</label>
        <textarea id="betaImportPaste" rows="3" class="w-full bg-black/60 border border-white/10 rounded-xl p-2 font-mono text-xs text-zinc-300"></textarea>
        <div>${button('Check pasted JSON', "app.betaImportText(document.getElementById('betaImportPaste').value)", 'ghost')}</div>
        ${this.betaImportError ? `<p id="betaImportErrorMsg" role="alert" class="text-xs text-rose-300">${esc(this.betaImportError)}</p>` : ''}
        ${pv ? `<div id="betaImportPreview" class="p-3 rounded-xl bg-black/40 border border-teal-500/30 space-y-2 text-xs text-zinc-300">
          <div class="font-semibold text-teal-200">This file contains</div>
          <ul class="list-disc pl-5 space-y-0.5">
            <li>${pv.counts.concepts} concept answers · ${pv.counts.areas} area answers · ${pv.counts.checklist} checklist answers</li>
            <li>${pv.counts.snapshot} short and ${pv.counts.deep} longer questionnaire answers · ${pv.counts.archetypes || 0} archetype choices</li>
            <li>${pv.private ? `${pv.counts.private} private boundary entries (not imported unless you tick the box)` : 'no private boundaries'}</li>
            ${pv.dropped ? `<li class="text-amber-200">${pv.dropped} unknown or invalid items will be left out</li>` : ''}
            ${pv.truncated ? `<li class="text-amber-200">${pv.truncated} long texts will be shortened</li>` : ''}
          </ul>
          ${pv.exportedAt ? `<div class="text-zinc-400">Exported ${esc(pv.exportedAt.slice(0, 10))}${pv.contentVersion ? ` · content v${esc(pv.contentVersion)}` : ''}</div>` : ''}
          <fieldset class="space-y-1"><legend class="text-zinc-400">How to apply</legend>
            <label class="flex items-start gap-2"><input type="radio" name="betaImportMode" value="merge" checked class="mt-0.5" /> Merge — answers in the file replace mine for the same items; my other answers stay</label>
            <label class="flex items-start gap-2"><input type="radio" name="betaImportMode" value="replace" class="mt-0.5" /> Replace — my answers become exactly the file's</label>
          </fieldset>
          ${pv.private ? `<label class="flex items-start gap-2 text-rose-200"><input id="betaImportPrivate" type="checkbox" class="mt-0.5 w-4 h-4 accent-rose-500" /> Also import private boundaries (highly sensitive)</label>` : ''}
          <div class="flex flex-wrap gap-2">${button('Apply import', 'app.betaApplyImport()', 'teal')}${button('Cancel', 'app.betaCancelImport()')}</div>
        </div>` : ''}
      </div>`);
    const negoCount = (this.betaPrivate.negotiations || []).length;
    return `
      ${sectionTitle('Your data', 'Storage, export and delete', 'Plain description of what this app does with your answers.')}
      ${card(`<div class="space-y-2 text-sm text-zinc-300 leading-relaxed">
        <p>${this.betaStorageText()}</p>
        <p>${this.betaThirdPartyText()}</p>
        
        <p class="text-xs text-zinc-400">Stored now: ${answered} concept answers · ${Object.keys(this.beta.domainResponses).length} area answers · ${Object.keys(this.beta.checklist).length} checklist answers · ${Object.values(this.beta.archetypes || {}).filter(a => a.choice !== 'not_me').length} archetype choices · ${privateCount} private boundary entries (incl. checklist hard limits) · ${negoCount} saved negotiations (private) · ${toolkitCount(this.betaPrivate.toolkit)} toolkit entries (private).</p>
        <div class="pt-1">${button(this.vaultPassphrase ? 'Change vault passphrase' : 'Encrypt with a passphrase', 'app.openVaultModal()', 'teal')}</div>
      </div>`)}
      ${card(`<div class="space-y-3">
        <h3 class="text-sm font-semibold text-white">Export (JSON)</h3>
        <p class="text-xs text-zinc-400">The export file is <strong class="text-zinc-200">not encrypted</strong>. Private boundaries are left out unless you tick the box.</p>
        <label class="flex items-start gap-2 text-xs text-zinc-300"><input id="betaExportPrivate" type="checkbox" class="mt-0.5 w-4 h-4 accent-rose-500" />
          Include my private boundaries notebook, boundary notes, checklist hard limits, saved negotiations and toolkit entries (highly sensitive)</label>
        <div class="flex flex-wrap gap-2">${button('Download JSON', 'app.betaDownloadExport()', 'ghost')}${button('Show JSON to copy', 'app.betaShowExport()', 'ghost')}</div>
        <textarea id="betaExportText" readonly rows="8" class="hidden w-full bg-black/60 border border-white/10 rounded-xl p-2 font-mono text-xs text-zinc-300"></textarea>
      </div>`)}
      ${importCard}
      ${this.hasOlderData() ? card(`<div class="space-y-3">
        <h3 class="text-sm font-semibold text-white">Your older map</h3>
        <p class="text-xs text-zinc-400">From the first version of the app. It is still saved and you can still open it.</p>
        ${button('Open my older map', "app.openOlderMap()", 'ghost')}</div>`) : ''}
      ${card(`<div class="space-y-3">
        <h3 class="text-sm font-semibold text-white">Delete my answers</h3>
        <p class="text-xs text-zinc-400">Removes all questionnaire answers, checklist answers, private boundary notes, saved negotiations and toolkit entries from this device. An older map, if you have one, is kept. To delete everything, use “Wipe Local Data” in the Vault.</p>
        ${this.betaConfirmDelete
          ? `<div class="flex flex-wrap items-center gap-2"><span class="text-xs text-rose-300">This cannot be undone.</span>${button('Yes, delete my answers', 'app.betaDeleteAll()', 'danger')}${button('Cancel', "app.betaConfirmDelete=false; app.renderBeta()")}</div>`
          : button('Delete my answers…', 'app.betaDeleteAll()', 'ghost')}
      </div>`)}`;
  }
};
