// The only file that can send something out. Used by the "Your voice" page and by desk.html.
// Not connected (another address than FEEDBACK.site, or no url): an example board in memory, nothing leaves the page.
import { FEEDBACK } from '../config.js';

export const connected = () => Boolean(FEEDBACK.url && FEEDBACK.key) && location.hostname === FEEDBACK.site;
// On the live site the page stays hidden until it is connected. Elsewhere (preview, tests) it shows as an example.
export const voiceVisible = () => connected() || location.hostname !== FEEDBACK.site;

export async function rpc(name, args = {}, session = null) {
  if (!connected()) return example(name, args);
  const r = await fetch(`${FEEDBACK.url}/rest/v1/rpc/${name}`, {
    method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'application/json', apikey: FEEDBACK.key, ...(session ? { Authorization: `Bearer ${session}` } : {}) },
    body: JSON.stringify(args)
  });
  const text = await r.text();
  const data = text ? JSON.parse(text) : null;
  if (!r.ok) throw Object.assign(new Error(data?.message || 'failed'), { status: r.status });
  return data;
}

// Owner sign-in: a link by email, for an account that already exists. No password, no sign-up.
export async function askForLink(email) {
  const back = `${location.origin}${location.pathname}`;
  const r = await fetch(`${FEEDBACK.url}/auth/v1/otp?redirect_to=${encodeURIComponent(back)}`, {
    method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json', apikey: FEEDBACK.key }, body: JSON.stringify({ email, create_user: false })
  });
  if (!r.ok) throw new Error('no link');
}

const now = () => new Date().toISOString();
const id = () => `ex-${Math.random().toString(36).slice(2)}`;
const ex = {
  messages: [
    { id: 'ex-1', kind: 'feedback', topic: 'confusing', body: 'Example: I could not find how to go back from the wheel.', email: null, status: 'new', created_at: now() },
    { id: 'ex-2', kind: 'idea', topic: 'tool', body: 'Example: a quiet timer I can start before a scene, with a soft bell.', email: 'someone@example.com', status: 'new', created_at: now() },
    { id: 'ex-3', kind: 'feedback', topic: 'love', body: 'Example: the aftercare plan made us talk about things we never had words for.', email: null, status: 'read', created_at: now() }
  ],
  ideas: [
    { id: 'ex-4', title: 'A timer for scenes', detail: 'A soft bell every few minutes, to check in.', state: 'open', shown: true, votes: 7, mine: false, created_at: now() },
    { id: 'ex-5', title: 'Reveal matches with a partner', detail: 'You both answer, and see only what you both said yes to.', state: 'planned', shown: true, votes: 12, mine: false, created_at: now() }
  ],
  polls: [{ id: 'ex-6', question: 'Which would help you most?', options: [{ id: 'a', label: 'A scene timer' }, { id: 'b', label: 'Partner matches' }, { id: 'c', label: 'More articles' }], state: 'open', mine: null, tally: { a: 4, b: 9, c: 3 }, created_at: now() }]
};
const board = () => structuredClone({ ideas: ex.ideas.filter(i => i.shown), polls: ex.polls.filter(p => p.state !== 'draft').map(p => ({ ...p, results: p.mine || p.state === 'closed' ? p.tally : null })) });
async function example(name, a) {
  const find = (l, x) => ex[l].find(y => y.id === x);
  if (name === 'voice_send') { ex.messages.unshift({ id: id(), kind: a.p_kind, topic: a.p_topic, body: a.p_body, email: a.p_email, status: 'new', created_at: now() }); return true; }
  if (name === 'voice_vote') {
    const i = find('ideas', a.p_target), p = find('polls', a.p_target), on = a.p_choice !== 'none';
    if (i && i.mine !== on) { i.mine = on; i.votes += on ? 1 : -1; }
    if (p) { if (p.mine) p.tally[p.mine]--; p.mine = on ? a.p_choice : null; if (on) p.tally[a.p_choice] = (p.tally[a.p_choice] || 0) + 1; }
    return board();
  }
  if (name === 'desk_all') return structuredClone({ ...ex, polls: ex.polls.map(p => ({ ...p, results: p.tally })) });
  if (name === 'desk_message') { const m = find('messages', a.p_id); if (m) Object.assign(m, { status: a.p_status, note: a.p_note }); return null; }
  if (name === 'desk_delete') { const l = `${a.p_what}s`; ex[l] = ex[l].filter(x => x.id !== a.p_id); return null; }
  if (name === 'desk_idea') { let i = find('ideas', a.p_id); if (!i) ex.ideas.unshift(i = { id: id(), votes: 0, mine: false, created_at: now() }); Object.assign(i, { title: a.p_title, detail: a.p_detail, state: a.p_state, shown: a.p_shown }); return i.id; }
  if (name === 'desk_poll') { let p = find('polls', a.p_id); if (!p) ex.polls.unshift(p = { id: id(), tally: {}, mine: null, created_at: now() }); Object.assign(p, { question: a.p_question, options: a.p_options, state: a.p_state }); return p.id; }
  return board();
}
