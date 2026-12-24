// Archetypes "find yours": library, opt-in "Suggested for you" strip with reasons, "Your archetypes" summary,
// and the small badge line used in the map detail panel.
// Reads ONLY this.beta (+ this.betaContent). Never reads this.betaPrivate.
// Rule: "Not me" is visible only on the archetype's own library card.
import { esc, chip, button, sectionTitle, card } from './ui-kit.js';
import { suggestArchetypes, setArchetypeChoice, chosenArchetypes, archetypeAreas } from '../archetypes.js';

const CHOICE_LABELS = { me: 'This is me', maybe: 'Maybe', not_me: 'Not me' };
const safeId = id => (/^[A-Z0-9_]+$/.test(id) ? id : ''); // ids go into onclick strings

export const betaArchetypesView = {
  betaArchUi() {
    this.betaArchetypeUi = this.betaArchetypeUi || { search: '', area: '', open: [], why: [] };
    return this.betaArchetypeUi;
  },

  renderBetaArchetypes() {
    const c = this.betaContent;
    const lib = c.archetypes;
    if (!lib) return card('<p class="text-sm text-zinc-400">Archetype library not loaded.</p>');
    const ui = this.betaArchUi();
    const q = ui.search.trim().toLowerCase();
    const list = lib.archetypes.filter(a => {
      if (ui.area && !archetypeAreas(c, a).includes(ui.area)) return false;
      if (!q) return true;
      return [a.label, a.definition, ...(a.aka || [])].some(s => String(s).toLowerCase().includes(q));
    });
    const areas = c.domains.filter(d => lib.archetypes.some(a => archetypeAreas(c, a).includes(d.id)));
    return `
      ${sectionTitle('Archetypes · beta draft', 'Find words that may fit you', lib.disclaimer)}
      ${this.renderBetaArchetypeSummary()}
      ${this.renderBetaArchetypeSuggest()}
      <section id="betaArchLibrary" aria-label="Archetype library" class="space-y-3">
        <div class="flex flex-col gap-2">
          <h3 class="text-sm font-semibold text-white">Library</h3>
          <label class="sr-only" for="betaArchSearch">Search archetypes</label>
          <input id="betaArchSearch" type="search" value="${esc(ui.search)}" oninput="app.betaArchetypeSearch(this)" placeholder="Search a word, e.g. rope, service, switch"
            class="w-full min-h-[42px] bg-black/50 border border-white/10 rounded-xl px-3 text-sm text-zinc-100 placeholder:text-zinc-500" />
          <div class="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Filter by area">
            ${chip('All areas', !ui.area, "app.betaArchetypeArea('')")}
            ${areas.map(d => chip(d.label, ui.area === d.id, `app.betaArchetypeArea('${safeId(d.id)}')`)).join('')}
          </div>
        </div>
        <ul class="grid grid-cols-1 gap-3">
          ${list.map(a => `<li>${this.renderBetaArchetypeCard(a)}</li>`).join('') || '<li class="text-xs text-zinc-500">No archetype matches this search.</li>'}
        </ul>
        <p class="text-[11px] text-zinc-500">${esc(lib.provenance)}</p>
      </section>`;
  },

  renderBetaArchetypeSummary() {
    const c = this.betaContent;
    const chosen = chosenArchetypes(this.beta);
    const group = choice => c.archetypes.archetypes.filter(a => chosen[a.id]?.choice === choice);
    const pills = items => items.map(a => `<button type="button" onclick="app.betaArchetypeShow('${safeId(a.id)}')"
      class="px-2.5 py-1.5 rounded-lg border border-purple-400/40 bg-purple-500/10 text-xs text-purple-100 min-h-[36px]">${esc(a.label)}</button>`).join('');
    const me = group('me');
    const maybe = group('maybe');
    return card(`<div id="betaArchSummary" class="space-y-2">
      <h3 class="text-sm font-semibold text-white">Your archetypes</h3>
      ${!me.length && !maybe.length
        ? '<p class="text-xs text-zinc-400">None chosen yet. Mark any card below as “This is me” or “Maybe”. You can pick several, change them any time, or use none.</p>'
        : `${me.length ? `<div><div class="text-[11px] text-zinc-400 mb-1">This is me</div><div class="flex flex-wrap gap-1.5">${pills(me)}</div></div>` : ''}
           ${maybe.length ? `<div><div class="text-[11px] text-zinc-400 mb-1">Maybe</div><div class="flex flex-wrap gap-1.5">${pills(maybe)}</div></div>` : ''}`}
      <p class="text-[11px] text-zinc-500">Self-description only: not a score, not a type, not consent, and not used for matching.</p>
    </div>`);
  },

  renderBetaArchetypeSuggest() {
    const c = this.betaContent;
    const on = this.beta.archetypeSettings?.suggest === true;
    const ui = this.betaArchUi();
    const toggle = `<button type="button" role="switch" aria-checked="${on}" onclick="app.betaArchetypeToggleSuggest()"
      class="flex items-center gap-3 w-full text-left min-h-[44px] p-2 rounded-xl border ${on ? 'border-teal-400/60 bg-teal-500/10' : 'border-white/10 bg-black/40'}">
      <span aria-hidden="true" class="inline-flex w-10 h-6 rounded-full p-0.5 shrink-0 ${on ? 'bg-teal-500 justify-end' : 'bg-zinc-700 justify-start'}"><span class="w-5 h-5 rounded-full bg-white"></span></span>
      <span class="text-sm text-zinc-100">Suggest archetypes from my answers</span></button>`;
    let body = '<p class="text-xs text-zinc-400">Off. When on, the app compares your questionnaire and checklist answers with simple, written rules and shows the exact answers behind each suggestion. Private boundaries and hard limits are never read.</p>';
    if (on) {
      const sugg = suggestArchetypes(c, c.archetypes, this.beta);
      body = sugg.length ? `<ul class="space-y-2">${sugg.map(s => {
        const a = c.archetypeById[s.id];
        const open = ui.why.includes(s.id);
        return `<li data-arc-suggest="${esc(s.id)}" class="p-3 rounded-xl border border-teal-500/30 bg-black/40 space-y-2">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <span class="text-sm font-semibold text-white">${esc(a.label)}</span>
            <button type="button" aria-expanded="${open}" onclick="app.betaArchetypeWhy('${safeId(s.id)}')" class="text-xs underline text-teal-200 min-h-[32px]">Why?</button>
          </div>
          ${open ? '' : `<p class="text-xs text-zinc-300">${esc(s.reasons[0])}${s.reasons.length > 1 ? ' <span class="text-zinc-500">(and more, see Why?)</span>' : ''}</p>`}
          ${open ? `<div class="space-y-1"><div class="text-[11px] text-zinc-400">All answers behind this suggestion:</div>
            <ul class="list-disc pl-5 space-y-0.5">${s.reasons.map(r => `<li class="text-xs text-zinc-300">${esc(r)}</li>`).join('')}</ul>
            <p class="text-[11px] text-zinc-500">${esc(a.definition)}</p></div>` : ''}
          <div class="flex flex-wrap gap-1.5">${this.renderBetaArchetypeChoices(a.id)}${button('See card', `app.betaArchetypeShow('${safeId(s.id)}')`, 'ghost')}</div>
        </li>`;
      }).join('')}</ul>` : '<p class="text-xs text-zinc-400">No suggestions from your current answers. That says nothing about you; the rules are simple and only cover a few answers.</p>';
    }
    return card(`<div id="betaArchSuggest" class="space-y-3">
      <h3 class="text-sm font-semibold text-white">Suggested for you</h3>
      ${toggle}
      ${body}
      ${on ? '<p class="text-[11px] text-zinc-500">Suggestions are listed in library order, not by how well they “fit”. Choosing one hides it here.</p>' : ''}
    </div>`);
  },

  renderBetaArchetypeChoices(id) {
    const cur = this.beta.archetypes?.[id]?.choice || null;
    return ['me', 'maybe', 'not_me'].map(ch => chip(CHOICE_LABELS[ch], cur === ch, `app.betaArchetypeChoice('${safeId(id)}','${ch}')`, { tone: ch === 'not_me' ? 'rose' : ch === 'me' ? 'teal' : 'purple' })).join('');
  },

  renderBetaArchetypeCard(a) {
    const c = this.betaContent;
    const ui = this.betaArchUi();
    const open = ui.open.includes(a.id);
    const list = (title, items) => items?.length ? `<div><div class="text-[11px] text-zinc-400 mb-1">${esc(title)}</div>
      <ul class="list-disc pl-5 space-y-0.5">${items.map(s => `<li class="text-xs text-zinc-300">${esc(s)}</li>`).join('')}</ul></div>` : '';
    const concepts = a.often_involves.filter(id => c.conceptById[id]).map(id => `<button type="button" onclick="app.betaArchetypeOpenConcept('${safeId(id)}')"
      class="px-2 py-1.5 rounded-lg border border-white/10 bg-black/40 text-[11px] text-teal-200 min-h-[36px] text-left">${esc(c.conceptById[id].label)}</button>`).join('');
    const pairs = a.pairs_with.filter(id => c.archetypeById[id]).map(id => `<button type="button" onclick="app.betaArchetypeShow('${safeId(id)}')"
      class="px-2 py-1.5 rounded-lg border border-white/10 bg-black/40 text-[11px] text-zinc-200 min-h-[36px]">${esc(c.archetypeById[id].label)}</button>`).join('');
    const resources = (a.resources || []).map(r => `${r.title}${r.author ? ` — ${r.author}` : ''}${r.type ? ` (${r.type})` : ''}`);
    return `<article id="arc-${esc(a.id)}" data-arc="${esc(a.id)}" class="glass-panel rounded-2xl border border-white/10 p-4 space-y-3">
      <div>
        <div class="font-mono text-[10px] uppercase tracking-wider text-zinc-500">Archetype · draft wording</div>
        <h4 class="text-base font-semibold text-white">${esc(a.label)}</h4>
        ${a.aka?.length ? `<p class="text-[11px] text-zinc-400">Also: ${esc(a.aka.join(', '))}</p>` : ''}
        <p class="text-xs sm:text-sm text-zinc-300 mt-1 leading-relaxed">${esc(a.definition)}</p>
      </div>
      <div class="flex flex-wrap gap-1.5" role="group" aria-label="Does ${esc(a.label)} fit you?">${this.renderBetaArchetypeChoices(a.id)}</div>
      <button type="button" aria-expanded="${open}" onclick="app.betaArchetypeOpen('${safeId(a.id)}')" class="text-xs underline text-zinc-300 min-h-[32px]">${open ? 'Hide details' : 'Details: often involves, pairings, safety'}</button>
      ${open ? `<div class="space-y-3">
        <div><div class="text-[11px] text-zinc-400 mb-1">Often involves (opens on the map)</div><div class="flex flex-wrap gap-1.5">${concepts}</div></div>
        ${pairs ? `<div><div class="text-[11px] text-zinc-400 mb-1">Often pairs with</div><div class="flex flex-wrap gap-1.5">${pairs}</div></div>` : ''}
        ${list('Common misconceptions', a.misconceptions)}
        ${list('Consent and safety notes', a.safety_notes)}
        ${list('To read (listed elsewhere in the app; still being checked)', resources)}
      </div>` : ''}
    </article>`;
  },

  // One line for the map concept detail panel: chosen (me / maybe) archetypes that list this concept.
  renderBetaArchetypeBadges(conceptId) {
    const c = this.betaContent;
    if (!c?.archetypes) return '';
    const chosen = chosenArchetypes(this.beta);
    const hits = c.archetypes.archetypes.filter(a => chosen[a.id] && a.often_involves.includes(conceptId));
    if (!hits.length) return '';
    return `<div data-arc-badges><div class="text-[11px] text-zinc-500">Your archetypes linked to this concept</div>
      <div class="flex flex-wrap gap-1.5 mt-1">${hits.map(a => `<button type="button" onclick="app.betaArchetypeShow('${safeId(a.id)}')"
        class="px-2 py-1 rounded-lg border border-purple-400/40 bg-purple-500/10 text-[11px] text-purple-100 min-h-[32px]">${esc(a.label)} · ${esc(CHOICE_LABELS[chosen[a.id].choice])}</button>`).join('')}</div></div>`;
  },

  // ---- Actions ---------------------------------------------------------------
  betaArchetypeChoice(id, choice) {
    if (!this.betaContent?.archetypeById?.[id]) return;
    setArchetypeChoice(this.beta, id, choice);
    this.betaSave();
    this.renderBeta();
  },

  betaArchetypeToggleSuggest() {
    this.beta.archetypeSettings = { ...(this.beta.archetypeSettings || {}), suggest: !this.beta.archetypeSettings?.suggest };
    this.betaSave();
    this.renderBeta();
  },

  betaArchetypeSearch(el) {
    this.betaArchUi().search = String(el.value || '');
    this.renderBeta();
  },

  betaArchetypeArea(domainId) {
    this.betaArchUi().area = domainId || '';
    this.renderBeta();
  },

  betaArchetypeOpen(id) {
    const ui = this.betaArchUi();
    ui.open = ui.open.includes(id) ? ui.open.filter(x => x !== id) : [...ui.open, id];
    this.renderBeta();
  },

  betaArchetypeWhy(id) {
    const ui = this.betaArchUi();
    ui.why = ui.why.includes(id) ? ui.why.filter(x => x !== id) : [...ui.why, id];
    this.renderBeta();
  },

  // Jump to an archetype card in the library (clears filters that would hide it).
  betaArchetypeShow(id) {
    const ui = this.betaArchUi();
    ui.search = '';
    ui.area = '';
    if (!ui.open.includes(id)) ui.open = [...ui.open, id];
    if (this.betaRoute !== 'archetypes') this.betaGo('archetypes');
    else this.renderBeta();
    document.getElementById(`arc-${id}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  },

  betaArchetypeOpenConcept(conceptId) {
    this.betaGo('map');
    this.betaSelectNode(conceptId);
  }
};
