// Library: 24 short articles (js/data/library-v1.js), grouped by area, searchable, cross-linked to
// tools, concepts, checklist acts and each other. Static content only — reads nothing private.
import { esc, card, button, sectionTitle } from './ui-kit.js';
import { linkBtn } from './toolkit-view.js';
import { LIBRARY, LIBRARY_AREAS, articleById, toolsForArticle, articleBacklinks, articlesForConcept } from '../toolkit/registry.js';

const inputCls = 'w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-purple-400';

export const betaLibraryView = {
  renderBetaLibrary() {
    const s = this.libState();
    const a = s.article ? articleById[s.article] : null;
    return a ? this.renderLibArticle(a) : this.renderLibIndex();
  },

  renderLibIndex() {
    const s = this.libState();
    const q = s.search.trim().toLowerCase();
    const list = LIBRARY.filter(a => (!s.area || a.area === s.area) && (!q || `${a.title} ${a.summary} ${a.points.join(' ')}`.toLowerCase().includes(q)));
    return `
      ${sectionTitle('Library · 24 articles', 'Know before you go', 'Short, sourced articles on consent, safety, feelings, relationships, community and the law. Each one links to the tools and to the parts of your map it concerns.')}
      ${card(`<div class="space-y-3">
        <input id="libSearch" type="search" value="${esc(s.search)}" oninput="app.libSearch(this.value)" placeholder="Search the library" aria-label="Search the library" class="${inputCls}" />
        <div class="flex flex-wrap gap-1.5">${LIBRARY_AREAS.map(ar => `<button type="button" onclick="app.libArea('${ar.id}')" aria-pressed="${s.area === ar.id}" class="px-2.5 py-1.5 rounded-lg border text-xs min-h-[36px] ${s.area === ar.id ? 'border-teal-400/70 bg-teal-500/20 text-white' : 'border-white/10 bg-black/40 text-zinc-300'}">${esc(ar.label)}</button>`).join('')}</div>
      </div>`)}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2" data-lib-count="${list.length}">${list.map(a => `<button type="button" onclick="app.libOpen('${a.id}')" data-article="${a.id}" class="text-left p-3 rounded-xl border border-white/10 bg-black/40 hover:bg-white/[0.06] min-h-[72px]">
        <span class="block font-mono text-[10px] uppercase tracking-wider text-teal-300">${esc(LIBRARY_AREAS.find(x => x.id === a.area).label)} · ${a.minutes} min</span>
        <span class="block text-sm font-medium text-white mt-0.5">${esc(a.title)}</span>
        <span class="block text-[11px] text-zinc-400 mt-0.5 leading-snug">${esc(a.summary)}</span></button>`).join('')}</div>
      ${list.length ? '' : '<p class="text-xs text-zinc-400">No article matches. Try the toolkit search for checklist acts and tools.</p>'}
      <p class="text-[11px] text-zinc-500 font-mono">Library v1 · provisional, written for this app · general information, not medical or legal advice · sources open in your browser.</p>`;
  },

  renderLibArticle(a) {
    const c = this.betaContent;
    const tools = toolsForArticle(a.id);
    const related = [...new Set([...a.related, ...articleBacklinks(a.id).map(x => x.id)])].map(id => articleById[id]).filter(Boolean);
    const concepts = a.concepts.map(id => c.conceptById[id]).filter(Boolean);
    const items = a.items.map(id => c.checklistById[id]).filter(Boolean);
    return `<div class="space-y-4" data-lib-article="${a.id}">
      <div class="flex flex-wrap gap-2">${button('← Library', 'app.libOpen(null)', 'ghost')}${button('Toolkit', 'app.tkHome()', 'ghost')}</div>
      ${sectionTitle(`${LIBRARY_AREAS.find(x => x.id === a.area).label} · ${a.minutes} min`, a.title, a.summary)}
      ${card(`<ul class="space-y-2">${a.points.map(p => `<li class="flex gap-2 text-sm text-zinc-200 leading-relaxed"><span class="text-teal-300 shrink-0" aria-hidden="true">•</span><span>${esc(p)}</span></li>`).join('')}</ul>`)}
      ${a.myths.length ? card(`<div class="space-y-2"><h3 class="text-sm font-semibold text-white">Myth / fact</h3>${a.myths.map(m => `<div class="p-2.5 rounded-lg bg-black/40 border border-white/10"><p class="text-xs text-rose-200 line-through decoration-rose-300/60">${esc(m.myth)}</p><p class="text-sm text-zinc-100 mt-1">${esc(m.fact)}</p></div>`).join('')}</div>`) : ''}
      ${tools.length ? card(`<div class="space-y-2"><h3 class="text-sm font-semibold text-white">Tools for this</h3><div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${tools.map(t => `<button type="button" onclick="app.tkOpen('${t.id}')" class="text-left p-2.5 rounded-lg border border-teal-400/25 bg-teal-500/[0.05] min-h-[48px]"><span class="text-sm text-white">${esc(t.icon)} ${esc(t.title)}</span><span class="block text-[11px] text-zinc-400">${esc(t.blurb)}</span></button>`).join('')}</div></div>`) : ''}
      ${concepts.length || items.length ? card(`<div class="space-y-2"><h3 class="text-sm font-semibold text-white">On your map</h3>
        ${concepts.length ? `<div class="flex flex-wrap gap-1.5">${concepts.map(k => `<button type="button" onclick="app.betaMap.selected='${k.id}'; app.betaGo('map')" class="px-2 py-1.5 rounded-lg border border-white/10 bg-black/40 text-[11px] text-indigo-200 min-h-[34px]">${esc(k.label)}</button>`).join('')}</div>` : ''}
        ${items.length ? `<div class="flex flex-wrap gap-x-3 gap-y-1"><span class="text-[11px] text-zinc-500">Checklist acts (risk lens):</span>${items.map(i => linkBtn(i.label, `app.tkOpenRisk('${i.id}')`)).join('')}</div>` : ''}</div>`) : ''}
      ${related.length ? card(`<div class="space-y-1"><h3 class="text-sm font-semibold text-white">Related reading</h3><div class="flex flex-col items-start">${related.map(r => linkBtn(r.title, `app.libOpen('${r.id}')`)).join('')}</div></div>`) : ''}
      ${card(`<div class="space-y-1"><h3 class="text-sm font-semibold text-white">Sources & further reading</h3>
        <ul class="space-y-1">${a.sources.map(s => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer" class="text-xs text-teal-300 underline underline-offset-2 break-words">${esc(s.t)}</a></li>`).join('')}</ul>
        <p class="text-[11px] text-zinc-500 pt-1">Opening a source leaves this app; the other site sees your visit. Written for KINKSYN in its own words; provisional until reviewed by educators.</p></div>`)}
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
    <div class="text-[11px] text-zinc-400">Learn & tools</div>
    <div class="flex flex-col items-start">${arts.map(a => linkBtn(a.title, `app.libOpen('${a.id}')`)).join('')}
      ${firstRisky ? linkBtn('Risk lens for its acts', `app.tkOpenRisk('${firstRisky.id}')`) : ''}</div>
  </div>`;
};
