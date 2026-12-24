// Home (0.11.0): six moons around a living brain, the guide, the six space pages, and the moon menu.
import { esc } from './ui-kit.js';
import { SPACES, spaceById, spaceOfTool, SPACE_OF_ROUTE, SPACE_OF_PHASE } from '../../data/spaces-v1.js';
import { toolById } from '../toolkit/registry.js';
import { mountBrain, toggleBrain, brainPaused } from '../brain-gl.js';

// Lit part softly shaded, dark part only a hairline. The gradient id is shared: every moon looks the same.
export const moonSvg = (s, cls = '') => `<svg aria-hidden="true" viewBox="0 0 64 64" class="moon ${cls}"><defs><radialGradient id="moonLight" gradientUnits="userSpaceOnUse" cx="24" cy="20" r="46"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ece4fb"/><stop offset="1" stop-color="#a99bd0"/></radialGradient></defs><circle cx="32" cy="32" r="29" class="moon-dark"/><path d="${s.moon}" fill="url(#moonLight)"/></svg>`;

// Guide: the brain first, then each moon, then where help is.
const GUIDE = [
  { title: 'This is you', text: 'Your synapses, firing. They start white. Each answer adds colour to its own part. Turn it with your finger.' },
  ...SPACES.map(s => ({ space: s.id, title: s.name, text: `${s.guide} ${s.flow}` })),
  { title: 'Always in reach', text: 'Hide covers the screen at once. Help has emergency steps and people to call. What you write stays in this browser.' }
];

export const betaHomeView = {
  renderBetaHome() {
    const g = this.homeGuide;
    const step = Number.isInteger(g) ? GUIDE[g] : null;
    const n = SPACES.length;
    const moons = SPACES.map((s, i) => {
      const a = ((i / n) * 360 - 90) * Math.PI / 180;
      const state = !step ? '' : step.space === s.id ? 'is-on' : 'is-off';
      return `<button type="button" onclick="app.spaceOpen('${s.id}')" data-space="${s.id}" class="moon-btn ${Math.sin(a) < 0 ? 'is-top' : ''} ${state}" style="left:${(50 + 36 * Math.cos(a)).toFixed(2)}%;top:${(50 + 36 * 100 / 112 * Math.sin(a)).toFixed(2)}%">
        ${moonSvg(s)}<span class="moon-name">${esc(s.name)}</span><span class="moon-hint">${esc(s.hint)}</span></button>`;
    }).join('');
    const has = this.hasMapAnswers() || Boolean(this.betaDemo);
    const main = this.nego ? ['Continue negotiating', "app.betaGo('negotiate')"] : has ? ['See my map', "app.betaGo('map')"] : ['Start with 5 minutes', "app.betaGo('snapshot')"];
    const pause = '<button type="button" onclick="app.homeBrainToggle()" id="brainPause" class="moon-link" aria-pressed="false">Pause</button>';
    const panel = step
      ? `<div class="home-panel" data-guide-step="${g}" role="region" aria-label="Guide" aria-live="polite">
          <h2 class="night-title text-2xl">${esc(step.title)}</h2>
          <p class="text-base leading-relaxed">${esc(step.text)}</p>
          <div class="flex gap-2.5 pt-1">
            <button type="button" onclick="app.homeGuideGo(${g + 1})" class="moon-main flex-1" id="guideNext">${g + 1 < GUIDE.length ? 'Next' : 'Done'}</button>
            ${step.space ? `<button type="button" onclick="app.homeGuide = null; app.spaceOpen('${step.space}')" class="moon-ghost flex-1">Open it</button>` : ''}
          </div>
          <div class="flex justify-between text-sm"><button type="button" onclick="app.homeGuideGo(${g - 1})" class="moon-link ${g ? '' : 'invisible'}">Back</button><button type="button" onclick="app.homeGuideGo(null)" class="moon-link">Close the guide</button></div>
        </div>`
      : `<div class="home-panel">
          <button type="button" onclick="${main[1]}" class="moon-main w-full" data-home-main>${main[0]}</button>
          <button type="button" onclick="app.homeGuideGo(0)" class="moon-ghost w-full" data-home-guide>Show me around</button>
          <div class="flex justify-center gap-5 text-sm"><button type="button" onclick="app.journeyOpen(null)" class="moon-link">Examples</button><button type="button" onclick="app.betaGo('data')" class="moon-link">Your data</button>${pause}</div>
          ${this.voiceVisible() ? '<button type="button" onclick="app.voiceOpen()" class="moon-link text-sm" data-open-voice>Feedback, ideas, polls</button>' : ''}
        </div>`;
    return `<div class="home">
      <h1 class="sr-only">Home: six spaces around your map</h1>
      <div class="moon-stage">
        <svg aria-hidden="true" viewBox="0 0 100 112" class="moon-orbit"><circle cx="50" cy="56" r="36"/><g class="orbit-light"><path d="M50 20A36 36 0 0 0 38.9 21.76" class="orbit-tail"/><circle cx="50" cy="20" r=".9"/></g></svg>
        <div id="homeBrain" class="home-brain" role="img" aria-label="${has ? 'Synapses firing in the shape of a brain, coloured by your own answers' : 'White synapses firing in the shape of a brain. They take colour as you answer.'}"><img src="assets/logo.png" alt="" /></div>
        ${moons}
      </div>
      ${panel}
    </div>`;
  },

  afterHomeRender() {
    const host = document.getElementById('homeBrain');
    if (!host || !this.betaContent) return;
    const ok = mountBrain(host, this.betaContent, this.beta); // reads this.beta only, never private limits
    document.querySelector('.moon-stage')?.classList.toggle('is-still', brainPaused());
    const b = document.getElementById('brainPause');
    if (b) { b.hidden = !ok; b.textContent = brainPaused() ? 'Move' : 'Pause'; b.setAttribute('aria-pressed', String(brainPaused())); }
  },
  homeBrainToggle() {
    const p = toggleBrain();
    document.querySelector('.moon-stage')?.classList.toggle('is-still', p);
    const b = document.getElementById('brainPause');
    if (b) { b.textContent = p ? 'Move' : 'Pause'; b.setAttribute('aria-pressed', String(p)); }
  },

  homeGuideGo(i) {
    this.homeGuide = i === null || i < 0 || i >= GUIDE.length ? null : i;
    if (this.view !== 'beta' || this.betaRoute !== 'home') { this.betaGo('home'); return; }
    this.renderBeta();
    if (this.homeGuide !== null) document.getElementById('guideNext')?.focus({ preventScroll: true });
    document.querySelector('.home-panel')?.scrollIntoView({ block: 'nearest' });
  },

  // ---- Space pages ---------------------------------------------------------
  spaceOpen(id) {
    this.betaSpace = spaceById[id] ? id : 'map';
    this.homeGuide = null;
    this.betaGo('space');
  },
  betaCurrentSpace() {
    if (this.betaRoute === 'space') return this.betaSpace;
    if (this.betaRoute === 'toolkit') return spaceOfTool(this.tkUi?.tool);
    if (this.betaRoute === 'map' && this.betaMap.mode === 'reference') return 'learn';
    return SPACE_OF_ROUTE[this.betaRoute] || null;
  },
  spaceOfPhase(phase) { return SPACE_OF_PHASE[phase] || 'play'; },

  renderBetaSpace() {
    const s = spaceById[this.betaSpace] || SPACES[0];
    const next = SPACES[(SPACES.indexOf(s) + 1) % SPACES.length];
    const tk = this.tk();
    const used = id => { const t = toolById[id]; return t.kind === 'card' ? Boolean(tk.cards[id]) : t.kind === 'log' ? (tk.logs[id] || []).length > 0 : id === 'TL_BODYMAP' ? Object.keys(tk.bodyMap.zones).length > 0 : false; };
    let items = s.items.map(x => typeof x === 'string'
      ? { label: toolById[x].title, blurb: toolById[x].blurb, icon: toolById[x].icon, act: `app.tkOpen('${x}')`, tool: x, used: used(x) }
      : { label: x[0], blurb: x[1], icon: x[2], act: x[3] });
    if (s.id === 'map' && (this.hasMapAnswers() || this.betaDemo)) items = [{ label: 'See my map', blurb: 'Eight ways to look at your answers.', icon: '☾', act: "app.betaGo('map')" }, ...items];
    const row = (x, i) => `<button type="button" onclick="${x.act}" ${x.tool ? `data-tool="${x.tool}"` : ''} class="space-row ${i === 0 ? 'is-first' : ''} ${x.tool === 'TL_EMERGENCY' ? 'is-alert' : ''}">
      <span aria-hidden="true" class="space-icon">${esc(x.icon)}</span>
      <span class="min-w-0"><span class="block text-base font-semibold text-white">${esc(x.label)}${x.used ? ' <span class="text-xs font-normal text-teal-200">in use</span>' : ''}</span>
        <span class="block text-sm text-zinc-300 leading-snug">${esc(x.blurb)}</span></span></button>`;
    return `<div class="space-y-5" data-space-page="${s.id}">
      <div class="space-head">${moonSvg(s, 'moon-big')}<div><p class="text-sm text-purple-200">${esc(s.name)}</p><h2 class="night-title text-3xl">${esc(s.title)}</h2></div></div>
      <div class="space-y-2.5">${items.map(row).join('')}</div>
      <button type="button" onclick="app.spaceOpen('${next.id}')" class="space-next">${moonSvg(next)}<span><span class="block text-sm text-zinc-300">${esc(s.flow)}</span><span class="block text-base font-semibold text-white">Next: ${esc(next.name)}</span></span></button>
    </div>`;
  },

  // The menu on every page except home: home + the six moons.
  renderBetaNav() {
    if (this.betaRoute === 'home') return '';
    const here = this.betaCurrentSpace();
    return `<nav aria-label="Sections" class="moon-nav">
      <button type="button" onclick="app.betaGo('home')"><svg aria-hidden="true" viewBox="0 0 64 64" class="moon"><path d="M12 30L32 12L52 30V52H38V38H26V52H12Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg><span>Home</span></button>
      ${SPACES.map(s => `<button type="button" onclick="app.spaceOpen('${s.id}')" aria-current="${here === s.id ? 'page' : 'false'}" aria-label="${esc(s.name)}">${moonSvg(s)}<span>${esc(s.nav)}</span></button>`).join('')}
    </nav>`;
  }
};
