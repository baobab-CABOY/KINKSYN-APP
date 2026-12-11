// PROVISIONAL toolkit content (0.8.0-beta): 20 tools placed on the "scene cycle", their form fields,
// and the static content some tools use (kit rules, risk notes, scripts, emergency steps, body zones).
// Everything a person types into a tool is stored in betaPrivate.toolkit (never in graph, share links, PNG, Dyad).
// Field types: one (single choice; tap again clears), many (multi), text, long (textarea), items (checklist ids),
// scene (a saved scene plan), nego (a saved negotiation). Option `note` = shown when picked ("things to consider").
// No tool computes a score, percentage or verdict. Needs owner + educator review (docs/TOOLKIT.md).

export const TOOLKIT_VERSION = '1.0.0';

// The scene cycle: every tool and existing beta page sits in one phase. Order matters (UI + "next step").
export const PHASES = [
  { id: 'learn', label: 'Learn & know yourself', blurb: 'What you like, what it involves, what it takes to do well.', pages: [['snapshot', 'Snapshot'], ['checklist', 'Checklist'], ['archetypes', 'Archetypes'], ['library', 'Library']] },
  { id: 'meet', label: 'Meet & vet', blurb: 'Meeting someone new without skipping the safety habits.', pages: [] },
  { id: 'talk', label: 'Talk & agree', blurb: 'Negotiation, signals, bodies and boundaries — before anyone is in role.', pages: [['negotiate', 'Negotiate']] },
  { id: 'prepare', label: 'Prepare', blurb: 'Plan the scene, check you are ready, pack the kit.', pages: [] },
  { id: 'play', label: 'During play', blurb: 'Signals at hand and a plan if something goes wrong.', pages: [] },
  { id: 'care', label: 'Aftercare', blurb: 'Coming back, and the days after.', pages: [] },
  { id: 'reflect', label: 'Reflect & repair', blurb: 'What worked, what to change, what to update.', pages: [['checklist', 'Update checklist']] }
];

const YN = [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }, { id: 'unsure', label: 'Not sure' }];

export const TOOLS = [
  {
    id: 'TL_SEARCH', phase: 'learn', kind: 'custom', icon: '⌕', title: 'Search everything',
    blurb: 'One search across the library, tools, concepts and the 122 checklist acts.', library: []
  },
  {
    id: 'TL_RISK', phase: 'learn', kind: 'custom', icon: '◬', title: 'Risk lens',
    blurb: 'Pick any act: risk level, what can go wrong, how people lower the risk, what to learn first.', library: ['LIB_FRAMEWORKS', 'LIB_EDGE']
  },
  {
    id: 'TL_SKILL', phase: 'learn', kind: 'custom', icon: '↗', title: 'Skill path',
    blurb: 'For acts that need skill: tick the learning steps you have done. Steps, not a grade.', library: ['LIB_EDGE', 'LIB_ROPE', 'LIB_IMPACT'],
    steps: [
      { id: 'read', label: 'Read the basics and the risks' },
      { id: 'ask', label: 'Asked experienced people my questions' },
      { id: 'class', label: 'Watched a class or demo in person' },
      { id: 'practice', label: 'Practised on objects or myself' },
      { id: 'mentor', label: 'Practised with a mentor watching' },
      { id: 'firstaid', label: 'Know the first aid for it' },
      { id: 'ready', label: 'Ready to negotiate it with a partner' }
    ]
  },
  {
    id: 'TL_WHOFOR', phase: 'learn', kind: 'log', icon: '⇄', title: 'Who is it for?',
    blurb: 'For one activity: who is doing it, and who is it for? Names the giving / receiving shape (after Betty Martin\'s Wheel of Consent).',
    library: ['LIB_WHO_FOR'],
    fields: [
      { id: 'what', type: 'text', label: 'Activity', placeholder: 'e.g. back massage, spanking, being told what to wear' },
      { id: 'doer', type: 'one', label: 'Who is doing it?', options: [{ id: 'me', label: 'Me' }, { id: 'them', label: 'The other person' }] },
      { id: 'for', type: 'one', label: 'Who is it mainly for?', options: [{ id: 'me', label: 'Me' }, { id: 'them', label: 'The other person' }, { id: 'both', label: 'Both of us' }] },
      { id: 'note', type: 'long', label: 'What I notice', placeholder: 'Does it feel like a gift, a favour, a want of my own?' }
    ]
  },
  {
    id: 'TL_VETTING', phase: 'meet', kind: 'card', icon: '⚑', title: 'Green & red flags',
    blurb: 'Notice how a new person talks about consent, limits and other people. Private notes, not a verdict on anyone.',
    library: ['LIB_ABUSE', 'LIB_COMMUNITY', 'LIB_VIOLATIONS'],
    fields: [
      { id: 'who', type: 'text', label: 'Who (a nickname is enough)' },
      { id: 'green', type: 'many', label: 'Green flags I noticed', options: [
        { id: 'asks', label: 'Asks what I want and listens' },
        { id: 'limits', label: 'Brings up limits and safewords first' },
        { id: 'slow', label: 'Happy to go slowly; first meeting without play' },
        { id: 'refs', label: 'People I trust know them' },
        { id: 'no_ok', label: 'Took a no without sulking' },
        { id: 'aftercare', label: 'Talks about aftercare' },
        { id: 'learning', label: 'Talks about what they are still learning' },
        { id: 'safecall', label: 'Fine with me having a safe call' }
      ] },
      { id: 'red', type: 'many', label: 'Red flags I noticed', options: [
        { id: 'rush', label: 'Pushes to meet or play fast', note: 'Rushing past your pace is one of the most common early warning signs.' },
        { id: 'no_limits', label: 'Says they have no limits, or mocks mine', note: 'Limits are part of safe play; mocking them predicts ignoring them.' },
        { id: 'no_safeword', label: '"Real" subs / doms don\'t need safewords', note: 'This is a myth used to remove the easiest way to stop.' },
        { id: 'secret', label: 'Wants secrecy, no safe call, no friends told', note: 'Isolation removes your support. A safe call is standard practice.' },
        { id: 'exes', label: 'Every ex was "crazy"', note: 'Notice patterns in how someone talks about past partners.' },
        { id: 'substances', label: 'Wants to play drunk or high', note: 'Substances lower judgment and the ability to consent.' },
        { id: 'blacklist', label: 'Warnings about them from the community', note: 'Take warnings seriously; ask organisers or people you trust.' },
        { id: 'guilt', label: 'Uses guilt, "prove it", or "a real sub would"', note: 'Pressure to prove devotion is a recognised sign of coercion.' },
        { id: 'online_only', label: 'Refuses a video call or voice before meeting', note: 'Many people ask for one call before meeting to confirm who they are.' }
      ] },
      { id: 'gut', type: 'one', label: 'My gut says', options: [{ id: 'good', label: 'Feels good' }, { id: 'unsure', label: 'Unsure — go slower' }, { id: 'no', label: 'Not for me' }] },
      { id: 'note', type: 'long', label: 'Notes' }
    ]
  },
  {
    id: 'TL_SAFECALL', phase: 'meet', kind: 'card', icon: '☎', title: 'Safe call plan',
    blurb: 'Meeting someone new: a friend knows where you are and when you will check in. Builds a message you can send them.',
    library: ['LIB_COMMUNITY'],
    fields: [
      { id: 'friend', type: 'text', label: 'My safe-call friend' },
      { id: 'who', type: 'text', label: 'Who I am meeting (name / handle / profile)' },
      { id: 'where', type: 'text', label: 'Where' },
      { id: 'when', type: 'text', label: 'Start time' },
      { id: 'checkin', type: 'text', label: 'I will check in by' },
      { id: 'ok_word', type: 'text', label: 'All-clear word (must be in my "all fine" message)', placeholder: 'e.g. pineapple' },
      { id: 'help_word', type: 'text', label: 'Help word (means call me / come get me)' },
      { id: 'if_silent', type: 'one', label: 'If I don\'t check in, my friend should', options: [{ id: 'call', label: 'Call me, then call again in 15 min' }, { id: 'come', label: 'Come to the address' }, { id: 'police', label: 'Call emergency services after 30 min' }] },
      { id: 'transport', type: 'one', label: 'Getting home', options: [{ id: 'own', label: 'My own way (car, transit, taxi money)' }, { id: 'friend', label: 'Friend picks me up' }, { id: 'them', label: 'They drive me', note: 'Relying on the person you are meeting for transport makes it harder to leave.' }] },
      { id: 'note', type: 'long', label: 'Anything else my friend should know' }
    ]
  },
  {
    id: 'TL_SIGNALS', phase: 'talk', kind: 'card', icon: '●', title: 'Signals & safewords card',
    blurb: 'Your words and non-verbal signals in one card, with what happens when someone uses them. Full-screen during play.',
    library: ['LIB_SIGNALS', 'LIB_HEADSPACE'],
    fields: [
      { id: 'red', type: 'text', label: 'Stop word', placeholder: 'Red' },
      { id: 'yellow', type: 'text', label: 'Slow-down word', placeholder: 'Yellow' },
      { id: 'green', type: 'text', label: 'Keep-going word', placeholder: 'Green' },
      { id: 'nonverbal', type: 'many', label: 'Non-verbal stop', options: [
        { id: 'drop', label: 'Drop the object in my hand' }, { id: 'taps', label: 'Three taps' }, { id: 'hum', label: 'A hummed tune' },
        { id: 'squeeze', label: 'Two hand squeezes, no answer = stop' }, { id: 'snap', label: 'Snap fingers' }
      ] },
      { id: 'nonverbal_other', type: 'text', label: 'Other non-verbal signal' },
      { id: 'checkin', type: 'one', label: 'Check-in question', options: [{ id: 'colour', label: '"Colour?"' }, { id: 'number', label: '"Where are you, 1 to 5?"' }, { id: 'squeeze', label: 'Hand squeeze' }, { id: 'talk', label: '"Talk to me"' }] },
      { id: 'nostop', type: 'one', label: '"No" and "stop" during the scene', options: [
        { id: 'mean', label: 'Always mean stop' },
        { id: 'role', label: 'Can be part of the role — only the stop word stops', note: 'Only works with a stop word everyone remembers and a non-verbal signal as backup.' }
      ] },
      { id: 'on_red', type: 'many', label: 'When someone signals stop', options: [
        { id: 'stop', label: 'Everything stops at once' }, { id: 'release', label: 'Release restraints first' }, { id: 'role', label: 'Drop the role, use real names' },
        { id: 'care', label: 'Water, blanket, sit together' }, { id: 'later', label: 'Talk about why later, not now' }, { id: 'nofault', label: 'No sulking, no blame' }
      ] },
      { id: 'note', type: 'long', label: 'Other agreements' }
    ]
  },
  {
    id: 'TL_BODYMAP', phase: 'talk', kind: 'custom', icon: '◍', title: 'Body map',
    blurb: 'Tap areas: OK, ask first, or off-limits, plus injuries. Copy it into a negotiation.', library: ['LIB_IMPACT', 'LIB_ROPE', 'LIB_ACCESS']
  },
  {
    id: 'TL_HEALTH', phase: 'talk', kind: 'card', icon: '✚', title: 'Health & emergency card',
    blurb: 'What a partner needs to know to keep you safe, and who to call. You choose what to share.',
    library: ['LIB_FIRSTAID', 'LIB_HEALTH', 'LIB_ACCESS'],
    fields: [
      { id: 'flags', type: 'many', label: 'Quick flags', options: [
        { id: 'asthma', label: 'Asthma / breathing condition', note: 'Keep inhalers within reach; avoid anything that restricts the chest or face.' },
        { id: 'heart', label: 'Heart or blood-pressure condition', note: 'Intense scenes raise heart rate; agree on lower intensity and more check-ins.' },
        { id: 'epilepsy', label: 'Epilepsy / seizures', note: 'Avoid restraint you cannot release fast; know seizure first aid.' },
        { id: 'diabetes', label: 'Diabetes', note: 'Keep fast sugar nearby; long scenes need snack breaks.' },
        { id: 'blood', label: 'Bleeding or bruising easily / blood thinners', note: 'Impact and clamps mark more and can cause deeper bruising.' },
        { id: 'joints', label: 'Joint or back problems / hypermobility', note: 'Choose positions with support; shorter holds.' },
        { id: 'latex', label: 'Latex allergy', note: 'Use nitrile gloves and non-latex barriers.' },
        { id: 'ptsd', label: 'Trauma responses (freeze, flashbacks)', note: 'Agree on what freeze looks like and what helps.' }
      ] },
      { id: 'injuries', type: 'long', label: 'Injuries, surgery, sensitive areas' },
      { id: 'meds', type: 'long', label: 'Medication or allergies a partner should know' },
      { id: 'sti', type: 'text', label: 'Last sexual-health test (date or "not yet")' },
      { id: 'contact', type: 'text', label: 'Emergency contact (name + phone)' },
      { id: 'note', type: 'long', label: 'Anything else' }
    ]
  },
  {
    id: 'TL_SCRIPTS', phase: 'talk', kind: 'custom', icon: '❝', title: 'Words to say',
    blurb: 'Ready phrases for asking, saying no, slowing down, renegotiating and repairing. Copy one or write your own.', library: ['LIB_NEGOTIATION', 'LIB_REPAIR']
  },
  {
    id: 'TL_AGREEMENT', phase: 'talk', kind: 'card', icon: '§', title: 'Dynamic agreement',
    blurb: 'For ongoing D/s or protocol relationships: scope, off-limits areas, rituals, how to pause, review date. A communication tool, not a legal contract.',
    library: ['LIB_POWER', 'LIB_ABUSE', 'LIB_LAW_CA'],
    fields: [
      { id: 'names', type: 'text', label: 'Who (names or titles)' },
      { id: 'scope', type: 'one', label: 'When is the dynamic on?', options: [
        { id: 'scenes', label: 'Only in scenes' }, { id: 'set', label: 'At agreed times' }, { id: 'most', label: 'Most of the time' },
        { id: 'full', label: 'Full time (24/7)', note: 'Full-time dynamics need clear off areas, a pause word and regular reviews.' }
      ] },
      { id: 'off', type: 'many', label: 'Areas where the dynamic never applies', options: [
        { id: 'work', label: 'Work' }, { id: 'kids', label: 'Children' }, { id: 'money', label: 'Money and debts' }, { id: 'health', label: 'Health and medical decisions' },
        { id: 'family', label: 'Family' }, { id: 'friends', label: 'Friendships' }, { id: 'faith', label: 'Faith / beliefs' }, { id: 'housing', label: 'Housing' }
      ] },
      { id: 'rituals', type: 'long', label: 'Protocols, rituals, titles' },
      { id: 'gives', type: 'long', label: 'What each person gives and gets' },
      { id: 'pause', type: 'text', label: 'Pause word / how either can step out' },
      { id: 'others', type: 'long', label: 'Other partners and play outside' },
      { id: 'rhythm', type: 'one', label: 'Check-ins', options: [{ id: 'daily', label: 'Daily' }, { id: 'weekly', label: 'Weekly' }, { id: 'monthly', label: 'Monthly' }] },
      { id: 'review', type: 'text', label: 'Next full review (date)' },
      { id: 'end', type: 'long', label: 'If it ends: how we will end it with care' }
    ]
  },
  {
    id: 'TL_PLAN', phase: 'prepare', kind: 'log', icon: '▤', title: 'Scene plan',
    blurb: 'Turns a negotiation or your checklist into a plan: what, where, how long, kit, risks, aftercare, next-day check-in.',
    library: ['LIB_NEGOTIATION', 'LIB_AFTERCARE'],
    fields: [
      { id: 'title', type: 'text', label: 'Name for this scene' },
      { id: 'with', type: 'text', label: 'With' },
      { id: 'when', type: 'text', label: 'When' },
      { id: 'where', type: 'text', label: 'Where (and is it private?)' },
      { id: 'nego', type: 'nego', label: 'From a saved negotiation (optional)' },
      { id: 'items', type: 'items', label: 'Activities', help: 'Picked from the checklist. Your Yes / Maybe answers are suggested first.' },
      { id: 'length', type: 'one', label: 'Length', options: [{ id: 'short', label: 'Under 30 min' }, { id: 'mid', label: '30–90 min' }, { id: 'long', label: 'Longer', note: 'Long scenes need water and bathroom breaks and more check-ins.' }] },
      { id: 'aftercare', type: 'long', label: 'Aftercare: who, where, what' },
      { id: 'nextday', type: 'text', label: 'Next-day check-in (when, how)' },
      { id: 'safecall', type: 'one', label: 'Someone knows where I am', options: [{ id: 'yes', label: 'Yes' }, { id: 'na', label: 'Not needed (known partner, at home)' }, { id: 'no', label: 'No', note: 'With a new partner, a safe call is a standard safety step.' }] },
      { id: 'note', type: 'long', label: 'Notes' }
    ]
  },
  {
    id: 'TL_READY', phase: 'prepare', kind: 'log', icon: '◔', title: 'Ready to play?',
    blurb: 'A two-minute self check before a scene: body, mood, substances, time. Shows things to consider; you decide.',
    library: ['LIB_HEADSPACE', 'LIB_FRAMEWORKS'],
    fields: [
      { id: 'sleep', type: 'one', label: 'Rest', options: [{ id: 'good', label: 'Rested' }, { id: 'ok', label: 'OK' }, { id: 'tired', label: 'Tired', note: 'Tiredness lowers pain tolerance, judgment and reaction time — consider a lighter or shorter scene.' }] },
      { id: 'food', type: 'one', label: 'Eaten and drunk water?', options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'Not really', note: 'Low blood sugar and dehydration make fainting more likely.' }] },
      { id: 'body', type: 'many', label: 'Body today', options: [
        { id: 'pain', label: 'Pain or soreness', note: 'Tell your partner where; leave those areas out.' },
        { id: 'ill', label: 'Feeling unwell', note: 'Illness changes how the body reacts. Postponing is a normal choice.' },
        { id: 'injury', label: 'New injury or marks still healing', note: 'Do not play on healing marks or injuries.' },
        { id: 'meds', label: 'New medication', note: 'Some medicines change bruising, blood pressure or sensation.' }
      ] },
      { id: 'subs', type: 'one', label: 'Alcohol or other substances', options: [
        { id: 'none', label: 'None' },
        { id: 'little', label: 'A little', note: 'Even a little changes judgment and pain perception. Keep intensity lower than planned.' },
        { id: 'more', label: 'More than a little', note: 'Consent and safe judgment are hard to guarantee. Most educators would say: not tonight.' }
      ] },
      { id: 'mood', type: 'many', label: 'Mood', options: [
        { id: 'calm', label: 'Calm' }, { id: 'excited', label: 'Excited' },
        { id: 'anxious', label: 'Anxious', note: 'Say so; agree on more check-ins or a gentler start.' },
        { id: 'sad', label: 'Low or sad', note: 'Intense scenes can deepen a low mood afterwards (drop). Plan extra aftercare or choose something gentle.' },
        { id: 'angry', label: 'Angry or irritable', note: 'Play is not a good way to settle real conflict; talk first.' },
        { id: 'numb', label: 'Numb or far away', note: 'Feeling disconnected before starting can make it harder to notice limits.' }
      ] },
      { id: 'conflict', type: 'one', label: 'Unresolved tension with my partner?', options: [{ id: 'no', label: 'No' }, { id: 'yes', label: 'Yes', note: 'Talk it through first, out of role.' }] },
      { id: 'time', type: 'one', label: 'Time', options: [{ id: 'enough', label: 'Plenty of time, incl. aftercare' }, { id: 'tight', label: 'Rushed', note: 'Rushing usually cuts negotiation or aftercare. Consider a shorter plan.' }] },
      { id: 'decision', type: 'one', label: 'My decision', options: [{ id: 'go', label: 'Go as planned' }, { id: 'adjust', label: 'Go, but adjusted' }, { id: 'later', label: 'Another day' }] },
      { id: 'note', type: 'long', label: 'Notes' }
    ]
  },
  {
    id: 'TL_KIT', phase: 'prepare', kind: 'custom', icon: '▣', title: 'Safety kit',
    blurb: 'A packing list built from a scene plan or your checklist answers. Tick items as you pack.', library: ['LIB_FIRSTAID', 'LIB_ROPE']
  },
  {
    id: 'TL_EMERGENCY', phase: 'play', kind: 'custom', icon: '!', title: 'Something\'s wrong',
    blurb: 'Quick steps for fainting, numbness, panic, burns, breathing trouble. Not a substitute for a first-aid course.', library: ['LIB_FIRSTAID']
  },
  {
    id: 'TL_AFTERCARE', phase: 'care', kind: 'card', icon: '♡', title: 'Aftercare plan',
    blurb: 'What helps you come back after a scene — as top, bottom or both — and what doesn\'t. Copy it to a partner.',
    library: ['LIB_AFTERCARE', 'LIB_DROP'],
    fields: [
      { id: 'role', type: 'many', label: 'This plan is for when I am', options: [{ id: 'top', label: 'Leading / giving' }, { id: 'bottom', label: 'Following / receiving' }, { id: 'switch', label: 'Either' }] },
      { id: 'body', type: 'many', label: 'Body', options: [
        { id: 'water', label: 'Water' }, { id: 'snack', label: 'Something sweet or salty' }, { id: 'blanket', label: 'Blanket / warmth' },
        { id: 'marks', label: 'Check and care for marks' }, { id: 'shower', label: 'Shower or bath' }, { id: 'rest', label: 'Lie down a while' }
      ] },
      { id: 'heart', type: 'many', label: 'Feelings', options: [
        { id: 'hold', label: 'Being held' }, { id: 'praise', label: 'Praise and reassurance' }, { id: 'talk', label: 'Talking about it' },
        { id: 'quiet', label: 'Quiet together' }, { id: 'space', label: 'Some space alone' }, { id: 'laugh', label: 'Something light — a film, jokes' }
      ] },
      { id: 'later', type: 'many', label: 'In the following days', options: [
        { id: 'text', label: 'A message the next day' }, { id: 'call', label: 'A call' }, { id: 'see', label: 'Seeing each other soon' }, { id: 'debrief', label: 'A proper debrief within a week' }
      ] },
      { id: 'avoid', type: 'long', label: 'What does NOT help me' },
      { id: 'self', type: 'long', label: 'What I can do for myself' }
    ]
  },
  {
    id: 'TL_DROP', phase: 'care', kind: 'log', icon: '☾', title: 'Drop watch',
    blurb: 'Log how you feel in the days after a scene. Drop is common; noticing it early helps. No scores.',
    library: ['LIB_DROP', 'LIB_MENTAL'],
    fields: [
      { id: 'scene', type: 'scene', label: 'After which scene (optional)' },
      { id: 'when', type: 'one', label: 'When', options: [{ id: 'same', label: 'Same day' }, { id: 'next', label: 'Next day' }, { id: 'days', label: '2–3 days after' }, { id: 'later', label: 'Later' }] },
      { id: 'feel', type: 'many', label: 'I feel', options: [
        { id: 'fine', label: 'Fine, glowing' }, { id: 'tired', label: 'Exhausted' }, { id: 'sad', label: 'Sad / teary' }, { id: 'empty', label: 'Empty' },
        { id: 'irritable', label: 'Irritable' }, { id: 'shame', label: 'Ashamed or guilty' }, { id: 'clingy', label: 'Need closeness' }, { id: 'anxious', label: 'Anxious' }
      ] },
      { id: 'helped', type: 'many', label: 'What helped', options: [
        { id: 'sleep', label: 'Sleep' }, { id: 'food', label: 'Food & water' }, { id: 'partner', label: 'Talking to my partner' }, { id: 'friend', label: 'Talking to a friend' },
        { id: 'outside', label: 'Going outside' }, { id: 'routine', label: 'Normal routine' }, { id: 'nothing', label: 'Nothing yet' }
      ] },
      { id: 'support', type: 'one', label: 'Do I need more support?', options: [
        { id: 'no', label: 'No' },
        { id: 'partner', label: 'I want to tell my partner', note: 'Words to say → "Asking for aftercare later" has phrases.' },
        { id: 'pro', label: 'It has lasted a while or brought up old pain', note: 'Consider a kink-aware therapist (KAP directory in the library).' },
        { id: 'unsafe', label: 'I don\'t feel safe', note: 'If you might hurt yourself, call or text 988 (Canada and US) or your local emergency number now.' }
      ] },
      { id: 'note', type: 'long', label: 'Notes' }
    ]
  },
  {
    id: 'TL_DEBRIEF', phase: 'reflect', kind: 'log', icon: '✎', title: 'Scene debrief',
    blurb: 'Afterwards, out of role: what worked, what was hard, what to change. Links straight to updating your checklist.',
    library: ['LIB_REPAIR', 'LIB_AFTERCARE'],
    fields: [
      { id: 'scene', type: 'scene', label: 'Which scene (optional)' },
      { id: 'words', type: 'many', label: 'Words for how it felt', options: [
        { id: 'connected', label: 'Connected' }, { id: 'free', label: 'Free' }, { id: 'intense', label: 'Intense' }, { id: 'playful', label: 'Playful' },
        { id: 'safe', label: 'Safe' }, { id: 'unsure', label: 'Unsure' }, { id: 'too_much', label: 'Too much' }, { id: 'flat', label: 'Flat' }
      ] },
      { id: 'good', type: 'long', label: 'What worked' },
      { id: 'hard', type: 'long', label: 'What was hard' },
      { id: 'signals', type: 'one', label: 'Did signals work?', options: [...YN, { id: 'unused', label: 'Not needed' }] },
      { id: 'aftercare', type: 'one', label: 'Was aftercare enough?', options: YN },
      { id: 'update', type: 'items', label: 'Checklist answers I want to update', help: 'Opens each in the checklist.' },
      { id: 'change', type: 'long', label: 'Next time I will…' },
      { id: 'crossed', type: 'one', label: 'Was a limit crossed?', options: [{ id: 'no', label: 'No' }, { id: 'mis', label: 'A misunderstanding', note: 'Scene debrief + Words to say → Repair can help.' }, { id: 'yes', label: 'Yes', note: 'Use the private Repair log; you decide what happens next.' }] }
    ]
  },
  {
    id: 'TL_LIMITS', phase: 'reflect', kind: 'custom', icon: '⟲', title: 'Limits review',
    blurb: 'Limits change. See your Maybe / Fantasy answers and anything your debriefs flagged, and mark when you last reviewed them.', library: ['LIB_POWER', 'LIB_REPAIR']
  },
  {
    id: 'TL_REPAIR', phase: 'reflect', kind: 'log', icon: '⚕', title: 'Repair log',
    blurb: 'Private record when something went wrong: what happened, how you feel, what you need. Writing it down early helps whatever you decide.',
    library: ['LIB_VIOLATIONS', 'LIB_REPAIR', 'LIB_ABUSE', 'LIB_LAW_CA'],
    fields: [
      { id: 'when', type: 'text', label: 'When it happened' },
      { id: 'what', type: 'long', label: 'What happened (in my words)' },
      { id: 'kind', type: 'one', label: 'Right now it feels like', options: [
        { id: 'mis', label: 'A misunderstanding' }, { id: 'crossed', label: 'A limit was crossed' },
        { id: 'deliberate', label: 'It was deliberate', note: 'Your safety comes first. You do not owe anyone a repair conversation.' },
        { id: 'unsure', label: 'I\'m not sure yet' }
      ] },
      { id: 'feel', type: 'many', label: 'I feel', options: [{ id: 'hurt', label: 'Hurt' }, { id: 'angry', label: 'Angry' }, { id: 'confused', label: 'Confused' }, { id: 'scared', label: 'Scared' }, { id: 'guilty', label: 'Guilty' }, { id: 'numb', label: 'Numb' }, { id: 'ok', label: 'Mostly OK' }] },
      { id: 'need', type: 'many', label: 'What I need', options: [
        { id: 'apology', label: 'An acknowledgement' }, { id: 'change', label: 'A change in how we play' }, { id: 'pause', label: 'A pause' },
        { id: 'end', label: 'No more contact' }, { id: 'friend', label: 'To tell a friend' }, { id: 'medical', label: 'Medical care' },
        { id: 'organiser', label: 'To tell event organisers' }, { id: 'report', label: 'Information about reporting', note: 'Library → Consent and the law. A lawyer or a sexual-assault centre can explain options without pressure.' }
      ] },
      { id: 'next', type: 'long', label: 'Next steps' }
    ]
  }
];

// ---------------------------------------------------------------------------------------------
// Safety kit rules. `always` items show for every plan; others when a planned act matches.
export const KIT_ITEMS = [
  { id: 'K_WATER', label: 'Water and a snack', always: true },
  { id: 'K_BLANKET', label: 'Blanket or warm layer', always: true },
  { id: 'K_PHONE', label: 'Phone charged, emergency number and the address known', always: true },
  { id: 'K_FIRSTAID', label: 'Basic first-aid kit (plasters, gauze, gloves, antiseptic wipes)', always: true },
  { id: 'K_SIGNALS', label: 'Signals card agreed (stop word + non-verbal)', always: true },
  { id: 'K_SHEARS', label: 'Safety shears (blunt-tip) within reach', concepts: ['ACT_BONDAGE_RESTRAINT'], items: ['CHK_042', 'CHK_050'] },
  { id: 'K_KEYS', label: 'Keys for any locks, cuffs or chastity device — within reach', concepts: ['ACT_BONDAGE_RESTRAINT', 'ACT_POSITIONAL_RESTRAINT'], items: ['CHK_089'] },
  { id: 'K_COLD', label: 'Cold pack for bruises', concepts: ['ACT_IMPACT_PLAY'] },
  { id: 'K_PILLOW', label: 'Pillow to practise aim on first', items: ['CHK_030', 'CHK_031', 'CHK_032'] },
  { id: 'K_CANDLE', label: 'Low-temperature play candles + a bowl of water', items: ['CHK_036'] },
  { id: 'K_TOWEL', label: 'Wet towel and fire extinguisher, a trained spotter', items: ['CHK_026'] },
  { id: 'K_SHARPS', label: 'Sterile single-use sharps, nitrile gloves, sharps container', items: ['CHK_024', 'CHK_025'] },
  { id: 'K_ESTIM', label: 'Body-safe electrical toy only; nothing above the waist', items: ['CHK_023'] },
  { id: 'K_BARRIERS', label: 'Condoms / barriers, body-safe lube, toy cleaner', concepts: ['ACT_EROTIC_TOUCH'], items: ['CHK_104'] },
  { id: 'K_FLOOR', label: 'Clear floor and furniture edges (blindfolds / balance)', concepts: ['ACT_BLINDFOLD_SENSORY'], items: ['CHK_046'] },
  { id: 'K_PADS', label: 'Knee pads or cushions for kneeling', items: ['CHK_010', 'CHK_047'] },
  { id: 'K_DEROLE', label: 'A de-role ritual agreed (names, hug, drink)', concepts: ['ACT_ROLEPLAY', 'ACT_CHARACTER_PERSONA', 'ACT_HEADSPACE', 'ACT_PET_PLAY_ADULT', 'ACT_DDLG_AGEPLAY_ADULT'], items: ['CHK_005'] },
  { id: 'K_NODRIVE', label: 'No driving until fully back (deep headspace)', concepts: ['ACT_HEADSPACE'], items: ['CHK_084', 'CHK_085'] },
  { id: 'K_STORAGE', label: 'Agreed storage and deletion for photos / video', items: ['CHK_077', 'CHK_079'] },
  { id: 'K_SUGAR', label: 'Fast sugar (juice, sweets) for long or intense scenes', concepts: ['ACT_EDGING_PACING', 'ACT_IMPACT_PLAY'] }
];

// Risk notes per concept (used by Risk lens and Scene plan). Short, original wording; per-act notes
// from negotiation-v1.js SAFETY_NOTES are shown on top. `learn` = what to learn first.
export const RISK_NOTES = {
  ACT_POWER_EXCHANGE: { risks: ['Hard to say no from inside a role', 'Pressure can blur into coercion'], care: ['Agree limits out of role', 'Pause word that always works'], learn: 'Negotiation and check-ins' },
  ACT_SENSATION_PLAY: { risks: ['Skin damage, marks', 'Some acts (breath, blades, fire, needles) carry serious risk'], care: ['Start light, short durations', 'Know which acts need training'], learn: 'Anatomy basics and which acts are edge play' },
  ACT_IMPACT_PLAY: { risks: ['Bruising, broken skin', 'Kidney, spine or joint injury from bad placement', 'Visible marks'], care: ['Stay on large muscles', 'Warm up and build slowly', 'Practise aim on a pillow'], learn: 'Safe zones and tool control' },
  ACT_TEMPERATURE_PLAY: { risks: ['Burns from hot wax or oils', 'Cold injury from long ice contact'], care: ['Test on your own arm', 'Keep moving', 'Water nearby'], learn: 'Candle types and burn first aid' },
  ACT_TICKLING: { risks: ['Breathlessness, panic when restrained'], care: ['Pause often', 'Non-verbal stop signal'], learn: 'Reading breathing' },
  ACT_BONDAGE_RESTRAINT: { risks: ['Nerve compression (often radial nerve, upper arm)', 'Circulation loss', 'Falls'], care: ['Shears within reach', 'Check hands and movement often', 'Never leave someone alone'], learn: 'Nerve-safe placement, quick release' },
  ACT_POSITIONAL_RESTRAINT: { risks: ['Joint strain', 'Fainting when standing still long'], care: ['Short holds', 'Support and padding'], learn: 'Positional fainting signs' },
  ACT_BLINDFOLD_SENSORY: { risks: ['Falls, disorientation', 'Panic', 'Blocked breathing with hoods'], care: ['Guide movement', 'Keep nose and mouth clear'], learn: 'Non-verbal signals' },
  ACT_ROLEPLAY: { risks: ['Real feelings or trauma touched by the scenario', 'Hard to step out of role'], care: ['Agree words, topics, start and end', 'De-role ritual'], learn: 'Scenario negotiation' },
  ACT_CHARACTER_PERSONA: { risks: ['Blurring between role and self'], care: ['Clear start and end'], learn: 'De-roling' },
  ACT_HEADSPACE: { risks: ['Reduced judgment and pain awareness', 'Drop afterwards'], care: ['No new activities mid-scene', 'Bring back slowly'], learn: 'Altered states and drop' },
  ACT_TRUST_VULNERABILITY: { risks: ['Emotional overwhelm'], care: ['Plan aftercare'], learn: 'Aftercare' },
  ACT_EDGING_PACING: { risks: ['Overstimulation can remove words', 'Skin or circulation issues with chastity devices'], care: ['Non-verbal stop', 'Check skin, keys within reach'], learn: 'Reading non-verbal cues' },
  ACT_EROTIC_TOUCH: { risks: ['STIs', 'Unprotected shared toys'], care: ['Talk testing and barriers', 'Clean or cover toys'], learn: 'Sexual-health basics' },
  ACT_EXHIBITIONISM_CONSENSUAL: { risks: ['Being outed', 'Images shared without consent'], care: ['Agree storage and deletion', 'Remove identifying details'], learn: 'Digital privacy' },
  ACT_VOYEURISM_CONSENSUAL: { risks: ['Watching people who did not agree to be watched'], care: ['Only where everyone consented'], learn: 'Event etiquette' },
  ACT_ONGOING_DYNAMICS: { risks: ['Drift into control without review', 'Burnout'], care: ['Off-limit areas', 'Scheduled reviews'], learn: 'Dynamic agreements' },
  ACT_RELATIONSHIP_AGREEMENTS: { risks: ['Believing a contract replaces ongoing consent'], care: ['Review dates, exit clause'], learn: 'Consent and the law' },
  ACT_DDLG_AGEPLAY_ADULT: { risks: ['Misunderstanding from outsiders', 'Emotional vulnerability'], care: ['Adults only, private, de-role'], learn: 'Psychological play' },
  ACT_PET_PLAY_ADULT: { risks: ['Knees and joints', 'Non-verbal headspace'], care: ['Padding, non-verbal signals'], learn: 'Headspace' },
  ACT_EVENTS_COMMUNITY: { risks: ['Unvetted people', 'Privacy'], care: ['Read house rules', 'Safe call', 'No photos'], learn: 'Community etiquette' }
};

export const SCRIPTS = [
  { id: 'ask', label: 'Asking for something', lines: [
    'There\'s something I\'ve been curious about. Can I tell you, and you just listen first?',
    'Would you be open to talking about [activity] some time — no pressure to say yes?',
    'What would make you feel safe trying this?'
  ] },
  { id: 'no', label: 'Saying no or not yet', lines: [
    'Thank you for asking. That one\'s a no for me.',
    'Not yet. I\'d like to learn more before I decide.',
    'I\'m a no to that, and I\'d love to do [alternative] instead.'
  ] },
  { id: 'slow', label: 'Slowing down mid-scene', lines: [
    'Yellow — slower, please.',
    'Can we stay at this level for a bit?',
    'I need a minute. Hold me?'
  ] },
  { id: 'check', label: 'Checking in (as the one leading)', lines: [
    'Colour?',
    'Squeeze my hand twice if you\'re still good.',
    'Tell me one word for how you are right now.'
  ] },
  { id: 'reneg', label: 'Changing an agreement', lines: [
    'I want to revisit something we agreed. Can we talk about it outside a scene?',
    'Something I said yes to doesn\'t feel right anymore. It\'s not about you.',
    'I\'d like to add something, but not tonight — let\'s talk tomorrow.'
  ] },
  { id: 'after', label: 'Asking for aftercare later', lines: [
    'I\'m feeling a bit low after Saturday. Could we talk tonight?',
    'I think I\'m dropping. Can you send me something kind today?',
    'Could we do a debrief this week?'
  ] },
  { id: 'repair', label: 'Repairing after something went wrong', lines: [
    'I want to understand what it was like for you. I\'ll listen first.',
    'You\'re right, that went past what we agreed. I\'m sorry. Here is what I\'ll change.',
    'I\'m not ready to talk yet. I\'ll tell you when I am.'
  ] },
  { id: 'stop', label: 'Ending a play relationship', lines: [
    'I\'ve enjoyed playing with you, and I don\'t want to continue. Thank you.',
    'I need to stop our dynamic. I\'d like to do it kindly — can we talk on [day]?'
  ] }
];

export const EMERGENCY = [
  { id: 'E_CALL', title: 'Not responding, or not breathing normally', urgent: true, steps: [
    'Call 911 (Canada / US) or 112 (EU) now. Say where you are.',
    'Release everything: cut rope, unlock, remove gags and hoods.',
    'Check breathing. If not breathing normally and you are trained, start CPR.',
    'If breathing: stay with them, keep checking, keep them warm.'
  ] },
  { id: 'E_FAINT', title: 'Fainted or feels faint', steps: [
    'Stop the scene and release restraints.',
    'Lie them down; raise the legs if comfortable.',
    'When fully alert: water and something sweet. No standing up fast.',
    'Does not wake within a minute, hit their head, or faints again → call emergency services.'
  ] },
  { id: 'E_NERVE', title: 'Numbness, tingling or weakness (rope, cuffs)', steps: [
    'Release that limb now; don\'t finish the tie.',
    'Test: spread fingers, make a fist, bend the wrist back.',
    'No more restraint on that limb today.',
    'Not back to normal within a few hours, or weakness → see a doctor.'
  ] },
  { id: 'E_PANIC', title: 'Panic, crying, flashback, frozen', steps: [
    'Stop. Drop the role. Use their real name.',
    'Lower stimulation: lights up, gag and blindfold off, space if they want it.',
    'Ask simple questions: "Do you want me close or a bit back?"',
    'Stay until they are back; talk about it later, not now.'
  ] },
  { id: 'E_BREATH', title: 'Trouble breathing', steps: [
    'Remove anything on or near the face, neck or chest at once.',
    'Sit them up. Use their inhaler if they have one.',
    'Not improving fast → call emergency services.'
  ] },
  { id: 'E_BURN', title: 'Burn (wax, fire, friction)', steps: [
    'Cool running water for about 20 minutes. No ice, no butter.',
    'Cover loosely with clean non-stick dressing.',
    'Large, deep, blistered or on face / genitals → medical care.'
  ] },
  { id: 'E_BLEED', title: 'Bleeding', steps: [
    'Gloves on. Firm pressure with clean gauze.',
    'Keep pressure; raise the area if possible.',
    'Won\'t stop after 10 minutes, or deep → medical care.'
  ] },
  { id: 'E_STUCK', title: 'Can\'t release a lock or knot', steps: [
    'Cut with safety shears; don\'t struggle with knots.',
    'No key and a locked device → stay calm, call a locksmith or emergency services; don\'t force it.'
  ] }
];

// Body map zones (front / back). `care` = commonly avoided for impact or pressure (shown as a hint, not a rule).
export const BODY_ZONES = [
  { id: 'Z_HEAD', label: 'Head & face', side: 'front', x: 50, y: 9, r: 7, care: true },
  { id: 'Z_NECK', label: 'Neck & throat', side: 'front', x: 50, y: 19, r: 4, care: true },
  { id: 'Z_SHOULDERS', label: 'Shoulders', side: 'front', x: 50, y: 25, r: 6 },
  { id: 'Z_CHEST', label: 'Chest', side: 'front', x: 50, y: 33, r: 7 },
  { id: 'Z_UPPERARM', label: 'Upper arms', side: 'front', x: 30, y: 33, r: 5, care: true },
  { id: 'Z_FOREARM', label: 'Forearms & wrists', side: 'front', x: 25, y: 47, r: 5 },
  { id: 'Z_HANDS', label: 'Hands', side: 'front', x: 21, y: 58, r: 4 },
  { id: 'Z_BELLY', label: 'Belly', side: 'front', x: 50, y: 45, r: 7, care: true },
  { id: 'Z_GENITALS', label: 'Genitals', side: 'front', x: 50, y: 56, r: 5 },
  { id: 'Z_THIGHS_F', label: 'Front of thighs', side: 'front', x: 42, y: 66, r: 6 },
  { id: 'Z_KNEES', label: 'Knees', side: 'front', x: 42, y: 78, r: 4, care: true },
  { id: 'Z_FEET', label: 'Feet', side: 'front', x: 42, y: 95, r: 4 },
  { id: 'Z_UPPERBACK', label: 'Upper back', side: 'back', x: 50, y: 30, r: 8 },
  { id: 'Z_SPINE', label: 'Spine', side: 'back', x: 50, y: 40, r: 3, care: true },
  { id: 'Z_KIDNEYS', label: 'Lower back / kidneys', side: 'back', x: 50, y: 47, r: 6, care: true },
  { id: 'Z_BUTTOCKS', label: 'Buttocks', side: 'back', x: 50, y: 57, r: 8 },
  { id: 'Z_THIGHS_B', label: 'Back of thighs', side: 'back', x: 42, y: 68, r: 6 },
  { id: 'Z_CALVES', label: 'Calves', side: 'back', x: 42, y: 83, r: 5 },
  { id: 'Z_SOLES', label: 'Soles of feet', side: 'back', x: 42, y: 96, r: 4 }
];

export const ZONE_STATES = [
  { id: 'ok', label: 'OK', tone: 'teal' },
  { id: 'ask', label: 'Ask first', tone: 'purple' },
  { id: 'no', label: 'Off-limits', tone: 'rose' },
  { id: 'injury', label: 'Injury / healing', tone: 'rose' }
];

// Per-act overrides for the high-risk acts: the concept-level notes would read too lightly here.
export const ITEM_RISK_NOTES = {
  CHK_027: { risks: ['Loss of consciousness within seconds', 'Stroke from neck artery damage', 'Death, sometimes without warning', 'In Canada: no valid advance consent to activity while unconscious'], care: ['There is no technique that makes it safe', 'Safer swaps: a hand resting on the collarbone without pressure, holding wrists, verbal control, the person holding their own breath'], learn: 'Read "Breath play and neck pressure" before deciding' },
  CHK_024: { risks: ['Cuts and infection', 'Bloodborne infection if skin breaks'], care: ['Dull edges unless trained', 'Gloves, sterile tools, sharps disposal'], learn: 'In-person edge-play class' },
  CHK_025: { risks: ['Infection, bloodborne disease', 'Nerve or vessel injury'], care: ['Sterile single-use needles, gloves, sharps container', 'Only after hands-on training'], learn: 'Hands-on training with an experienced educator' },
  CHK_026: { risks: ['Burns', 'Fire spreading to hair, fabric, room'], care: ['Trained spotter, wet towel, extinguisher', 'No hair products or flammable fabric'], learn: 'In-person fire-play training' },
  CHK_043: { risks: ['Nerve injury (often radial nerve)', 'Falls', 'Fainting while suspended'], care: ['Rated hard point, rescue plan, shears', 'Learn floor ties first'], learn: 'In-person suspension classes, after floor work' },
  CHK_055: { risks: ['Real distress hidden by the role', 'Trauma responses', 'Stop signals missed'], care: ['Detailed negotiation, trust over time', 'A stop signal that overrides the scene', 'Planned de-role and aftercare'], learn: 'Read "Role-play, humiliation and other psychological play"' }
};
