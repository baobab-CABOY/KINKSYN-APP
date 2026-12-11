// Negotiation module content (PROVISIONAL, owner review needed — see docs/BACKLOG.md).
// Pure data: questions for the short and long versions, starter item lists, cross-checks, play examples.
// Item ids refer to js/data/checklist-beta-v1.json; concept ids to js/data/questionnaire-beta-v1.json.
//
// Question shape:
//   { id, who: 'pair'|'shared', type: 'single'|'multi'|'text', versions: ['short','long'], title, prompt, help?,
//     options?: [{ id, label, flag?: 'danger'|'grey', flagText? }], note?: 'label for an optional text box',
//     when?: { concepts: [...] } }  — `when` = only asked if an activity in those concepts got a Yes/Maybe.
// `who: 'pair'` = each person answers in their own column; `shared` = decided together, one answer.

export const NEGOTIATION_VERSION = '1.0.0';

export const NEGOTIATION_INTRO = {
  title: 'Negotiate a scene together',
  disclaimer: 'For two adults (18+), sitting together. This is a conversation guide, not a contract: '
    + 'agreeing here is not consent in advance. Anyone can pause, change their mind or stop at any time — '
    + 'during this conversation and during the scene.',
  short: { label: 'Short', minutes: 10, sub: 'Ten questions: how you arrive, what you want, limits, signals, aftercare.' },
  long: { label: 'Long', minutes: 30, sub: 'Everything in short, plus health, feelings, words, triggers, safer sex, photos, debrief — and follow-ups for what you pick.' }
};

export const ANSWER_CHOICES = [
  { id: 'yes', label: 'Yes' },
  { id: 'maybe', label: 'Maybe' },
  { id: 'no', label: 'No' }
];

export const NEGOTIATION_QUESTIONS = [
  { id: 'context', who: 'shared', type: 'single', versions: ['long'], title: 'You two',
    prompt: 'How do you know each other?',
    options: [
      { id: 'first_time', label: 'First time playing together', flag: 'grey', flagText: 'First time together: keep it simpler than you think, check in more often.' },
      { id: 'played_before', label: "We've played before" },
      { id: 'long_term', label: 'Long-term partners' }
    ] },
  { id: 'agreements', who: 'shared', type: 'single', versions: ['long'], title: 'Other partners',
    prompt: 'Are there other partners or relationship agreements to respect?',
    options: [
      { id: 'none', label: 'No' },
      { id: 'fits', label: 'Yes, and this fits our agreements' },
      { id: 'unsure', label: "Yes, and we're not sure it fits", flag: 'danger', flagText: 'Check your agreements with other partners before playing.' }
    ] },
  { id: 'checkin', who: 'pair', type: 'single', versions: ['short', 'long'], title: 'Check-in',
    prompt: 'How are you arriving right now?',
    help: 'Answer for today, not in general.',
    options: [
      { id: 'grounded', label: 'Grounded and up for it' },
      { id: 'gentle', label: 'Okay — gentle please', flag: 'grey', flagText: '{name} asked for gentle today: keep intensity low.' },
      { id: 'tired', label: 'Tired or distracted', flag: 'grey', flagText: '{name} is tired or distracted: shorter and lighter.' },
      { id: 'not_today', label: 'Not today', flag: 'danger', flagText: '{name} said not today. Postpone — that is a complete answer, no persuading.' }
    ] },
  { id: 'substances', who: 'pair', type: 'single', versions: ['short', 'long'], title: 'Clear head',
    prompt: 'Alcohol or other substances today?',
    options: [
      { id: 'sober', label: 'Sober' },
      { id: 'light', label: 'One drink or similar', flag: 'grey', flagText: '{name} has had a drink: skip anything elevated or high-risk.' },
      { id: 'impaired', label: 'More than that', flag: 'danger', flagText: '{name} is impaired: judgement and consent are affected. Keep to cuddles, play another day.' }
    ] },
  { id: 'health', who: 'pair', type: 'multi', versions: ['long'], title: 'Body & health',
    prompt: 'Anything your partner should know about your body today?',
    help: 'Share only what you want to. This stays on this screen unless you both choose to save it.',
    note: 'Details (optional)',
    options: [
      { id: 'none', label: 'Nothing to flag' },
      { id: 'joints', label: 'Joint, back or wrist issues' },
      { id: 'breathing', label: 'Asthma or breathing issues' },
      { id: 'circulation', label: 'Circulation, heart or blood pressure' },
      { id: 'meds', label: 'Medication that changes pain, bleeding or alertness' },
      { id: 'latex', label: 'Latex or other allergies' },
      { id: 'mobility', label: 'Hard to kneel, stand or hold positions' },
      { id: 'emotional', label: 'Something emotional is close to the surface', flag: 'grey', flagText: 'Something emotional is close to the surface for {name}: go gently and check in more often.' }
    ] },
  { id: 'feelings', who: 'pair', type: 'multi', versions: ['long'], title: 'What you want to feel',
    prompt: 'What would you like to feel during this scene?',
    options: [
      { id: 'cherished', label: 'Cherished' }, { id: 'playful', label: 'Playful' },
      { id: 'held', label: 'Held / taken care of' }, { id: 'powerful', label: 'Powerful / in charge' },
      { id: 'released', label: 'Released / let go' }, { id: 'seen', label: 'Seen / admired' },
      { id: 'challenged', label: 'Challenged a little' }, { id: 'connected', label: 'Close and connected' },
      { id: 'thrill', label: 'A thrill of nerves (in a fun way)' }
    ] },
  { id: 'frame', who: 'shared', type: 'single', versions: ['short', 'long'], title: 'The mood',
    prompt: 'What kind of scene are you going for?',
    options: [
      { id: 'light', label: 'Playful & light' }, { id: 'sensual', label: 'Sensual & slow' },
      { id: 'intense', label: 'Intense' }, { id: 'explore', label: 'Trying something new' }
    ] },
  { id: 'duration', who: 'shared', type: 'single', versions: ['short', 'long'], title: 'Time',
    prompt: 'Roughly how long?',
    options: [{ id: 'short', label: '~15 minutes' }, { id: 'medium', label: '30–60 minutes' }, { id: 'open', label: 'Longer / open-ended' }] },
  { id: 'intensity', who: 'pair', type: 'single', versions: ['long'], title: 'Intensity',
    prompt: 'How intense would you like it today?',
    options: [
      { id: '1', label: '1 · very gentle' }, { id: '2', label: '2 · soft' }, { id: '3', label: '3 · medium' },
      { id: '4', label: '4 · strong' }, { id: '5', label: '5 · as intense as we know how' }
    ] },
  { id: 'roles', who: 'pair', type: 'single', versions: ['short', 'long'], title: 'Roles',
    prompt: 'Which role would you like?',
    options: [
      { id: 'lead', label: 'Lead / top' }, { id: 'follow', label: 'Follow / bottom' },
      { id: 'switch', label: 'Switch — either way' }, { id: 'none', label: 'No roles, just play' }
    ] },
  { id: 'activities', kind: 'activities', versions: ['short', 'long'], title: 'What to play with',
    prompt: 'For each item, each of you says Yes, Maybe or No — for this scene, today.' },
  { id: 'safety', kind: 'safety', versions: ['short', 'long'], title: 'Safety for riskier items',
    prompt: 'Some things you picked need knowledge and a plan. Be honest — skipping is always fine.' },
  // ---- follow-ups, only when an activity in these concepts got a Yes/Maybe (long version) ----
  { id: 'impact_detail', who: 'shared', type: 'multi', versions: ['long'], when: { concepts: ['ACT_IMPACT_PLAY'] }, title: 'Impact: how',
    prompt: 'Impact play — what do you agree on?',
    options: [
      { id: 'warmup', label: 'Warm up with hands first' }, { id: 'fleshy', label: 'Only fleshy areas (bottom, thighs)' },
      { id: 'upper_back', label: 'Upper back is okay' }, { id: 'build_slow', label: 'Build slowly, check in on numbers 1–10' },
      { id: 'no_spine', label: 'Never spine, kidneys, joints, head', flag: null }
    ] },
  { id: 'bondage_detail', who: 'shared', type: 'multi', versions: ['long'], when: { concepts: ['ACT_BONDAGE_RESTRAINT', 'ACT_POSITIONAL_RESTRAINT'] }, title: 'Restraint: safety',
    prompt: 'Restraint — what is in place?',
    options: [
      { id: 'shears', label: 'Safety shears within reach' }, { id: 'hands', label: 'Check hands and fingers every few minutes' },
      { id: 'never_alone', label: 'Never leave the tied person alone' }, { id: 'quick_release', label: 'Quick-release or easy-off ties' },
      { id: 'no_neck', label: 'Nothing around the neck' }
    ] },
  { id: 'roleplay_detail', who: 'shared', type: 'text', versions: ['long'], when: { concepts: ['ACT_ROLEPLAY', 'ACT_CHARACTER_PERSONA'] }, title: 'Role-play: the frame',
    prompt: 'Setting, characters, and how you will step out of character (a word or gesture).' },
  { id: 'power_detail', who: 'shared', type: 'multi', versions: ['long'], when: { concepts: ['ACT_POWER_EXCHANGE', 'ACT_DOMINANCE', 'ACT_SUBMISSION', 'ACT_PROTOCOL_RITUAL', 'ACT_SERVICE'] }, title: 'Power exchange: edges',
    prompt: 'Where does the dynamic start and stop?',
    options: [
      { id: 'scene_only', label: 'Scene only, not after' }, { id: 'opening', label: 'A clear opening ritual' },
      { id: 'closing', label: 'A clear closing / de-role' }, { id: 'titles', label: 'Titles during the scene' },
      { id: 'veto', label: 'The follower can veto any order' }
    ] },
  // ---- limits & care ----
  { id: 'loves', who: 'pair', type: 'text', versions: ['short', 'long'], title: 'Remember this',
    prompt: 'One or two things you love that your partner should remember — a few words each (e.g. "slow neck kisses", "hearing my name").',
    help: 'These go on your flash card.' },
  { id: 'limits', who: 'pair', type: 'multi', versions: ['short', 'long'], title: 'Off-limits today',
    prompt: "What's off the table for you today?",
    note: 'Other limits, in your own words',
    options: [
      { id: 'face', label: 'Face' }, { id: 'neck', label: 'Neck' }, { id: 'chest', label: 'Chest' },
      { id: 'genitals', label: 'Genitals' }, { id: 'no_sex', label: 'No sex today' },
      { id: 'clothed', label: 'Staying clothed' }, { id: 'no_marks', label: 'No marks' },
      { id: 'no_restraint', label: 'No restraint' }, { id: 'no_photos', label: 'No photos or video' }
    ] },
  { id: 'marks', who: 'pair', type: 'single', versions: ['long'], title: 'Marks',
    prompt: 'Marks or bruises?',
    options: [{ id: 'none', label: 'No marks' }, { id: 'hidden', label: 'Okay where clothes cover them' }, { id: 'any', label: 'Okay anywhere' }] },
  { id: 'words', who: 'pair', type: 'multi', versions: ['long'], title: 'Words & names',
    prompt: 'What would you like to hear?',
    note: 'Words or names to avoid',
    options: [
      { id: 'praise', label: 'Praise' }, { id: 'pet_names', label: 'Pet names' }, { id: 'titles', label: 'Titles (Sir, Miss…)' },
      { id: 'dirty', label: 'Dirty talk' }, { id: 'degrading', label: 'Degrading words (only as agreed)' }, { id: 'quiet', label: 'Mostly quiet' }
    ] },
  { id: 'triggers', who: 'pair', type: 'text', versions: ['long'], title: 'Triggers',
    prompt: 'Anything that could upset you or pull you out of the moment? Words, touches, positions, memories — share only what you want.' },
  { id: 'safer_sex', who: 'shared', type: 'multi', versions: ['long'], title: 'Safer sex',
    prompt: 'What is sorted?',
    options: [
      { id: 'barriers', label: 'Condoms / barriers' }, { id: 'tested', label: "We've talked about recent testing" },
      { id: 'contraception', label: 'Contraception sorted' }, { id: 'fluid_bonded', label: "We're fluid-bonded" },
      { id: 'toys_clean', label: 'Toys clean or covered' }, { id: 'not_relevant', label: 'No genital contact planned' }
    ] },
  { id: 'media', who: 'shared', type: 'single', versions: ['long'], title: 'Photos & privacy',
    prompt: 'Photos, video, and who knows about this?',
    options: [
      { id: 'none', label: 'No photos or video' },
      { id: 'private', label: 'Private photos: both approve each one, delete on request' },
      { id: 'talk', label: 'Not decided — ask first, every time', flag: 'grey', flagText: 'Photos not decided: no camera unless you both say yes in the moment.' }
    ] },
  { id: 'signals', who: 'shared', type: 'multi', versions: ['short', 'long'], title: 'Stop signals',
    prompt: 'How will you slow down or stop?',
    help: 'Pick at least one. A stop signal is always respected straight away, no questions in the moment.',
    note: 'Our safeword or signal',
    options: [
      { id: 'traffic', label: 'Traffic lights (green / yellow / red)' }, { id: 'word', label: 'A safeword' },
      { id: 'nonverbal', label: 'Non-verbal signal (drop an object, tap three times)' }, { id: 'checkins', label: 'Regular check-ins' }
    ] },
  { id: 'aftercare', who: 'pair', type: 'multi', versions: ['short', 'long'], title: 'Aftercare',
    prompt: 'What helps you come back afterwards?',
    note: 'Anything else',
    options: [
      { id: 'cuddles', label: 'Cuddles' }, { id: 'water', label: 'Water & snacks' }, { id: 'blanket', label: 'Blanket / warmth' },
      { id: 'talk', label: 'Talking it through' }, { id: 'reassurance', label: 'Reassurance & kind words' },
      { id: 'quiet', label: 'Quiet, some space' }, { id: 'next_day', label: 'A check-in the next day' }
    ] },
  { id: 'debrief', who: 'shared', type: 'single', versions: ['long'], title: 'Debrief',
    prompt: 'When will you talk about how it went?',
    options: [{ id: 'right_after', label: 'Right after' }, { id: 'next_day', label: 'The next day' }, { id: 'few_days', label: 'In a few days' }] }
];

// Shown when nobody brought a checklist. Standard-risk items only; "Show all items" reveals everything.
export const STARTER_ITEMS = {
  short: ['CHK_090', 'CHK_091', 'CHK_048', 'CHK_034', 'CHK_037', 'CHK_020', 'CHK_028', 'CHK_039', 'CHK_007', 'CHK_004', 'CHK_044', 'CHK_086', 'CHK_096', 'CHK_074'],
  long: ['CHK_090', 'CHK_091', 'CHK_092', 'CHK_093', 'CHK_094', 'CHK_095', 'CHK_096', 'CHK_048', 'CHK_049', 'CHK_034', 'CHK_035',
    'CHK_036', 'CHK_037', 'CHK_020', 'CHK_021', 'CHK_022', 'CHK_028', 'CHK_029', 'CHK_030', 'CHK_039', 'CHK_040', 'CHK_044', 'CHK_045',
    'CHK_001', 'CHK_004', 'CHK_005', 'CHK_007', 'CHK_009', 'CHK_010', 'CHK_015', 'CHK_017', 'CHK_051', 'CHK_060', 'CHK_062',
    'CHK_074', 'CHK_075', 'CHK_078', 'CHK_086', 'CHK_087', 'CHK_099', 'CHK_100']
};

// Cross-checks: an answer elsewhere moves an item into the grey or danger zone.
export const LIMIT_EFFECTS = {
  face: { items: ['CHK_033'], zone: 'danger' },
  neck: { items: ['CHK_027'], zone: 'danger' },
  genitals: { items: ['CHK_092', 'CHK_093', 'CHK_094', 'CHK_095', 'CHK_096', 'CHK_089'], zone: 'danger' },
  no_sex: { items: ['CHK_086', 'CHK_087', 'CHK_088', 'CHK_092', 'CHK_093', 'CHK_094', 'CHK_095', 'CHK_096'], zone: 'danger' },
  clothed: { items: ['CHK_083', 'CHK_078'], zone: 'grey' },
  no_marks: { items: ['CHK_021', 'CHK_031', 'CHK_032', 'CHK_030', 'CHK_029'], zone: 'grey' },
  no_restraint: { items: ['CHK_038', 'CHK_039', 'CHK_040', 'CHK_041', 'CHK_042', 'CHK_043', 'CHK_044', 'CHK_046', 'CHK_047'], zone: 'danger' },
  no_photos: { items: ['CHK_077', 'CHK_079'], zone: 'danger' }
};

export const HEALTH_EFFECTS = {
  joints: { items: ['CHK_040', 'CHK_041', 'CHK_042', 'CHK_043', 'CHK_046', 'CHK_047', 'CHK_010', 'CHK_044'], zone: 'grey', text: 'joint/back/wrist issues: change positions, avoid strain' },
  breathing: { items: ['CHK_027', 'CHK_050', 'CHK_038', 'CHK_042'], zone: 'danger', text: 'breathing issues: nothing that restricts breath' },
  circulation: { items: ['CHK_040', 'CHK_041', 'CHK_042', 'CHK_043', 'CHK_023', 'CHK_027', 'CHK_047'], zone: 'grey', text: 'circulation/heart: loose ties, short holds, no electricity' },
  meds: { items: ['CHK_024', 'CHK_025', 'CHK_026', 'CHK_031', 'CHK_032', 'CHK_033'], zone: 'grey', text: 'medication changes pain or bleeding: go lighter than usual' },
  latex: { items: ['CHK_066'], zone: 'danger', text: 'latex allergy: no latex (use non-latex barriers too)' },
  mobility: { items: ['CHK_010', 'CHK_047', 'CHK_043'], zone: 'grey', text: 'kneeling or holding positions is hard: use cushions, change often' }
};

// Safety step choices (asked per elevated/high-risk item that got a Yes/Maybe).
export const SAFETY_CHOICES = [
  { id: 'done_before', label: "We've both done this before" },
  { id: 'learned', label: 'Learned it from an educator / class' },
  { id: 'gear', label: 'We have the right gear and a plan' },
  { id: 'skip', label: 'Skip it today' }
];

// Item-specific safety notes (fallback: risk-level text from the checklist).
export const SAFETY_NOTES = {
  CHK_022: 'Short durations; removing clamps hurts more than putting them on.',
  CHK_023: 'Only toys made for this, never above the waist or across the chest.',
  CHK_024: 'Edge play: a dull edge is the norm; sharp blades need training.',
  CHK_025: 'Needles need sterile technique and training. Not a first-time thing.',
  CHK_026: 'Fire play needs training, a spotter and an extinguisher.',
  CHK_027: 'No safe way to restrict breathing exists; risks include sudden death and are not fully controllable.',
  CHK_031: 'Crops sting precisely; stay on fleshy areas and build up.',
  CHK_032: 'Canes mark and can break skin; start very light.',
  CHK_033: 'Face slapping needs explicit agreement, an open palm, cheeks only, never ears or jaw.',
  CHK_036: 'Use low-temperature candles and test on your own arm first; keep away from face and hair.',
  CHK_038: 'Restrained tickling can make breathing hard — stop at the first signal.',
  CHK_040: 'Rope: safety shears nearby, check hands and movement often, keep load off the outer/back upper arm (radial nerve) and the inside of the elbow.',
  CHK_041: 'Decorative rope still compresses nerves; check circulation often.',
  CHK_042: 'Tape or wrap: never around the neck or over nose/mouth; cut free fast.',
  CHK_043: 'Suspension needs training and a rated hard point; not something to improvise.',
  CHK_046: 'Spreader bars limit getting up quickly; keep sessions short.',
  CHK_047: 'Stress positions: short holds, watch joints.',
  CHK_050: 'Hoods: make sure breathing is clear and a non-verbal signal is agreed.',
  CHK_053: 'Medical-themed role-play: agree on props and keep real procedures out.',
  CHK_054: 'Capture scenarios: agree on scope, a de-role and a non-verbal stop.',
  CHK_055: 'CNC needs detailed negotiation, trust built over time, and a stop signal that overrides the scene.',
  CHK_005: 'Humiliation: agree exact words and topics; off-limit topics stay off-limit.',
  CHK_077: 'Photos: agree who keeps them, where, and deletion on request.',
  CHK_085: 'Hypnosis: agree on suggestions in advance, and a clear wake-up.',
  CHK_088: 'Overstimulation: stop signal must work even when words fail.',
  CHK_089: 'Chastity: check skin and circulation; have the key accessible.',
  CHK_105: 'A 24/7 dynamic is a relationship agreement, not a scene — talk about it separately.'
};

// Play examples per concept. fun = an idea for things you both said yes to;
// gentle = a careful way to try a grey-zone item; safer = an alternative when an item lands in the danger zone for risk.
export const PLAY_EXAMPLES = {
  ACT_POWER_EXCHANGE: { fun: 'One person gives three simple instructions; the other earns praise for each one.', gentle: 'Try a 10-minute "yes, please" game: one asks permission for each touch.', safer: 'Keep power exchange to words and permission — no physical risk needed.' },
  ACT_DOMINANCE: { fun: 'The lead sets the pace with short commands: "slower", "look at me", "stay".', gentle: 'The lead suggests; the follower can answer "yes" or "not that one".' },
  ACT_SUBMISSION: { fun: 'The follower waits, kneeling on a cushion, for the next instruction.', gentle: 'Follow instructions for five minutes, then swap back to talking normally.' },
  ACT_SERVICE: { fun: 'A slow, attentive massage as an act of service, with "thank you" at the end.', gentle: 'Offer one small service (brushing hair, a foot rub) and ask how it felt.' },
  ACT_PROTOCOL_RITUAL: { fun: 'Open the scene with a ritual: a collar or bracelet goes on, a phrase is said.', gentle: 'Use a title for one scene only and see how it lands.' },
  ACT_SENSATION_PLAY: { fun: 'Alternate light scratches with soft strokes and let the receiver guess which comes next.', gentle: 'Start with nails and fingertips before any tools, and ask for a 1–10.', safer: 'Get the "edge" feeling with an ice cube, a fingernail or the back of a spoon instead of a blade or needle.' },
  ACT_IMPACT_PLAY: { fun: 'Warm up with hands, then a few slow paddle strokes, counting together.', gentle: 'Ten light hand spanks, check in, then decide together whether to go on.', safer: 'Stick to hands and wide, soft tools on fleshy areas.' },
  ACT_TEMPERATURE_PLAY: { fun: 'Ice cube along the spine, then warm breath — contrast is the whole game.', gentle: 'Test wax or warm stones on the inner arm first and go one drop at a time.' },
  ACT_TICKLING: { fun: 'A tickle game with a "mercy" word that pauses everything for a breath.', gentle: 'Tickle only with free hands, so the receiver can always push away.' },
  ACT_BONDAGE_RESTRAINT: { fun: 'Soft cuffs at the wrists while the other explores with a feather.', gentle: 'One simple wrist tie for ten minutes, shears in reach, hands checked often.', safer: 'Hold the wrists with your hands or use "don\'t move" as an instruction instead of rope.' },
  ACT_POSITIONAL_RESTRAINT: { fun: '"Stay still" as a rule — every movement earns a playful consequence.', gentle: 'Pin lightly by the wrists, with a tap-out that is always respected.' },
  ACT_BLINDFOLD_SENSORY: { fun: 'Blindfold on, then a sequence of textures: silk, feather, ice, warm hands.', gentle: 'Blindfold for two minutes, then talk about how it felt before going longer.', safer: 'A blindfold alone (nothing over nose or mouth) gives much of a hood\'s effect.' },
  ACT_ROLEPLAY: { fun: 'Meet "for the first time" at a bar or in the living room, with new names.', gentle: 'Agree the scenario, play five minutes, step out with the agreed word and check in.', safer: 'Keep the theme as story and words only, with a clear de-role, and leave the heavier version for a separate, longer conversation.' },
  ACT_CHARACTER_PERSONA: { fun: 'Each picks a persona and a signature line; play off each other.', gentle: 'Try the persona in words only before adding costume or actions.' },
  ACT_UNIFORMS_COSTUME: { fun: 'A costume reveal, with a slow look before anything else happens.', gentle: 'One piece of costume to start — see whether it adds or distracts.' },
  ACT_FETISH_OBJECTS: { fun: 'A mask or gloves as the centrepiece: the wearer stays in character.', gentle: 'Bring the object in for touch and looks only, then talk.' },
  ACT_FABRICS_TEXTURES: { fun: 'Dress in the favourite material and invite slow touch over it.', gentle: 'Try the material on a hand or arm before the whole body.' },
  ACT_FOOTWEAR_CLOTHING: { fun: 'Boots or heels as the focus: admiring, touching, attending to them.', gentle: 'Start with looking and a foot massage, then check in.' },
  ACT_VOYEURISM_CONSENSUAL: { fun: 'One watches from a chair while the other gives a show, no touching allowed.', gentle: 'Watch for a minute, then swap roles or stop and talk.' },
  ACT_EXHIBITIONISM_CONSENSUAL: { fun: 'A mirror in view so the watched one can see themselves being admired.', gentle: 'Being watched clothed first, then decide what comes next.' },
  ACT_PERFORMANCE: { fun: 'A striptease to one song, with an audience of one.', gentle: 'Dance clothed to one song and ask your partner to cheer.' },
  ACT_ANTICIPATION: { fun: 'A teasing message earlier in the day hinting at one thing you agreed on.', gentle: 'Only tease with things already on the yes list.' },
  ACT_TRUST_VULNERABILITY: { fun: 'A trust exercise: eyes closed, guided by voice through the room.', gentle: 'Share one vulnerable thing each, without fixing or commenting.' },
  ACT_HEADSPACE: { fun: 'Dim lights, slow breathing together, then a long, repetitive sensation.', gentle: 'Plan extra aftercare time: headspace can make words harder.' },
  ACT_EDGING_PACING: { fun: 'Build up and pause three times; the follower has to ask nicely to continue.', gentle: 'One pause only, and the follower decides when the game ends.' },
  ACT_EROTIC_TOUCH: { fun: 'Slow kissing and touch, with "more / less / just like that" as the only words.', gentle: 'Agree exactly what is on the menu and keep a check-in in the middle.' },
  ACT_INTIMACY_AFTERCARE: { fun: 'Plan the aftercare nest first: blanket, water, a snack, music.', gentle: 'Ask "what do you need right now?" and accept any answer.' },
  ACT_PET_PLAY_ADULT: { fun: 'Pet names and a collar on; the pet earns treats and praise.', gentle: 'Keep words available even in pet headspace — agree a non-verbal stop.' },
  ACT_RELATIONSHIP_AGREEMENTS: { fun: 'Write a one-page agreement for this scene and sign it with a kiss.', gentle: 'Write down only what you both said yes to, and review it next week.' },
  ACT_ONGOING_DYNAMICS: { fun: 'A small daily ritual for a week, then review it together.', gentle: 'Try a part-time dynamic for one evening before anything ongoing.', safer: 'Talk about 24/7 dynamics outside of any scene, over several conversations.' },
  ACT_EVENTS_COMMUNITY: { fun: 'Go to a munch together and agree a signal for "let\'s leave".', gentle: 'Agree in advance what you will and won\'t do there, and who you go home with.' },
  ACT_EDUCATION_SKILL: { fun: 'Take a workshop together and practise what you learned at home.', gentle: 'Read about it together first, then decide.' },
  ACT_NEGOTIATION: { fun: 'You are doing it right now.', gentle: 'Revisit this list after the scene: what moved, what stays?' },
  ACT_BOUNDARIES: { fun: 'Share one limit each and one thing you would love more of.', gentle: 'Limits can change — note any that moved since last time.' },
  ACT_AFTERCARE_REPAIR: { fun: 'Schedule the next-day check-in before you start.', gentle: 'If something felt off, say so in the debrief — no blame, just repair.' }
};

// Item-level safer swaps for higher-risk wishes (used before the concept-level `safer` text).
export const SAFER_SWAPS = {
  CHK_024: 'The feeling of an edge without a blade: an ice cube, a fingernail, the back of a spoon.',
  CHK_025: 'A pinwheel rolled lightly, or sharp-feeling nails — sensation without breaking skin.',
  CHK_026: 'Warm towels or warm oil for heat without flame.',
  CHK_027: 'Control without touching breath: a hand resting on the collarbone or chest, wrists held, a whispered order.',
  CHK_043: 'Floor rope: a simple chest or wrist tie while lying down, shears within reach.',
  CHK_055: 'Struggle play with a tap-out that is always respected, and the story kept in words — leave CNC for long, separate conversations.'
};

// Flash cards: short wording for the pocket card each person keeps about the other.
export const CARD_LIMITS = {
  face: 'No face', neck: 'No neck', chest: 'No chest', genitals: 'No genitals', no_sex: 'No sex today',
  clothed: 'Stays clothed', no_marks: 'No marks', no_restraint: 'No restraint', no_photos: 'No photos'
};
export const CARD_HEALTH = {
  joints: { level: 'careful', text: 'Easy on joints / back / wrists' },
  breathing: { level: 'never', text: 'Nothing that restricts breathing' },
  circulation: { level: 'careful', text: 'Watch circulation — loose ties, short holds' },
  meds: { level: 'careful', text: 'Bruises or bleeds more easily' },
  latex: { level: 'never', text: 'No latex' },
  mobility: { level: 'careful', text: 'Cushions — easy on kneeling / holding positions' },
  emotional: { level: 'careful', text: 'Tender today — check in often' }
};
export const CARD_STATE = {
  checkin: { gentle: 'Gentle today', tired: 'Tired — keep it short', not_today: 'NOT TODAY' },
  substances: { light: 'Had a drink — nothing risky', impaired: 'Impaired — cuddles only' },
  marks: { none: 'No marks', hidden: 'Marks only where clothes hide them' }
};

export const ZONE_INFO = {
  fun: { label: 'Fun zone', sub: 'You both said yes. Enjoy — and keep checking in.' },
  grey: { label: 'Grey zone', sub: 'Maybe, mixed, or needs care. Go slowly, check in, either of you can change it to a no.' },
  danger: { label: 'Danger zone', sub: 'Off the table today, or not safe without skills, gear and a plan.' }
};
