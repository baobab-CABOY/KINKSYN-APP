// Views → Tree (0.9.0): trunk = desire, 11 area branches, 36 leaves (your words light them), 12 "why" roots.
// Tap a leaf or branch: its roots light up. Tap a root: its page in the library (examples, research, reading,
// private journal there — never here). Reads this.beta only; roots are never coloured by answers.
import { esc } from './ui-kit.js';
import { TREE, computeTreeLayout, litRoots, leafWarmth } from '../tree.js';
import { ROOTS, rootsForConcept } from '../../data/roots-v1.js';
import { DOMAIN_COLORS } from '../field-options.js';
import { WARMTH_STEPS, MAX_WARMTH } from '../intensity.js';

const LEAF_OP = [0, 0.35, 0.55, 0.8, 1];
const key = (id) => `onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();app.betaTreeSelect('${id}')}"`;

export const betaTreeView = {
  betaTreeLayout() {
    if (!this._treeLayout) this._treeLayout = computeTreeLayout(this.betaContent);
    return this._treeLayout;
  },

  renderBetaTree() {
    const c = this.betaContent;
    const L = this.betaTreeLayout();
    const sel = this.betaMap.treeSel || null;
    const lit = litRoots(sel, c);
    const min = this.betaMap.minWarmth || 0;
    const selDom = sel && c.domainById[sel] ? sel : sel && c.conceptById[sel] ? c.conceptById[sel].domain_ids[0] : null;
    const { cx, trunkTop, groundY } = TREE;
    const branchPaths = L.branches.map(b => {
      const on = selDom === b.id;
      const midx = (cx + b.x) / 2, midy = Math.min(trunkTop, b.y) + 40;
      return `<path d="M${cx} ${trunkTop} Q ${midx} ${midy} ${b.x.toFixed(1)} ${b.y.toFixed(1)}" fill="none" stroke="${on ? DOMAIN_COLORS[b.id] : '#6b4f3a'}" stroke-opacity="${on ? 0.95 : 0.7}" stroke-width="${on ? 9 : 7}" stroke-linecap="round"/>`;
    }).join('');
    const twigs = L.leaves.map(l => { const b = L.byDom[l.domain]; return `<line x1="${b.x.toFixed(1)}" y1="${b.y.toFixed(1)}" x2="${l.x.toFixed(1)}" y2="${l.y.toFixed(1)}" stroke="#6b4f3a" stroke-opacity="0.55" stroke-width="2.5"/>`; }).join('');
    const leaves = L.leaves.map(l => {
      const w = leafWarmth(this.beta, l.id);
      const dim = w < min;
      const col = DOMAIN_COLORS[l.domain] || '#a78bfa';
      const isSel = sel === l.id;
      const showLabel = isSel || sel === l.domain;
      const ly = l.y > L.byDom[l.domain].y ? l.y + 26 : l.y - 16;
      const words = (this.beta.responses[l.id]?.relationship_states || []).map(s => c.stateById[s]?.label).filter(Boolean).join(', ');
      return `<g data-leaf="${l.id}" data-warmth="${w}" role="button" tabindex="0" aria-label="${esc(l.label)}: ${esc(words || 'not answered')}" onclick="app.betaTreeSelect('${l.id}')" ${key(l.id)} style="cursor:pointer" opacity="${dim ? 0.18 : 1}">
        ${w >= 4 ? `<circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="21" fill="${col}" fill-opacity="0.22"/>` : ''}
        <ellipse cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" rx="14" ry="10" fill="${col}" fill-opacity="${LEAF_OP[w]}" stroke="${isSel ? '#fff' : col}" stroke-width="${isSel ? 3 : 1.5}"/>
        ${showLabel ? `<text x="${l.x.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="12" fill="#e4e4e7" paint-order="stroke" stroke="#09090b" stroke-width="3">${esc(l.label.length > 26 ? `${l.label.slice(0, 25)}…` : l.label)}</text>` : ''}
      </g>`;
    }).join('');
    const branchLabels = L.branches.map(b => `<g role="button" tabindex="0" data-branch="${b.id}" aria-label="Area ${esc(b.label)}" onclick="app.betaTreeSelect('${b.id}')" ${key(b.id)} style="cursor:pointer">
        <text x="${b.x.toFixed(1)}" y="${(b.y + 26).toFixed(1)}" text-anchor="middle" font-size="12" font-family="ui-monospace,monospace" fill="${selDom === b.id ? '#fff' : '#a1a1aa'}" paint-order="stroke" stroke="#09090b" stroke-width="3">${esc(b.label.split(/[ ,&]/)[0])}</text></g>`).join('');
    const rootPaths = L.roots.map(r => {
      const on = lit.has(r.id);
      return `<path d="M${cx} ${groundY} C ${cx} ${groundY + 60}, ${r.x.toFixed(1)} ${(r.y - 80).toFixed(1)}, ${r.x.toFixed(1)} ${(r.y - 14).toFixed(1)}" fill="none" stroke="${on ? '#fbbf24' : '#57534e'}" stroke-opacity="${on ? 0.95 : 0.45}" stroke-width="${on ? 5 : 3}"/>`;
    }).join('');
    const rootNodes = L.roots.map(r => {
      const on = lit.has(r.id);
      const label = ROOTS.find(x => x.id === r.id).label;
      const wpx = Math.max(78, label.length * 7.2 + 18);
      return `<g data-root="${r.id}" data-lit="${on}" role="button" tabindex="0" aria-label="Why: ${esc(label)}${on ? ' (linked to your selection)' : ''}" onclick="app.libOpenRoot('${r.id}')" onkeydown="if(event.key==='Enter'){app.libOpenRoot('${r.id}')}" style="cursor:pointer">
        <rect x="${(r.x - wpx / 2).toFixed(1)}" y="${(r.y - 14).toFixed(1)}" width="${wpx.toFixed(1)}" height="28" rx="14" fill="${on ? 'rgba(251,191,36,0.22)' : 'rgba(255,255,255,0.05)'}" stroke="${on ? '#fbbf24' : 'rgba(255,255,255,0.2)'}"/>
        <text x="${r.x.toFixed(1)}" y="${(r.y + 4).toFixed(1)}" text-anchor="middle" font-size="12" fill="${on ? '#fef3c7' : '#a8a29e'}">${esc(label)}</text></g>`;
    }).join('');
    const v = min;
    return `<div id="betaTree" class="space-y-0">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-2 border-b border-white/10 bg-black/40">
        <label class="flex items-center gap-2 flex-1 min-w-[220px]"><span class="text-[11px] font-mono text-zinc-400 shrink-0">Highlight</span>
          <input id="betaTreeWarmth" type="range" min="0" max="${MAX_WARMTH}" step="1" value="${v}" aria-valuetext="${esc(WARMTH_STEPS[v].label)}" onchange="app.betaTreeWarmth(this.value)" class="beta-range flex-1 min-w-[110px]" />
          <span class="text-[11px] text-purple-100 shrink-0 w-[118px]">${esc(WARMTH_STEPS[v].label)}</span></label>
        <p class="basis-full text-[10px] text-zinc-500">Leaves fill with your own words; tap a leaf or branch to light the "why" roots it often grows from. Roots never change with your answers — tap one to read about it.</p>
      </div>
      <svg id="betaTreeSvg" viewBox="0 0 ${TREE.w} ${TREE.h}" class="w-full h-auto block" role="group" aria-label="Tree view of your map">
        <rect x="0" y="${groundY}" width="${TREE.w}" height="${TREE.h - groundY}" fill="rgba(120,85,60,0.08)"/>
        <line x1="0" y1="${groundY}" x2="${TREE.w}" y2="${groundY}" stroke="#78553c" stroke-opacity="0.6" stroke-width="2"/>
        ${rootPaths}
        <path d="M${cx - 22} ${groundY} L ${cx - 12} ${trunkTop} L ${cx + 12} ${trunkTop} L ${cx + 22} ${groundY} Z" fill="#5b3f2c"/>
        <text x="${cx}" y="${(groundY + trunkTop) / 2}" text-anchor="middle" font-size="12" fill="#e7d5c5" transform="rotate(-90 ${cx} ${(groundY + trunkTop) / 2})">desire</text>
        ${branchPaths}${twigs}${leaves}${branchLabels}${rootNodes}
      </svg>
      ${this.renderBetaTreePanel(sel, lit)}
    </div>`;
  },

  renderBetaTreePanel(sel, lit) {
    const c = this.betaContent;
    if (!sel) return '<div class="p-3 text-xs text-zinc-400 border-t border-white/10">Tap a leaf (concept) or an area name. Unanswered leaves stay hollow — that is not the same as "Not for me".</div>';
    const rootBtns = [...lit].map(id => ROOTS.find(r => r.id === id)).map(r => `<button type="button" onclick="app.libOpenRoot('${r.id}')" class="px-2.5 py-1.5 rounded-lg border border-amber-400/40 bg-amber-500/10 text-[11px] text-amber-100 min-h-[34px]">${esc(r.label)} →</button>`).join('');
    if (c.domainById[sel]) {
      const ks = c.concepts.filter(k => k.domain_ids[0] === sel);
      return `<div class="p-3 space-y-2 border-t border-white/10" data-tree-panel="${sel}"><div class="text-sm font-semibold text-white">${esc(c.domainById[sel].label)}</div>
        <div class="flex flex-wrap gap-1.5">${ks.map(k => `<button type="button" onclick="app.betaTreeSelect('${k.id}')" class="px-2 py-1.5 rounded-lg border border-white/10 bg-black/40 text-[11px] text-zinc-200 min-h-[34px]">${esc(k.label)}</button>`).join('')}</div>
        <div class="text-[11px] text-zinc-400">Roots this area often grows from:</div><div class="flex flex-wrap gap-1.5">${rootBtns}</div></div>`;
    }
    const k = c.conceptById[sel];
    const words = (this.beta.responses[sel]?.relationship_states || []).map(s => c.stateById[s]?.label).filter(Boolean);
    return `<div class="p-3 space-y-2 border-t border-white/10" data-tree-panel="${sel}">
      <div class="text-sm font-semibold text-white">${esc(k.label)}</div>
      <p class="text-xs text-zinc-400">${esc(k.description)}</p>
      <div class="text-[11px] text-zinc-300">Your words: ${words.length ? esc(words.join(', ')) : '<span class="text-zinc-500">not answered</span>'}</div>
      <div class="text-[11px] text-zinc-400">Often grows from (${rootsForConcept(sel).length}) — common motives, not a verdict about you:</div>
      <div class="flex flex-wrap gap-1.5">${rootBtns}</div>
      <div class="flex flex-wrap gap-2 pt-1">
        <button type="button" onclick="app.betaMap.selected='${sel}'; app.betaMapSetMode('graph')" class="text-xs text-teal-300 underline underline-offset-2 min-h-[32px]">Open in 2D graph</button>
        ${this.renderLibConceptLinks ? this.renderLibConceptLinks(sel) : ''}
      </div>
    </div>`;
  },

  betaTreeSelect(id) {
    this.betaMap.treeSel = this.betaMap.treeSel === id ? null : id;
    this.renderBeta();
  },
  betaTreeWarmth(v) {
    this.betaMap.minWarmth = Math.max(0, Math.min(MAX_WARMTH, Number(v) || 0));
    this.renderBeta();
  }
};
