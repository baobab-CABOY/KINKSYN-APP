// Landing page HTML.

export const landingView = {
  renderLandingView() {
    const hasVault = this.vaultStatus === 'locked' || (this.vaultStatus === 'unlocked' && this.profile);
    return `
      <div class="flex-1 bg-grid-pattern flex flex-col items-center justify-center px-4 py-8 sm:py-12">
        <div class="max-w-3xl w-full text-center space-y-6 animate-enter">
          <img src="assets/logo.png" alt="Kinky Synapses logo" class="mx-auto w-36 h-36 sm:w-44 sm:h-44 animate-pulse-glow drop-shadow-[0_0_28px_rgba(168,85,247,0.45)]" />

          <div class="space-y-3">
            <p class="text-sm font-semibold text-zinc-200">Kinky Synapses</p>
            <h1 class="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
              Map your <span class="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-purple-400 to-rose-400">kinks</span>.
            </h1>
            <p class="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
              See what you're into, what you're curious about and where your limits are. Private, at your own pace.
            </p>
          </div>

          ${this.renderBackupNudge()}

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

          <!-- Beta entry (separate model: no scores, no matching) -->
          <button type="button" onclick="app.openBeta('home')" class="w-full text-left glass-panel rounded-2xl p-4 sm:p-5 border border-indigo-400/40 hover:border-indigo-300/80 bg-indigo-500/[0.06] hover:bg-indigo-500/[0.12] transition space-y-1.5 shadow-lg">
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/40 text-indigo-200">New · Beta</span>
              <span class="font-mono text-[11px] text-zinc-400">18+ · private · no scores</span>
            </div>
            <div class="text-base sm:text-lg font-semibold text-white flex items-center justify-between"><span>Your kink map</span><span class="text-indigo-300">→</span></div>
            <p class="text-xs text-zinc-400 leading-relaxed">Yes, maybe or no for 36 kinks and 122 acts. See it as a brain map, wheel, radar or checklist.</p>
          </button>

          <div class="flex flex-wrap items-center justify-center gap-2 -mt-2 text-xs">
            <span class="text-zinc-500">Try a demo:</span>
            <button type="button" onclick="app.betaOpenDemo('sub')" class="px-3 py-1.5 rounded-lg border border-white/10 hover:border-indigo-300/60 text-zinc-200 font-mono">Sub</button>
            <button type="button" onclick="app.betaOpenDemo('dom')" class="px-3 py-1.5 rounded-lg border border-white/10 hover:border-indigo-300/60 text-zinc-200 font-mono">Dom</button>
            <button type="button" onclick="app.betaOpenDemo('switch')" class="px-3 py-1.5 rounded-lg border border-white/10 hover:border-indigo-300/60 text-zinc-200 font-mono">Switch</button>
          </div>

          <!-- Two Questionnaire Choices Side-by-Side -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left pt-1">
            <button type="button" onclick="app.startQuiz('quick')" class="group glass-panel rounded-2xl p-4 sm:p-5 border border-teal-500/30 hover:border-teal-400/70 bg-teal-500/[0.04] hover:bg-teal-500/[0.09] transition text-left space-y-2 shadow-lg">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-teal-500/15 border border-teal-500/30 text-teal-300">Classic · Short</span>
                <span class="font-mono text-[11px] text-zinc-400">10 scenarios · 2 min</span>
              </div>
              <div class="text-base sm:text-lg font-semibold text-white group-hover:text-teal-200 transition flex items-center justify-between">
                <span>Quick Pulse</span>
                <span class="text-teal-400">→</span>
              </div>
              <p class="text-xs text-zinc-400 leading-relaxed">
                A fast read on what drives your desire.
              </p>
            </button>

            <button type="button" onclick="app.startQuiz('full')" class="group glass-panel rounded-2xl p-4 sm:p-5 border border-purple-500/35 hover:border-purple-400/75 bg-purple-500/[0.05] hover:bg-purple-500/[0.11] transition text-left space-y-2 shadow-[0_0_28px_rgba(168,85,247,0.16)]">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-purple-500/20 border border-purple-500/35 text-purple-200">Classic · Full</span>
                <span class="font-mono text-[11px] text-zinc-400">24 scenarios · 10 min</span>
              </div>
              <div class="text-base sm:text-lg font-semibold text-white group-hover:text-purple-200 transition flex items-center justify-between">
                <span>Full Deep Dive</span>
                <span class="text-purple-400">→</span>
              </div>
              <p class="text-xs text-zinc-400 leading-relaxed">
                The full picture, in four short chapters.
              </p>
            </button>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            ${hasVault ? `
              <button type="button" onclick="${this.vaultStatus === 'locked' ? 'app.openVaultModal()' : 'app.view = \'graph\'; app.render()'}" class="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-mono text-xs font-medium shadow-[0_0_24px_rgba(45,212,191,0.3)] transition">
                ${this.vaultStatus === 'locked' ? 'Unlock Saved Vault' : 'Open Saved Living Map'}
              </button>
            ` : ''}
            <button type="button" onclick="app.loadDemoProfile()" class="px-5 py-2.5 rounded-xl glass-panel hover:bg-white/[0.06] border border-white/10 text-zinc-200 font-mono text-xs transition">
              Classic demo
            </button>
          </div>

          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 text-left">
            <div class="glass-panel rounded-xl p-4 border border-white/[0.07]">
              <div class="text-sm font-semibold text-teal-300 mb-1">Know what you like</div>
              <div class="text-xs text-zinc-400 leading-relaxed">Yes, maybe, fantasy or no — for each kink. No scores.</div>
            </div>
            <div class="glass-panel rounded-xl p-4 border border-white/[0.07]">
              <div class="text-sm font-semibold text-purple-300 mb-1">Find your role</div>
              <div class="text-xs text-zinc-400 leading-relaxed">Dom, sub or switch. Giving, receiving or watching.</div>
            </div>
            <div class="glass-panel rounded-xl p-4 border border-white/[0.07]">
              <div class="text-sm font-semibold text-rose-300 mb-1">Keep limits private</div>
              <div class="text-xs text-zinc-400 leading-relaxed">Nothing is sent anywhere. If you share, you choose whether your limits go with it.</div>
            </div>
            <div class="glass-panel rounded-xl p-4 border border-white/[0.07]">
              <div class="text-sm font-semibold text-amber-300 mb-1">Talk with a partner</div>
              <div class="text-xs text-zinc-400 leading-relaxed">Share what you choose and plan scenes together.</div>
            </div>
          </div>

          <div class="pt-1">
            <button type="button" onclick="app.openEthicsModal()" class="text-xs font-mono text-zinc-500 hover:text-teal-300 transition underline underline-offset-4">
              Our charter: consent, safety, care →
            </button>
            <p class="mt-3 text-xs text-zinc-400"><a class="underline" href="privacy.html">Privacy</a> · <a class="underline" href="terms.html">Terms</a> · © 2026 Kinky Synapses. All rights reserved.</p>
          </div>
        </div>
      </div>
    `;
  },
};
