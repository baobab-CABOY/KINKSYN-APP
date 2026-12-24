// Example journeys (0.9.0): build a full, synthetic {beta, betaPrivate} for one of the 10 fictional people.
// PURE. Starts from a demo base profile and layers the person's own answers on top. Never saved (loaded
// through the demo mechanism, so vault.js writes the stash, not this).
import { JOURNEYS, JOURNEY_NEGOTIATIONS } from '../data/journeys-v1.js';
import { buildDemoProfile, TIER_RECORD } from './demo-profiles.js';
import { normalizeToolkit } from './toolkit/store.js';

export const journeyById = Object.fromEntries(JOURNEYS.map(j => [j.id, j]));
export { JOURNEYS };

const STAMP = '2026-12-01T12:00:00.000Z';
const ROLE = { sub: ['receiving'], dom: ['doing_or_giving'], switch: ['doing_or_giving', 'receiving'] };

export function buildJourneyProfile(content, id) {
  const j = journeyById[id];
  if (!j) throw new Error(`unknown journey ${id}`);
  const { beta, betaPrivate } = buildDemoProfile(content, j.base);

  for (const [cid, tier] of Object.entries(j.concepts || {})) {
    const t = TIER_RECORD[tier];
    if (!t || !beta.responses[cid]) continue;
    beta.responses[cid] = { ...beta.responses[cid], ...t, relationship_states: [...t.relationship_states], conditions: [...t.conditions], updated_at: STAMP };
  }
  for (const [iid, interest] of Object.entries(j.checklist || {})) {
    if (!content.checklistById[iid]) continue;
    const yes = ['appealing', 'curious', 'fantasy_only'].includes(interest);
    beta.checklist[iid] = { interest, roles: yes ? [...ROLE[j.base]] : [], experience: interest === 'appealing' ? 'tried' : 'never', updated_at: STAMP };
  }
  for (const aid of Object.keys(beta.archetypes)) {
    beta.archetypes[aid] = { choice: j.archetypes.me.includes(aid) ? 'me' : j.archetypes.maybe.includes(aid) ? 'maybe' : 'not_me', updated_at: STAMP };
  }
  for (const lid of j.limits || []) if (beta.checklist[lid]) beta.checklist[lid] = { ...beta.checklist[lid], interest: 'not_interested', roles: [] };
  beta.demo = `journey:${id}`;
  beta.journey = id;

  betaPrivate.checklistLimits = Object.fromEntries((j.limits || []).map(l => [l, true]));
  betaPrivate.toolkit = normalizeToolkit(j.toolkit || {});
  const nego = JOURNEY_NEGOTIATIONS[id];
  betaPrivate.negotiations = nego ? [structuredClone({ schema: '1.0.0', ...nego })] : [];
  return { beta, betaPrivate };
}

// A demo (Sub, Dom, Switch) borrows example entries from three of these people, so its tools are not empty.
const CARDS = { sub: ['jules', 'lou'], dom: ['theo', 'ines'], switch: ['lou', 'jules'] };
export function demoToolkit(kind) {
  const [first, second] = CARDS[kind].map(id => journeyById[id].toolkit);
  const t = structuredClone(first);
  t.cards = { ...structuredClone(second.cards), ...t.cards };
  delete t.skills;
  return normalizeToolkit(t);
}

// Story steps → app actions. Returned as an onclick-safe JS string (ids only, never user text).
export function stepAction(go, journeyId) {
  const load = `app.journeyLoad('${journeyId}', true)`;
  if (go.route) return `${load}; app.betaGo('${go.route}')`;
  if (go.tool) return `${load}; app.journeyOpenTool('${go.tool}')`;
  if (go.article) return `${load}; app.libOpen('${go.article}')`;
  if (go.root) return `${load}; app.libOpenRoot('${go.root}')`;
  if (go.risk) return `${load}; app.tkOpenRisk('${go.risk}')`;
  if (go.view) return `${load}; app.betaMap.mode='${go.view}'; app.betaGo('map')`;
  if (go.nego) return `${load}; app.journeyOpenNegotiation()`;
  return load;
}
