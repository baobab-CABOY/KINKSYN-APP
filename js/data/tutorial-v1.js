// Full in-app tutorial (0.9.0-beta): 16 chapters covering every page, the scene cycle and the privacy model.
// `try` buttons run app actions (ids only). `example` = a fictional journey + step to open with their data.
// Generated readable copy: docs/questionnaires/tutorial-v1.md.

export const TUTORIAL = [
  { id: 'T_WELCOME', title: 'Welcome: what this app is (and isn\'t)', minutes: 2,
    body: [
      'Kinky Synapses helps you put words to what you like, talk about it with partners, and do it with care — from the first curious thought to the days after a scene.',
      'It is a private notebook and a set of tools, not a test. There are no scores, no "your type is…", no compatibility ratings, and nothing here is consent to anything.',
      'Everything is optional. Skip anything, change answers any time, stop whenever you want. 18+ only.'
    ],
    try: [['Home', "app.betaGo('home')"]] },
  { id: 'T_PRIVACY', title: 'Your data stays here — set a passphrase', minutes: 2,
    body: [
      'Answers live only in this browser on this device. There is no account, no server, no analytics.',
      'Without a passphrase they are stored unencrypted. With one, the vault is encrypted (AES-256-GCM); the passphrase cannot be recovered if you forget it.',
      'Private things (hard limits, boundaries, the notebook, negotiations, every toolkit entry, root notes) never appear on the map, in images, share links or default exports.',
      'Exports are files you control. Anyone who has the file can read it, unless it is a backup with a passphrase.'
    ],
    try: [['Your data', "app.betaGo('data')"], ['Set a passphrase', 'app.openVaultModal()']] },
  { id: 'T_SNAPSHOT', title: 'Short questionnaire: a five-minute first pass', minutes: 2,
    body: [
      'Nine short questions: why you are here, which areas you want on your map, and how you relate to them.',
      'The last question picks where you go next — your map, the vocabulary, the toolkit for talking, or the community article.'
    ],
    try: [['Open the short questionnaire', "app.betaGo('snapshot')"]] },
  { id: 'T_DEEP', title: 'Longer questionnaire: kink by kink', minutes: 2,
    body: [
      'Optional modules in any order. For each of the 36 concepts you can pick several words (curious, fantasy only, want to try, love it…), which side you like, when, experience and conditions.',
      '"Unanswered" is not "not for me". Module H is a private notebook for boundaries.'
    ],
    try: [['Open the longer questionnaire', "app.betaGo('deep')"]] },
  { id: 'T_CHECKLIST', title: 'Checklist: 122 specific acts', minutes: 3,
    body: [
      'The classic yes / maybe / fantasy / no list, with giving, receiving, watching and being watched, and your experience.',
      '▲ marks acts that need specific knowledge; ▲▲ marks higher-risk acts. Tap "learn" on any act to open its risk lens and the articles about it.',
      'Hard limits go in a private column that never leaves the private part of the app.'
    ],
    try: [['Open checklist', "app.betaGo('checklist')"], ['Risk lens: rope', "app.tkOpenRisk('CHK_040')"]],
    example: ['maya', 1] },
  { id: 'T_ARCHETYPES', title: 'Archetypes: words that may fit', minutes: 2,
    body: [
      'Community words like rigger, switch, brat or service submissive — what they mean, myths, safety notes.',
      'You choose: This is me · Maybe · Not me. Suggestions from your answers are optional and always show why.'
    ],
    try: [['Open archetypes', "app.betaGo('archetypes')"]] },
  { id: 'T_VIEWS', title: 'Views: eight ways to see your map', minutes: 3,
    body: [
      '2D graph and 3D brain (areas first, then branches), Tree (leaves = your words, roots = common "whys"), Wheel, Radar, Grid, List and a Reference glossary.',
      'Warmer words glow more. The slider uses words, never numbers. The Tree\'s roots never change with your answers: tap a leaf to see which motives it often grows from.'
    ],
    try: [['Tree view', "app.betaMap.mode='tree'; app.betaGo('map')"], ['2D graph', "app.betaMap.mode='graph'; app.betaGo('map')"]],
    example: ['sam', 3] },
  { id: 'T_LIBRARY', title: 'Library: know before you go', minutes: 2,
    body: [
      'Short articles with sources: consent frameworks, negotiation, drop, rope and impact safety, breath play, kink vs abuse, the law in Canada, first aid, what research says, practices in depth, community.',
      'The 12 "why" roots live here too, each with examples, research, study searches and a private notes box.'
    ],
    try: [['Open library', 'app.libOpen(null)'], ['Your first 90 days', "app.libOpen('LIB_NEWCOMER')"]] },
  { id: 'T_CYCLE', title: 'Six moons: how the app fits together', minutes: 2,
    body: [
      'Home is one cycle of six spaces: Map → Learn → Negotiate → Play → Care and After → Reflect, and round again. Each holds the tools you need at that moment.',
      'Every tool links to its articles and to the next step. Everything you type in a tool is private.',
      'Help, at the top of every screen, has the emergency steps. The brain in the middle takes colour from your own answers.'
    ],
    try: [['Open home', "app.betaGo('home')"], ['Show me around', 'app.homeGuideGo(0)']] },
  { id: 'T_MEET', title: 'Before meeting someone new', minutes: 2,
    body: [
      'Green & red flags: notice how someone talks about limits, safewords, speed and their exes. Private notes, never a score.',
      'Safe call plan: a friend knows where you are and when you will check in; it builds a message to send them.'
    ],
    try: [['Green & red flags', "app.tkOpen('TL_VETTING')"], ['Safe call plan', "app.tkOpen('TL_SAFECALL')"]],
    example: ['maya', 4] },
  { id: 'T_TALK', title: 'Talk it through: negotiation', minutes: 3,
    body: [
      'Negotiate: two people, one screen, short or long. It sorts what you want into fun, grey and danger zones and suggests play examples and safer swaps.',
      'Add a Signals card, a Body map and a Health card. Pocket flash cards come with the negotiation.',
      'From the summary, "Plan this scene" carries the agreed activities into a scene plan.'
    ],
    try: [['Negotiate', "app.betaGo('negotiate')"], ['Signals card', "app.tkOpen('TL_SIGNALS')"], ['Body map', "app.tkOpen('TL_BODYMAP')"]],
    example: ['theo', 3] },
  { id: 'T_PREPARE', title: 'Prepare and play', minutes: 3,
    body: [
      'Scene plan: what, where, how long, aftercare, next-day check-in — with the kit and risk notes for the chosen acts.',
      'Ready to play?: a quick self-check (rest, food, substances, mood, time). It shows things to consider; you decide.',
      'Safety kit: a packing list from your plan. During play: Signals card full screen, and "Something\'s wrong" for quick steps.'
    ],
    try: [['Scene plan', "app.tkOpen('TL_PLAN')"], ['Ready to play?', "app.tkOpen('TL_READY')"], ['Something\'s wrong', "app.tkOpen('TL_EMERGENCY')"]],
    example: ['kai', 2] },
  { id: 'T_CARE', title: 'Aftercare and the days after', minutes: 2,
    body: [
      'Aftercare plan: what helps you come back — as top, bottom or both — and what doesn\'t. Copy it to a partner.',
      'Drop watch: log how you feel in the following days. Drop is common, even after great scenes; noticing it early helps.'
    ],
    try: [['Aftercare plan', "app.tkOpen('TL_AFTERCARE')"], ['Drop watch', "app.tkOpen('TL_DROP')"]],
    example: ['ines', 3] },
  { id: 'T_REFLECT', title: 'Reflect, update, repair', minutes: 2,
    body: [
      'Scene debrief: what worked, what was hard, what to change; flag checklist answers to update.',
      'Limits review: your Maybes, Fantasies and flagged acts, with review dates.',
      'Repair log: a private record if something went wrong — you decide what happens next.'
    ],
    try: [['Scene debrief', "app.tkOpen('TL_DEBRIEF')"], ['Limits review', "app.tkOpen('TL_LIMITS')"], ['Repair log', "app.tkOpen('TL_REPAIR')"]],
    example: ['jules', 4] },
  { id: 'T_EXAMPLES', title: 'Learn from the 10 example journeys', minutes: 2,
    body: [
      'Ten fictional people use the app their own way. Open one, follow their steps, and every step opens the real page with their data.',
      'Your own answers are kept aside while an example is loaded; nothing is saved.'
    ],
    try: [['Example journeys', 'app.journeyOpen(null)']] },
  { id: 'T_RULES', title: 'Ten habits for doing it right', minutes: 2,
    body: [
      '1 Talk before, out of role and sober. 2 Know the risks of what you plan (risk lens). 3 Agree signals, including one without words.',
      '4 Start simpler than you think. 5 Never add new activities mid-scene. 6 Keep shears, keys, water and a phone close.',
      '7 The person leading keeps watching, safeword or not. 8 Plan aftercare for everyone, and check in the next day.',
      '9 Debrief and update your limits. 10 If something went wrong, write it down early and get support — it is never your fault to be harmed.'
    ],
    try: [['Back to home', "app.betaGo('home')"]] }
];
