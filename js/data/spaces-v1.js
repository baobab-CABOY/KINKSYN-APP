// The six moons (0.11.0): every page and every tool of the app lives in exactly one space.
// Order = one full cycle, clockwise from the top; Reflect leads back to Map. Owner's names, 2026-12-23.
// `moon` = the lit part of the disc (64×64 box, centre 32, radius 29). `items`: a tool id, or [label, blurb, icon, action].
export const SPACES = [
  { id: 'map', name: 'Map', nav: 'Map', hint: 'what you like', title: 'Know what you like',
    moon: 'M32 3A29 29 0 0 1 32 61A38 38 0 0 0 32 3Z',
    guide: 'A thin light. Answer a few questions and your map appears.',
    flow: 'Your map gives you words for everything that follows.',
    items: [
      ['Short questionnaire', 'A first map in 5 minutes.', '◔', "app.betaGo('snapshot')"],
      ['Longer questionnaire', 'Kink by kink, at your pace.', '◑', "app.betaGo('deep')"],
      ['Checklist', '122 acts: yes, maybe or no.', '✓', "app.betaGo('checklist')"],
      ['Archetypes', 'Words that may fit you.', '✦', "app.betaGo('archetypes')"],
      'TL_WHOFOR'
    ] },
  { id: 'learn', name: 'Learn', nav: 'Learn', hint: 'how it works', title: 'Know before you go',
    moon: 'M32 3A29 29 0 0 1 32 61Z',
    guide: 'Half lit. What each kink involves, its risks, and how to get good at it.',
    flow: 'What you learn here makes the talk easier.',
    items: [
      ['Library', '55 short articles, with sources.', '❏', 'app.libOpen(null)'],
      ['Every kink, explained', 'Plain words for each one.', 'Aa', 'app.betaWords()'],
      'TL_RISK', 'TL_SKILL',
      ['What research says', '100 references: what they found, and how sure it is.', '⌕', "app.libOpen('SOURCES')"],
      ['Books', 'Twelve titles to go deeper.', '❐', "app.libOpen('BOOKS')"],
      ['Example journeys', 'Follow 10 fictional people.', '☺', 'app.journeyOpen(null)'],
      ['Tutorial', 'The whole app, chapter by chapter.', '▷', 'app.tutorialGo(null)'],
      'TL_SEARCH'
    ] },
  { id: 'negotiate', name: 'Negotiate', nav: 'Negotiate', hint: 'agree on it', title: 'Say it before you play it',
    moon: 'M32 3A29 29 0 0 1 32 61A16 29 0 0 1 32 3Z',
    guide: 'Almost full. Wants, limits, bodies and signals, before anyone is in role.',
    flow: 'What you agree on becomes the plan.',
    items: [
      ['Negotiate together', 'Two people, one screen.', '⇆', "app.betaGo('negotiate')"],
      'TL_SIGNALS', 'TL_BODYMAP', 'TL_HEALTH', 'TL_SCRIPTS', 'TL_VETTING', 'TL_AGREEMENT'
    ] },
  { id: 'play', name: 'Play', nav: 'Play', hint: 'plan the scene', title: 'Plan it, pack it, play it',
    moon: 'M32 3A29 29 0 1 1 31.9 3Z',
    guide: 'Full moon. Plan the scene, check you are ready, keep help close.',
    flow: 'After every full moon comes care.',
    items: ['TL_PLAN', 'TL_READY', 'TL_KIT', 'TL_SAFECALL', 'TL_EMERGENCY'] },
  { id: 'care', name: 'Care and After', nav: 'Care', hint: 'land softly', title: 'Land softly',
    moon: 'M32 3A29 29 0 0 0 32 61Z',
    guide: 'The light goes soft. Come back, rest, and watch the days after.',
    flow: 'When you have landed, look back together.',
    items: ['TL_AFTERCARE', 'TL_DROP', ['Reading on aftercare and drop', 'What helps, and why it happens.', '❏', "app.libOpen('LIB_DROP')"]] },
  { id: 'reflect', name: 'Reflect', nav: 'Reflect', hint: 'what to keep', title: 'Keep what was good',
    moon: 'M32 3A29 29 0 0 0 32 61A38 38 0 0 1 32 3Z',
    guide: 'A last thin light. What worked, what changed, what needs repair.',
    flow: 'What changed goes back into your map, and the moon begins again.',
    items: ['TL_DEBRIEF', 'TL_LIMITS', 'TL_REPAIR', ['Update my checklist', 'Change any answer, any time.', '✓', "app.betaGo('checklist')"]] }
];
export const spaceById = Object.fromEntries(SPACES.map(s => [s.id, s]));
export const spaceOfTool = id => SPACES.find(s => s.items.includes(id))?.id || 'learn';
// Page → the moon that lights up in the menu.
export const SPACE_OF_ROUTE = { snapshot: 'map', deep: 'map', checklist: 'map', archetypes: 'map', map: 'map', library: 'learn', journeys: 'learn', tutorial: 'learn', negotiate: 'negotiate' };
// Names of the older 7-phase cycle, still used by links and by the short questionnaire.
export const SPACE_OF_PHASE = { learn: 'learn', meet: 'negotiate', talk: 'negotiate', prepare: 'play', play: 'play', care: 'care', reflect: 'reflect' };
