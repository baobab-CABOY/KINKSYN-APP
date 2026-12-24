// Three fully answered demo profiles for the beta (sub / dom / switch — leaning, not extreme).
// PURE: buildDemoProfile(content, kind) → { beta, betaPrivate }. Never saved — see flow.js betaLoadDemo.
// Every concept, domain, Snapshot + Deep Map question, checklist item and archetype gets an answer.

export const DEMO_KINDS = [
  { id: 'sub', label: 'Sub', blurb: 'Leans toward yielding, being tied and serving.' },
  { id: 'dom', label: 'Dom', blurb: 'Leans toward leading, setting rules and tying.' },
  { id: 'switch', label: 'Switch', blurb: 'Likes both sides, depending on the person.' }
];

// Tier per concept: [sub, dom, switch]. L love · Y yes · E want to try · M maybe · F fantasy · N no · U not sure
// Every demo uses every answer, so each view and each filter has something to show, and the three maps
// look clearly different from each other.
const TIERS = {
  ACT_POWER_EXCHANGE: 'LYL', ACT_DOMINANCE: 'NLY', ACT_SUBMISSION: 'LNY', ACT_SERVICE: 'YME', ACT_PROTOCOL_RITUAL: 'EYN',
  ACT_SENSATION_PLAY: 'YYL', ACT_IMPACT_PLAY: 'ELY', ACT_TEMPERATURE_PLAY: 'MEY', ACT_TICKLING: 'NNY',
  ACT_BONDAGE_RESTRAINT: 'LYE', ACT_POSITIONAL_RESTRAINT: 'YEM', ACT_BLINDFOLD_SENSORY: 'YEL',
  ACT_ROLEPLAY: 'MFL', ACT_CHARACTER_PERSONA: 'FNY', ACT_UNIFORMS_COSTUME: 'EFM',
  ACT_FETISH_OBJECTS: 'NMF', ACT_FABRICS_TEXTURES: 'MUE', ACT_FOOTWEAR_CLOTHING: 'NEU',
  ACT_VOYEURISM_CONSENSUAL: 'UYE', ACT_EXHIBITIONISM_CONSENSUAL: 'FNY', ACT_PERFORMANCE: 'FMF',
  ACT_ANTICIPATION: 'YYY', ACT_TRUST_VULNERABILITY: 'LMY', ACT_HEADSPACE: 'YFM',
  ACT_EDGING_PACING: 'EYY', ACT_EROTIC_TOUCH: 'YYL', ACT_INTIMACY_AFTERCARE: 'LYY',
  ACT_DDLG_AGEPLAY_ADULT: 'NUN', ACT_PET_PLAY_ADULT: 'EFN',
  ACT_RELATIONSHIP_AGREEMENTS: 'MLN', ACT_ONGOING_DYNAMICS: 'ELF',
  ACT_EVENTS_COMMUNITY: 'MEY', ACT_EDUCATION_SKILL: 'YEM', ACT_NEGOTIATION: 'YLE', ACT_BOUNDARIES: 'YYY', ACT_AFTERCARE_REPAIR: 'YMM'
};
const KIND_INDEX = { sub: 0, dom: 1, switch: 2 };

export const TIER_RECORD = {
  L: { relationship_states: ['enjoy_or_would_choose_again'], time_context: 'current_and_future', experience: 'a_lot', enjoyment: 'enjoyed', conditions: ['trusted_person'] },
  Y: { relationship_states: ['appealing'], time_context: 'current', experience: 'a_little', enjoyment: 'enjoyed', conditions: ['trusted_person', 'talk_first'] },
  E: { relationship_states: ['want_to_explore'], time_context: 'future', experience: 'none', enjoyment: null, conditions: ['start_gently', 'more_knowledge'] },
  F: { relationship_states: ['fantasy_only'], time_context: 'unspecified', experience: 'none', enjoyment: null, conditions: [] },
  M: { relationship_states: ['curious'], time_context: 'future', experience: 'a_little', enjoyment: 'mixed', conditions: ['depends', 'talk_first'] },
  N: { relationship_states: ['not_interested'], time_context: 'unspecified', experience: 'none', enjoyment: null, conditions: [] },
  U: { relationship_states: ['unsure'], time_context: 'unspecified', experience: 'none', enjoyment: null, conditions: [] }
};
export const TIER_INTEREST = { L: 'appealing', Y: 'appealing', E: 'curious', F: 'fantasy_only', M: 'curious', N: 'not_interested', U: 'unfamiliar' };
const TIER_EXPERIENCE = { L: 'regularly', Y: 'tried', E: 'never', F: 'never', M: 'tried', N: 'never', U: 'never' };
const STEP_DOWN = { appealing: 'curious', curious: 'fantasy_only', fantasy_only: 'fantasy_only', not_interested: 'not_interested', unfamiliar: 'unfamiliar' };

// Which way a concept "points" (taxonomy relation only).
const WATCH = new Set(['ACT_VOYEURISM_CONSENSUAL']);
const SHOWN = new Set(['ACT_EXHIBITIONISM_CONSENSUAL', 'ACT_PERFORMANCE']);
const TOGETHER = new Set(['ACT_ROLEPLAY', 'ACT_CHARACTER_PERSONA', 'ACT_UNIFORMS_COSTUME', 'ACT_FETISH_OBJECTS', 'ACT_FABRICS_TEXTURES',
  'ACT_FOOTWEAR_CLOTHING', 'ACT_RELATIONSHIP_AGREEMENTS', 'ACT_EVENTS_COMMUNITY', 'ACT_EDUCATION_SKILL', 'ACT_NEGOTIATION',
  'ACT_BOUNDARIES', 'ACT_AFTERCARE_REPAIR', 'ACT_INTIMACY_AFTERCARE', 'ACT_TRUST_VULNERABILITY']);
// Concepts where the sub is the one doing (service) or the dom the one receiving.
const SUB_GIVES = new Set(['ACT_SERVICE']);

function directionsFor(cid, kind, tier) {
  if (tier === 'N' || tier === 'U') return [];
  if (WATCH.has(cid)) return kind === 'switch' ? ['observing', 'being_observed'] : ['observing'];
  if (SHOWN.has(cid)) return kind === 'switch' ? ['being_observed', 'observing'] : ['being_observed'];
  if (TOGETHER.has(cid)) return ['co_creating'];
  if (cid === 'ACT_DOMINANCE' || cid === 'ACT_SUBMISSION') return kind === 'switch' ? ['flexible_or_depends'] : ['doing_or_giving'];
  if (kind === 'switch') return ['flexible_or_depends'];
  const give = kind === 'dom' ? !SUB_GIVES.has(cid) : SUB_GIVES.has(cid);
  return [give ? 'doing_or_giving' : 'receiving'];
}

function rolesFor(cid, kind) {
  if (WATCH.has(cid)) return kind === 'switch' ? ['observing', 'being_observed'] : ['observing'];
  if (SHOWN.has(cid)) return kind === 'switch' ? ['being_observed', 'observing'] : ['being_observed'];
  if (kind === 'switch' || TOGETHER.has(cid)) return ['doing_or_giving', 'receiving'];
  const give = kind === 'dom' ? !SUB_GIVES.has(cid) : SUB_GIVES.has(cid);
  return [give ? 'doing_or_giving' : 'receiving'];
}

const HARD_LIMITS = { sub: ['CHK_026', 'CHK_027', 'CHK_025'], dom: ['CHK_027', 'CHK_025'], switch: ['CHK_027', 'CHK_026'] };
const CHECKLIST_NOTES = {
  sub: { CHK_040: 'Love long rope scenes — need a check-in every few minutes.', CHK_009: 'Best when instructions are clear and calm.' },
  dom: { CHK_008: 'I like writing the rules down beforehand.', CHK_040: 'Still practising ties — keep safety shears close.' },
  switch: { CHK_001: 'Which side depends on the person and the day.', CHK_029: 'Spank and be spanked — both are fun.' }
};

const SNAPSHOT = {
  sub: { SNAP_03: ['Submissive', 'Bottom', 'Rope bunny', 'Service sub'], SNAP_06: ['receiving', 'being_observed'],
    SNAP_07: ['Physical sensation', 'Trust and connection', 'Power and control', 'Emotional intensity'] },
  dom: { SNAP_03: ['Dominant', 'Top', 'Rigger', 'Sadist'], SNAP_06: ['doing_or_giving', 'observing'],
    SNAP_07: ['Power and control', 'Ritual or structure', 'Physical sensation', 'Trust and connection'] },
  switch: { SNAP_03: ['Switch', 'Brat', 'Brat tamer', 'Exhibitionist'], SNAP_06: ['flexible_or_depends', 'co_creating'],
    SNAP_07: ['Playfulness', 'Physical sensation', 'Power and control', 'Look and materials', 'Community'] }
};

const DEEP = {
  sub: {
    DEEP_A1: ['Part of who I am', 'A way to connect with others'], DEEP_A2: 'They evolve slowly',
    DEEP_C1: 'Sometimes', DEEP_C2: ['Trusting the person', 'Talking it through', 'Starting gently'],
    DEEP_D1: ['Submissive', 'Bottom', 'Masochist', 'Rope bunny', 'Service-oriented'], DEEP_D2: 'Always the same',
    DEEP_E1: ['Trust', 'Sensation', 'Control or surrender', 'Care', 'Intensity'], DEEP_E2: ['With one partner', 'Private setting'],
    DEEP_F1: 'Regular experience', DEEP_F2: ['Communication', 'Understanding my interests', 'Understanding risks and care'],
    DEEP_G1: ['Talking beforehand', 'Check-ins during play', 'Safewords or signals'],
    DEEP_G2: ['Cuddles / physical comfort', 'Reassurance or affection', 'Water, food, blanket'],
    DEEP_I1: ['Munches / social meetups', 'Workshops and classes'], DEEP_I2: ['Private reflection', 'Prepare conversations']
  },
  dom: {
    DEEP_A1: ['Part of who I am', 'A set of interests', 'A community I\'m part of'], DEEP_A2: 'Mostly stable',
    DEEP_C1: 'Often', DEEP_C2: ['Learning more about it', 'Knowing the risks', 'Talking it through'],
    DEEP_D1: ['Dominant', 'Top', 'Sadist', 'Rigger', 'Handler / Owner'], DEEP_D2: 'Always the same',
    DEEP_E1: ['Control or surrender', 'Ritual', 'Trust', 'Creativity', 'Intensity'], DEEP_E2: ['With one partner', 'At a party or event', 'Private setting'],
    DEEP_F1: 'A lot of experience', DEEP_F2: ['Practical skills', 'Negotiation', 'Community knowledge'],
    DEEP_G1: ['Talking beforehand', 'Writing it down', 'Clear options and limits', 'Safewords or signals'],
    DEEP_G2: ['Emotional check-in', 'Talking it over later', 'Water, food, blanket'],
    DEEP_I1: ['Workshops and classes', 'Play parties', 'Mentors or educators', 'Volunteering'], DEEP_I2: ['Guide my learning', 'Prepare conversations', 'Revisit as I change']
  },
  switch: {
    DEEP_A1: ['A set of interests', 'A way to connect with others', 'Something I\'m exploring'], DEEP_A2: 'They change with the person or context',
    DEEP_C1: 'Depends on the person', DEEP_C2: ['Trusting the person', 'Talking it through', 'Learning more about it'],
    DEEP_D1: ['Switch', 'Top', 'Bottom', 'Brat', 'Brat tamer', 'Exhibitionist / Performer'], DEEP_D2: 'Change with the person',
    DEEP_E1: ['Play', 'Connection', 'Surprise', 'Sensation', 'Creativity'], DEEP_E2: ['With one partner', 'With several people', 'At a party or event', 'In front of a consenting audience'],
    DEEP_F1: 'Varies by activity', DEEP_F2: ['Practical skills', 'Communication', 'Vocabulary'],
    DEEP_G1: ['Talking beforehand', 'Check-ins during play', 'Clear options and limits'],
    DEEP_G2: ['Cuddles / physical comfort', 'Emotional check-in', 'Quiet time'],
    DEEP_I1: ['Play parties', 'Online community', 'Making friends', 'Munches / social meetups'], DEEP_I2: ['Revisit as I change', 'Share parts later']
  }
};
const TEXTS = {
  sub: { SNAP_03: 'Soft sub, a bit of a pain slut with the right person.', DEEP_D1: 'Rope bottom first, everything else second.' },
  dom: { SNAP_03: 'Strict but warm. Rope top.', DEEP_D1: 'Daddy-dom energy sometimes.' },
  switch: { SNAP_03: 'Mood switch — whoever gets to the rope first.', DEEP_D1: 'Leaning top with new people, bottom with long-term partners.' }
};

const ARCHETYPES = {
  sub: { me: ['ARC_SUBMISSIVE', 'ARC_BOTTOM', 'ARC_ROPE_BOTTOM', 'ARC_SERVICE_SUB', 'ARC_MASOCHIST'], maybe: ['ARC_PET', 'ARC_LITTLE', 'ARC_SLAVE', 'ARC_SENSUALIST', 'ARC_BRAT'] },
  dom: { me: ['ARC_DOMINANT', 'ARC_TOP', 'ARC_RIGGER', 'ARC_SADIST', 'ARC_OWNER'], maybe: ['ARC_HANDLER', 'ARC_BRAT_TAMER', 'ARC_VOYEUR', 'ARC_FETISHIST', 'ARC_CAREGIVER'] },
  switch: { me: ['ARC_SWITCH', 'ARC_TOP', 'ARC_BOTTOM', 'ARC_BRAT', 'ARC_BRAT_TAMER', 'ARC_EXHIBITIONIST'], maybe: ['ARC_RIGGER', 'ARC_ROPE_BOTTOM', 'ARC_EXPLORER', 'ARC_PRIMAL', 'ARC_VOYEUR'] }
};

const NOTEBOOK = {
  sub: { values: ['Hard limits', 'Things to discuss first'], text: 'No fire, no needles, nothing on the neck. Marks only where clothes cover.' },
  dom: { values: ['Hard limits', 'Soft / conditional limits'], text: 'Never play when either of us has been drinking. No breath play, ever.' },
  switch: { values: ['Hard limits', 'Things I\'m unsure about'], text: 'No breath play. Not sure about public scenes yet.' }
};
const CONCEPT_BOUNDARIES = {
  sub: { ACT_FOOTWEAR_CLOTHING: { status: 'discuss_first', details: 'Ask before anything with feet.' } },
  dom: { ACT_DDLG_AGEPLAY_ADULT: { status: 'unsure', details: null } },
  switch: { ACT_DDLG_AGEPLAY_ADULT: { status: 'hard_limit', details: 'Not my thing at all.' } }
};

// Deterministic small variation so not every item in a concept reads the same.
const hash = s => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

export function buildDemoProfile(content, kind) {
  if (!(kind in KIND_INDEX)) throw new Error(`unknown demo kind ${kind}`);
  const k = KIND_INDEX[kind];
  const stamp = '2026-11-29T12:00:00.000Z';
  const tierOf = cid => (TIERS[cid] || 'MMM')[k];
  const optionsOf = q => q.options || [];

  const responses = {};
  for (const c of content.concepts) {
    const tier = tierOf(c.id);
    const t = TIER_RECORD[tier];
    responses[c.id] = {
      concept_id: c.id, ...t, relationship_states: [...t.relationship_states], conditions: [...t.conditions],
      action_directions: directionsFor(c.id, kind, tier), note: null,
      boundary: { status: 'not_disclosed', details: null, shareable: false }, item_version: '1.0', updated_at: stamp
    };
  }

  // An area's answer is the middle of its concepts, so one loved kink doesn't make the whole area loved.
  const order = 'LYEMFUN';
  const domainResponses = {};
  for (const d of content.domains) {
    const tiers = content.concepts.filter(c => c.domain_ids.includes(d.id)).map(c => tierOf(c.id));
    const best = tiers.sort((a, b) => order.indexOf(a) - order.indexOf(b))[Math.floor(tiers.length / 2)] || 'M';
    domainResponses[d.id] = { relationship_states: [...TIER_RECORD[best].relationship_states], updated_at: stamp };
  }

  const limits = HARD_LIMITS[kind];
  const checklist = {};
  for (const it of content.checklist?.items || []) {
    const tier = tierOf(it.concept_id);
    let interest = limits.includes(it.id) ? 'not_interested' : TIER_INTEREST[tier];
    if (it.risk === 'high' && !limits.includes(it.id)) interest = STEP_DOWN[interest] || interest;
    else if (it.risk === 'elevated' && hash(it.id + kind) % 3 === 0) interest = STEP_DOWN[interest] || interest;
    // Nobody answers a whole group the same way: some acts drop a step, some are a no, a few are unknown.
    const h = hash(kind + it.id) % 9;
    if (!limits.includes(it.id) && tier !== 'N') {
      if (h < 2) interest = STEP_DOWN[interest] || interest;
      else if (h === 2 && tier !== 'L') interest = 'not_interested';
      else if (h === 3 && 'EMF'.includes(tier)) interest = 'unfamiliar';
    }
    const yes = interest === 'appealing' || interest === 'curious' || interest === 'fantasy_only';
    let experience = TIER_EXPERIENCE[tier];
    if (interest !== 'appealing' && experience === 'regularly') experience = 'tried';
    if (it.risk === 'high' || !yes) experience = 'never';
    checklist[it.id] = { interest, roles: yes ? rolesFor(it.concept_id, kind) : [], experience, updated_at: stamp };
    const note = CHECKLIST_NOTES[kind][it.id];
    if (note) checklist[it.id].note = note;
  }

  const snapAnswers = {};
  for (const q of content.questionnaires.snapshot.questions) {
    if (q.id === 'SNAP_01') snapAnswers[q.id] = { values: ['Understand myself', 'Find words for what I like', 'Prepare to talk with a partner'] };
    else if (q.id === 'SNAP_02') snapAnswers[q.id] = { value: kind === 'switch' ? 'Fairly familiar' : 'Very familiar' };
    else if (q.id === 'SNAP_03') snapAnswers[q.id] = { values: [...SNAPSHOT[kind].SNAP_03, 'Other (write below)'], text: TEXTS[kind].SNAP_03 };
    else if (q.id === 'SNAP_04') snapAnswers[q.id] = { values: content.domains.map(d => d.id) };
    else if (q.id === 'SNAP_06') snapAnswers[q.id] = { values: [...SNAPSHOT[kind].SNAP_06] };
    else if (q.id === 'SNAP_07') snapAnswers[q.id] = { values: [...SNAPSHOT[kind].SNAP_07] };
    else if (q.id === 'SNAP_08') snapAnswers[q.id] = { value: 'Explore my map' };
    else continue;
    snapAnswers[q.id].item_version = '1.0';
  }

  const deepAnswers = {};
  for (const m of content.questionnaires.deep_map.modules) {
    if (m.id === 'DEEP_H') continue;
    for (const q of m.questions || []) {
      const pick = DEEP[kind][q.id];
      if (pick === undefined) continue;
      const valid = optionsOf(q);
      const vals = (Array.isArray(pick) ? pick : [pick]).filter(v => valid.includes(v));
      deepAnswers[q.id] = q.type === 'single_select' ? { value: vals[0], item_version: '1.0' } : { values: vals, item_version: '1.0' };
      if (TEXTS[kind][q.id]) { deepAnswers[q.id].values.push('Other (write below)'); deepAnswers[q.id].text = TEXTS[kind][q.id]; }
    }
  }

  const archetypes = {};
  const known = new Set((content.archetypes?.archetypes || content.archetypes || []).map(a => a.id));
  const picks = ARCHETYPES[kind];
  for (const id of known) {
    const choice = picks.me.includes(id) ? 'me' : picks.maybe.includes(id) ? 'maybe' : 'not_me';
    archetypes[id] = { choice, updated_at: stamp };
  }

  const beta = {
    schema_version: 1, content_version: content.schema_version || null, ageConfirmedAt: stamp,
    snapshot: { answers: snapAnswers, step: content.questionnaires.snapshot.questions.length - 1, completedAt: stamp },
    domainResponses,
    deep: { answers: deepAnswers, lastModule: 'DEEP_I' },
    responses, checklist, archetypes,
    archetypeSettings: { suggest: true },
    updatedAt: stamp, demo: kind
  };
  const betaPrivate = {
    schema_version: 1,
    notebook: {
      DEEP_H1: { values: [...NOTEBOOK[kind].values], item_version: '1.0' },
      DEEP_H2: { text: NOTEBOOK[kind].text, item_version: '1.0' }
    },
    conceptBoundaries: Object.fromEntries(Object.entries(CONCEPT_BOUNDARIES[kind]).map(([id, v]) => [id, { ...v, shareable: false, updated_at: stamp }])),
    checklistLimits: Object.fromEntries(limits.map(id => [id, true])),
    negotiations: [],
    updatedAt: stamp
  };
  return { beta, betaPrivate };
}
