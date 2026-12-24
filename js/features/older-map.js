// The first version of the app had its own quiz, scored map, partner links and journal. It is retired (0.13.0;
// code on the branch archive/before-0.13). Everything people saved with it stays in their vault and backups, and
// stays readable here: words only, never a number. Links made with it still open, read-only, and are never saved.
import { escapeHtml as esc } from '../core/utils.js';

export const OLD_LABELS = {
  "surrender": "Surrender & Offloading",
  "somatic": "Somatic Intensity",
  "devotion": "Devotion & Ritual",
  "transgression": "Transgression & Taboo",
  "primal": "Primal & Visceral",
  "theater": "Theater & The Gaze",
  "nurturance": "Nurturance & Care",
  "restraint": "Bondage & Restraint",
  "impact": "Impact & Percussion",
  "sensory": "Sensory & Temperature",
  "protocol": "Power Exchange & Protocol",
  "service": "Service & Worship",
  "verbal": "Verbal Edge & Praise",
  "chase": "Primal Hunt & Wrestling",
  "roleplay": "Roleplay & Persona",
  "voyeur": "Exhibitionism & Gaze",
  "caretaking": "Caretaking & Regression"
};

// One word per item from the old numbers.
export function oldWord(n) {
  if (!n) return null;
  if (n.statusTag === 'Hard Limit') return 'Hard limit';
  if (!(n.score > 0)) return null;
  if (n.isPrimarilyFantasy || n.statusTag === 'Fantasy-Leaning') return 'Fantasy only';
  return n.score >= 65 ? 'Strong' : n.score >= 35 ? 'Some' : 'A little';
}
const oldSide = n => (String(n?.polarity).startsWith('Receive') ? 'receiving' : String(n?.polarity).startsWith('Give') ? 'giving' : 'both sides');
const ORDER = ['Strong', 'Some', 'A little', 'Fantasy only', 'Hard limit'];
const day = t => { const d = new Date(Number(t)); return Number.isFinite(d.getTime()) && t ? d.toLocaleDateString() : ''; };

function nodeList(nodes = {}) {
  const groups = ORDER.map(w => [w, Object.keys(OLD_LABELS).filter(k => oldWord(nodes[k]) === w)]).filter(([, ks]) => ks.length);
  if (!groups.length) return '<p class="text-sm text-zinc-300">Nothing was marked on this map.</p>';
  return groups.map(([w, ks]) => `<div><h4 class="text-sm font-semibold ${w === 'Hard limit' ? 'text-rose-200' : 'text-purple-200'}">${w}</h4>
    <ul class="mt-1 space-y-1">${ks.map(k => `<li class="text-sm text-zinc-100" data-old-node="${k}">${esc(OLD_LABELS[k])}${w === 'Hard limit' ? '' : ` <span class="text-zinc-400">· ${oldSide(nodes[k])}</span>`}</li>`).join('')}</ul></div>`).join('');
}
const box = inner => `<section class="glass-panel rounded-2xl border border-white/10 p-4 space-y-3">${inner}</section>`;

export const olderMapMethods = {
  vaultProfile() { return this.profile; },
  hasOlderData() { return Boolean(this.profile || this.journalEntries.length || this.snapshots.length || this.savedPartners.length); },

  openOlderMap(shared = false) {
    this.olderShared = shared;
    this.view = 'older';
    this.render();
    window.scrollTo(0, 0);
  },
  dismissSharedOld() {
    this.sharedOld = null;
    this.goHome();
  },

  async deleteOlderData() {
    const choice = await this.askInPage({
      title: 'Delete your older map?',
      text: 'Your first-version map, its saved dates, journal notes and saved partners are erased from this browser. Your current answers stay. This cannot be undone.',
      buttons: [{ id: 'cancel', label: 'Keep it', variant: 'teal' }, { id: 'delete', label: 'Delete it', variant: 'danger' }]
    });
    if (choice !== 'delete') return;
    this.profile = null; this.snapshots = []; this.journalEntries = []; this.savedPartners = [];
    if (this.betaHasData?.()) await this.persistVault(); else await this.wipeLocalVault();
    if (this.view === 'older') this.openBeta('data');
  },

  renderOlderMap() {
    const shared = this.olderShared && this.sharedOld;
    const head = (t, sub) => `<div class="space-y-1"><h2 class="text-2xl font-bold text-white">${t}</h2><p class="text-sm text-zinc-300">${sub}</p></div>`;
    let body;
    if (shared) {
      body = `${head('A map someone shared with you', 'Made with the first version of the app. Nothing from it is saved here. It is not consent to anything.')}
        ${this.limitsWithheldNotice(shared)}${box(nodeList(shared.nodes))}
        <button type="button" onclick="app.dismissSharedOld()" class="act-btn">Close it</button>`;
    } else {
      const parts = [];
      if (this.profile) parts.push(box(`<h3 class="text-base font-semibold text-white">Your map</h3>${nodeList(this.profile.nodes)}`));
      if (this.snapshots.length) parts.push(box(`<h3 class="text-base font-semibold text-white">Saved dates</h3>${this.snapshots.map(s => `<details data-old-date><summary class="cursor-pointer min-h-[44px] flex items-center text-sm text-zinc-100">${esc(s.label || 'Saved map')} <span class="text-zinc-400 ml-2">${day(s.timestamp)}</span></summary><div class="space-y-3 pb-2">${nodeList(s.nodes)}</div></details>`).join('')}`));
      if (this.journalEntries.length) parts.push(box(`<h3 class="text-base font-semibold text-white">Journal notes</h3>${this.journalEntries.map(e => `<div class="border-t border-white/10 pt-2" data-old-note><p class="text-xs text-zinc-400">${day(e.timestamp)} · ${esc(OLD_LABELS[e.nodeId] || 'General')}${e.partnerTag ? ` · ${esc(e.partnerTag)}` : ''}</p><p class="text-sm text-zinc-100 whitespace-pre-wrap break-words">${esc(e.note)}</p></div>`).join('')}`));
      if (this.savedPartners.length) parts.push(box(`<h3 class="text-base font-semibold text-white">Saved partners</h3>${this.savedPartners.map(p => { const m = p.nodes ? p : p.profile || {}; return `<details data-old-partner><summary class="cursor-pointer min-h-[44px] flex items-center text-sm text-zinc-100">${esc(p.name || 'Partner')}</summary><div class="space-y-3 pb-2">${this.limitsWithheldNotice(m)}${nodeList(m.nodes)}</div></details>`; }).join('')}`));
      body = `${head('Your older map', 'From the first version of the app. You can read it here. To change your answers, use your new map.')}
        ${parts.join('') || box('<p class="text-sm text-zinc-300">Nothing from the first version is saved here.</p>')}
        <div class="flex flex-wrap gap-2"><button type="button" onclick="app.openBeta('data')" class="act-btn">Back to your data</button>
        ${parts.length ? '<button type="button" onclick="app.deleteOlderData()" class="act-btn">Delete my older map</button>' : ''}</div>`;
    }
    return `<div class="flex-1 night px-4 py-6"><div class="max-w-2xl mx-auto space-y-4" data-older-map="${shared ? 'shared' : 'own'}">${body}</div></div>`;
  },

  limitsWithheldNotice(partner) {
    return partner?.limitsWithheld ? `
      <div role="note" class="limits-withheld p-3 rounded-xl border border-amber-400/40 bg-amber-500/[0.06] text-xs text-amber-100 leading-relaxed">
        <strong>Limits were not included.</strong> Some answers were left out of this link and may be hard limits. Ask before you play.
      </div>` : '';
  },

  // Share links are untrusted input: cap the length, require an object, clamp every number.
  decodeProfile(str) {
    try {
      const text = String(str || '');
      const clean = (text.includes('#synapse=') ? text.split('#synapse=')[1] : text).trim();
      if (!clean || clean.length > 4000) return null;
      const parsed = JSON.parse(atob(clean));
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      const pct = v => { const n = Number(v); return Number.isFinite(n) ? Math.round(Math.min(100, Math.max(0, n))) : 0; };
      const nodes = {
        core: {
          id: 'core',
          score: 100,
          receivingScore: 100,
          givingScore: 100,
          fantasyRatio: 0,
          isPrimarilyFantasy: false,
          polarity: 'Integrated Blueprint',
          statusTag: 'Active Hub'
        }
      };

      const allIds = Object.keys(OLD_LABELS);
      if (!allIds.some(k => Array.isArray(parsed[k]))) return null; // nothing we recognise
      allIds.forEach(k => {
        const arr = Array.isArray(parsed[k]) ? parsed[k] : null;
        if (!arr) {
          nodes[k] = {
            id: k,
            score: 0,
            receivingScore: 0,
            givingScore: 0,
            fantasyRatio: 0,
            isPrimarilyFantasy: false,
            polarity: 'Switch / Both',
            statusTag: 'Scoped / Hidden'
          };
          return;
        }
        const score = pct(arr[0]);
        const polCode = [0, 1, 2].includes(arr[2]) ? arr[2] : 2; // 0 receive · 1 give · 2 both
        const rec = arr[3] !== undefined ? pct(arr[3]) : (polCode === 1 ? Math.round(score * 0.2) : score);
        const give = arr[4] !== undefined ? pct(arr[4]) : (polCode === 0 ? Math.round(score * 0.2) : score);
        const fantasy = pct(arr[1]);
        const isLimit = arr[5] === 1;
        nodes[k] = {
          id: k,
          score,
          receivingScore: rec,
          givingScore: give,
          fantasyRatio: fantasy,
          isPrimarilyFantasy: fantasy >= 55,
          polarity: polCode === 0 ? 'Receive (Sub / Bottom)' : polCode === 1 ? 'Give (Dom / Top)' : 'Switch / Both',
          statusTag: isLimit ? 'Hard Limit' : score > 0 ? 'Embodied Reality' : 'Neutral / No Charge'
        };
      });

      return {
        nodes,
        name: 'Linked Partner',
        limitsWithheld: parsed._lim === 0,
        baselineSummary: {
          cognitiveRest: 'Shared Signature',
          sensoryFocus: 'Shared Signature',
          containmentNeed: 'Shared Signature',
          aftercareNeed: 'Mutual Grounding'
        }
      };
    } catch (e) {
      return null;
    }
  },
};
