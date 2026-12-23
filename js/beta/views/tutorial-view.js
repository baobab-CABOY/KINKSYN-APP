// Tutorial (route `tutorial`, 0.9.0): 16 chapters with "try it" buttons and fictional examples.
// Progress (chapter ids done) is non-sensitive and lives in beta.tutorial; while an example is loaded it is
// written to the stashed real profile so it survives "Exit example".
import { esc, card, button, sectionTitle } from './ui-kit.js';
import { TUTORIAL } from '../../data/tutorial-v1.js';
import { journeyById, stepAction } from '../journeys.js';

export const betaTutorialView = {
  tutorialBeta() { return this.betaDemo ? this.betaDemo.stash.beta : this.beta; },
  tutorialDone() { return new Set((this.tutorialBeta().tutorial?.done || []).filter(id => TUTORIAL.some(c => c.id === id))); },

  renderBetaTutorial() {
    if (!this.tutorialUi) this.tutorialUi = { chapter: null };
    const i = this.tutorialUi.chapter;
    return i === null || !TUTORIAL[i] ? this.renderTutorialIndex() : this.renderTutorialChapter(i);
  },

  renderTutorialIndex() {
    const done = this.tutorialDone();
    return `${sectionTitle('Tutorial', 'Learn the whole app in 16 short chapters', `About ${TUTORIAL.reduce((n, c) => n + c.minutes, 0)} minutes. Every chapter has buttons to try the real thing, and most have a fictional example to look at.`)}
      ${card(`<div class="flex flex-wrap items-center gap-2"><span class="text-xs text-zinc-300 flex-1">${done.size} of ${TUTORIAL.length} chapters done</span>
        ${button(done.size ? 'Continue' : 'Start the tutorial', `app.tutorialGo(${Math.max(0, TUTORIAL.findIndex(c => !done.has(c.id)))})`, 'teal')}
        ${done.size ? button('Reset progress', 'app.tutorialReset()', 'ghost') : ''}</div>`)}
      <ol class="space-y-1.5" data-tutorial-count="${TUTORIAL.length}">${TUTORIAL.map((c, i) => `<li><button type="button" onclick="app.tutorialGo(${i})" data-tutorial-ch="${c.id}" class="w-full text-left flex items-center gap-3 p-2.5 rounded-xl border ${done.has(c.id) ? 'border-teal-400/40 bg-teal-500/[0.06]' : 'border-white/10 bg-black/40'} min-h-[48px]">
        <span class="shrink-0 w-7 h-7 rounded-full ${done.has(c.id) ? 'bg-teal-500/30 text-teal-100' : 'bg-white/[0.06] text-zinc-300'} font-mono text-xs flex items-center justify-center">${done.has(c.id) ? '✓' : i + 1}</span>
        <span class="flex-1 text-sm text-zinc-100">${esc(c.title)}</span><span class="font-mono text-[10px] text-zinc-500">${c.minutes} min</span></button></li>`).join('')}</ol>`;
  },

  renderTutorialChapter(i) {
    const c = TUTORIAL[i];
    const done = this.tutorialDone().has(c.id);
    const ex = c.example ? journeyById[c.example[0]] : null;
    const exStep = ex ? ex.story[c.example[1]] : null;
    return `<div class="space-y-4" data-tutorial-chapter="${c.id}">
      <div class="flex flex-wrap items-center gap-2">${button('← All chapters', 'app.tutorialGo(null)', 'ghost')}<span class="font-mono text-[11px] text-teal-300">Chapter ${i + 1} of ${TUTORIAL.length} · ${c.minutes} min</span></div>
      <div class="h-1.5 rounded-full bg-white/10 overflow-hidden" aria-hidden="true"><div class="h-full bg-teal-400" style="width:${Math.round(((i + 1) / TUTORIAL.length) * 100)}%"></div></div>
      ${sectionTitle('', c.title, '')}
      ${card(`<div class="space-y-2">${c.body.map(p => `<p class="text-sm text-zinc-200 leading-relaxed">${esc(p)}</p>`).join('')}</div>`)}
      ${card(`<div class="space-y-2"><h3 class="text-sm font-semibold text-white">Try it</h3><div class="flex flex-wrap gap-2">${c.try.map(([label, act]) => button(label, act, 'ghost')).join('')}</div>
        ${ex && exStep ? `<div class="pt-2 border-t border-white/10 text-[12px] text-zinc-300"><span class="text-amber-200">Example (fictional):</span> ${esc(ex.name)} — ${esc(exStep.text)}
          <div class="mt-1.5">${button(`See ${ex.name}'s version →`, stepAction(exStep.go, ex.id), 'ghost')}</div></div>` : ''}</div>`)}
      <div class="flex flex-wrap gap-2">
        ${i > 0 ? button('← Previous', `app.tutorialGo(${i - 1})`, 'ghost') : ''}
        ${button(done ? 'Done ✓ — next' : 'Mark done & next', `app.tutorialDoneNext(${i})`, 'teal')}
      </div>
    </div>`;
  },

  renderTutorialNudge() {
    const done = this.tutorialDone();
    if (done.size >= TUTORIAL.length) return '';
    return `<div class="glass-panel rounded-2xl border border-teal-400/30 p-3 flex flex-wrap items-center gap-2" data-tutorial-nudge>
      <span class="text-xs text-zinc-200 flex-1 min-w-[180px]">${done.size ? `Tutorial: ${done.size} of ${TUTORIAL.length} chapters done.` : 'New here? A 16-chapter tutorial walks you through everything, with fictional examples.'}</span>
      ${button(done.size ? 'Continue tutorial' : 'Start tutorial', `app.tutorialGo(${Math.max(0, TUTORIAL.findIndex(c => !done.has(c.id)))})`, 'teal')}
    </div>`;
  },

  tutorialGo(i) {
    if (!this.tutorialUi) this.tutorialUi = { chapter: null };
    this.tutorialUi.chapter = i === null || i === undefined ? null : Math.max(0, Math.min(TUTORIAL.length - 1, i));
    this.betaGo('tutorial');
  },
  tutorialDoneNext(i) {
    const b = this.tutorialBeta();
    const done = new Set(b.tutorial?.done || []);
    done.add(TUTORIAL[i].id);
    b.tutorial = { done: [...done], updated_at: new Date().toISOString() };
    this.betaSave(); // non-sensitive progress; in an example, the stash (real profile) is what gets written
    this.tutorialGo(i + 1 < TUTORIAL.length ? i + 1 : null);
  },
  tutorialReset() {
    this.tutorialBeta().tutorial = { done: [], updated_at: new Date().toISOString() };
    this.betaSave();
    this.renderBeta();
  }
};
