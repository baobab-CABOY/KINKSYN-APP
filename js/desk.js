// Review desk (owner only): read messages, turn them into public ideas, run polls. The database checks who you are:
// this page shows nothing to anyone else. The session lives in this tab only.
import { escapeHtml as esc } from './core/utils.js';
import { rpc, askForLink, connected } from './features/voice-api.js';

const KEY = 'ks_desk';
const ui = { tab: 'messages', filter: 'open', data: null, edit: null, msg: '', del: null };
let session = null;
const root = document.getElementById('desk');
const TOPIC = { bug: 'Broken', confusing: 'Confusing', love: 'Likes it', safety: 'SAFETY', tool: 'New tool', content: 'Content', other: 'Other' };
const STATUS = { new: 'New', read: 'Read', doing: 'To do', done: 'Done' };
const IDEA = { open: 'Open', planned: 'Planned', doing: 'Being made', done: 'Done' };
const btn = (label, act, main = false, extra = '') => `<button type="button" data-act="${esc(act)}" class="${main ? 'moon-main' : 'act-btn'}" ${extra}>${label}</button>`;
const chips = (map, on, act) => `<div class="flex flex-wrap gap-2">${Object.entries(map).map(([k, l]) => `<button type="button" data-act="${act}:${k}" aria-pressed="${on === k}" class="answer-chip" style="--c:#c4b5fd">${l}</button>`).join('')}</div>`;
const box = inner => `<section class="glass-panel rounded-2xl p-4 space-y-3">${inner}</section>`;

function readSession() {
  const h = new URLSearchParams(location.hash.slice(1));
  const t = h.get('access_token');
  if (location.hash) history.replaceState(null, '', location.pathname);
  try { if (t) sessionStorage.setItem(KEY, t); session = t || sessionStorage.getItem(KEY); } catch (_) { session = t; }
}
function signOut(msg = '') { session = null; try { sessionStorage.removeItem(KEY); } catch (_) { /* ignore */ } ui.data = null; ui.msg = msg; draw(); }

async function load() {
  try { ui.data = await rpc('desk_all', {}, session); draw(); } catch (e) {
    if ([401, 403].includes(e.status)) signOut('Your sign-in has ended, or this account is not the owner. Ask for a new link.');
    else { ui.msg = 'Could not load. Check your connection.'; draw(); }
  }
}
async function call(name, args) {
  try { await rpc(name, args, session); ui.msg = ''; } catch (e) { ui.msg = [401, 403].includes(e.status) ? 'Your sign-in has ended. Sign in again.' : 'That did not save. Try again.'; draw(); return false; }
  await load(); return true;
}

function messages() {
  const keep = m => (ui.filter === 'open' ? m.status !== 'done' : m.status === 'done');
  const list = ui.data.messages.filter(keep).sort((a, b) => (b.topic === 'safety') - (a.topic === 'safety'));
  return `${chips({ open: 'To read', done: 'Done' }, ui.filter, 'filter')}${list.map(m => box(`
    <p class="text-sm ${m.topic === 'safety' ? 'text-rose-200 font-semibold' : 'text-zinc-300'}">${m.kind === 'idea' ? 'Idea' : 'Feedback'} · ${TOPIC[m.topic]} · ${new Date(m.created_at).toLocaleDateString()}${m.app_version ? ` · ${esc(m.app_version)}` : ''}</p>
    <p class="text-base text-white whitespace-pre-wrap break-words">${esc(m.body)}</p>
    ${m.email ? `<p class="text-sm"><a class="text-teal-200 underline" href="mailto:${encodeURIComponent(m.email)}">${esc(m.email)}</a></p>` : ''}
    ${chips(STATUS, m.status, `status:${m.id}`)}
    <div class="flex flex-wrap gap-2">${btn('Turn into a public idea', `from:${m.id}`)}${ui.del === m.id ? btn('Yes, delete for good', `delete:message:${m.id}`) : btn('Delete', `ask:${m.id}`)}</div>`)).join('') || '<p class="text-zinc-300">Nothing here.</p>'}`;
}
function ideas() {
  return `${btn('New idea', 'idea:new', true)}${ui.data.ideas.map(i => box(`<p class="text-base font-semibold text-white">${esc(i.title)}</p>${i.detail ? `<p class="text-sm text-zinc-300">${esc(i.detail)}</p>` : ''}
    <p class="text-sm text-zinc-300">${i.votes} votes · ${IDEA[i.state]} · ${i.shown ? 'Public' : 'Hidden'}</p>
    <div class="flex flex-wrap gap-2">${btn('Edit', `idea:${i.id}`)}${btn(i.shown ? 'Hide' : 'Make public', `show:${i.id}`)}${ui.del === i.id ? btn('Yes, delete it and its votes', `delete:idea:${i.id}`) : btn('Delete', `ask:${i.id}`)}</div>`)).join('')}`;
}
function polls() {
  return `${btn('New poll', 'poll:new', true)}${ui.data.polls.map(p => box(`<p class="text-base font-semibold text-white">${esc(p.question)}</p>
    <ul class="text-sm text-zinc-200 space-y-1">${p.options.map(o => `<li class="flex justify-between gap-3"><span>${esc(o.label)}</span><span>${Number(p.results?.[o.id]) || 0}</span></li>`).join('')}</ul>
    ${chips({ draft: 'Draft', open: 'Open', closed: 'Closed' }, p.state, `pstate:${p.id}`)}
    <div>${ui.del === p.id ? btn('Yes, delete it and its votes', `delete:poll:${p.id}`) : btn('Delete', `ask:${p.id}`)}</div>`)).join('')}`;
}
function editor() {
  const e = ui.edit;
  const input = (name, label, v, max, area) => `<label class="block space-y-1.5"><span class="text-sm text-zinc-200">${label}</span>${area ? `<textarea name="${name}" rows="${area}" maxlength="${max}" class="voice-input">${esc(v || '')}</textarea>` : `<input name="${name}" maxlength="${max}" value="${esc(v || '')}" class="voice-input" />`}</label>`;
  if (e.kind === 'poll') return box(`<h2 class="text-lg font-semibold text-white">New poll</h2>${input('question', 'Question', e.question, 200)}${input('options', 'Answers, one per line (2 to 8)', e.options, 700, 5)}<p class="text-sm text-zinc-300">It starts as a draft. Once someone votes, the answers can't change.</p><div class="flex gap-2.5">${btn('Cancel', 'cancel')}${btn('Save draft', 'save', true)}</div>`);
  return box(`<h2 class="text-lg font-semibold text-white">${e.id ? 'Edit idea' : 'New idea'}</h2>${e.source ? `<p class="text-sm text-zinc-300">They wrote: “${esc(e.source)}”</p><p class="text-sm text-amber-100">Rewrite it in your own words, with nothing personal. Their text is never published.</p>` : ''}
    ${input('title', 'Title', e.title, 120)}${input('detail', 'One or two lines', e.detail, 500, 3)}${chips(IDEA, e.state, 'estate')}<div class="flex gap-2.5">${btn('Cancel', 'cancel')}${btn('Save', 'save', true)}</div>`);
}
function draw() {
  const msg = ui.msg ? `<p role="alert" class="text-sm text-amber-100 border border-amber-400/40 rounded-xl p-3">${esc(ui.msg)}</p>` : '';
  const head = '<h1 class="night-title text-3xl">Review desk</h1>';
  if (connected() && !session) {
    root.innerHTML = `${head}${msg}${box(`<label class="block space-y-1.5"><span class="text-sm text-zinc-200">Your email</span><input id="deskEmail" type="email" autocomplete="email" class="voice-input" /></label>${btn('Send me a sign-in link', 'link', true)}<p class="text-sm text-zinc-300">Only the owner's account works here.</p>`)}`;
    return;
  }
  if (!ui.data) { root.innerHTML = `${head}${msg}<p class="text-zinc-300">Loading…</p>`; return; }
  const n = ui.data.messages.filter(m => m.status === 'new').length;
  root.innerHTML = `<div class="flex items-center justify-between">${head}${connected() ? btn('Sign out', 'out') : ''}</div>
    ${connected() ? '' : '<p class="text-sm text-amber-100 border border-amber-400/40 bg-amber-500/[0.08] rounded-xl p-3">Example content. This copy is not connected: nothing here is real or saved.</p>'}${msg}
    <div class="grid grid-cols-3 gap-2">${[['messages', `Messages${n ? ` (${n})` : ''}`], ['ideas', 'Ideas'], ['polls', 'Polls']].map(([k, l]) => `<button type="button" data-act="tab:${k}" aria-pressed="${ui.tab === k}" class="view-tab">${l}</button>`).join('')}</div>
    ${ui.edit ? editor() : { messages, ideas, polls }[ui.tab]()}`;
}
const val = name => root.querySelector(`[name="${name}"]`)?.value.trim() || '';
const keepTyped = () => { if (ui.edit) for (const k of ['title', 'detail', 'question', 'options']) if (root.querySelector(`[name="${k}"]`)) ui.edit[k] = val(k); };

root.addEventListener('click', async ev => {
  const act = ev.target.closest('[data-act]')?.dataset.act;
  if (!act) return;
  const [a, b, c] = act.split(':');
  const idea = id => ui.data.ideas.find(x => x.id === id);
  if (a !== 'ask') ui.del = null;
  if (a === 'link') {
    const email = document.getElementById('deskEmail').value.trim();
    try { await askForLink(email); ui.msg = 'If this is the owner’s address, a link is on its way. Open it on this device.'; } catch (_) { ui.msg = 'The link could not be sent. Check the address, or wait a minute.'; }
  } else if (a === 'out') { signOut(); return; } else if (a === 'tab') { ui.tab = b; ui.edit = null; } else if (a === 'filter') ui.filter = b;
  else if (a === 'ask') ui.del = b;
  else if (a === 'status') { await call('desk_message', { p_id: b, p_status: c, p_note: ui.data.messages.find(m => m.id === b).note || null }); return; }
  else if (a === 'delete') { await call('desk_delete', { p_what: b, p_id: c }); return; }
  else if (a === 'from') { ui.tab = 'ideas'; ui.edit = { kind: 'idea', state: 'open', source: ui.data.messages.find(m => m.id === b).body }; }
  else if (a === 'idea') ui.edit = b === 'new' ? { kind: 'idea', state: 'open' } : { kind: 'idea', ...idea(b) };
  else if (a === 'show') { const i = idea(b); await call('desk_idea', { p_id: i.id, p_title: i.title, p_detail: i.detail, p_state: i.state, p_shown: !i.shown }); return; }
  else if (a === 'poll') ui.edit = { kind: 'poll' };
  else if (a === 'pstate') { const p = ui.data.polls.find(x => x.id === b); await call('desk_poll', { p_id: p.id, p_question: p.question, p_options: p.options, p_state: c }); return; }
  else if (a === 'estate') { keepTyped(); ui.edit.state = b; } else if (a === 'cancel') ui.edit = null;
  else if (a === 'save') {
    keepTyped();
    const e = ui.edit;
    if (e.kind === 'poll') {
      const opts = [...new Set((e.options || '').split('\n').map(x => x.trim()).filter(Boolean))];
      if ((e.question || '').length < 3 || opts.length < 2 || opts.length > 8) { ui.msg = 'A question and 2 to 8 answers, please.'; draw(); return; }
      if (await call('desk_poll', { p_id: null, p_question: e.question, p_options: opts.map((label, i) => ({ id: `o${i + 1}`, label: label.slice(0, 80) })), p_state: 'draft' })) { ui.edit = null; draw(); }
    } else {
      if ((e.title || '').length < 3) { ui.msg = 'Give it a title.'; draw(); return; }
      if (await call('desk_idea', { p_id: e.id || null, p_title: e.title, p_detail: e.detail || null, p_state: e.state, p_shown: Boolean(e.shown) })) { ui.edit = null; draw(); }
    }
    return;
  }
  draw();
});

readSession();
if (connected() && !session) draw(); else load();
