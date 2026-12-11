// Journeys page (route `journeys`, 0.9.0): 10 fictional people you can follow through the whole app.
// Loading one uses the demo mechanism: your own answers wait in betaDemo.stash and nothing is saved.
import { esc, card, button, sectionTitle } from './ui-kit.js';
import { JOURNEYS, journeyById, buildJourneyProfile, stepAction } from '../journeys.js';

export const betaJourneysView = {
  journeyState() {
    if (!this.journeyUi) this.journeyUi = { open: null };
    return this.journeyUi;
  },

  renderBetaJourneys() {
    const ui = this.journeyState();
    const j = ui.open ? journeyById[ui.open] : null;
    return j ? this.renderJourney(j) : this.renderJourneyList();
  },

  renderJourneyList() {
    return `${sectionTitle('Example journeys · fictional', '10 people, start to finish', 'Made-up adults, each using the app their own way: a newcomer, a rope pair, a married D/s couple, a brat who postpones after drinks, an event organiser, a sensual top with a bad back, a wheelchair-using pup, someone keeping a fantasy as fantasy. Open one to follow their steps; every step opens the real page with their data. Nothing is saved, and your own answers are kept aside.')}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2" data-journey-count="${JOURNEYS.length}">${JOURNEYS.map(j => `<button type="button" onclick="app.journeyOpen('${j.id}')" data-journey="${j.id}" class="text-left p-3 rounded-xl border border-white/10 bg-black/40 hover:bg-white/[0.06] min-h-[76px]">
        <span class="flex items-baseline justify-between gap-2"><span class="text-sm font-semibold text-white">${esc(j.name)}</span><span class="font-mono text-[10px] text-zinc-500">${esc(j.pronouns)} · ${j.age}</span></span>
        <span class="block text-[12px] text-zinc-300 mt-0.5">${esc(j.tagline)}</span>
        <span class="block text-[11px] text-teal-300 mt-1">${j.story.length} steps${j.partner ? ` · with ${esc(journeyById[j.partner].name)}` : ''}</span></button>`).join('')}</div>
      ${card('<p class="text-xs text-zinc-400 leading-relaxed">These are fictional examples to learn from, not advice and not real people. They show the app\'s flow: learn → meet → talk → prepare → play → care → reflect. Phone numbers use the fictional 555 range.</p>')}`;
  },

  renderJourney(j) {
    const loaded = this.betaDemo?.journey === j.id;
    const partner = j.partner ? journeyById[j.partner] : null;
    return `<div class="space-y-4" data-journey-page="${j.id}">
      <div class="flex flex-wrap gap-2">${button('← All journeys', 'app.journeyOpen(null)', 'ghost')}
        ${loaded ? button('Exit example', 'app.betaExitDemo()', 'ghost') : button(`Load ${j.name}'s data`, `app.journeyLoad('${j.id}')`, 'teal')}</div>
      ${sectionTitle(`Fictional · ${j.pronouns} · ${j.age}`, j.name, j.tagline)}
      ${partner ? `<p class="text-xs text-zinc-400">Plays with ${esc(partner.name)} — ${button(`${partner.name}'s side`, `app.journeyOpen('${partner.id}')`, 'ghost')}</p>` : ''}
      <ol class="space-y-2">${j.story.map((s, i) => `<li class="glass-panel rounded-xl border border-white/10 p-3 flex gap-3" data-journey-step="${i}">
        <span class="shrink-0 w-7 h-7 rounded-full bg-teal-500/20 text-teal-200 font-mono text-xs flex items-center justify-center">${i + 1}</span>
        <span class="flex-1 min-w-0"><span class="block text-sm font-medium text-white">${esc(s.title)}</span>
          <span class="block text-[12px] text-zinc-300 mt-0.5">${esc(s.text)}</span>
          <span class="block mt-1.5">${button('See it in the app →', stepAction(s.go, j.id), 'ghost', `data-journey-go="${i}"`)}</span></span>
      </li>`).join('')}</ol>
      ${card('<p class="text-xs text-zinc-400">While an example is loaded, the yellow bar at the top shows whose data you see. "Back to story" returns here; "Exit" brings back your own answers. Edits you make to an example are thrown away.</p>')}
    </div>`;
  },

  journeyOpen(id) {
    this.journeyState().open = id && journeyById[id] ? id : null;
    this.betaGo('journeys');
  },

  // Load a person's data (demo-style, never saved). `quiet` = don't re-render (a navigation follows).
  journeyLoad(id, quiet = false) {
    if (!journeyById[id] || !this.betaContent) return;
    if (this.betaDemo?.journey === id) return;
    if (!this.betaDemo) this.betaDemo = { kind: 'journey', stash: { beta: this.beta, betaPrivate: this.betaPrivate } };
    const { beta, betaPrivate } = buildJourneyProfile(this.betaContent, id);
    this.betaDemo.kind = 'journey';
    this.betaDemo.journey = id;
    this.beta = beta;
    this.betaPrivate = betaPrivate;
    this.betaMap.selected = null;
    this.betaMap.treeSel = null;
    this.nego = null;
    if (this.tkUi) { this.tkUi.draft = {}; this.tkUi.editing = null; }
    this.journeyState().open = id;
    this.showToast(`Example: ${journeyById[id].name} — fictional, not saved`);
    if (!quiet) this.render();
  },

  // Open a tool; for log tools, show the person's latest saved entry (that is the example to learn from).
  journeyOpenTool(toolId) {
    this.tkOpen(toolId);
    const list = this.betaPrivate.toolkit?.logs?.[toolId] || [];
    if (list.length) this.tkEditEntry(list[list.length - 1].id);
  },

  journeyOpenNegotiation() {
    const saved = this.betaPrivate.negotiations || [];
    if (saved.length) this.negoOpenSaved(saved[0].id); else this.betaGo('negotiate');
  },

  renderJourneyBar() {
    const j = journeyById[this.betaDemo.journey];
    return `<div id="betaDemoBar" role="status" class="flex flex-wrap items-center gap-2 p-2.5 rounded-xl border border-amber-400/40 bg-amber-500/[0.08]" data-journey-bar="${j.id}">
      <span class="text-xs text-amber-100 font-medium mr-1">Example: ${esc(j.name)} — fictional, not saved</span>
      <button type="button" onclick="app.journeyOpen('${j.id}')" class="px-2.5 py-1 rounded-lg border border-white/15 text-xs font-mono text-zinc-200 hover:bg-white/10">Back to story</button>
      <button type="button" onclick="app.betaExitDemo()" class="ml-auto px-2.5 py-1 rounded-lg border border-white/15 text-xs font-mono text-zinc-200 hover:bg-white/10">Exit example</button>
    </div>`;
  }
};
