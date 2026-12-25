// Library: 24 short articles (js/data/library-v1.js), grouped by area, searchable, cross-linked to
// tools, concepts, checklist acts and each other. Static content only — reads nothing private.
import { REFERENCES } from '../../data/references-v1.js';
import { BOOKS, BOOKS_CHECKED } from '../../data/books-v1.js';
import { esc, card, button, sectionTitle } from './ui-kit.js';
import { linkBtn } from './toolkit-view.js';
import { LIBRARY, LIBRARY_AREAS, articleById, toolsForArticle, articleBacklinks, articlesForConcept } from '../toolkit/registry.js';
import { ROOTS } from '../../data/roots-v1.js';

const inputCls = 'w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-purple-400';

const READ = { page: 'We read the page.', abstract: 'We read the summary.', listing: 'We have only seen its record.' };
const refItem = r => `<li data-ref="${r.id}"><a href="${esc(r.u)}" target="_blank" rel="noopener noreferrer" class="ref-title">${esc(r.t)}</a>
  <p class="text-sm text-zinc-100">${esc(r.f)}</p>
  <p class="text-sm text-zinc-400">${esc(r.a)}${r.y ? `, ${r.y}` : ''}. ${esc(r.p)}. <span class="text-zinc-300">${esc(r.l)}</span> ${READ[r.read]}</p></li>`;

export const betaLibraryView = {
  renderBetaLibrary() {
    const s = this.libState();
    if (s.root) { const r = ROOTS.find(x => x.id === s.root); if (r) return this.renderLibRoot(r); }
    if (s.article === 'BOOKS') return this.renderLibBooks();
    if (s.article === 'SOURCES') return this.renderLibSources();
    const a = s.article ? articleById[s.article] : null;
    return a ? this.renderLibArticle(a) : this.renderLibIndex();
  },

  renderLibBooks() {
    return `<div class="space-y-4" data-lib-books>
      <div>${button('Back to Library', 'app.libOpen(null)', 'ghost')}</div>
      ${sectionTitle('', 'Books', 'Twelve titles people in this field know well.')}
      ${BOOKS.map(g => card(`<h3 class="text-base font-semibold text-white">${esc(g.group)}</h3><ul class="mt-2 space-y-3">${g.books.map(b => `<li data-book><a href="${esc(b.u)}" target="_blank" rel="noopener noreferrer" class="text-base text-teal-200 underline">${esc(b.t)}</a>
        <p class="text-sm text-zinc-200">${esc(b.w)}</p><p class="text-sm text-zinc-400">${esc(b.a)} · ${esc(b.p)}</p></li>`).join('')}</ul>`)).join('')}
      <p class="text-sm text-zinc-400">We checked on ${BOOKS_CHECKED} that each book exists, who wrote it and who published it. We have not reviewed the advice inside. Safety advice ages: compare older books with the Library. Links open other websites. We earn nothing from them.</p></div>`;
  },

  // 100 references with what they found and how sure that is. Newer research than the articles were written from.
  renderLibSources() {
    const s = this.libState();
    const kinds = [['', 'All'], ['study', 'Studies'], ['review', 'Reviews'], ['guide', 'Guides'], ['expert', 'Experts'], ['law', 'Law'], ['book', 'Books']];
    const on = s.kind || '', q = (s.refSearch || '').trim().toLowerCase();
    const list = REFERENCES.filter(r => (!on || r.k === on || (on === 'guide' && r.k === 'report')) && (!q || `${r.t} ${r.a} ${r.f}`.toLowerCase().includes(q)));
    return `<div class="space-y-4" data-lib-sources="${list.length}">
      <div>${button('Back to Library', 'app.libOpen(null)', 'ghost')}</div>
      ${sectionTitle(`${REFERENCES.length} references, looked up on 25 December 2026`, 'What research says', 'What each one found, and how far to trust it.')}
      <input id="libRefSearch" type="search" value="${esc(s.refSearch || '')}" oninput="app.libRefSearch(this.value)" placeholder="Search" aria-label="Search the references" class="voice-input" />
      <div class="flex flex-wrap gap-2" role="group" aria-label="Kind">${kinds.map(([id, l]) => `<button type="button" onclick="app.libRefKind('${id}')" aria-pressed="${on === id}" class="pill">${l}</button>`).join('')}</div>
      <ul class="ref-list">${list.map(refItem).join('') || '<li class="text-sm text-zinc-300">Nothing matches.</li>'}</ul>
      <p class="text-sm text-zinc-400">Found by an AI assistant and not yet reviewed by a specialist. Links open other websites.</p></div>`;
  },
  libRefKind(id) { this.libState().kind = id; this.renderBeta(); },
  libRefSearch(v) { this.libState().refSearch = v; this.renderBeta(); },

  renderLibIndex() {
    const s = this.libState();
    const q = s.search.trim().toLowerCase();
    const list = LIBRARY.filter(a => (!s.area || a.area === s.area) && (!q || `${a.title} ${a.summary} ${a.points.join(' ')}`.toLowerCase().includes(q)));
    return `
      ${sectionTitle(`${LIBRARY.length} short articles`, 'Library', 'Consent, safety, feelings, relationships and the law. Every article shows its sources.')}
      <input id="libSearch" type="search" value="${esc(s.search)}" oninput="app.libSearch(this.value)" placeholder="Search the library" aria-label="Search the library" class="voice-input" />
      <div class="flex flex-wrap gap-2" role="group" aria-label="Subject">${LIBRARY_AREAS.map(ar => `<button type="button" onclick="app.libArea('${ar.id}')" aria-pressed="${s.area === ar.id}" class="pill">${esc(ar.label)}</button>`).join('')}</div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2" data-lib-count="${list.length}">${list.map(a => `<button type="button" onclick="app.libOpen('${a.id}')" data-article="${a.id}" class="text-left p-3 rounded-xl border border-white/10 bg-black/40 hover:bg-white/[0.06] min-h-[72px]">
        <span class="block text-base font-semibold text-white">${esc(a.title)}</span>
        <span class="block text-sm text-zinc-300 mt-1 leading-snug">${esc(a.summary)}</span>
        <span class="block text-xs text-zinc-400 mt-1.5">${esc(LIBRARY_AREAS.find(x => x.id === a.area).label)}, ${a.minutes} minutes</span></button>`).join('')}</div>
      ${q || s.area ? '' : card(`<div class="space-y-2"><h3 class="text-sm font-semibold text-white">The 12 "why" roots</h3><p class="text-xs text-zinc-400">Common motives behind kink, as drawn under the Tree view. Read them, and keep private notes on the ones that speak to you.</p>
        <div class="flex flex-wrap gap-1.5">${ROOTS.map(r => `<button type="button" onclick="app.libOpenRoot('${r.id}')" class="px-2.5 py-1.5 rounded-lg border border-amber-400/30 bg-amber-500/[0.07] text-xs text-amber-100 min-h-[44px]">${esc(r.label)}</button>`).join('')}</div></div>`)}
      ${list.length ? '' : '<p class="text-xs text-zinc-400">No article matches. Try Learn → Search everything for checklist acts and tools.</p>'}
      <p class="text-xs text-zinc-400 font-mono">General information, not medical or legal advice. Not yet reviewed by specialists.</p>`;
  },

  renderLibArticle(a) {
    const c = this.betaContent;
    const tools = toolsForArticle(a.id);
    const newer = REFERENCES.filter(r => r.lib.includes(a.id));
    const related = [...new Set([...a.related, ...articleBacklinks(a.id).map(x => x.id)])].map(id => articleById[id]).filter(Boolean);
    const concepts = a.concepts.map(id => c.conceptById[id]).filter(Boolean);
    const items = a.items.map(id => c.checklistById[id]).filter(Boolean);
    return `<div class="space-y-4" data-lib-article="${a.id}">
      <div class="flex flex-wrap gap-2">${button('Back to Library', 'app.libOpen(null)', 'ghost')}</div>
      ${sectionTitle(`${LIBRARY_AREAS.find(x => x.id === a.area).label}, ${a.minutes} minutes`, a.title, a.summary)}
      ${card(`<ul class="space-y-2">${a.points.map(p => `<li class="flex gap-2 text-sm text-zinc-200 leading-relaxed"><span class="text-teal-300 shrink-0" aria-hidden="true">•</span><span>${esc(p)}</span></li>`).join('')}</ul>`)}
      ${a.myths.length ? card(`<div class="space-y-2"><h3 class="text-sm font-semibold text-white">Myth / fact</h3>${a.myths.map(m => `<div class="p-2.5 rounded-lg bg-black/40 border border-white/10"><p class="text-xs text-rose-200 line-through decoration-rose-300/60">${esc(m.myth)}</p><p class="text-sm text-zinc-100 mt-1">${esc(m.fact)}</p></div>`).join('')}</div>`) : ''}
      ${tools.length ? card(`<div class="space-y-2"><h3 class="text-sm font-semibold text-white">Tools for this</h3><div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${tools.map(t => `<button type="button" onclick="app.tkOpen('${t.id}')" class="text-left p-2.5 rounded-lg border border-teal-400/25 bg-teal-500/[0.05] min-h-[48px]"><span class="text-sm text-white">${esc(t.icon)} ${esc(t.title)}</span><span class="block text-xs text-zinc-400">${esc(t.blurb)}</span></button>`).join('')}</div></div>`) : ''}
      ${concepts.length || items.length ? card(`<div class="space-y-2"><h3 class="text-sm font-semibold text-white">On your map</h3>
        ${concepts.length ? `<div class="flex flex-wrap gap-1.5">${concepts.map(k => `<button type="button" onclick="app.betaMap.selected='${k.id}'; app.betaGo('map')" class="px-2 py-1.5 rounded-lg border border-white/10 bg-black/40 text-xs text-indigo-200 min-h-[44px]">${esc(k.label)}</button>`).join('')}</div>` : ''}
        ${items.length ? `<div class="flex flex-wrap gap-x-3 gap-y-1"><span class="text-xs text-zinc-400">Checklist acts (risk lens):</span>${items.map(i => linkBtn(i.label, `app.tkOpenRisk('${i.id}')`)).join('')}</div>` : ''}</div>`) : ''}
      ${related.length ? card(`<div class="space-y-1"><h3 class="text-sm font-semibold text-white">Related reading</h3><div class="flex flex-col items-start">${related.map(r => linkBtn(r.title, `app.libOpen('${r.id}')`)).join('')}</div></div>`) : ''}
      ${card(`<div class="space-y-1"><h3 class="text-sm font-semibold text-white">Sources & further reading</h3>
        <ul class="space-y-1">${a.sources.map(s => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer" class="text-xs text-teal-300 underline underline-offset-2 break-words">${esc(s.t)}</a></li>`).join('')}</ul>
        <p class="text-xs text-zinc-400 pt-1">Opening a source leaves this app; the other site sees your visit. Written for Kinky Synapses in its own words; provisional until reviewed by educators.</p></div>`)}
      ${newer.length ? `<details class="page-more" data-newer="${newer.length}"><summary>Newer research on this (${newer.length})</summary><ul class="ref-list pt-2">${newer.map(refItem).join('')}</ul></details>` : ''}
    </div>`;
  }
};

// Concept detail panel (map): articles about this concept + risk lens for its acts. Static content only.
betaLibraryView.renderLibConceptLinks = function renderLibConceptLinks(conceptId) {
  const c = this.betaContent;
  const arts = articlesForConcept(conceptId, c).slice(0, 4);
  const firstRisky = (c.checklistByConcept?.[conceptId] || []).find(i => i.risk !== 'standard') || (c.checklistByConcept?.[conceptId] || [])[0];
  if (!arts.length && !firstRisky) return '';
  return `<div class="pt-2 border-t border-white/[0.08] space-y-1" data-lib-links="${conceptId}">
    <div class="text-xs text-zinc-400">Learn & tools</div>
    <div class="flex flex-col items-start">${arts.map(a => linkBtn(a.title, `app.libOpen('${a.id}')`)).join('')}
      ${firstRisky ? linkBtn('Risk lens for its acts', `app.tkOpenRisk('${firstRisky.id}')`) : ''}</div>
  </div>`;
};

// Root ("why") page: examples, research, reading links, the leaves it feeds, and a PRIVATE journal
// (betaPrivate.toolkit.rootJournal — shown only here, never on the tree or any map view).
betaLibraryView.renderLibRoot = function renderLibRoot(r) {
  const c = this.betaContent;
  const note = this.tk().rootJournal?.[r.id] || '';
  const arts = r.articles.map(id => articleById[id]).filter(Boolean);
  return `<div class="space-y-4" data-lib-root="${r.id}">
    <div class="flex flex-wrap gap-2">${button('Back to Library', 'app.libOpen(null)', 'ghost')}${button('Tree view', "app.betaMapSetMode('tree'); app.betaGo('map')", 'ghost')}</div>
    ${sectionTitle('', r.label, r.line)}
    ${card(`<div class="space-y-3">
      <div><h3 class="text-sm font-semibold text-white mb-1">How it can show up</h3><ul class="list-disc pl-5 text-sm text-zinc-200 space-y-0.5">${r.examples.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div><h3 class="text-sm font-semibold text-white mb-1">What research says</h3><p class="text-sm text-zinc-300">${esc(r.research)}</p></div>
      <div class="flex flex-col items-start"><span class="text-xs text-zinc-400">Read:</span>${arts.map(a => linkBtn(a.title, `app.libOpen('${a.id}')`)).join('')}</div>
      <div class="flex flex-wrap gap-x-3"><span class="text-xs text-zinc-400">Search studies:</span>${r.reading.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" class="text-xs text-teal-300 underline underline-offset-2">Google Scholar search ${i + 1}</a>`).join('')}</div>
    </div>`)}
    ${card(`<div class="space-y-2"><h3 class="text-sm font-semibold text-white">Leaves it often feeds</h3>
      <div class="flex flex-wrap gap-1.5">${r.concepts.map(id => c.conceptById[id]).filter(Boolean).map(k => `<button type="button" onclick="app.betaMap.treeSel='${k.id}'; app.betaMapSetMode('tree'); app.betaGo('map')" class="px-2 py-1.5 rounded-lg border border-white/10 bg-black/40 text-xs text-indigo-200 min-h-[44px]">${esc(k.label)}</button>`).join('')}</div>
      <p class="text-xs text-zinc-400">A common link, not a statement about you. Your own "why" can be different.</p></div>`)}
    ${card(`<label class="block space-y-1" for="libRootNote"><span class="text-sm font-semibold text-white">My private notes on this root</span>
      <span class="block text-xs text-zinc-400">Private: stays on this device, never on the tree, map, share links or images.</span>
      <textarea id="libRootNote" rows="4" maxlength="2000" onchange="app.libRootJournal('${r.id}', this)" placeholder="Does this speak to you? When did you notice it?" class="${inputCls}">${esc(note)}</textarea></label>`)}
  </div>`;
};
