// Start page (0.13.0): a demo to look at, or your own map. Nothing else.
import { DEMO_KINDS } from '../beta/demo-profiles.js';
import { esc } from '../beta/views/ui-kit.js';

const start = (route, title, meta, sub, tone) => `
  <button type="button" onclick="app.openBeta('${route}')" class="start-card" style="--c:${tone}">
    <span class="flex items-baseline justify-between gap-3"><span class="text-lg font-semibold text-white">${title}</span><span class="text-sm text-zinc-300 shrink-0">${meta}</span></span>
    <span class="block text-sm text-zinc-300 mt-1">${sub}</span>
  </button>`;
const DEMO_LINE = { sub: 'gives control', dom: 'takes the lead', switch: 'enjoys both' };

export const landingView = {
  renderLandingView() {
    const locked = this.vaultStatus === 'locked';
    const has = locked || this.hasMapAnswers();
    return `
      <div class="flex-1 night flex flex-col items-center justify-center px-4 py-8 sm:py-12">
        <div class="max-w-xl w-full text-center space-y-8 animate-enter">
          <div class="space-y-4">
            <img src="assets/logo.png" alt="Kinky Synapses logo" class="mx-auto w-28 h-28 sm:w-36 sm:h-36 drop-shadow-[0_0_28px_rgba(168,85,247,0.45)]" />
            <h1 class="night-title text-4xl sm:text-5xl leading-tight">From first spark<br>to <span class="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-purple-400 to-rose-400">aftercare</span></h1>
            <p class="text-lg text-zinc-300">The kink toolkit: map, negotiate, play, land softly.</p>
          </div>

          ${has ? `<button type="button" onclick="app.openBeta('home')" class="moon-main w-full" data-continue>${locked ? 'Unlock my map' : 'Continue'}</button>` : ''}

          <section class="space-y-3" aria-labelledby="demoTitle">
            <div><h2 id="demoTitle" class="text-lg font-semibold text-white">See it in action</h2>
            <p class="text-sm text-zinc-300">Pick a made-up person. A short tour shows you around.</p></div>
            <div class="grid grid-cols-3 gap-2">${DEMO_KINDS.map(k => `<button type="button" onclick="app.demoStart('${k.id}')" data-demo="${k.id}" class="demo-card">
              <span class="block text-lg font-semibold text-white">${esc(k.label)}</span><span class="block text-sm text-zinc-300 leading-snug">${DEMO_LINE[k.id]}</span></button>`).join('')}</div>
          </section>

          <section class="space-y-3 text-left" aria-labelledby="ownTitle">
            <h2 id="ownTitle" class="text-center text-lg font-semibold text-white">${has ? 'Your own map' : 'Or make your own map'}</h2>
            ${start('snapshot', 'Short questionnaire', '5 min', 'A first map, in 9 quick steps.', '#2dd4bf')}
            ${start('deep', 'Longer questionnaire', '20 min', 'Kink by kink. Skip anything, stop any time.', '#a855f7')}
          </section>

          ${has ? '' : `<button type="button" onclick="app.openBeta('home')" class="moon-link text-base" data-look-inside>Skip to the toolkit</button>`}

          <p class="text-sm text-zinc-300"><button type="button" onclick="app.openEthicsModal()" class="underline min-h-[44px] px-1">Our charter</button> · <a class="underline" href="privacy.html">Privacy</a> · <a class="underline" href="terms.html">Terms</a><br>© 2026 Kinky Synapses. All rights reserved.</p>
        </div>
      </div>
    `;
  },
};
