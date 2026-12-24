// 10 FICTIONAL example journeys (0.9.0-beta). Synthetic adults — not real people, not real data.
// Each starts from a demo base (sub / dom / switch, js/beta/demo-profiles.js) and adds its own answers,
// archetypes, toolkit entries and (for pairs) a saved negotiation. Loaded like demos: NEVER saved.
// `story` = the walk-through shown on the Journeys page; each step's `go` opens the matching place in the app
// with that person's data: { route } | { tool, entry? } | { article } | { view } | { root } | { nego } | { risk }.
// Tiers (concepts): L love · Y yes · E want to try · F fantasy · M maybe · N not for me · U unfamiliar.

const P = (a, b) => ({ a, b });
const S = shared => ({ shared });
const AT = (d) => `2026-${d}T19:00:00.000Z`;

export const JOURNEYS = [
  {
    id: 'maya', name: 'Maya', pronouns: 'she/her', age: 29, base: 'sub', tagline: 'Curious newcomer who decides to go slowly',
    archetypes: { me: ['ARC_EXPLORER'], maybe: ['ARC_SUBMISSIVE', 'ARC_SENSUALIST'] },
    concepts: { ACT_SUBMISSION: 'E', ACT_BONDAGE_RESTRAINT: 'E', ACT_IMPACT_PLAY: 'M', ACT_BLINDFOLD_SENSORY: 'E', ACT_EVENTS_COMMUNITY: 'E', ACT_HEADSPACE: 'U', ACT_ROLEPLAY: 'F', ACT_EDUCATION_SKILL: 'Y' },
    checklist: { CHK_048: 'curious', CHK_039: 'curious', CHK_028: 'curious', CHK_040: 'unfamiliar', CHK_055: 'fantasy_only', CHK_108: 'appealing', CHK_112: 'appealing', CHK_027: 'not_interested' },
    limits: ['CHK_027', 'CHK_077'],
    toolkit: {
      cards: {
        TL_VETTING: { fields: { who: 'Rook (met online)', green: ['asks', 'learning'], red: ['rush', 'secret'], gut: 'unsure', note: 'Wanted to meet at his place first and said I "overthink". Suggested a munch instead — he went quiet.' } },
        TL_SAFECALL: { fields: { friend: 'Dana', who: 'Rook — profile screenshot sent to Dana', where: 'Café on Saint-Laurent, then the munch', when: 'Saturday 14:00', checkin: '16:00', ok_word: 'pineapple', help_word: 'basil', if_silent: 'call', transport: 'own' } }
      },
      logs: {
        TL_WHOFOR: [{ id: 'e_maya0001', at: AT('11-02'), fields: { what: 'Being told what to wear', doer: 'them', for: 'me', note: 'I think I want to feel chosen, not to please someone.' } }]
      },
      reviewed: { CHK_040: AT('11-20') }, lastReview: AT('11-20'),
      rootJournal: { ROOT_TRUST: 'I want to trust someone before anything physical. Speed is a no.' }
    },
    story: [
      { title: 'Reads before doing', text: 'Maya starts with the library: "Your first 90 days" and "Kink or abuse?".', go: { article: 'LIB_NEWCOMER' } },
      { title: 'Short questionnaire + checklist, privately', text: 'Lots of Maybes and a few "don\'t know what it is". Breath play goes in her private hard-limit column.', go: { route: 'checklist' } },
      { title: 'Finds a word', text: 'She picks Explorer as "This is me" and keeps Submissive as a Maybe.', go: { route: 'archetypes' } },
      { title: 'Notices a pattern', text: 'Who-is-it-for: being told what to wear is for her — she wants to feel chosen.', go: { tool: 'TL_WHOFOR' } },
      { title: 'Spots two red flags', text: 'Rook pushes to meet at his place and dislikes her safe call. She writes it down.', go: { tool: 'TL_VETTING' } },
      { title: 'Safe call for a public meeting', text: 'She meets someone else at a munch instead, with a safe call and her own transport.', go: { tool: 'TL_SAFECALL' } },
      { title: 'Why roots', text: 'On the Tree view she taps Bondage; "Trust & closeness" lights up. She writes a private note on that root.', go: { root: 'ROOT_TRUST' } },
      { title: 'Decides to wait', text: 'Limits review: she marks her Maybes reviewed and decides to keep learning before any scene.', go: { tool: 'TL_LIMITS' } }
    ]
  },
  {
    id: 'theo', name: 'Theo', pronouns: 'he/him', age: 41, base: 'dom', tagline: 'New rope top learning skills before tying anyone',
    archetypes: { me: ['ARC_RIGGER', 'ARC_TOP'], maybe: ['ARC_DOMINANT'] },
    concepts: { ACT_BONDAGE_RESTRAINT: 'E', ACT_DOMINANCE: 'Y', ACT_EDUCATION_SKILL: 'L', ACT_NEGOTIATION: 'L', ACT_IMPACT_PLAY: 'M' },
    checklist: { CHK_040: 'appealing', CHK_041: 'appealing', CHK_039: 'appealing', CHK_043: 'fantasy_only', CHK_112: 'appealing', CHK_115: 'appealing' },
    limits: ['CHK_027', 'CHK_026'],
    partner: 'jules',
    toolkit: {
      cards: { TL_SIGNALS: { fields: { red: 'Red', yellow: 'Yellow', green: 'Green', nonverbal: ['drop'], checkin: 'squeeze', nostop: 'mean', on_red: ['stop', 'release', 'care', 'nofault'] } } },
      skills: { CHK_040: ['read', 'ask', 'class', 'practice', 'firstaid'], CHK_041: ['read', 'class'], CHK_043: ['read'] },
      logs: {
        TL_PLAN: [{ id: 'plan_theo0001', at: AT('11-25'), fields: { title: 'First floor tie with Jules', with: 'Jules', when: 'Sunday afternoon', where: 'Theo\'s living room, private', nego: 'neg_tj000001', items: ['CHK_040', 'CHK_048'], length: 'short', aftercare: 'Blanket, tea, untie slowly, talk on the couch', nextday: 'Text Monday morning, call in the evening', safecall: 'yes', note: 'Only a simple chest harness and a single-column tie. Shears on the table.' } }]
      },
      kit: { source: 'plan_theo0001', checked: { K_SHEARS: true, K_WATER: true, K_BLANKET: true, K_SIGNALS: true } }
    },
    story: [
      { title: 'Risk lens first', text: 'Theo looks up rope bondage: nerve compression, shears, never leave someone alone.', go: { risk: 'CHK_040' } },
      { title: 'Reads about nerves', text: 'The radial nerve on the outer upper arm is the most injured — he changes how he places wraps.', go: { article: 'LIB_ROPE' } },
      { title: 'Skill path', text: 'Read, asked, took a class, practised on a pillow, learned the first aid. Suspension stays a fantasy.', go: { tool: 'TL_SKILL' } },
      { title: 'Negotiates with Jules', text: 'A long negotiation with Jules\' checklist: floor rope yes, upper arms "ask first", knees off.', go: { nego: true } },
      { title: 'Plans the scene', text: 'Scene plan from the negotiation: short, simple, shears on the table, next-day call.', go: { tool: 'TL_PLAN' } },
      { title: 'Packs the kit', text: 'The kit list comes from the plan; he ticks items as he packs.', go: { tool: 'TL_KIT' } },
      { title: 'Signals agreed', text: 'Signals card: squeeze check-ins, a dropped object means stop.', go: { tool: 'TL_SIGNALS' } }
    ]
  },
  {
    id: 'jules', name: 'Jules', pronouns: 'they/them', age: 33, base: 'sub', tagline: 'Rope bottom: a numb hand, a good stop, a calm debrief',
    archetypes: { me: ['ARC_ROPE_BOTTOM', 'ARC_BOTTOM'], maybe: ['ARC_MASOCHIST'] },
    concepts: { ACT_BONDAGE_RESTRAINT: 'L', ACT_HEADSPACE: 'Y', ACT_TRUST_VULNERABILITY: 'L', ACT_INTIMACY_AFTERCARE: 'L' },
    checklist: { CHK_040: 'appealing', CHK_041: 'appealing', CHK_043: 'curious', CHK_084: 'appealing', CHK_097: 'appealing' },
    limits: ['CHK_027', 'CHK_033'],
    partner: 'theo',
    toolkit: {
      cards: {
        TL_HEALTH: { fields: { flags: ['joints'], injuries: 'Left knee — old meniscus injury. Wrists are fine.', meds: 'None', sti: 'September', contact: 'Sam (housemate) 514-555-0134' } },
        TL_AFTERCARE: { fields: { role: ['bottom'], body: ['water', 'blanket', 'marks', 'rest'], heart: ['hold', 'quiet'], later: ['text', 'debrief'], avoid: 'Being asked "was it good?" right away.' } }
      },
      bodyMap: { zones: { Z_UPPERARM: 'ask', Z_KNEES: 'injury', Z_NECK: 'no', Z_UPPERBACK: 'ok', Z_THIGHS_F: 'ok', Z_FOREARM: 'ok' }, note: 'Upper arms: ask first, keep ties low on the arm. Left knee: no kneeling.' },
      logs: {
        TL_DEBRIEF: [{ id: 'e_jule0001', at: AT('11-30'), fields: { scene: 'plan_jule0001', words: ['connected', 'safe', 'intense'], good: 'The slow untie. Theo noticed my hand before I said anything.', hard: 'Right hand went tingly after ~15 minutes.', signals: 'yes', aftercare: 'yes', update: ['CHK_041'], change: 'Shorter arm ties; hand checks every few minutes.', crossed: 'no' } }],
        TL_DROP: [{ id: 'e_jule0002', at: AT('12-01'), fields: { scene: 'plan_jule0001', when: 'next', feel: ['tired', 'clingy'], helped: ['sleep', 'partner'], support: 'no', note: 'Theo\'s message helped.' } }],
        TL_PLAN: [{ id: 'plan_jule0001', at: AT('11-25'), fields: { title: 'First floor tie with Theo', with: 'Theo', nego: 'neg_tj000001', items: ['CHK_040'], length: 'short', aftercare: 'Blanket, tea, quiet', nextday: 'Text from Theo Monday' } }]
      }
    },
    story: [
      { title: 'Body map', text: 'Upper arms "ask first", left knee injured, neck off-limits. They copy it into the negotiation.', go: { tool: 'TL_BODYMAP' } },
      { title: 'Health card', text: 'Hypermobile joints and an old knee injury; emergency contact added.', go: { tool: 'TL_HEALTH' } },
      { title: 'During the scene', text: 'Their right hand tingles. They use the squeeze signal; Theo releases the arm and runs the nerve checks.', go: { tool: 'TL_EMERGENCY' } },
      { title: 'Aftercare plan worked', text: 'Water, blanket, being held, quiet. No "was it good?" right away.', go: { tool: 'TL_AFTERCARE' } },
      { title: 'Debrief', text: 'Signals worked. Decorative rope gets flagged to update in the checklist.', go: { tool: 'TL_DEBRIEF' } },
      { title: 'Drop watch', text: 'Next day: tired and clingy; sleep and Theo\'s message helped.', go: { tool: 'TL_DROP' } },
      { title: 'Limits review', text: 'The flagged item shows up; Jules changes decorative rope to "Maybe" for now.', go: { tool: 'TL_LIMITS' } }
    ]
  },
  {
    id: 'ines', name: 'Inès', pronouns: 'she/her', age: 36, base: 'dom', tagline: 'Starts a weekend D/s dynamic with her husband — and learns about top drop',
    archetypes: { me: ['ARC_DOMINANT'], maybe: ['ARC_OWNER', 'ARC_BRAT_TAMER'] },
    concepts: { ACT_POWER_EXCHANGE: 'L', ACT_PROTOCOL_RITUAL: 'Y', ACT_ONGOING_DYNAMICS: 'E', ACT_SERVICE: 'Y', ACT_RELATIONSHIP_AGREEMENTS: 'L' },
    checklist: { CHK_016: 'appealing', CHK_017: 'appealing', CHK_019: 'appealing', CHK_106: 'appealing', CHK_105: 'fantasy_only', CHK_012: 'appealing' },
    limits: ['CHK_027'],
    partner: 'sam',
    toolkit: {
      cards: {
        TL_AGREEMENT: { fields: { names: 'Inès (Madame) & Sam', scope: 'set', off: ['kids', 'money', 'work', 'family'], rituals: 'Saturday-morning coffee ritual; "Madame" only at home when the kids are out.', gives: 'Sam gets structure and praise; Inès gets care and a partner who takes initiative.', pause: '"Time out" — the dynamic pauses, no questions asked.', rhythm: 'weekly', review: 'First Sunday of every month', end: 'We talk it through out of role and agree how to step back.' } },
        TL_AFTERCARE: { fields: { role: ['top'], body: ['snack', 'rest'], heart: ['talk', 'praise'], later: ['debrief'], avoid: 'Being left alone with doubts.', self: 'A walk, then a debrief with Sam.' } }
      },
      logs: {
        TL_DROP: [{ id: 'e_ines0001', at: AT('11-16'), fields: { when: 'next', feel: ['shame', 'anxious'], helped: ['partner'], support: 'partner', note: 'Felt guilty about being strict. Sam said it was what he wanted — and why.' } }]
      }
    },
    story: [
      { title: 'Ongoing, not just scenes', text: 'Inès reads "Power exchange, D/s and ongoing dynamics" and "Protocols, rituals and titles".', go: { article: 'LIB_POWER' } },
      { title: 'Writes the agreement together', text: 'Weekends only; kids, money, work and family are always off; a "time out" word.', go: { tool: 'TL_AGREEMENT' } },
      { title: 'Short negotiation', text: 'A short negotiation with Sam about the first weekend.', go: { nego: true } },
      { title: 'Top drop', text: 'Sunday she feels guilty about being strict. Drop watch helps her name it; Sam reassures her.', go: { tool: 'TL_DROP' } },
      { title: 'Her aftercare plan', text: 'Tops need aftercare too: a walk, a snack, a debrief.', go: { tool: 'TL_AFTERCARE' } }
    ]
  },
  {
    id: 'sam', name: 'Sam', pronouns: 'he/him', age: 38, base: 'sub', tagline: 'Service-minded husband who checks who his service is for',
    archetypes: { me: ['ARC_SERVICE_SUB', 'ARC_SUBMISSIVE'], maybe: [] },
    concepts: { ACT_SERVICE: 'L', ACT_SUBMISSION: 'Y', ACT_PROTOCOL_RITUAL: 'Y', ACT_ONGOING_DYNAMICS: 'E' },
    checklist: { CHK_012: 'appealing', CHK_013: 'appealing', CHK_014: 'appealing', CHK_017: 'appealing', CHK_106: 'appealing', CHK_105: 'curious' },
    limits: ['CHK_005'],
    partner: 'ines',
    toolkit: {
      logs: {
        TL_WHOFOR: [
          { id: 'e_sam00001', at: AT('11-10'), fields: { what: 'Cooking Saturday breakfast as service', doer: 'me', for: 'both', note: 'It feels like a gift, and I like the structure.' } },
          { id: 'e_sam00002', at: AT('11-24'), fields: { what: 'Doing all the laundry "as service"', doer: 'me', for: 'them', note: 'This one feels like a chore with a title. Raise it at the monthly review.' } }
        ],
        TL_DEBRIEF: [{ id: 'e_sam00003', at: AT('11-17'), fields: { words: ['connected', 'playful'], good: 'The coffee ritual. Being called by my title.', hard: 'Not knowing when the weekend dynamic "ends".', signals: 'unused', aftercare: 'yes', change: 'Agree a closing ritual Sunday evening.', crossed: 'no' } }]
      }
    },
    story: [
      { title: 'Reads about service', text: '"Service submission" warns about service quietly turning into unpaid labour.', go: { article: 'LIB_SERVICE' } },
      { title: 'Who is it for?', text: 'Breakfast feels like a gift; laundry feels like a chore with a title. He notes both.', go: { tool: 'TL_WHOFOR' } },
      { title: 'Debrief', text: 'He loved the ritual, but wants a clear end: they add a Sunday closing ritual.', go: { tool: 'TL_DEBRIEF' } },
      { title: 'His map', text: 'Service and protocol glow on the tree; "Devotion & usefulness" lights when he taps Service.', go: { view: 'tree' } }
    ]
  },
  {
    id: 'kai', name: 'Kai', pronouns: 'he/him', age: 27, base: 'sub', tagline: 'Bratty impact lover who postpones a scene after drinks',
    archetypes: { me: ['ARC_BRAT', 'ARC_MASOCHIST'], maybe: ['ARC_BOTTOM'] },
    concepts: { ACT_IMPACT_PLAY: 'L', ACT_SENSATION_PLAY: 'Y', ACT_POWER_EXCHANGE: 'Y', ACT_HEADSPACE: 'Y' },
    checklist: { CHK_028: 'appealing', CHK_029: 'appealing', CHK_030: 'appealing', CHK_032: 'curious', CHK_031: 'appealing', CHK_033: 'not_interested' },
    limits: ['CHK_033', 'CHK_027'],
    toolkit: {
      cards: { TL_HEALTH: { fields: { flags: ['asthma'], injuries: 'None', meds: 'Inhaler (salbutamol) — keep it close.', sti: 'October', contact: 'Ari 438-555-0199' } } },
      bodyMap: { zones: { Z_BUTTOCKS: 'ok', Z_THIGHS_B: 'ok', Z_UPPERBACK: 'ok', Z_KIDNEYS: 'no', Z_SPINE: 'no', Z_HEAD: 'no', Z_SOLES: 'ask' }, note: 'Face is a hard no.' },
      logs: {
        TL_READY: [{ id: 'e_kai00001', at: AT('12-05'), fields: { sleep: 'ok', food: 'yes', subs: 'more', mood: ['excited'], conflict: 'no', time: 'enough', decision: 'later', note: 'Three beers at the party. Rain check — we\'ll play Sunday.' } }],
        TL_DEBRIEF: [{ id: 'e_kai00002', at: AT('12-07'), fields: { words: ['intense', 'playful', 'safe'], good: 'Warm-up was long; the cane was way lighter than I expected and still a lot.', hard: 'I bratted past yellow once to look tough.', signals: 'yes', aftercare: 'yes', change: 'Yellow is not a dare.', crossed: 'no' } }],
        TL_DROP: [{ id: 'e_kai00003', at: AT('12-09'), fields: { when: 'days', feel: ['sad', 'empty'], helped: ['friend', 'outside'], support: 'partner', note: 'Two days later. Told Ari; it helped.' } }]
      }
    },
    story: [
      { title: 'Body map', text: 'Buttocks, back of thighs, upper back OK; kidneys, spine and face off.', go: { tool: 'TL_BODYMAP' } },
      { title: 'Health card', text: 'Asthma: inhaler stays within reach.', go: { tool: 'TL_HEALTH' } },
      { title: 'Ready to play?', text: 'After three beers the check says "not tonight". He chooses another day.', go: { tool: 'TL_READY' } },
      { title: 'Risk lens: canes', text: 'Canes need care; he reads about impact zones first.', go: { risk: 'CHK_032' } },
      { title: 'Debrief', text: '"Yellow is not a dare" — he bratted past yellow once, and they talk about it.', go: { tool: 'TL_DEBRIEF' } },
      { title: 'Drop, two days later', text: 'Sad and empty; going outside and telling Ari helped.', go: { tool: 'TL_DROP' } }
    ]
  },
  {
    id: 'noor', name: 'Noor', pronouns: 'she/her', age: 45, base: 'switch', tagline: 'Event organiser and switch who handles a consent incident',
    archetypes: { me: ['ARC_SWITCH', 'ARC_HANDLER'], maybe: ['ARC_TOP'] },
    concepts: { ACT_EVENTS_COMMUNITY: 'L', ACT_EDUCATION_SKILL: 'L', ACT_PET_PLAY_ADULT: 'Y', ACT_NEGOTIATION: 'L', ACT_POWER_EXCHANGE: 'Y' },
    checklist: { CHK_109: 'appealing', CHK_110: 'appealing', CHK_112: 'appealing', CHK_100: 'appealing', CHK_099: 'appealing' },
    limits: ['CHK_027'],
    partner: 'lou',
    toolkit: {
      logs: {
        TL_REPAIR: [{ id: 'e_noor0001', at: AT('11-22'), fields: { when: 'Saturday party, ~23:00', what: 'A guest picked up and tried my flogger without asking, then touched my shoulder when I took it back.', kind: 'crossed', feel: ['angry', 'ok'], need: ['organiser', 'apology'], next: 'Wrote it up for the co-organisers; guest gets a conversation and a warning per our policy.' } }]
      },
      myLines: 'Please ask before touching people or gear — even mine.\nThank you for telling me. I believe you; here is what happens next.'
    },
    story: [
      { title: 'Organiser\'s reading', text: '"Running a kink event" and "What a dungeon monitor does".', go: { article: 'LIB_EVENTS_ORG' } },
      { title: 'A boundary crossed', text: 'A guest grabs her flogger and touches her shoulder. She logs it the same night.', go: { tool: 'TL_REPAIR' } },
      { title: 'Words to say', text: 'She keeps her own lines for responding to reports.', go: { tool: 'TL_SCRIPTS' } },
      { title: 'Handler for Lou', text: 'A short negotiation with Lou for a pup scene.', go: { nego: true } }
    ]
  },
  {
    id: 'elliot', name: 'Elliot', pronouns: 'he/him', age: 58, base: 'dom', tagline: 'Sensual top with a bad back who adapts his play',
    archetypes: { me: ['ARC_SENSUALIST', 'ARC_CAREGIVER'], maybe: ['ARC_DOMINANT'] },
    concepts: { ACT_EROTIC_TOUCH: 'L', ACT_TEMPERATURE_PLAY: 'Y', ACT_BLINDFOLD_SENSORY: 'L', ACT_INTIMACY_AFTERCARE: 'L', ACT_IMPACT_PLAY: 'M', ACT_POSITIONAL_RESTRAINT: 'N' },
    checklist: { CHK_034: 'appealing', CHK_035: 'appealing', CHK_036: 'curious', CHK_048: 'appealing', CHK_091: 'appealing', CHK_044: 'not_interested' },
    limits: ['CHK_027', 'CHK_043'],
    toolkit: {
      cards: { TL_HEALTH: { fields: { flags: ['joints', 'heart'], injuries: 'Lower back (disc). Can\'t kneel for long.', meds: 'Blood-pressure medication.', contact: 'Daughter, 450-555-0110' } } },
      logs: {
        TL_READY: [{ id: 'e_elli0001', at: AT('11-28'), fields: { sleep: 'ok', food: 'yes', body: ['pain'], subs: 'none', mood: ['calm'], conflict: 'no', time: 'enough', decision: 'adjust', note: 'Back is sore — seated positions only, warm stones instead of anything standing.' } }]
      },
      skills: { CHK_036: ['read', 'practice', 'firstaid'] }
    },
    story: [
      { title: 'Later-life reading', text: '"Kink across the lifespan" and "Disability, chronic illness and kink".', go: { article: 'LIB_AGING' } },
      { title: 'Health card', text: 'Back problem and blood-pressure medication noted; lower intensity, more check-ins.', go: { tool: 'TL_HEALTH' } },
      { title: 'Adjusts instead of cancelling', text: 'Sore back: "Go, but adjusted" — seated, warm stones, blindfold.', go: { tool: 'TL_READY' } },
      { title: 'Learning wax', text: 'Skill path for wax play: read, practised on his own arm, knows burn first aid.', go: { tool: 'TL_SKILL' } },
      { title: 'His map', text: 'Sensation, touch and aftercare glow on the radar.', go: { view: 'radar' } }
    ]
  },
  {
    id: 'lou', name: 'Lou', pronouns: 'they/them', age: 31, base: 'switch', tagline: 'Wheelchair user and pup who plans an accessible scene',
    archetypes: { me: ['ARC_PET'], maybe: ['ARC_SWITCH', 'ARC_PRIMAL'] },
    concepts: { ACT_PET_PLAY_ADULT: 'L', ACT_HEADSPACE: 'Y', ACT_EVENTS_COMMUNITY: 'Y', ACT_TICKLING: 'Y', ACT_POSITIONAL_RESTRAINT: 'M' },
    checklist: { CHK_099: 'appealing', CHK_100: 'appealing', CHK_101: 'appealing', CHK_037: 'appealing', CHK_044: 'curious' },
    limits: ['CHK_050'],
    partner: 'noor',
    toolkit: {
      cards: {
        TL_HEALTH: { fields: { flags: ['joints'], injuries: 'Spinal cord injury (T10): no sensation below the waist — check skin there visually.', meds: 'Muscle relaxant some days.', contact: 'Brother, 514-555-0177' } },
        TL_SIGNALS: { fields: { red: 'Red', nonverbal: ['squeeze', 'taps'], checkin: 'squeeze', nostop: 'mean', on_red: ['stop', 'role', 'care'], note: 'In pup headspace I don\'t talk: two taps on the arm = stop.' } }
      },
      bodyMap: { zones: { Z_THIGHS_F: 'ask', Z_KNEES: 'no', Z_FEET: 'no', Z_SHOULDERS: 'ok', Z_UPPERBACK: 'ok', Z_HEAD: 'ok' }, note: 'No sensation below the waist — no impact or pressure there; check visually.' },
      logs: {
        TL_PLAN: [{ id: 'plan_lou00001', at: AT('11-29'), fields: { title: 'Pup scene with Noor', with: 'Noor', where: 'Noor\'s place, step-free entrance', nego: 'neg_ln000001', items: ['CHK_099', 'CHK_100', 'CHK_037'], length: 'mid', aftercare: 'Off the floor, blanket, a snack, talk in human words', nextday: 'Noor calls Sunday', safecall: 'na', note: 'Play from the chair and a padded mat; transfers before the scene, not during.' } }]
      }
    },
    story: [
      { title: 'Accessibility reading', text: '"Disability, chronic illness and kink" and "Pet and pup play".', go: { article: 'LIB_ACCESS' } },
      { title: 'Body map + health card', text: 'No sensation below the waist: visual skin checks, no impact there.', go: { tool: 'TL_BODYMAP' } },
      { title: 'Signals without words', text: 'Pup headspace means no talking: two taps = stop.', go: { tool: 'TL_SIGNALS' } },
      { title: 'Plans with Noor', text: 'Step-free place, a padded mat, transfers before the scene.', go: { tool: 'TL_PLAN' } },
      { title: 'Their tree', text: 'Pet play glows; "Letting go" and "Expressing a self" light when they tap it.', go: { view: 'tree' } }
    ]
  },
  {
    id: 'ren', name: 'Ren', pronouns: 'she/her', age: 24, base: 'sub', tagline: 'Keeps a CNC fantasy as fantasy and finds safer swaps',
    archetypes: { me: ['ARC_SUBMISSIVE'], maybe: ['ARC_EXPLORER'] },
    concepts: { ACT_ROLEPLAY: 'F', ACT_POWER_EXCHANGE: 'E', ACT_BONDAGE_RESTRAINT: 'E', ACT_BLINDFOLD_SENSORY: 'Y', ACT_TRUST_VULNERABILITY: 'Y' },
    checklist: { CHK_055: 'fantasy_only', CHK_054: 'curious', CHK_048: 'appealing', CHK_039: 'appealing', CHK_044: 'curious', CHK_027: 'not_interested' },
    limits: ['CHK_027'],
    toolkit: {
      logs: {
        TL_WHOFOR: [{ id: 'e_ren00001', at: AT('12-03'), fields: { what: 'Being held down', doer: 'them', for: 'me', note: 'It\'s about surrender and being wanted — not about fear.' } }]
      },
      rootJournal: { ROOT_RELEASE: 'The fantasy is really about not having to decide. Blindfold + soft cuffs might give me that.' }
    },
    story: [
      { title: 'Fantasy vs reality', text: 'She reads that fantasies like hers are common and don\'t mean wanting harm.', go: { article: 'LIB_FANTASY' } },
      { title: 'Keeps it as fantasy', text: 'CNC stays "Fantasy only" on her checklist.', go: { route: 'checklist' } },
      { title: 'Finds the feeling', text: 'Who-is-it-for: being held down is about surrender and being wanted.', go: { tool: 'TL_WHOFOR' } },
      { title: 'Why root', text: 'On "Letting go" she writes that the fantasy is about not having to decide.', go: { root: 'ROOT_RELEASE' } },
      { title: 'Safer swaps', text: 'The law article and CNC article help her choose blindfold and soft cuffs first.', go: { article: 'LIB_CNC' } }
    ]
  }
];

// Saved negotiations for the three pairs (ids match the plans above).
export const JOURNEY_NEGOTIATIONS = {
  theo: { id: 'neg_tj000001', savedAt: AT('11-24'), version: 'long', names: { a: 'Theo', b: 'Jules' },
    answers: { checkin: P('grounded', 'grounded'), substances: P('sober', 'sober'), frame: S('sensual'), duration: S('short'), roles: P('lead', 'follow'),
      loves: P('slow, careful rope', 'the untie, being held after'), limits: P(['no_photos'], ['no_marks']), limits_note: P('', 'Left knee: no kneeling. Upper arms: ask.'),
      signals: S(['traffic', 'checkins', 'nonverbal']), aftercare: P(['talk', 'next_day'], ['water', 'blanket', 'reassurance', 'quiet']), health: P(['none'], ['joints']), bondage_detail: S(['shears', 'hands', 'never_alone', 'no_neck']), context: S('first_time'),
      activities: { CHK_040: P('yes', 'yes'), CHK_039: P('yes', 'yes'), CHK_048: P('yes', 'maybe'), CHK_043: P('maybe', 'no'), CHK_028: P('maybe', 'no') }, safety: {} } },
  ines: { id: 'neg_is000001', savedAt: AT('11-14'), version: 'short', names: { a: 'Inès', b: 'Sam' },
    answers: { checkin: P('grounded', 'gentle'), substances: P('sober', 'sober'), frame: S('explore'), duration: S('open'), roles: P('lead', 'follow'),
      loves: P('being called Madame', 'making breakfast for her'), limits: P([], ['no_marks']), signals: S(['traffic']), aftercare: P(['talk'], ['reassurance']),
      activities: { CHK_016: P('yes', 'yes'), CHK_017: P('yes', 'yes'), CHK_012: P('yes', 'yes'), CHK_004: P('yes', 'yes'), CHK_005: P('maybe', 'no') }, safety: {} } },
  noor: { id: 'neg_ln000001', savedAt: AT('11-28'), version: 'short', names: { a: 'Noor', b: 'Lou' },
    answers: { checkin: P('grounded', 'grounded'), substances: P('sober', 'sober'), frame: S('light'), duration: S('medium'), roles: P('lead', 'follow'),
      loves: P('a happy pup', 'ear scratches, fetch'), limits: P([], ['no_photos']), signals: S(['traffic', 'checkins']), aftercare: P(['talk'], ['blanket', 'water']),
      activities: { CHK_099: P('yes', 'yes'), CHK_100: P('yes', 'yes'), CHK_037: P('yes', 'yes'), CHK_101: P('maybe', 'yes'), CHK_044: P('maybe', 'maybe') }, safety: {} } }
};
// Pairs share one negotiation.
JOURNEY_NEGOTIATIONS.jules = JOURNEY_NEGOTIATIONS.theo;
JOURNEY_NEGOTIATIONS.sam = JOURNEY_NEGOTIATIONS.ines;
JOURNEY_NEGOTIATIONS.lou = JOURNEY_NEGOTIATIONS.noor;
