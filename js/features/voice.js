// "Your voice": feedback, tool ideas and polls (0.13.0). Open to anyone, no account.
// Sends only what is typed in this form, after a screen that shows it word for word. Never reads the map,
// the answers, the private part or the vault. The vote code is random, made on the first vote, and never goes with a message.
import { esc, card } from '../beta/views/ui-kit.js';
import { APP_VERSION } from '../config.js';
import { rpc, connected, voiceVisible } from './voice-api.js';

const TOKEN_KEY = 'ks_vote_code';
export const TOPICS = { feedback: [['bug', 'Something broke'], ['confusing', 'Confusing'], ['love', 'I like this'], ['safety', 'A safety problem'], ['content', 'A text to fix'], ['other', 'Something else']], idea: [['tool', 'A new tool'], ['content', 'An article or a kink'], ['other', 'Something else']] };
const STATE = { open: '', planned: 'Planned', doing: 'Being made', done: 'Done' };
const words = e => (/too busy/.test(e.message) ? 'Many people are writing right now. Try again in a minute.' : /too fast/.test(e.message) ? 'That was very quick. Check your text, then send it again.' : /not open/.test(e.message) ? 'This vote is closed.' : 'It did not go through. Check your connection and try again. Your text is still here.');

let memoryCode = null;
function voteCode(make) {
  let c = memoryCode;
  try { c = localStorage.getItem(TOKEN_KEY) || c; } catch (_) { /* blocked */ }
  if (!c && make) { c = `${crypto.randomUUID()}`; try { localStorage.setItem(TOKEN_KEY, c); } catch (_) { /* kept for this visit only */ } }
  memoryCode = c;
  return c;
}

export const voiceMethods = {
  voiceVisible,
  voiceState() { return (this.voiceUi = this.voiceUi || { tab: 'feedback', step: 'write', topic: null, body: '', email: '', trap: '', openedAt: Date.now(), board: null, error: null, busy: false }); },

  voiceOpen(tab = 'feedback') {
    const u = this.voiceState();
    const was = this.voiceKind();
    u.drafts = { ...u.drafts, [was]: u.body };
    Object.assign(u, { tab, step: 'write', error: null, topic: null, openedAt: Date.now() });
    u.body = u.drafts[this.voiceKind()] || ''; // feedback and ideas keep their own unfinished text
    if (this.view === 'beta') this.betaGo('voice'); else this.openBeta('voice');
    if (tab !== 'feedback') this.voiceLoad();
  },
  voiceDraw() { if (this.betaRoute === 'voice') this.renderBeta(); },
  async voiceLoad() {
    const u = this.voiceState();
    const ask = () => rpc('voice_board', { p_token: voteCode(false) });
    // The database naps when nobody came for a while: the first try wakes it, the second gets the answer.
    try { u.board = await ask().catch(() => new Promise(r => setTimeout(r, 5000)).then(ask)); u.error = null; } catch (e) { u.error = 'Could not load this. Check your connection and try again.'; }
    this.voiceDraw();
  },
  voiceTopic(id) { this.voiceState().topic = id; this.voiceDraw(); },
  voiceCheck() {
    const u = this.voiceState();
    u.error = u.body.trim().length < 3 ? 'Write a few words first.' : u.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(u.email.trim()) ? 'That email address looks incomplete.' : null;
    if (!u.error) u.step = 'check';
    this.voiceDraw();
    if (!u.error) window.scrollTo(0, 0);
  },
  voiceBack() { this.voiceState().step = 'write'; this.voiceDraw(); },
  voiceKind() { return this.voiceState().tab === 'ideas' ? 'idea' : 'feedback'; },
  async voiceSend() {
    const u = this.voiceState();
    if (u.busy) return;
    u.busy = true; this.voiceDraw();
    try {
      await rpc('voice_send', { p_kind: this.voiceKind(), p_topic: u.topic || 'other', p_body: u.body.trim(), p_email: u.email.trim() || null, p_version: APP_VERSION, p_trap: u.trap, p_ms: Math.min(Date.now() - u.openedAt, 1e9) });
      Object.assign(u, { step: 'sent', body: '', drafts: {}, email: '', topic: null, error: null });
    } catch (e) { u.error = words(e); u.step = 'check'; }
    u.busy = false; this.voiceDraw();
  },
  async voiceVote(target, choice) {
    const u = this.voiceState();
    if (u.busy) return;
    u.busy = true;
    try { u.board = await rpc('voice_vote', { p_target: target, p_choice: choice, p_token: voteCode(true) }); u.error = null; } catch (e) { u.error = words(e); }
    u.busy = false; this.voiceDraw();
  },

  renderVoice() {
    const u = this.voiceState();
    const tab = (id, label) => `<button type="button" onclick="app.voiceOpen('${id}')" aria-pressed="${u.tab === id}" class="view-tab">${label}</button>`;
    const body = u.step === 'check' ? this.renderVoiceCheck() : u.step === 'sent' ? this.renderVoiceSent() : u.tab === 'ideas' ? this.renderVoiceIdeas() : u.tab === 'polls' ? this.renderVoicePolls() : this.renderVoiceForm();
    return `<div class="space-y-4" data-voice="${u.tab}">
      <div class="space-y-1"><h2 class="night-title text-3xl">Your voice</h2><p class="text-base text-zinc-300">Help shape the app. No account needed.</p></div>
      ${connected() ? '' : '<p class="text-sm text-amber-100 border border-amber-400/40 bg-amber-500/[0.08] rounded-xl p-3" data-voice-example>Preview with example content. This copy of the app is not connected: nothing you write here is sent. <a href="desk.html" class="underline">See the owner’s review desk</a></p>'}
      <div class="grid grid-cols-3 gap-2" role="group" aria-label="Choose">${tab('feedback', 'Feedback')}${tab('ideas', 'Ideas')}${tab('polls', 'Polls')}</div>
      ${u.error ? `<p role="alert" class="text-sm text-rose-200 border border-rose-400/50 bg-rose-500/10 rounded-xl p-3">${esc(u.error)}</p>` : ''}
      ${body}</div>`;
  },

  renderVoiceForm() {
    const u = this.voiceState(), idea = this.voiceKind() === 'idea';
    return card(`<div class="space-y-4">
      <p class="text-lg font-semibold text-white">${idea ? 'What is missing?' : 'What would you like to tell us?'}</p>
      <div class="flex flex-wrap gap-2" role="group" aria-label="About">${TOPICS[this.voiceKind()].map(([id, l]) => `<button type="button" onclick="app.voiceTopic('${id}')" aria-pressed="${u.topic === id}" class="answer-chip" style="--c:#c4b5fd">${l}</button>`).join('')}</div>
      ${u.topic === 'safety' ? '<div class="text-sm text-zinc-100 border border-rose-400/50 bg-rose-500/10 rounded-xl p-3 space-y-2"><p>This form is not read right away. If you or someone else needs help now, open Help.</p><button type="button" onclick="app.openHelp()" class="act-btn">Open Help</button></div>' : ''}
      <label class="block space-y-1.5"><span class="text-sm text-zinc-200">Your words</span>
        <textarea id="voiceBody" rows="5" maxlength="2000" oninput="app.voiceState().body = this.value" placeholder="${idea ? 'A tool, an article, a kink we forgot…' : 'What worked, what didn’t, what confused you…'}" class="voice-input">${esc(u.body)}</textarea></label>
      <p class="text-sm text-zinc-300">Leave out names and anything that points to a person.</p>
      <label class="block space-y-1.5"><span class="text-sm text-zinc-200">Email, only if you want an answer</span>
        <input id="voiceEmail" type="email" maxlength="200" autocomplete="off" value="${esc(u.email)}" oninput="app.voiceState().email = this.value" class="voice-input" /></label>
      <div class="voice-trap" aria-hidden="true"><label>Leave this empty <input type="text" tabindex="-1" autocomplete="off" oninput="app.voiceState().trap = this.value" /></label></div>
      <button type="button" onclick="app.voiceCheck()" class="moon-main w-full" id="voiceNext">Check before sending</button></div>`);
  },
  renderVoiceCheck() {
    const u = this.voiceState(), kind = this.voiceKind();
    const row = (k, v) => `<div><dt class="text-sm text-zinc-400">${k}</dt><dd class="text-base text-white whitespace-pre-wrap break-words">${esc(v)}</dd></div>`;
    return card(`<div class="space-y-4" data-voice-check>
      <p class="text-lg font-semibold text-white">This is all we get</p>
      <dl class="space-y-3 rounded-xl bg-black/50 border border-white/10 p-4">${row('Kind', kind === 'idea' ? 'Idea' : 'Feedback')}${row('About', TOPICS[kind].find(t => t[0] === u.topic)?.[1] || 'Something else')}${row('Your words', u.body.trim())}${row('Email', u.email.trim() || 'None')}${row('App version', APP_VERSION)}</dl>
      <p class="text-sm text-zinc-300">Nothing from your map, limits or notes goes with it. Only the person who runs this app reads it. It is stored in Canada, by our host Supabase, until we delete it. Like any website, the host sees technical data such as your IP address. <a href="privacy.html#feedback" class="underline">Privacy</a></p>
      <div class="flex gap-2.5"><button type="button" onclick="app.voiceBack()" class="moon-ghost">Change</button><button type="button" onclick="app.voiceSend()" class="moon-main flex-1" id="voiceSend" ${u.busy ? 'disabled' : ''}>${u.busy ? 'Sending…' : 'Yes, send it'}</button></div></div>`);
  },
  renderVoiceSent() {
    return card(`<div class="space-y-4 text-center" data-voice-sent><p class="night-title text-2xl">${connected() ? 'Thank you' : 'This is where it would say thank you'}</p>
      <p class="text-base text-zinc-200">${connected() ? 'It is in. Good ideas can end up on the Ideas page for a vote, rewritten without anything personal.' : 'This copy is not connected, so nothing was sent.'}</p>
      <button type="button" onclick="app.voiceOpen('polls')" class="moon-main w-full">See the polls</button></div>`);
  },
  renderVoiceIdeas() {
    const u = this.voiceState(), list = u.board?.ideas;
    const board = !list ? '<p class="text-sm text-zinc-300">Loading…</p>' : !list.length ? '' : card(`<p class="text-lg font-semibold text-white">Vote for what you want</p><ul class="mt-3 space-y-3">${list.map(i => `<li class="flex gap-3 items-start" data-idea>
      <button type="button" onclick="app.voiceVote('${esc(i.id)}','${i.mine ? 'none' : 'up'}')" aria-pressed="${Boolean(i.mine)}" ${i.state === 'done' ? 'disabled' : ''} class="voice-up" aria-label="${i.mine ? 'Take back your vote' : 'Vote for'}: ${esc(i.title)}"><span aria-hidden="true">▲</span>${Number(i.votes) || 0}</button>
      <div><p class="text-base text-white font-semibold">${esc(i.title)}</p>${i.detail ? `<p class="text-sm text-zinc-300">${esc(i.detail)}</p>` : ''}${STATE[i.state] ? `<p class="text-sm text-teal-200">${STATE[i.state]}</p>` : ''}</div></li>`).join('')}</ul>`);
    return board + this.renderVoiceForm();
  },
  renderVoicePolls() {
    const list = this.voiceState().board?.polls;
    if (!list) return '<p class="text-sm text-zinc-300">Loading…</p>';
    if (!list.length) return card('<p class="text-base text-zinc-200">No poll right now. Have an idea instead?</p>');
    return list.map(p => {
      const total = Object.values(p.results || {}).reduce((a, n) => a + Number(n), 0);
      return card(`<div class="space-y-3" data-poll="${p.state}"><p class="text-lg font-semibold text-white">${esc(p.question)}</p>
        <div class="space-y-2">${p.options.map(o => { const n = Number(p.results?.[o.id]) || 0; return `<button type="button" ${p.state === 'open' ? `onclick="app.voiceVote('${esc(p.id)}','${esc(o.id)}')"` : 'disabled'} aria-pressed="${p.mine === o.id}" class="poll-opt" style="--w:${p.results && total ? Math.round((n / total) * 100) : 0}%"><span>${p.mine === o.id ? '✓ ' : ''}${esc(o.label)}</span>${p.results ? `<span>${n}</span>` : ''}</button>`; }).join('')}</div>
        <p class="text-sm text-zinc-300">${p.state === 'closed' ? 'Closed.' : p.mine ? `You can change your vote. <button type="button" class="underline" onclick="app.voiceVote('${esc(p.id)}','none')">Take it back</button>` : 'Results show after you vote.'}</p></div>`);
    }).join('') + '<p class="text-sm text-zinc-400">One vote per browser. Votes are kept with a random code, not your name, and never next to a message.</p>';
  }
};
