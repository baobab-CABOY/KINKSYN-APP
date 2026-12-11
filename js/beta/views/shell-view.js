// Beta shell: route dispatcher, sub-nav, 18+ gate, home, "Your data" page.
import { esc, card, button, sectionTitle } from './ui-kit.js';
import { attachMapController } from '../map-controller.js';
import { attachBrain3D } from '../brain3d.js';
import { DEMO_KINDS } from '../demo-profiles.js';
import { toolkitCount } from '../toolkit/store.js';
import { LIBRARY } from '../toolkit/registry.js';

export const betaShellView = {
  renderBetaView() {
    if (!this.betaContent) return '<div class="p-6 text-center font-mono text-xs text-zinc-500">Loading beta…</div>';
    const r = this.betaRoute;
    const body = r === 'gate' ? this.renderBetaGate()
      : r === 'snapshot' ? this.renderBetaSnapshot()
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
      : this.renderBetaHome();
    const wide = r === 'map';
    // Animate only when the screen changes, not on every answer tap (avoids flicker).
    const key = `${r}|${this.betaDeepModule}|${this.beta.snapshot.step}|${this.nego ? this.nego.step : '-'}|${this.tkUi?.tool || '-'}|${this.libUi?.article || '-'}|${this.libUi?.root || '-'}|${this.journeyUi?.open || '-'}|${this.tutorialUi?.chapter ?? '-'}`;
    const animate = this.betaAnimKey !== key;
    this.betaAnimKey = key;
    return `
      <div class="flex-1 bg-grid-pattern px-3 sm:px-6 py-4 sm:py-6">
        <div class="${wide ? 'max-w-7xl' : 'max-w-3xl'} mx-auto space-y-4 ${animate ? 'animate-enter' : ''}">
          ${r === 'gate' ? '' : this.renderBetaNav()}
          ${r === 'gate' ? '' : this.renderBetaDemoBar()}
          ${body}
        </div>
      </div>`;
  },

  afterBetaRender() {
    if (this.view !== 'beta' || this.betaRoute !== 'map') return;
    if (this.betaMap.mode === 'graph') attachMapController(this);
    if (this.betaMap.mode === 'brain') attachBrain3D(this);
  },

  renderBetaNav() {
    const items = [['home', 'Beta home'], ['snapshot', 'Snapshot'], ['deep', 'Deep Map'], ['checklist', 'Checklist'], ['archetypes', 'Archetypes'], ['negotiate', 'Negotiate'], ['toolkit', 'Toolkit'], ['library', 'Library'], ['map', 'Views'], ['journeys', 'Examples'], ['tutorial', 'Tutorial'], ['data', 'Your data']];
    return `<nav aria-label="Beta sections" class="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
      ${items.map(([id, label]) => `<button type="button" onclick="app.betaGo('${id}')" aria-current="${this.betaRoute === id ? 'page' : 'false'}"
        class="shrink-0 min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-mono transition ${
          this.betaRoute === id ? 'border-teal-400/70 bg-teal-500/20 text-teal-100' : 'border-white/10 bg-black/40 text-zinc-400 hover:text-zinc-100'
        }">${label}</button>`).join('')}
    </nav>`;
  },

  // Demo banner (while a demo is on) — switch between the three, or go back to your own answers.
  renderBetaDemoBar() {
    if (!this.betaDemo) return '';
    if (this.betaDemo.journey) return this.renderJourneyBar();
    return `<div id="betaDemoBar" role="status" class="flex flex-wrap items-center gap-2 p-2.5 rounded-xl border border-amber-400/40 bg-amber-500/[0.08]">
      <span class="text-xs text-amber-100 font-medium mr-1">Demo — not saved</span>
      ${DEMO_KINDS.map(k => `<button type="button" onclick="app.betaLoadDemo('${k.id}')" aria-pressed="${this.betaDemo.kind === k.id}"
        class="px-2.5 py-1 rounded-lg border text-xs font-mono ${this.betaDemo.kind === k.id ? 'border-amber-300 bg-amber-400/25 text-white' : 'border-white/15 text-zinc-300 hover:text-white'}">${k.label}</button>`).join('')}
      <button type="button" onclick="app.betaExitDemo()" class="ml-auto px-2.5 py-1 rounded-lg border border-white/15 text-xs font-mono text-zinc-200 hover:bg-white/10">Exit demo</button>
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
    return 'This app sends your answers nowhere: no account, server, sync or analytics. Styles and fonts are part of the app itself, so the page loads nothing from other websites. Your host (GitHub Pages) still sees that you opened the app, like any website.';
  },

  renderBetaGate() {
    const c = this.betaContent;
    return card(`
      <div class="space-y-4">
        <img src="assets/logo.png" alt="" class="w-16 h-16 mx-auto" />
        ${sectionTitle('Beta · self-reflection', 'Before you start', '')}
        <p class="text-sm text-zinc-300 leading-relaxed">${esc(c.disclaimer)}</p>
        <ul class="text-xs sm:text-sm text-zinc-400 space-y-1.5 list-disc pl-5">
          <li>Every question is optional. Skip anything, change answers later, stop any time.</li>
          <li>Answers describe interest or curiosity only — they are never consent to anything.</li>
          <li>There is no score, type, diagnosis or compatibility rating in this beta.</li>
          <li>No sharing in this beta: answers are not added to share links, Dyad or the PNG one-pager.</li>
          <li>${this.betaStorageText()}</li>
          <li>${this.betaThirdPartyText()}</li>
        </ul>
        <label class="flex items-start gap-3 p-3 rounded-xl bg-black/40 border border-white/10 cursor-pointer">
          <input id="betaAgeCheck" type="checkbox" class="mt-0.5 w-5 h-5 accent-purple-500" />
          <span class="text-sm text-zinc-200">I confirm I am 18 or older.</span>
        </label>
        <div class="flex flex-wrap gap-2">
          ${button('Enter the beta', 'app.betaConfirmAge()', 'primary')}
          ${button('Back to classic', 'app.goHome()')}
        </div>
      </div>`);
  },

  renderBetaHome() {
    const c = this.betaContent;
    const snap = c.questionnaires.snapshot;
    const deep = c.questionnaires.deep_map;
    const snapAnswered = Object.keys(this.beta.snapshot.answers).length + (Object.keys(this.beta.domainResponses).length ? 1 : 0);
    const conceptCount = Object.keys(this.beta.responses).length;
    const deepAnswered = Object.keys(this.beta.deep.answers).length;
    const tile = (title, sub, meta, onclick, cta, tone) => `
      <div class="glass-panel rounded-2xl border ${tone} p-4 sm:p-5 flex flex-col gap-3">
        <div class="flex items-start justify-between gap-2">
          <h3 class="text-base font-semibold text-white">${esc(title)}</h3>
          <span class="font-mono text-[11px] text-zinc-400 shrink-0">${esc(meta)}</span>
        </div>
        <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed flex-1">${esc(sub)}</p>
        <div>${button(cta, onclick, 'ghost')}</div>
      </div>`;
    return `
      ${sectionTitle('KINKSYN beta', 'Map your interests in your own words', c.disclaimer)}
      ${this.renderTutorialNudge ? this.renderTutorialNudge() : ''}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${tile(snap.title, 'A short first pass: what brings you here, which areas you want on your map, and how you relate to them.',
          `~${snap.estimated_minutes} min · ${snapAnswered}/${snap.questions.length - 1} answered`,
          "app.betaGo('snapshot')", this.beta.snapshot.completedAt ? 'Review Snapshot' : 'Start Snapshot', 'border-teal-500/30')}
        ${tile(deep.title, 'Optional modules you can do in any order. Extends your Snapshot answers concept by concept.',
          `~${deep.estimated_minutes} min · ${conceptCount}/36 concepts`,
          "app.betaGo('deep')", deepAnswered || conceptCount ? 'Continue Deep Map' : 'Open Deep Map', 'border-purple-500/30')}
        ${tile(c.checklist.title, 'The classic yes / maybe / no list of specific acts, with giving / receiving, experience, and an optional private hard-limit column.',
          `${Object.keys(this.beta.checklist).length}/${c.checklist.items.length} items`, "app.betaGo('checklist')", 'Open checklist', 'border-amber-500/30')}
        ${tile('Negotiate together', 'Two people, one screen: short or long question flow that sorts what you want into fun, grey and danger zones, with play examples. Uses your checklists if you have them. Three demos.',
          `${(this.betaPrivate.negotiations || []).length} saved`, "app.betaGo('negotiate')", this.nego ? 'Continue negotiation' : 'Start negotiating', 'border-rose-500/30')}
        ${tile('Toolkit: the scene cycle', '20 tools from first meeting to aftercare: signals card, body map, scene plan, safety kit, readiness check, drop watch, debrief, risk lens, emergency steps and more. All private.',
          `${toolkitCount(this.betaPrivate.toolkit)} entries`, "app.tkHome()", 'Open toolkit', 'border-teal-500/30')}
        ${tile('Library: know before you go', 'Short, sourced articles and research: consent frameworks, drop, rope and impact safety, breath play, kink vs abuse, Canadian law, first aid, what studies say, practices in depth, community and more.',
          `${LIBRARY.length} articles`, "app.libOpen(null)", 'Open library', 'border-teal-500/30')}
        ${tile('Example journeys', 'Follow 10 fictional people through the whole app — newcomer, rope pair, D/s couple, organiser, pup and more. Every step opens the real page with their data. Nothing is saved.',
          '10 people', "app.journeyOpen(null)", 'Meet them', 'border-amber-500/30')}
        ${tile('Views: map, 3D brain, tree, wheel & more', '2D graph, rotating 3D brain, wheel, grid, list and a reference glossary. Your answers decorate them; unanswered stays neutral.',
          `${conceptCount} concepts answered`, "app.betaGo('map')", 'Open views', 'border-indigo-500/30')}
        ${tile('Archetypes: find yours', 'Community words like rigger, switch or service submissive: what they mean, common myths, safety notes. Keep the ones that feel right; suggestions are optional.',
          `${Object.values(this.beta.archetypes || {}).filter(v => v.choice === 'me' || v.choice === 'maybe').length} chosen`, "app.betaGo('archetypes')", 'Open archetypes', 'border-rose-500/30')}
        ${tile('Your data', 'Where answers are stored, encryption, JSON export and delete.',
          this.vaultPassphrase ? 'encrypted' : 'not encrypted', "app.betaGo('data')", 'Manage data', 'border-white/10')}
      </div>
      ${this.betaDemo ? '' : `<div class="glass-panel rounded-2xl border border-amber-400/30 p-4 space-y-2">
        <h3 class="text-sm font-semibold text-white">Try a demo profile</h3>
        <p class="text-xs text-zinc-400">Fully answered examples. Your own answers are kept aside and nothing is saved.</p>
        <div class="flex flex-wrap gap-2">${DEMO_KINDS.map(k => button(`${k.label} — ${k.blurb}`, `app.betaLoadDemo('${k.id}')`, 'ghost')).join('')}</div>
      </div>`}
      <p class="text-[11px] text-zinc-500 font-mono">Content v${esc(c.schema_version)} · ${esc(c.release_status)} · the classic quiz and graph are unchanged (KINKSYS logo → home).</p>`;
  },

  renderBetaData() {
    const answered = Object.keys(this.beta.responses).length;
    const privateCount = Object.keys(this.betaPrivate.notebook).length + Object.keys(this.betaPrivate.conceptBoundaries).length + Object.keys(this.betaPrivate.checklistLimits || {}).length;
    const pv = this.betaImportPreview;
    const importCard = card(`<div class="space-y-3">
        <h3 class="text-sm font-semibold text-white">Import / restore (JSON)</h3>
        <p class="text-xs text-zinc-400">Load a beta export file made by this app. It is checked first: unknown items and values are left out, and nothing changes until you apply it.</p>
        <div class="flex flex-wrap items-center gap-2">
          <label class="text-xs text-zinc-300">Choose file <input id="betaImportFileInput" type="file" accept="application/json,.json" onchange="app.betaImportFile(this)" class="ml-1 text-xs text-zinc-300" /></label>
        </div>
        <label for="betaImportPaste" class="block text-xs text-zinc-400">…or paste the JSON</label>
        <textarea id="betaImportPaste" rows="3" class="w-full bg-black/60 border border-white/10 rounded-xl p-2 font-mono text-[11px] text-zinc-300"></textarea>
        <div>${button('Check pasted JSON', "app.betaImportText(document.getElementById('betaImportPaste').value)", 'ghost')}</div>
        ${this.betaImportError ? `<p id="betaImportErrorMsg" role="alert" class="text-xs text-rose-300">${esc(this.betaImportError)}</p>` : ''}
        ${pv ? `<div id="betaImportPreview" class="p-3 rounded-xl bg-black/40 border border-teal-500/30 space-y-2 text-xs text-zinc-300">
          <div class="font-semibold text-teal-200">This file contains</div>
          <ul class="list-disc pl-5 space-y-0.5">
            <li>${pv.counts.concepts} concept answers · ${pv.counts.areas} area answers · ${pv.counts.checklist} checklist answers</li>
            <li>${pv.counts.snapshot} Snapshot answers · ${pv.counts.deep} Deep Map answers · ${pv.counts.archetypes || 0} archetype choices</li>
            <li>${pv.private ? `${pv.counts.private} private boundary entries (not imported unless you tick the box)` : 'no private boundaries'}</li>
            ${pv.dropped ? `<li class="text-amber-200">${pv.dropped} unknown or invalid items will be left out</li>` : ''}
            ${pv.truncated ? `<li class="text-amber-200">${pv.truncated} long texts will be shortened</li>` : ''}
          </ul>
          ${pv.exportedAt ? `<div class="text-zinc-500">Exported ${esc(pv.exportedAt.slice(0, 10))}${pv.contentVersion ? ` · content v${esc(pv.contentVersion)}` : ''}</div>` : ''}
          <fieldset class="space-y-1"><legend class="text-zinc-400">How to apply</legend>
            <label class="flex items-start gap-2"><input type="radio" name="betaImportMode" value="merge" checked class="mt-0.5" /> Merge — answers in the file replace mine for the same items; my other answers stay</label>
            <label class="flex items-start gap-2"><input type="radio" name="betaImportMode" value="replace" class="mt-0.5" /> Replace — my beta answers become exactly the file's</label>
          </fieldset>
          ${pv.private ? `<label class="flex items-start gap-2 text-rose-200"><input id="betaImportPrivate" type="checkbox" class="mt-0.5 w-4 h-4 accent-rose-500" /> Also import private boundaries (highly sensitive)</label>` : ''}
          <div class="flex flex-wrap gap-2">${button('Apply import', 'app.betaApplyImport()', 'teal')}${button('Cancel', 'app.betaCancelImport()')}</div>
        </div>` : ''}
      </div>`);
    const negoCount = (this.betaPrivate.negotiations || []).length;
    return `
      ${sectionTitle('Your data', 'Storage, export and delete', 'Plain description of what this beta actually does with your answers.')}
      ${card(`<div class="space-y-2 text-sm text-zinc-300 leading-relaxed">
        <p>${this.betaStorageText()}</p>
        <p>${this.betaThirdPartyText()}</p>
        <p>The beta is not included in classic share links, Dyad, or the PNG one-pager. It is stored in the same local vault as the classic profile, journal and snapshots.</p>
        <p class="text-xs text-zinc-500">Stored now: ${answered} concept answers · ${Object.keys(this.beta.domainResponses).length} area answers · ${Object.keys(this.beta.checklist).length} checklist answers · ${Object.values(this.beta.archetypes || {}).filter(a => a.choice !== 'not_me').length} archetype choices · ${privateCount} private boundary entries (incl. checklist hard limits) · ${negoCount} saved negotiations (private) · ${toolkitCount(this.betaPrivate.toolkit)} toolkit entries (private).</p>
        <div class="pt-1">${button(this.vaultPassphrase ? 'Change vault passphrase' : 'Encrypt with a passphrase', 'app.openVaultModal()', 'teal')}</div>
      </div>`)}
      ${card(`<div class="space-y-3">
        <h3 class="text-sm font-semibold text-white">Export (JSON)</h3>
        <p class="text-xs text-zinc-400">The export file is <strong class="text-zinc-200">not encrypted</strong>. Private boundaries are left out unless you tick the box.</p>
        <label class="flex items-start gap-2 text-xs text-zinc-300"><input id="betaExportPrivate" type="checkbox" class="mt-0.5 w-4 h-4 accent-rose-500" />
          Include my private boundaries notebook, boundary notes, checklist hard limits, saved negotiations and toolkit entries (highly sensitive)</label>
        <div class="flex flex-wrap gap-2">${button('Download JSON', 'app.betaDownloadExport()', 'ghost')}${button('Show JSON to copy', 'app.betaShowExport()', 'ghost')}</div>
        <textarea id="betaExportText" readonly rows="8" class="hidden w-full bg-black/60 border border-white/10 rounded-xl p-2 font-mono text-[11px] text-zinc-300"></textarea>
      </div>`)}
      ${importCard}
      ${card(`<div class="space-y-3">
        <h3 class="text-sm font-semibold text-white">Delete beta answers</h3>
        <p class="text-xs text-zinc-400">Removes all beta answers, checklist answers, private boundary notes, saved negotiations and toolkit entries from this device. The classic profile, journal and snapshots are kept. To delete everything, use “Wipe Local Data” in the Vault.</p>
        ${this.betaConfirmDelete
          ? `<div class="flex flex-wrap items-center gap-2"><span class="text-xs text-rose-300">This cannot be undone.</span>${button('Yes, delete beta answers', 'app.betaDeleteAll()', 'danger')}${button('Cancel', "app.betaConfirmDelete=false; app.renderBeta()")}</div>`
          : button('Delete beta answers…', 'app.betaDeleteAll()', 'ghost')}
      </div>`)}`;
  }
};
