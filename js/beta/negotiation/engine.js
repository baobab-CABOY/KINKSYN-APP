// Negotiation engine. PURE functions (no DOM, no app) — unit-tested in tests/negotiation.test.mjs.
//
// State shape (app.nego, session-only unless both people choose to save it):
//   { version: 'short'|'long', names: { a, b }, step, demoId,
//     checklistA, checklistB,          // optional checklist snapshots: { CHK_x: { interest, roles[] } } (never private limits)
//     showAll, search,                 // activities UI
//     answers: { [qid]: { a, b } | { shared }, [qid+'_note']: same, activities: { CHK: { a, b } }, safety: { CHK: [...] } } }
//
// Zones: fun (both yes, nothing flags it), grey (maybe / mixed / needs care), danger (a no, a limit, or unsafe today).
import {
  NEGOTIATION_QUESTIONS, STARTER_ITEMS, LIMIT_EFFECTS, HEALTH_EFFECTS, SAFETY_NOTES, PLAY_EXAMPLES, SAFER_SWAPS, NEGOTIATION_VERSION
} from '../../data/negotiation-v1.js';

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const ROLE_CONFLICT = { lead: 'lead', follow: 'follow' };
const POSITIVE = new Set(['appealing', 'curious']);

export function newNegotiation({ version = 'short', names = {}, checklistA = null, checklistB = null } = {}) {
  return {
    schema: NEGOTIATION_VERSION,
    version: version === 'long' ? 'long' : 'short',
    names: { a: (names.a || '').trim() || 'Person A', b: (names.b || '').trim() || 'Person B' },
    step: 0, demoId: null, showAll: false, search: '',
    checklistA: cleanChecklist(checklistA), checklistB: cleanChecklist(checklistB),
    answers: { activities: {}, safety: {} },
    createdAt: new Date().toISOString()
  };
}

// Keep only interest + roles from a checklist object. Private limits are never read (they live elsewhere anyway).
export function cleanChecklist(raw, validIds = null) {
  if (!isObj(raw)) return null;
  const out = {};
  for (const [id, rec] of Object.entries(raw)) {
    if (!/^CHK_\d+$/.test(id) || !isObj(rec)) continue;
    if (validIds && !validIds.has(id)) continue;
    const roles = Array.isArray(rec.roles) ? rec.roles.filter(r => typeof r === 'string') : [];
    if (rec.interest || roles.length) out[id] = { interest: typeof rec.interest === 'string' ? rec.interest : null, roles };
  }
  return Object.keys(out).length ? out : null;
}

// Partner import: accepts a Kinky Synapses beta export (or just its checklist object). Ignores private_boundaries.
export function parsePartnerChecklist(text, validIds = null) {
  let data;
  try { data = JSON.parse(text); } catch (_) { throw new Error('That is not valid JSON.'); }
  const src = isObj(data?.checklist) ? data.checklist : data;
  const cl = cleanChecklist(src, validIds);
  if (!cl) throw new Error('No checklist answers found in that file.');
  return cl;
}

// ---------- steps ----------
export function activeChoices(nego) {
  return Object.entries(nego.answers.activities || {})
    .filter(([, v]) => v && (v.a === 'yes' || v.a === 'maybe' || v.b === 'yes' || v.b === 'maybe'))
    .map(([id]) => id);
}

export function riskyPicks(nego, content) {
  return activeChoices(nego).filter(id => {
    const it = content.checklistById[id];
    const v = nego.answers.activities[id];
    return it && it.risk !== 'standard' && v.a !== 'no' && v.b !== 'no';
  });
}

export function buildSteps(nego, content) {
  const picked = new Set(activeChoices(nego).map(id => content.checklistById[id]?.concept_id));
  const steps = [{ id: 'setup', kind: 'setup', title: 'Set up' }];
  for (const q of NEGOTIATION_QUESTIONS) {
    if (!q.versions.includes(nego.version)) continue;
    if (q.when && !q.when.concepts.some(c => picked.has(c))) continue;
    if (q.kind === 'safety' && !riskyPicks(nego, content).length) continue;
    steps.push(q);
  }
  steps.push({ id: 'summary', kind: 'summary', title: 'Your zones' });
  return steps;
}

// ---------- activities: which items to show, and the pre-zone from checklists ----------
export function preZone(itemId, nego) {
  const a = nego.checklistA?.[itemId]?.interest || null;
  const b = nego.checklistB?.[itemId]?.interest || null;
  if (!a && !b) return null;
  if (a === 'not_interested' || b === 'not_interested') return 'declined';
  if (a === 'appealing' && b === 'appealing') return 'likely_fun';
  if (POSITIVE.has(a) || POSITIVE.has(b)) return 'to_talk';
  return 'other';
}

const PRE_ORDER = { likely_fun: 0, to_talk: 1, other: 2, null: 3 };

// Returns { items: [ids], targeted: bool, hiddenDeclined: n }
export function activityItems(nego, content) {
  const all = content.checklist.items;
  const hasLists = Boolean(nego.checklistA || nego.checklistB);
  const answered = new Set(Object.keys(nego.answers.activities || {}));
  let ids;
  let hiddenDeclined = 0;
  if (nego.showAll) ids = all.map(it => it.id);
  else if (hasLists) {
    ids = all.filter(it => {
      const z = preZone(it.id, nego);
      if (z === 'declined') { if (!answered.has(it.id)) hiddenDeclined++; return answered.has(it.id); }
      return z === 'likely_fun' || z === 'to_talk' || answered.has(it.id);
    }).map(it => it.id);
    if (!ids.length) ids = STARTER_ITEMS[nego.version].slice();
  } else {
    ids = [...new Set([...STARTER_ITEMS[nego.version], ...answered])];
  }
  const q = (nego.search || '').trim().toLowerCase();
  if (q) ids = ids.filter(id => content.checklistById[id]?.label.toLowerCase().includes(q) || content.conceptById[content.checklistById[id]?.concept_id]?.label.toLowerCase().includes(q));
  if (hasLists && !nego.showAll) ids.sort((x, y) => PRE_ORDER[preZone(x, nego)] - PRE_ORDER[preZone(y, nego)]);
  return { items: ids, targeted: hasLists && !nego.showAll, hiddenDeclined };
}

// ---------- context from the non-activity answers ----------
const pairVals = (ans, id) => { const v = ans[id] || {}; return { a: v.a ?? null, b: v.b ?? null }; };
const asList = v => (Array.isArray(v) ? v : v ? [v] : []);

export function sceneContext(nego) {
  const ans = nego.answers;
  const ck = pairVals(ans, 'checkin');
  const su = pairVals(ans, 'substances');
  const int = pairVals(ans, 'intensity');
  return {
    notToday: ck.a === 'not_today' || ck.b === 'not_today',
    impaired: su.a === 'impaired' || su.b === 'impaired',
    light: [su.a, su.b].includes('light') || [ck.a, ck.b].some(v => v === 'gentle' || v === 'tired'),
    lowIntensity: [int.a, int.b].some(v => v && Number(v) <= 2),
    health: { a: asList(ans.health?.a), b: asList(ans.health?.b) },
    limits: { a: asList(ans.limits?.a), b: asList(ans.limits?.b) },
    marks: pairVals(ans, 'marks'),
    media: ans.media?.shared ?? null
  };
}

function safetyOk(nego, itemId) {
  const s = new Set(nego.answers.safety?.[itemId] || []);
  return { skip: s.has('skip'), ok: s.has('done_before') && s.has('gear'), trained: s.has('learned'), any: s.size > 0 };
}

// Classify one item. Returns null if nobody answered it.
export function classifyItem(itemId, nego, content, ctx = sceneContext(nego)) {
  const it = content.checklistById[itemId];
  const v = nego.answers.activities?.[itemId] || {};
  const { a = null, b = null } = v;
  if (!it || (!a && !b)) return null;
  const n = nego.names;
  const danger = [];
  const grey = [];
  if (a === 'no') danger.push(`${n.a} said no — off the table, no persuading.`);
  if (b === 'no') danger.push(`${n.b} said no — off the table, no persuading.`);
  if (!a || !b) grey.push(`Only ${a ? n.a : n.b} has answered — ask ${a ? n.b : n.a}.`);
  if (a === 'maybe' || b === 'maybe') grey.push('A maybe: start small, check in, a maybe can become a no at any time.');

  // limits & health cross-checks
  for (const who of ['a', 'b']) {
    for (const lim of ctx.limits[who]) {
      const eff = LIMIT_EFFECTS[lim];
      if (eff?.items.includes(itemId)) (eff.zone === 'danger' ? danger : grey).push(`${n[who]}'s limit today: ${limitLabel(lim)}.`);
    }
    if (ctx.marks[who] === 'none' && LIMIT_EFFECTS.no_marks.items.includes(itemId) && !ctx.limits[who].includes('no_marks')) grey.push(`${n[who]} wants no marks: keep it light.`);
    for (const h of ctx.health[who]) {
      const eff = HEALTH_EFFECTS[h];
      if (eff?.items.includes(itemId)) (eff.zone === 'danger' ? danger : grey).push(`${n[who]} — ${eff.text}.`);
    }
  }
  if (ctx.media === 'none' && LIMIT_EFFECTS.no_photos.items.includes(itemId)) danger.push('You agreed: no photos or video.');

  // risk
  const s = safetyOk(nego, itemId);
  if (it.risk !== 'standard' && s.skip) danger.push('You chose to skip it today.');
  if (it.risk === 'high') {
    if (!(s.ok && s.trained)) danger.push(`Higher-risk practice: ${SAFETY_NOTES[itemId] || 'needs training, gear and a plan.'}`);
    else grey.push(`Higher-risk, even with experience: ${SAFETY_NOTES[itemId] || 'keep the plan tight.'}`);
    if (ctx.light || ctx.impaired) danger.push('Not with alcohol, tiredness or a "gentle" check-in today.');
  }
  if (it.risk === 'elevated') {
    if (!s.ok) grey.push(`Needs care: ${SAFETY_NOTES[itemId] || 'agree on how before you start.'}`);
    if (ctx.light) grey.push('Someone asked for gentle / had a drink: go lighter or save it for another day.');
    if (ctx.lowIntensity) grey.push('Low intensity wished today.');
  }
  if (ctx.notToday) danger.push('Someone said "not today".');
  if (ctx.impaired && it.risk !== 'standard') danger.push('Someone is impaired.');

  // checklist roles: both only want to receive (or only give)
  const ra = nego.checklistA?.[itemId]?.roles || [];
  const rb = nego.checklistB?.[itemId]?.roles || [];
  if (ra.length && rb.length) {
    const onlyRecv = r => r.includes('receiving') && !r.includes('doing_or_giving');
    const onlyGive = r => r.includes('doing_or_giving') && !r.includes('receiving');
    if ((onlyRecv(ra) && onlyRecv(rb)) || (onlyGive(ra) && onlyGive(rb))) grey.push(`Your checklists both want to ${onlyRecv(ra) ? 'receive' : 'give'} this one: decide who does what, or take turns.`);
  }

  const zone = danger.length ? 'danger' : grey.length ? 'grey' : 'fun';
  return { id: itemId, label: it.label, concept: it.concept_id, risk: it.risk, a, b, zone, reasons: zone === 'danger' ? danger : grey };
}

export function limitLabel(id) {
  const q = NEGOTIATION_QUESTIONS.find(x => x.id === 'limits');
  return (q.options.find(o => o.id === id)?.label || id).toLowerCase();
}

// Scene-wide flags from question options (flag/flagText) + derived rules.
export function sceneFlags(nego) {
  const out = [];
  const n = nego.names;
  for (const q of NEGOTIATION_QUESTIONS) {
    if (!q.options || !q.versions.includes(nego.version)) continue;
    const v = nego.answers[q.id];
    if (!v) continue;
    const emit = (val, who) => asList(val).forEach(id => {
      const o = q.options.find(x => x.id === id);
      if (o?.flag) out.push({ level: o.flag, text: (o.flagText || o.label).replace('{name}', who ? n[who] : 'Someone') });
    });
    if (q.who === 'pair') { emit(v.a, 'a'); emit(v.b, 'b'); } else emit(v.shared, null);
  }
  const roles = pairVals(nego.answers, 'roles');
  if (roles.a && roles.a === roles.b && ROLE_CONFLICT[roles.a]) out.push({ level: 'grey', text: `You both want to ${roles.a}: decide who leads, or take turns.` });
  const int = pairVals(nego.answers, 'intensity');
  if (int.a && int.b && Math.abs(Number(int.a) - Number(int.b)) >= 2) out.push({ level: 'grey', text: 'Your intensity wishes are far apart: start at the lower one.' });
  const words = { a: asList(nego.answers.words?.a), b: asList(nego.answers.words?.b) };
  if (words.a.includes('degrading') !== words.b.includes('degrading') && (words.a.length || words.b.length)) {
    out.push({ level: 'grey', text: `Only ${words.a.includes('degrading') ? n.a : n.b} picked degrading words: agree exact words first, or leave them out.` });
  }
  const signals = asList(nego.answers.signals?.shared);
  if (!signals.length) out.push({ level: 'danger', text: 'No stop signal agreed yet. Agree on one before anything starts.' });
  const acts = activeChoices(nego);
  const nonverbalItems = ['CHK_050', 'CHK_101', 'CHK_084', 'CHK_085', 'CHK_088'];
  if (signals.length && !signals.includes('nonverbal') && acts.some(id => nonverbalItems.includes(id))) out.push({ level: 'grey', text: 'Something you picked can make talking hard: add a non-verbal stop signal.' });
  if (nego.version === 'long') {
    const sex = ['CHK_092', 'CHK_093', 'CHK_094', 'CHK_095'];
    const ss = asList(nego.answers.safer_sex?.shared);
    if (acts.some(id => sex.includes(id)) && !ss.some(x => ['barriers', 'tested', 'fluid_bonded', 'not_relevant'].includes(x))) out.push({ level: 'grey', text: 'Talk about safer sex (barriers, testing) before anything genital.' });
    const hl = [...asList(nego.answers.health?.a), ...asList(nego.answers.health?.b)];
    if (hl.includes('latex') && ss.includes('barriers')) out.push({ level: 'grey', text: 'Latex allergy: use non-latex barriers.' });
  }
  return out;
}

// ---------- summary ----------
export function buildSummary(nego, content) {
  const ctx = sceneContext(nego);
  const items = Object.keys(nego.answers.activities || {}).map(id => classifyItem(id, nego, content, ctx)).filter(Boolean);
  const zones = { fun: [], grey: [], danger: [] };
  items.forEach(r => zones[r.zone].push(r));
  const flags = sceneFlags(nego);
  const blocked = ctx.notToday || ctx.impaired;
  return { zones, flags, blocked, ideas: playIdeas(zones, nego, content), agreements: agreementLines(nego) };
}

function byConcept(list) {
  const m = new Map();
  list.forEach(r => { if (!m.has(r.concept)) m.set(r.concept, []); m.get(r.concept).push(r); });
  return [...m.entries()].sort((x, y) => y[1].length - x[1].length);
}

// Play examples: ideas for the fun zone, gentle tries for grey, safer swaps for risky danger items.
export function playIdeas(zones, nego, content) {
  const label = c => content.conceptById[c]?.label || c;
  const fun = byConcept(zones.fun).slice(0, 3).map(([c, rs]) => ({ concept: label(c), items: rs.map(r => r.label), text: PLAY_EXAMPLES[c]?.fun })).filter(x => x.text);
  const gentle = byConcept(zones.grey).slice(0, 3).map(([c, rs]) => ({ concept: label(c), items: rs.map(r => r.label), text: PLAY_EXAMPLES[c]?.gentle })).filter(x => x.text);
  // Safer swaps only for risky wishes nobody refused (never suggest alternatives to someone's no).
  const safer = zones.danger.filter(r => r.risk !== 'standard' && r.a !== 'no' && r.b !== 'no')
    .map(r => ({ concept: label(r.concept), items: [r.label], text: SAFER_SWAPS[r.id] || PLAY_EXAMPLES[r.concept]?.safer })).filter(x => x.text);
  return { fun, gentle, safer, sketch: sceneSketch(zones, nego) };
}

function sceneSketch(zones, nego) {
  if (!zones.fun.length && !zones.grey.length) return [];
  const frame = { light: 'playful and light', sensual: 'sensual and slow', intense: 'intense', explore: 'exploring something new' }[nego.answers.frame?.shared] || 'relaxed';
  const time = { short: 'about 15 minutes', medium: '30–60 minutes', open: 'open-ended' }[nego.answers.duration?.shared] || 'as long as feels good';
  const sig = asList(nego.answers.signals?.shared);
  const word = nego.answers.signals_note?.shared;
  const care = [...new Set([...asList(nego.answers.aftercare?.a), ...asList(nego.answers.aftercare?.b)])];
  const steps = [`Mood: ${frame}, ${time}.`];
  steps.push(`Open: say the stop signal out loud${word ? ` ("${word}")` : sig.includes('traffic') ? ' (green / yellow / red)' : ''} and start with a check-in.`);
  const f = zones.fun.map(r => r.label);
  if (f.length) steps.push(`Warm up: ${f.slice(0, 2).join(' and ').toLowerCase()}.`);
  if (f.length > 2) steps.push(`Main part: ${f.slice(2, 5).join(', ').toLowerCase()}.`);
  if (zones.grey.length) steps.push(`If it feels right, try gently: ${zones.grey[0].label.toLowerCase()} — then check in before going on.`);
  steps.push(`Close: a clear end, then aftercare${care.length ? ` (${care.length} things you asked for)` : ''}.`);
  return steps;
}

function agreementLines(nego) {
  const ans = nego.answers;
  const n = nego.names;
  const L = id => NEGOTIATION_QUESTIONS.find(q => q.id === id);
  const lbl = (id, vals) => asList(vals).map(v => L(id)?.options?.find(o => o.id === v)?.label || v);
  const out = [];
  const push = (title, text) => { if (text && String(text).trim()) out.push({ title, text: String(text) }); };
  push('Stop signals', [...lbl('signals', ans.signals?.shared), ans.signals_note?.shared].filter(Boolean).join(' · '));
  for (const who of ['a', 'b']) {
    push(`${n[who]} — off-limits`, [...lbl('limits', ans.limits?.[who]), ans.limits_note?.[who]].filter(Boolean).join(' · '));
    push(`${n[who]} — loves`, ans.loves?.[who]);
    push(`${n[who]} — aftercare`, [...lbl('aftercare', ans.aftercare?.[who]), ans.aftercare_note?.[who]].filter(Boolean).join(' · '));
    if (nego.version === 'long') {
      push(`${n[who]} — wants to feel`, lbl('feelings', ans.feelings?.[who]).join(' · '));
      push(`${n[who]} — words`, [...lbl('words', ans.words?.[who]), ans.words_note?.[who] ? `avoid: ${ans.words_note[who]}` : ''].filter(Boolean).join(' · '));
      push(`${n[who]} — triggers`, ans.triggers?.[who]);
      push(`${n[who]} — body & health`, [...lbl('health', ans.health?.[who]), ans.health_note?.[who]].filter(Boolean).join(' · '));
    }
    push(`${n[who]} — role`, lbl('roles', ans.roles?.[who]).join(''));
  }
  for (const id of ['impact_detail', 'bondage_detail', 'power_detail', 'safer_sex', 'media', 'debrief']) push(L(id).title, lbl(id, ans[id]?.shared).join(' · '));
  push('Role-play frame', ans.roleplay_detail?.shared);
  return out;
}

// Plain-text copy (for pasting into notes). Names are user text: caller decides where it goes.
export function summaryText(nego, content) {
  const s = buildSummary(nego, content);
  const lines = [`Kinky Synapses negotiation — ${nego.names.a} & ${nego.names.b} (${nego.version}) — ${new Date().toLocaleDateString()}`,
    'Not a contract. Anyone can pause or stop at any time.', ''];
  if (s.blocked) lines.push('!! Not today: postpone anything beyond cuddles.', '');
  if (s.flags.length) { lines.push('Notes:'); s.flags.forEach(f => lines.push(`- [${f.level}] ${f.text}`)); lines.push(''); }
  for (const z of ['fun', 'grey', 'danger']) {
    lines.push(`${z.toUpperCase()} ZONE`);
    if (!s.zones[z].length) lines.push('- (nothing)');
    s.zones[z].forEach(r => lines.push(`- ${r.label}${r.reasons.length ? ` — ${r.reasons[0]}` : ''}`));
    lines.push('');
  }
  if (s.ideas.sketch.length) { lines.push('Scene sketch:'); s.ideas.sketch.forEach(x => lines.push(`- ${x}`)); lines.push(''); }
  s.agreements.forEach(a => lines.push(`${a.title}: ${a.text}`));
  return lines.join('\n');
}

// What gets stored when both people choose to save: answers + names only (no imported checklists).
export function savedRecord(nego) {
  return {
    id: `neg_${Date.now().toString(36)}`, savedAt: new Date().toISOString(), schema: NEGOTIATION_VERSION,
    version: nego.version, names: { ...nego.names }, answers: structuredClone(nego.answers)
  };
}
