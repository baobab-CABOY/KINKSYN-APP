// Flash cards: one short pocket card per person, rebuilt from the answers every render (pure, unit-tested).
// Card "about X" is what the partner keeps in mind during the scene: stop signal, never, careful, loves, aftercare.
import { NEGOTIATION_QUESTIONS, CARD_LIMITS, CARD_HEALTH, CARD_STATE, LIMIT_EFFECTS } from '../../data/negotiation-v1.js';
import { buildSummary } from './engine.js';

const MAX = 6;
const asList = v => (Array.isArray(v) ? v : v ? [v] : []);
const optLabel = (qid, id) => NEGOTIATION_QUESTIONS.find(q => q.id === qid)?.options?.find(o => o.id === id)?.label || id;
// "Verbal humiliation or degradation (negotiated)" → "Verbal humiliation or degradation"
export const shortLabel = label => {
  let t = String(label).replace(/\s*\([^)]*\)/g, '').replace(/\s+\/\s+.*$/, '').trim();
  if (t.length > 24 && / or /.test(t)) t = t.split(' or ')[0];
  return t;
};
const words = text => String(text || '').trim();

// Splits free text like "slow neck kisses, hearing my name" into short lines.
const pieces = text => words(text).split(/\s*[,;\n]\s*/).map(x => x.trim()).filter(Boolean);

export function stopLine(nego) {
  const sig = asList(nego.answers.signals?.shared);
  const word = words(nego.answers.signals_note?.shared);
  const out = [];
  if (word) out.push(`“${word}”`);
  if (sig.includes('traffic')) out.push('Red = stop · Yellow = slow');
  if (sig.includes('word') && !word) out.push('Safeword (say it now)');
  if (sig.includes('nonverbal')) out.push('Drop / tap 3× = stop');
  if (sig.includes('checkins')) out.push('Check in often');
  return out.length ? out.join(' · ') : 'No stop signal yet — agree one';
}

function cap(list) {
  const uniq = [...new Set(list.filter(Boolean))];
  return { shown: uniq.slice(0, MAX), more: Math.max(0, uniq.length - MAX) };
}

export function flashCard(nego, content, who, summary = buildSummary(nego, content)) {
  const other = who === 'a' ? 'b' : 'a';
  const ans = nego.answers;
  const never = [];
  const careful = [];
  const loves = [];

  // state today
  for (const [qid, map] of Object.entries(CARD_STATE)) {
    const t = map[ans[qid]?.[who]];
    if (!t) continue;
    if (qid === 'marks' && ans[qid][who] === 'none') never.push(t);
    else careful.push(t);
  }
  asList(ans.limits?.[who]).forEach(l => CARD_LIMITS[l] && never.push(CARD_LIMITS[l]));
  pieces(ans.limits_note?.[who]).forEach(t => never.push(t));
  asList(ans.health?.[who]).forEach(h => { const c = CARD_HEALTH[h]; if (c) (c.level === 'never' ? never : careful).push(c.text); });
  if (words(ans.health_note?.[who])) careful.push(words(ans.health_note[who]));
  pieces(ans.words_note?.[who]).forEach(t => never.push(/^(no|avoid|never)\b/i.test(t) ? t : `Avoid: ${t}`));
  if (words(ans.triggers?.[who])) careful.push(`Trigger: ${words(ans.triggers[who])}`);

  // activities (a no already covered by one of this person's limits isn't repeated)
  const covered = new Set(asList(ans.limits?.[who]).flatMap(l => (LIMIT_EFFECTS[l]?.zone === 'danger' ? LIMIT_EFFECTS[l].items : [])));
  if (asList(ans.limits?.[who]).includes('face')) covered.add('CHK_033');
  const all = [...summary.zones.fun, ...summary.zones.grey, ...summary.zones.danger];
  all.forEach(r => {
    const mine = r[who];
    const theirs = r[other];
    if (mine === 'no') { if (!covered.has(r.id)) never.push(`No ${shortLabel(r.label).toLowerCase()}`); }
    else if (mine === 'maybe' && theirs !== 'no' && r.zone !== 'danger') careful.push(`Maybe: ${shortLabel(r.label).toLowerCase()} — go slow`);
    else if (mine === 'yes' && r.zone === 'fun') loves.push(shortLabel(r.label));
    else if (mine === 'yes' && r.zone === 'grey' && theirs !== 'no') loves.push(`${shortLabel(r.label)} (slowly)`);
  });

  loves.unshift(...pieces(ans.loves?.[who]));
  asList(ans.words?.[who]).filter(w => w !== 'quiet' && w !== 'degrading').forEach(w => loves.push(`Hearing: ${optLabel('words', w).toLowerCase()}`));
  if (asList(ans.words?.[who]).includes('quiet')) careful.push('Prefers it mostly quiet');

  const feel = asList(ans.feelings?.[who]).map(f => optLabel('feelings', f).toLowerCase());
  const after = [...asList(ans.aftercare?.[who]).map(a => optLabel('aftercare', a)), ...pieces(ans.aftercare_note?.[who])];
  const role = ans.roles?.[who] ? optLabel('roles', ans.roles[who]) : null;
  const blocked = ans.checkin?.[who] === 'not_today' || ans.substances?.[who] === 'impaired';

  return {
    who, name: nego.names[who], partner: nego.names[other], role, blocked,
    stop: stopLine(nego),
    feel: feel.length ? `Wants to feel ${feel.slice(0, 3).join(', ')}` : null,
    never: cap(never), careful: cap(careful), loves: cap(loves), after: cap(after)
  };
}

export function flashCards(nego, content) {
  const summary = buildSummary(nego, content);
  return ['a', 'b'].map(w => flashCard(nego, content, w, summary));
}

export function cardText(card) {
  const sec = (t, s) => (s.shown.length ? [`${t}: ${s.shown.join(' · ')}${s.more ? ` (+${s.more})` : ''}`] : []);
  return [
    `${card.name}${card.role ? ` — ${card.role}` : ''}${card.blocked ? ' — NOT TODAY' : ''}`,
    `STOP: ${card.stop}`,
    ...sec('NEVER', card.never), ...sec('CAREFUL', card.careful), ...sec('LOVES', card.loves),
    ...(card.feel ? [card.feel] : []), ...sec('AFTER', card.after)
  ].join('\n');
}
