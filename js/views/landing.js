// Landing page HTML: one path (short or longer questionnaire), demos, nothing else (0.10.0).
import { DEMO_KINDS } from '../beta/demo-profiles.js';

const start = (route, title, meta, sub, tone) => `
  <button type="button" onclick="app.openBeta('${route}')" class="start-card" style="--c:${tone}">
    <span class="flex items-baseline justify-between gap-3"><span class="text-lg font-semibold text-white">${title}</span><span class="text-xs text-zinc-300 shrink-0">${meta}</span></span>
    <span class="block text-sm text-zinc-300 mt-1">${sub}</span>
  </button>`;

export const landingView = {
  renderLandingView() {
    const locked = this.vaultStatus === 'locked';
    const has = locked || this.hasMapAnswers();
    return `
      <div class="flex-1 night flex flex-col items-center justify-center px-4 py-8 sm:py-12">
        <div class="max-w-xl w-full text-center space-y-7 animate-enter">
          <div class="space-y-4">
            <img src="assets/logo.png" alt="Kinky Synapses logo" class="mx-auto w-28 h-28 sm:w-36 sm:h-36 drop-shadow-[0_0_28px_rgba(168,85,247,0.45)]" />
            <h1 class="night-title text-4xl sm:text-5xl leading-tight">From first spark<br>to <span class="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-purple-400 to-rose-400">aftercare</span></h1>
            <p class="text-lg text-zinc-300">The kink toolkit: map it, talk about it, play, land softly.</p>
          </div>
          ${this.sharedPartnerPending ? `
          <div role="status" class="text-left glass-panel rounded-2xl p-4 border border-amber-400/40 bg-amber-500/[0.06] space-y-2">
            <div class="text-sm font-semibold text-amber-100">A shared partner map was opened</div>
            <p class="text-xs text-zinc-300 leading-relaxed">It is not saved and it is not your profile. Take a quiz to compare it with your own map (it becomes the partner overlay), or just preview it.</p>
            ${this.limitsWithheldNotice(this.sharedPartnerPending)}
            <div class="flex flex-wrap gap-2">
              <button type="button" onclick="app.startQuiz('quick')" class="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-mono">Take the quiz to compare</button>
              <button type="button" onclick="app.previewSharedPartner()" class="px-3 py-2 rounded-xl border border-white/15 hover:bg-white/10 text-zinc-100 text-xs font-mono">Preview their map</button>
              <button type="button" onclick="app.dismissSharedPartner()" class="px-3 py-2 rounded-xl border border-white/10 text-zinc-400 hover:text-white text-xs font-mono">Dismiss</button>
            </div>
          </div>` : ''}

          ${has ? `<button type="button" onclick="app.openBeta('home')" class="moon-main w-full" data-continue>${locked ? 'Unlock my map' : 'Continue'}</button>` : ''}

          <div class="space-y-3 text-left">
            <h2 class="text-center text-base text-white">${has ? 'Your kink map' : 'Start with your kink map'}</h2>
            ${start('snapshot', 'Short questionnaire', '5 min', 'A first map, in 9 quick steps.', '#2dd4bf')}
            ${start('deep', 'Longer questionnaire', '20 min', 'Kink by kink. Skip anything, stop any time.', '#a855f7')}
          </div>

          <div class="space-y-3">
            <h2 class="text-base text-white">Or look at a demo</h2>
            <div class="grid grid-cols-3 gap-2">${DEMO_KINDS.map(k => `<button type="button" onclick="app.betaOpenDemo('${k.id}')" class="min-h-[48px] rounded-xl border border-white/15 hover:border-purple-300/60 bg-black/40 text-sm text-white">${k.label}</button>`).join('')}</div>
          </div>

          ${has ? '' : `<button type="button" onclick="app.openBeta('home')" class="moon-link text-base" data-look-inside>Skip to the toolkit</button>`}

          <p class="text-xs text-zinc-200"><button type="button" onclick="app.openEthicsModal()" class="underline min-h-[44px] px-1">Our charter</button> · <a class="underline" href="privacy.html">Privacy</a> · <a class="underline" href="terms.html">Terms</a><br>© 2026 Kinky Synapses. All rights reserved.</p>
        </div>
      </div>
    `;
  },
};
