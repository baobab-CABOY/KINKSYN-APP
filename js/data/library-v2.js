// PROVISIONAL library part 2 (0.9.0-beta): 30 more articles — research & history, practices in depth,
// relationships & community. Same shape as library-v1.js; merged in js/beta/toolkit/registry.js.
// Written in original wording for this app; sources checked 2026-12-10. Needs educator review.

export const LIBRARY_AREAS_V2 = [
  { id: 'research', label: 'Research & history' },
  { id: 'practice', label: 'Practices in depth' }
];

const src = (t, u) => ({ t, u });
const HOLVOET = src('Holvoet et al. (2017) Fifty shades of Belgian gray (J Sex Med)', 'https://pubmed.ncbi.nlm.nih.gov/28781214/');
const JOYAL = src('Joyal & Carpentier (2017) Paraphilic interests in a Quebec sample (J Sex Res)', 'https://www.tandfonline.com/doi/10.1080/00224499.2016.1139034');
const RICHTERS = src('Richters et al. (2008) BDSM participants in a national Australian survey (J Sex Med)', 'https://pubmed.ncbi.nlm.nih.gov/18331257/');
const REVIEW = src('De Neef et al. (2019) Bondage-discipline, dominance-submission and sadomasochism: a review (Sexual Medicine)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6525106/');
const AMBLER = src('Ambler et al. (2017) Consensual BDSM facilitates role-specific altered states (APA)', 'https://supp.apa.org/psycarticles/supplemental/cns0000097/cns0000097_supp.html');
const LEISURE = src('Williams et al. (2016) Is BDSM recreational leisure? (J Sex Med)', 'https://pubmed.ncbi.nlm.nih.gov/27235283/');
const LEHMILLER = src('Lehmiller: the 7 most common sexual fantasies (survey of 4,175 Americans)', 'https://www.sexandpsychology.com/?p=3264');
const GUIDELINES = src('Clinical guidelines for working with clients involved in kink (2023)', 'https://pubmed.ncbi.nlm.nih.gov/37439228/');
const BEZREH = src('Bezreh, Weinberg & Edgar (2012) BDSM disclosure and stigma management', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3382736');
const STIGMA = src('Stigma toward BDSM practitioners (2022)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9041285');
const ICD = src('Krueger et al. (2017) Proposals for paraphilic disorders in ICD-11', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5487931');
const PUP1 = src('Wignall & McCormack (2017) An exploratory study of pup play (Arch Sex Behav)', 'https://staffprofiles.bournemouth.ac.uk/display/journal-article/299907');
const PUP2 = src('Langdridge & Lawson (2019) The psychology of puppy play (Arch Sex Behav)', 'https://link.springer.com/article/10.1007/s10508-019-01476-1');
const PUP3 = src('Wignall et al. (2022) Community survey of 733 pup players (Arch Sex Behav)', 'https://staffprofiles.bournemouth.ac.uk/display/journal-article/359137');
const BIVONA = src('Bivona, Critelli & Clark (2012) Women\'s rape fantasies: an empirical evaluation', 'https://www.altmetric.com/details/725795');
const CRITELLI = src('Critelli & Bivona (2008) Women\'s erotic rape fantasies: a review', 'https://www.scribd.com/document/512159916/critelli2008');
const HYPNO = src('Hughes (2022) Erotic hypnosis fetishism: consent, identity, minority stress (UC Santa Cruz)', 'https://escholarship.org/uc/item/0bj2x4ch');
const ALICE = src('Go Ask Alice! (Columbia University): What is erotic hypnosis?', 'https://goaskalice.columbia.edu/answered-questions/erotic-hypnosis');
const AGEPLAY = src('Tiidenberg & Paasonen (2018) Littles: affects and aesthetics in sexual age-play', 'https://link.springer.com/article/10.1007/s12119-018-09580-5');
const ESTIM = src('Erotic electrostimulation (Wikipedia: safety)', 'https://en.wikipedia.org/wiki/Erotic_electrostimulation');
const TENS = src('TENS safety: implanted devices and contraindications (UI Health Care)', 'https://uihc.org/health-topics/chronic-pain-treatments-tens');
const WEVIBE = src('NPR (2017): vibrator maker settles over secretly tracking use', 'https://www.npr.org/sections/thetwo-way/2017/03/14/520123490/vibrator-maker-to-pay-millions-over-claims-it-secretly-tracked-use');
const CRT = src('NCSF: Consent Response Team guide for events', 'https://ncsfreedom.org/wp-content/uploads/2022/09/Consent-Response-Team.pdf');
const DRAWLINE = src('NCSF: Where to draw the line (guidance for groups and organizers)', 'https://ncsfreedom.org/wp-content/uploads/2022/02/Where-to-Draw-the-Line.pdf');
const PARTYGUIDE = src('NCSF: Consent guidelines for people attending parties and events', 'https://ncsfreedom.org/wp-content/uploads/2015/10/Guidelines_for_community_members_attending_partiesevents.pdf');
const LIABILITY = src('NCSF: Liability issues for groups and events', 'https://ncsfreedom.org/wp-content/uploads/2019/12/Liability-Issues-for-Groups-and-Events.pdf');
const DMSTUDY = src('Sex and Psychology (2026): the role of dungeon monitors in BDSM safety', 'https://www.sexandpsychology.com/?p=87694');
const LEATHER = src('Leather subculture (Wikipedia)', 'https://en.wikipedia.org/wiki/Leather_subculture');
const ARQUIVES = src('The ArQuives (Toronto): leather in the archives', 'https://arquives.ca/whats-archives-leather/');
const PAIN = src('BDSM participation among people reporting chronic pain (2025)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12435486');
const OLDER = src('"The shop is not closed": sexuality among older adult daters (J Sex Res 2026)', 'https://pubmed.ncbi.nlm.nih.gov/41626950/');
const WELLBEING = src('PsyPost (2026): what drives sexual well-being in BDSM and kink', 'https://www.psypost.org/new-study-explores-what-drives-sexual-well-being-in-bdsm-and-kink-subcultures/');
const TRAUMA2020 = src('Trauma, attachment and BDSM interests: community vs private practitioners (2020)', 'https://link.springer.com/10.1007/s13178-020-00438-w');
const SEXNOT = src('Psychology Today (2024): Is BDSM always about sex?', 'https://www.psychologytoday.com/us/blog/the-myths-of-sex/202410/is-bdsm-always-about-sex/amp');

export const LIBRARY_V2 = [
  // ---------------- Research & history ----------------
  {
    id: 'LIB_PREVALENCE', area: 'research', minutes: 4,
    title: 'How common is kink? What population studies find',
    summary: 'Representative surveys keep finding that interest in kink is widespread. Far fewer people practise it regularly or use the label.',
    points: [
      'In a representative sample of 1,040 adults in Quebec, nearly half were interested in at least one "paraphilic" category and about a third had tried one at least once.',
      'In Belgium (1,027 adults), 46.8% had done at least one BDSM-related activity and another 22% had fantasised about it; 7.6% called themselves BDSM practitioners.',
      'In Australia, about 2% of adults said they had been involved in BDSM in the past year when asked one direct question — higher among bisexual respondents.',
      'Big differences come from how the question is asked: "ever fantasised" vs "did it this year" vs "is this you?".',
      'Many people became aware of their interests young: in the Belgian study, most did before age 25.',
      'Being common does not make anything automatically safe; it does make shame and secrecy unnecessary.'
    ],
    myths: [{ myth: 'Only a tiny fringe is into this.', fact: 'Interest is common; strong identification is rarer. Both are normal places to be.' }],
    tools: ['TL_SEARCH', 'TL_SCRIPTS'], concepts: ['ACT_EDUCATION_SKILL'], items: ['CHK_113'],
    related: ['LIB_DIAGNOSIS', 'LIB_FANTASY', 'LIB_STIGMA'], sources: [JOYAL, HOLVOET, RICHTERS, REVIEW]
  },
  {
    id: 'LIB_DIAGNOSIS', area: 'research', minutes: 4,
    title: 'Kink is not a diagnosis: DSM-5 and ICD-11',
    summary: 'Psychiatric manuals separate consensual interests from disorders. The World Health Organization went further and removed sadomasochism and fetishism from its list.',
    points: [
      'The WHO\'s ICD-11 working group recommended removing the old categories of fetishism, fetishistic transvestism and sadomasochism.',
      'What stays in ICD-11 are patterns that focus on people who do not or cannot consent, or that cause marked distress or harm.',
      'The US DSM-5 likewise separates a "paraphilia" (an interest) from a "paraphilic disorder" (distress, impairment or harm to others).',
      'Researchers note that some interests called "anomalous" are common in the general population, which questions the label itself.',
      'Practical meaning: a clinician should not treat consensual kink as the problem; distress, compulsion or non-consent are what matter.'
    ],
    myths: [{ myth: 'Doctors still classify BDSM as a mental illness.', fact: 'Consensual BDSM is not a disorder in ICD-11; the DSM requires distress, impairment or non-consent.' }],
    tools: ['TL_DROP', 'TL_REPAIR'], concepts: ['ACT_BOUNDARIES'], items: [],
    related: ['LIB_MENTAL', 'LIB_CLINICAL', 'LIB_PREVALENCE'], sources: [ICD, JOYAL, REVIEW]
  },
  {
    id: 'LIB_TRAUMA_MYTH', area: 'research', minutes: 4,
    title: 'Does kink come from trauma? What studies say',
    summary: 'The "kinky because damaged" story is popular in fiction. Research does not support it as a general explanation.',
    points: [
      'A large Australian national survey concluded BDSM is a sexual interest attractive to a minority and, for most, not a symptom of past abuse or of difficulty with other sex.',
      'In that survey, men who practised BDSM scored lower on neuroticism than other men.',
      'A Dutch study of about 900 practitioners found them equal or better off than controls on several psychological measures.',
      'Some studies find more trauma in some groups; others do not. Both "kink heals trauma" and "kink comes from trauma" are too simple.',
      'Some survivors do use kink deliberately to reclaim control. That is a personal path, best walked with care and, if useful, a kink-aware therapist.'
    ],
    myths: [{ myth: 'Every dominant had a terrible childhood.', fact: 'This is a fictional trope; studies of practitioners do not show it as a pattern.' }],
    tools: ['TL_DEBRIEF', 'TL_DROP'], concepts: ['ACT_TRUST_VULNERABILITY', 'ACT_HEADSPACE'], items: [],
    related: ['LIB_MENTAL', 'LIB_PSYCH_PLAY', 'LIB_CLINICAL'], sources: [RICHTERS, TRAUMA2020, src('Wismeijer & van Assen (2013) Psychological characteristics of BDSM practitioners', 'https://academic.oup.com/jsm/article-abstract/10/8/1943/6939947')]
  },
  {
    id: 'LIB_ALTERED', area: 'research', minutes: 4,
    title: 'Flow and "subspace": the science of headspace',
    summary: 'Researchers have tested whether scenes change consciousness. They found different states for the person leading and the person receiving.',
    points: [
      'In a 2017 study, 14 experienced switches were randomly assigned to top or bottom for a scene.',
      'People in the bottom role showed signs of "transient hypofrontality" — reduced activity in the thinking front of the brain, time slowing, lower scores on an attention task.',
      'People in the top role reported "flow": deep focus, enjoyment and creativity, like an athlete or musician in the zone.',
      'This helps explain both the appeal and the risks: reduced judgment is exactly why limits are set beforehand.',
      'Coming back from either state takes time: plan aftercare, water, and no driving.'
    ],
    myths: [{ myth: 'Subspace is just being turned on.', fact: 'Research suggests a distinct altered state, with real effects on attention and judgment.' }],
    tools: ['TL_READY', 'TL_SIGNALS', 'TL_AFTERCARE'], concepts: ['ACT_HEADSPACE', 'ACT_TRUST_VULNERABILITY'], items: ['CHK_084'],
    related: ['LIB_HEADSPACE', 'LIB_DROP', 'LIB_MOTIVES'], sources: [AMBLER, src('Live Science: Sadomasochism leads to altered states, study finds', 'https://www.livescience.com/43502-sadomasochism-mind-alteration.html')]
  },
  {
    id: 'LIB_LEISURE', area: 'research', minutes: 3,
    title: 'Kink as serious leisure',
    summary: 'Some researchers describe BDSM less as a pathology and more like a hobby people invest in: skills, community, identity.',
    points: [
      'In a survey of 935 practitioners, about 90% said BDSM gave them a sense of personal freedom most of the time, and nearly all reported enjoyment.',
      '"Serious leisure" means a pastime with skills to learn, effort, a community and a sense of identity — like climbing or music.',
      'Seeing it this way helps: skills can be learned, mentors found, risks managed with training.',
      'It also explains why some people do kink without sex, or mainly for the social side.'
    ],
    myths: [{ myth: 'If it is not about sex, it is not "real" kink.', fact: 'Many people do kink for connection, relaxation, challenge or community.' }],
    tools: ['TL_SKILL', 'TL_SEARCH'], concepts: ['ACT_EDUCATION_SKILL', 'ACT_EVENTS_COMMUNITY'], items: ['CHK_112', 'CHK_113'],
    related: ['LIB_MOTIVES', 'LIB_NEWCOMER', 'LIB_COMMUNITY'], sources: [LEISURE, SEXNOT]
  },
  {
    id: 'LIB_FANTASY', area: 'research', minutes: 4,
    title: 'Fantasy vs reality: what you imagine and what you do',
    summary: 'Most people have fantasies they would never act out. A fantasy is information about you, not a plan or a promise.',
    points: [
      'In a survey of more than 4,000 Americans, BDSM themes were among the most common fantasies of all genders.',
      'Fantasies of being overpowered are common too; reviews find between about a third and over half of women report them, and they are linked to openness and self-esteem rather than to wanting real harm.',
      'The checklist\'s "Fantasy only" answer exists for this: keep it there as long as you like.',
      'If you want to bring a fantasy closer to reality, start with its feeling (being chosen, surrender, intensity) and find the safest act that gives that feeling.',
      'Porn shows fantasy, edited. Real scenes include negotiation, breaks, checks and aftercare that never make the cut.'
    ],
    myths: [{ myth: 'Having a fantasy means you secretly want it to happen.', fact: 'Researchers distinguish fantasy from desire; most fantasies stay fantasies by choice.' }],
    tools: ['TL_LIMITS', 'TL_WHOFOR', 'TL_SCRIPTS'], concepts: ['ACT_ROLEPLAY', 'ACT_ANTICIPATION'], items: ['CHK_055', 'CHK_073'],
    related: ['LIB_CNC', 'LIB_PREVALENCE', 'LIB_MOTIVES'], sources: [LEHMILLER, BIVONA, CRITELLI]
  },
  {
    id: 'LIB_HISTORY', area: 'research', minutes: 4,
    title: 'A short history: leather, the Old Guard and today\'s scene',
    summary: 'Much of what the community knows about consent and safety was passed down by people who had to organise quietly.',
    points: [
      'Modern leather culture grew in the late 1940s, largely among gay men returning from the Second World War and in motorcycle clubs.',
      'The "Old Guard" — a later name for those early decades — is remembered for mentoring, protocol and discretion; historians note it varied a lot from group to group.',
      'Lesbian and pansexual groups, AIDS-era activism and the internet each reshaped the scene, from closed clubs to munches and online forums.',
      'Terms like SSC and RACK, safewords and munches came out of these communities, not out of psychiatry.',
      'Respecting history includes recognising whose spaces these were first, and that the scene has not always been welcoming to everyone.'
    ],
    myths: [{ myth: 'Kink started with a best-selling novel.', fact: 'Organised leather and BDSM communities go back to at least the 1940s.' }],
    tools: ['TL_SEARCH'], concepts: ['ACT_EVENTS_COMMUNITY', 'ACT_FABRICS_TEXTURES', 'ACT_PROTOCOL_RITUAL'], items: ['CHK_065'],
    related: ['LIB_COMMUNITY', 'LIB_PROTOCOL', 'LIB_FRAMEWORKS'], sources: [LEATHER, ARQUIVES, src('Xtra: the leather scene in Canada and the US', 'https://xtramagazine.com/love-sex/the-leather-scene-in-canada-and-the-us-20488')]
  },
  {
    id: 'LIB_STIGMA', area: 'research', minutes: 4,
    title: 'Stigma, disclosure and "coming out" as kinky',
    summary: 'Kink is still judged harshly. Deciding who to tell, when and how, is a real skill — and not telling is also a valid choice.',
    points: [
      'In interviews, adults with BDSM interests described telling partners, family and coworkers as stressful; some feared for their jobs.',
      'A 2022 study found the general public stigmatised BDSM practitioners more than gay and lesbian people.',
      'Tell partners early enough that they can choose; tell others only if it helps you.',
      'Start with values ("I like clear agreements and trust"), not with the most intense details.',
      'Prepare for questions shaped by films and porn; the library and the myth/fact sections can help.',
      'You owe no one your kink. Privacy is not shame.'
    ],
    myths: [{ myth: 'If you hide it, you must be ashamed.', fact: 'Discretion often protects jobs, custody and safety; it is a reasonable choice.' }],
    tools: ['TL_SCRIPTS', 'TL_VETTING'], concepts: ['ACT_BOUNDARIES', 'ACT_RELATIONSHIP_AGREEMENTS'], items: [],
    related: ['LIB_PRIVACY', 'LIB_PREVALENCE', 'LIB_MENTAL'], sources: [BEZREH, STIGMA]
  },
  {
    id: 'LIB_CLINICAL', area: 'research', minutes: 3,
    title: 'What kink-aware clinical care looks like',
    summary: 'Clinicians have written practice guidelines for working with people involved in kink. Knowing them helps you judge a therapist.',
    points: [
      'A team of about 20 clinicians and researchers wrote guidelines for culturally competent care with kink-involved clients, published in 2023.',
      'Core message: consensual kink is not pathology; many clients come for problems that have nothing to do with kink.',
      'A good clinician separates kink from abuse by asking about consent and safety, not by reacting to the activities.',
      'Red flags in a professional: making kink the focus when you came for something else, assuming trauma, or pressuring you to stop.',
      'It is reasonable to ask a new therapist if they know these guidelines.'
    ],
    myths: [{ myth: 'Telling a therapist about kink will get you diagnosed.', fact: 'Current guidelines warn clinicians against exactly that.' }],
    tools: ['TL_DROP', 'TL_REPAIR'], concepts: ['ACT_BOUNDARIES'], items: [],
    related: ['LIB_MENTAL', 'LIB_DIAGNOSIS', 'LIB_TRAUMA_MYTH'], sources: [GUIDELINES, src('Psychology Today: Therapy with kink — an end to shame', 'https://www.psychologytoday.com/us/blog/women-who-stray/201912/therapy-kink-end-shame')]
  },
  {
    id: 'LIB_MOTIVES', area: 'research', minutes: 4,
    title: 'Why people do it: motives behind kink',
    summary: 'Sex is a common reason, but rarely the only one. Knowing your own "why" helps you choose activities and partners — it is what the Tree view\'s roots are for.',
    points: [
      'In a survey of over 1,600 practitioners, 92% named sex as one motive — and many named others alongside it.',
      'Pup players described five themes: pleasure; relaxation and escape from self; playful physicality; expressing parts of themselves; relationships and community.',
      'Researchers also describe altered states, intensity, trust, power, care, aesthetics, challenge and catharsis as common draws.',
      'A person can have different whys for different activities, and they can change over time.',
      'When two partners\' whys differ ("I want to feel cared for" vs "I want intensity"), that is something to negotiate, not a problem.'
    ],
    myths: [{ myth: 'There is one psychological reason people are kinky.', fact: 'Motives are many and personal; no single explanation fits.' }],
    tools: ['TL_WHOFOR', 'TL_DEBRIEF'], concepts: ['ACT_TRUST_VULNERABILITY', 'ACT_HEADSPACE', 'ACT_POWER_EXCHANGE'], items: [],
    related: ['LIB_ALTERED', 'LIB_LEISURE', 'LIB_FANTASY'], sources: [SEXNOT, PUP2, LEISURE]
  },

  // ---------------- Practices in depth ----------------
  {
    id: 'LIB_PUP', area: 'practice', minutes: 4,
    title: 'Pet and pup play',
    summary: 'Adults taking on the role of a playful animal, often with a "handler". For many it is as much about relaxation and community as about sex.',
    points: [
      'The first academic study interviewed 30 gay and bisexual men in the UK; a later survey reached 733 pup players, mostly in the US.',
      'Nearly all participants said it was unrelated to zoophilia; it is role-play between consenting adults.',
      'Common draws: switching off a busy mind, physical play, a non-verbal headspace, and friendships in pup communities.',
      'Practical care: knee pads and soft floors, hoods that keep breathing clear, a non-verbal stop signal (pups may not talk).',
      'Agree what the handler role includes, and what "good pup" rewards or "bad pup" corrections mean.'
    ],
    myths: [{ myth: 'Pet play involves animals.', fact: 'It is human role-play between adults; real animals are never part of it.' }],
    tools: ['TL_SIGNALS', 'TL_KIT', 'TL_PLAN'], concepts: ['ACT_PET_PLAY_ADULT', 'ACT_HEADSPACE'], items: ['CHK_099', 'CHK_100', 'CHK_101'],
    related: ['LIB_MOTIVES', 'LIB_PSYCH_PLAY', 'LIB_HEADSPACE'], sources: [PUP1, PUP2, PUP3]
  },
  {
    id: 'LIB_CNC', area: 'practice', minutes: 5,
    title: 'Consensual non-consent: fantasy, play and limits',
    summary: 'CNC scenes play with the appearance of non-consent inside a very clear consent. They are among the most demanding scenes to do well.',
    points: [
      'Fantasies of being overpowered are common across genders (see "Fantasy vs reality"); acting them out is a separate, much bigger decision.',
      'The defining feature is the consent: detailed negotiation of what, where, how far, words that stop it, and topics that stay off.',
      'Build trust over many simpler scenes first. CNC is not a first-date activity.',
      'The stop signal must override the role, and a non-verbal one is essential.',
      'Plan a clear de-role and strong aftercare: emotions can surprise both people, including the one playing the aggressor.',
      'Some versions are illegal or unconsentable in law (e.g. anything while unconscious in Canada). Know your local law.'
    ],
    myths: [{ myth: 'In CNC, the safeword is turned off.', fact: 'Responsible CNC keeps a way to stop that always works; without it, it is not consensual.' }],
    tools: ['TL_PLAN', 'TL_SIGNALS', 'TL_AFTERCARE', 'TL_RISK'], concepts: ['ACT_ROLEPLAY', 'ACT_POWER_EXCHANGE'], items: ['CHK_055', 'CHK_054'],
    related: ['LIB_FANTASY', 'LIB_PSYCH_PLAY', 'LIB_LAW_CA'], sources: [BIVONA, CRITELLI, src('R v JA, 2011 SCC 28 (Wikipedia summary)', 'https://en.wikipedia.org/wiki/R_v_JA')]
  },
  {
    id: 'LIB_HYPNO', area: 'practice', minutes: 4,
    title: 'Erotic hypnosis and mind play',
    summary: 'Hypnosis and "mind control" role-play are a bigger interest than many think, with their own consent questions.',
    points: [
      'A dissertation based on 83 interviews recruited at erotic-hypnosis conferences explored identity, motives and consent in this community.',
      'Negotiate suggestions in advance: what may be suggested, what never, how long a suggestion lasts, and how it is removed.',
      'Agree a clear wake-up and a way to stop that works even mid-trance.',
      'Community educators themselves warn against relying on "you can\'t be made to do anything you don\'t want under hypnosis".',
      'Be careful with recordings and online files: you cannot negotiate with a recording.'
    ],
    myths: [{ myth: 'Hypnosis removes all responsibility.', fact: 'Responsibility for agreed limits stays with the hypnotist; consent must be informed beforehand.' }],
    tools: ['TL_PLAN', 'TL_SIGNALS', 'TL_AFTERCARE'], concepts: ['ACT_HEADSPACE', 'ACT_POWER_EXCHANGE'], items: ['CHK_085'],
    related: ['LIB_HEADSPACE', 'LIB_ALTERED', 'LIB_PSYCH_PLAY'], sources: [HYPNO, ALICE]
  },
  {
    id: 'LIB_AGEPLAY', area: 'practice', minutes: 3,
    title: 'Adult age-role and caregiver dynamics: the hard rules',
    summary: 'Some adults enjoy caregiving dynamics or playing a different age. For many it is about comfort and care. A few rules are absolute.',
    points: [
      'Only consenting adults, always. Real minors are never involved, present, referenced or depicted — no exceptions.',
      'Researchers describe caregiver dynamics that are often non-sexual and focused on comfort, care and play.',
      'Keep it private and away from places and materials meant for children.',
      'Negotiate what the roles include and what stays out; de-role clearly afterwards.',
      'Expect strong emotions and plan gentle aftercare.'
    ],
    myths: [{ myth: 'Caregiver dynamics are about children.', fact: 'They are role-play between adults; the hard rule above is what keeps them that way.' }],
    tools: ['TL_AGREEMENT', 'TL_AFTERCARE', 'TL_SIGNALS'], concepts: ['ACT_DDLG_AGEPLAY_ADULT', 'ACT_INTIMACY_AFTERCARE'], items: [],
    related: ['LIB_PSYCH_PLAY', 'LIB_POWER'], sources: [AGEPLAY]
  },
  {
    id: 'LIB_SERVICE', area: 'practice', minutes: 3,
    title: 'Service submission and acts of service',
    summary: 'For some, submission means being useful: cooking, cleaning, care, organising. Service can be deeply fulfilling — and can quietly turn into unpaid labour.',
    points: [
      'Agree what service includes and what it never includes (money, legal or medical decisions).',
      'Name what the server gets back: acknowledgement, structure, praise, belonging.',
      'Watch for drift: service expanding without new agreement, or the server never getting rest.',
      'Use the "Who is it for?" tool: is the service a gift, a want of your own, or a duty you feel stuck with?',
      'Build in review dates, like any ongoing dynamic.'
    ],
    myths: [{ myth: 'A service submissive should never say no.', fact: 'Good service is chosen; saying no keeps it chosen.' }],
    tools: ['TL_WHOFOR', 'TL_AGREEMENT', 'TL_LIMITS'], concepts: ['ACT_SERVICE', 'ACT_SUBMISSION'], items: ['CHK_012', 'CHK_013', 'CHK_014'],
    related: ['LIB_WHO_FOR', 'LIB_POWER', 'LIB_PROTOCOL'], sources: [LEISURE, src('NCSF Consent Counts statement (ongoing relationships)', 'https://ncsfreedom.org/wp-content/uploads/2019/12/Consent-Counts-Statement.pdf')]
  },
  {
    id: 'LIB_PROTOCOL', area: 'practice', minutes: 3,
    title: 'Protocols, rituals and titles',
    summary: 'Small rituals — a greeting, a title, a posture, an end-of-day check-in — can make a dynamic feel real. They work best when chosen together and easy to pause.',
    points: [
      'Start small: one opening and one closing ritual per scene is plenty.',
      'Decide where protocol never applies (in public, at work, around family, when someone is unwell).',
      'Have a "drop protocol" word for real-life emergencies or hard days.',
      'Write it down in the Dynamic agreement so nobody relies on memory.',
      'Review: rituals that once felt meaningful can start to feel like chores; change them.'
    ],
    myths: [{ myth: 'Breaking protocol means failing.', fact: 'Protocol serves the relationship, not the other way round.' }],
    tools: ['TL_AGREEMENT', 'TL_LIMITS'], concepts: ['ACT_PROTOCOL_RITUAL', 'ACT_ONGOING_DYNAMICS'], items: ['CHK_016', 'CHK_017', 'CHK_018', 'CHK_019'],
    related: ['LIB_POWER', 'LIB_SERVICE', 'LIB_HISTORY'], sources: [LEATHER, LEISURE]
  },
  {
    id: 'LIB_PRIMAL', area: 'practice', minutes: 3,
    title: 'Primal and rough body play',
    summary: 'Wrestling, chasing, pinning, growling: play that feels instinctive. It still needs agreements, because bodies and strength differ.',
    points: [
      'Agree a tap-out (like martial arts) that works even when pinned and breathless.',
      'Clear the space: furniture edges, floors, glasses, jewellery.',
      'No strikes to head, neck, spine or kidneys; no pressure on the neck.',
      'Discuss strength and size differences honestly; the stronger person carries more responsibility.',
      'Expect bruises and adrenaline crashes; plan aftercare and a check-in the next day.'
    ],
    myths: [{ myth: 'Primal play means no rules.', fact: 'It means fewer words during the scene, not fewer agreements before it.' }],
    tools: ['TL_BODYMAP', 'TL_SIGNALS', 'TL_HEALTH'], concepts: ['ACT_POSITIONAL_RESTRAINT', 'ACT_HEADSPACE'], items: ['CHK_044'],
    related: ['LIB_IMPACT', 'LIB_BREATH', 'LIB_SIGNALS'], sources: [src('Mitigating risk in rough body play', 'https://aqua-magenta-gl6s.squarespace.com/kink-bdsm-facts/rough-play-risks'), REVIEW]
  },
  {
    id: 'LIB_FETISH', area: 'practice', minutes: 3,
    title: 'Fetishes for materials, clothes and body parts',
    summary: 'Leather, latex, boots, feet, uniforms: some of the most common kinks are about objects and textures. Most of the care is practical.',
    points: [
      'In the Belgian population study, interest in specific fetishes was measured alongside BDSM and was common.',
      'Fetish interests are not a disorder unless they cause distress or harm (ICD-11 removed fetishism as a category).',
      'Latex: check for latex allergy, use the right lubricants and shine products, and never wear tight latex while overheating.',
      'Feet and shoes: hygiene and nail care; agree what is in.',
      'Shared gear: porous materials (leather) stay personal; clean non-porous ones properly.'
    ],
    myths: [{ myth: 'A fetish replaces the person.', fact: 'For most people it is one part of attraction, shared with a partner.' }],
    tools: ['TL_HEALTH', 'TL_KIT'], concepts: ['ACT_FETISH_OBJECTS', 'ACT_FABRICS_TEXTURES', 'ACT_FOOTWEAR_CLOTHING', 'ACT_UNIFORMS_COSTUME'], items: ['CHK_062', 'CHK_065', 'CHK_066', 'CHK_069', 'CHK_070'],
    related: ['LIB_HEALTH', 'LIB_DIAGNOSIS', 'LIB_HISTORY'], sources: [HOLVOET, ICD]
  },
  {
    id: 'LIB_EXHIB', area: 'practice', minutes: 3,
    title: 'Watching and being watched — with consent',
    summary: 'Consensual exhibitionism and voyeurism happen at events, at home, or online. The key word is everyone: everyone who sees has agreed to see.',
    points: [
      'Public sex acts involve people who did not agree to watch and can be illegal; consensual events and private spaces are the safe place for display.',
      'At events: ask before watching closely, never photograph, respect "no audience" requests.',
      'At home: agree on mirrors, cameras and windows.',
      'Online: content can travel forever; remove identifying details and agree on storage and deletion.',
      'Being watched can bring unexpected vulnerability; plan aftercare.'
    ],
    myths: [{ myth: 'If it is consensual between us, onlookers do not matter.', fact: 'Onlookers have to consent too; that is the difference between kink and harm.' }],
    tools: ['TL_PLAN', 'TL_SCRIPTS'], concepts: ['ACT_EXHIBITIONISM_CONSENSUAL', 'ACT_VOYEURISM_CONSENSUAL', 'ACT_PERFORMANCE'], items: ['CHK_074', 'CHK_075', 'CHK_076', 'CHK_077', 'CHK_078', 'CHK_079'],
    related: ['LIB_PRIVACY', 'LIB_COMMUNITY', 'LIB_EVENTS_ORG'], sources: [PARTYGUIDE, JOYAL]
  },
  {
    id: 'LIB_ORGASM', area: 'practice', minutes: 3,
    title: 'Edging, denial and chastity',
    summary: 'Controlling when pleasure peaks — or if it does — is a common power-exchange tool. It is mostly about anticipation, communication and body checks.',
    points: [
      'Agree whether control is for one scene or longer, and how either person ends it early.',
      'Overstimulation can take words away: use non-verbal signals.',
      'Chastity devices: daily checks of skin, swelling and circulation; hygiene; a key or emergency release always accessible.',
      'Long-term denial can affect mood and sleep for some people — notice it and talk about it.',
      'Medical issues (pain, numbness, colour change) end the game immediately.'
    ],
    myths: [{ myth: 'Locking the key away somewhere unreachable is part of the fun.', fact: 'An accessible emergency release is basic safety.' }],
    tools: ['TL_KIT', 'TL_AGREEMENT', 'TL_HEALTH'], concepts: ['ACT_EDGING_PACING', 'ACT_POWER_EXCHANGE'], items: ['CHK_086', 'CHK_087', 'CHK_088', 'CHK_089'],
    related: ['LIB_SENSATION', 'LIB_POWER', 'LIB_LDR'], sources: [src('SexInfo Online (UCSB): A guide to safe BDSM practices', 'https://sexinfoonline.com/a-guide-to-safe-bdsm-practices/')]
  },
  {
    id: 'LIB_ELECTRO', area: 'practice', minutes: 3,
    title: 'Electrical play: below the waist, and why',
    summary: 'E-stim toys and violet wands give sensations from tingling to sharp. The rules are few and strict.',
    points: [
      'The widely held community rule for current-passing devices: only below the waist, so current never crosses the chest and heart.',
      'Only devices made for the body; never home-made or mains-powered setups.',
      'Not near pacemakers or other implants — medical TENS guidance warns about implanted devices.',
      'Not on broken or irritated skin; use enough conductive gel and good contact to avoid burns.',
      'Violet wands are a different kind of device with their own guidance; learn from an educator first.'
    ],
    myths: [{ myth: 'Low battery toys can go anywhere.', fact: 'Current path matters; keep it below the waist.' }],
    tools: ['TL_KIT', 'TL_RISK', 'TL_HEALTH'], concepts: ['ACT_SENSATION_PLAY'], items: ['CHK_023'],
    related: ['LIB_SENSATION', 'LIB_EDGE', 'LIB_FIRSTAID'], sources: [ESTIM, TENS]
  },
  {
    id: 'LIB_MEDICAL', area: 'practice', minutes: 3,
    title: 'Medical-themed role-play',
    summary: 'Exam-room scenarios are popular role-play. The rule is simple: props and theatre yes, real procedures no — unless you are actually trained.',
    points: [
      'Keep real medical procedures out: no injections, no instruments inside the body, no real medication.',
      'Single-use, clean props; gloves are a good default.',
      'Medical settings can trigger real memories (illness, hospital stays). Ask, and agree words to stop.',
      'Uniforms and props only in private spaces.',
      'De-role clearly: a medical role can feel very authoritative.'
    ],
    myths: [{ myth: 'If you watched enough videos, you can do the procedure.', fact: 'Real procedures need real training; keep the scene theatrical.' }],
    tools: ['TL_PLAN', 'TL_HEALTH', 'TL_KIT'], concepts: ['ACT_ROLEPLAY', 'ACT_UNIFORMS_COSTUME'], items: ['CHK_053', 'CHK_059'],
    related: ['LIB_PSYCH_PLAY', 'LIB_EDGE', 'LIB_HEALTH'], sources: [src('SexInfo Online (UCSB): A guide to safe BDSM practices', 'https://sexinfoonline.com/a-guide-to-safe-bdsm-practices/')]
  },
  {
    id: 'LIB_HUMIL', area: 'practice', minutes: 3,
    title: 'Humiliation and degradation: words that land safely',
    summary: 'Verbal play can be thrilling because it touches real feelings. That is also why it needs the most precise agreements of all.',
    points: [
      'List the exact words and themes that are in. Everything else is out.',
      'Name the topics that are never used: body, weight, race, disability, family, trauma, real failures.',
      'A word that worked last time may not today; keep checking in.',
      'After the scene, say the opposite out loud (care, respect, praise) as part of aftercare.',
      'Watch for drop days after: verbal play often hits later.'
    ],
    myths: [{ myth: 'Degradation only works if it is cruel.', fact: 'It works when it is negotiated precisely and followed by care.' }],
    tools: ['TL_SCRIPTS', 'TL_AFTERCARE', 'TL_DROP'], concepts: ['ACT_POWER_EXCHANGE', 'ACT_ROLEPLAY'], items: ['CHK_005'],
    related: ['LIB_PSYCH_PLAY', 'LIB_DROP', 'LIB_NEGOTIATION'], sources: [src('Society for the Advancement of Psychotherapy: a trauma-informed understanding of BDSM', 'https://societyforpsychotherapy.org/from-misconception-to-meaning-a-trauma-informed-understanding-of-bdsm/'), WELLBEING]
  },

  // ---------------- Relationships & community ----------------
  {
    id: 'LIB_CNM', area: 'relationships', minutes: 4,
    title: 'Kink and non-monogamy',
    summary: 'Many kinky people play with more than one partner, or play outside a romantic relationship. That works with clear agreements and honest updates.',
    points: [
      'Separate questions: who you date, who you play with, and what "play" includes.',
      'Agree what is shared between partners (who, when, what, safer-sex changes) and what stays private.',
      'Your partners\' limits may differ; a hard limit with one person may be a yes with another.',
      'Update safer-sex agreements when a new partner joins, and test regularly.',
      'Jealousy and envy are normal feelings, not failures; talk about them out of role.'
    ],
    myths: [{ myth: 'Playing with someone else means the relationship is in trouble.', fact: 'For many people play is a separate thing that the relationship has agreed to.' }],
    tools: ['TL_AGREEMENT', 'TL_HEALTH', 'TL_SCRIPTS'], concepts: ['ACT_RELATIONSHIP_AGREEMENTS', 'ACT_ONGOING_DYNAMICS'], items: ['CHK_103', 'CHK_104'],
    related: ['LIB_POWER', 'LIB_HEALTH', 'LIB_COMMUNITY'], sources: [RICHTERS, src('Kink and Polyamory Aware Professionals directory (NCSF)', 'https://kapprofessionals.org/')]
  },
  {
    id: 'LIB_LDR', area: 'relationships', minutes: 3,
    title: 'Long distance, apps and connected toys: privacy first',
    summary: 'Dynamics can live across distances with tasks, check-ins and app-controlled toys. Technology adds a third party: whoever runs the servers.',
    points: [
      'In 2017 a maker of app-connected vibrators settled a class action for millions of dollars over collecting data about how and when the toys were used.',
      'Security researchers had also shown flaws that could in theory let someone else take control of a device.',
      'Prefer devices and apps with clear privacy policies, local Bluetooth control, and no account if possible.',
      'Assume messages and photos can leak; agree what is never sent.',
      'Long-distance tasks: agree how to pause them when life gets busy, and check in about how they feel.'
    ],
    myths: [{ myth: 'A "secure" app means nobody else sees anything.', fact: 'The company itself may collect data; read what they store.' }],
    tools: ['TL_AGREEMENT', 'TL_SCRIPTS'], concepts: ['ACT_ONGOING_DYNAMICS', 'ACT_ANTICIPATION'], items: ['CHK_107', 'CHK_080'],
    related: ['LIB_PRIVACY', 'LIB_POWER', 'LIB_ORGASM'], sources: [WEVIBE, src('Fortune (2017): sex toy maker settles smart vibrator lawsuit', 'https://fortune.com/2017/03/10/sex-toy-maker-settlement-smart-vibrator-lawsuit/')]
  },
  {
    id: 'LIB_EVENTS_ORG', area: 'relationships', minutes: 5,
    title: 'Running a kink event: consent policy, monitors, incidents',
    summary: 'If you host a munch, a party or a workshop, consent culture becomes your job. Most good events share the same building blocks.',
    points: [
      'Publish a written consent policy and house rules before people buy tickets: what is allowed, what is not, how to report.',
      'Have trained dungeon or play-space monitors who are not also busy hosting.',
      'Many larger events use a separate consent response team, keep reports confidential, and use names rather than "consent team" on radios.',
      'When an incident is reported, consider how serious it was, whether it was an accident or manipulation, and how the person who crossed a line responds.',
      'Write incidents up, decide on consequences consistently, and know when something must go to police or medical services.',
      'Ask NCSF-style questions about liability and local law before the first event.'
    ],
    myths: [{ myth: 'Consent incidents are private matters between the people involved.', fact: 'Organisers are responsible for the culture and rules of the space they create.' }],
    tools: ['TL_REPAIR', 'TL_EMERGENCY', 'TL_KIT'], concepts: ['ACT_EVENTS_COMMUNITY'], items: ['CHK_109', 'CHK_110', 'CHK_111'],
    related: ['LIB_DM', 'LIB_VIOLATIONS', 'LIB_COMMUNITY'], sources: [CRT, DRAWLINE, LIABILITY, PARTYGUIDE]
  },
  {
    id: 'LIB_DM', area: 'relationships', minutes: 3,
    title: 'What a dungeon monitor does (and doesn\'t)',
    summary: 'Monitors are the lifeguards of a play space: watching for danger and broken rules, not judging people\'s kinks.',
    points: [
      'They are usually volunteers, recognisable by an armband or vest.',
      'They step in for safety (a fall, a medical issue, a fire risk), for rule breaks, or for apparent non-consent.',
      'They should not interrupt a scene just because it looks intense; good monitors know when to watch and when to step in.',
      'A 2026 study interviewed 22 monitors with a wide range of experience about why they volunteer and how they intervene.',
      'You can always go to a monitor: to report something, to ask about a rule, or because you feel unwell.'
    ],
    myths: [{ myth: 'A monitor stepping in means you did something wrong.', fact: 'Usually it is a quick safety check; a good monitor is on everyone\'s side.' }],
    tools: ['TL_EMERGENCY', 'TL_SAFECALL'], concepts: ['ACT_EVENTS_COMMUNITY'], items: ['CHK_109', 'CHK_110'],
    related: ['LIB_EVENTS_ORG', 'LIB_COMMUNITY'], sources: [DMSTUDY, src('Vice: How to train your dungeon monitor', 'https://www.vice.com/en/article/how-to-train-your-dungeon-monitor')]
  },
  {
    id: 'LIB_NEWCOMER', area: 'relationships', minutes: 4,
    title: 'Your first 90 days: a gentle path for newcomers',
    summary: 'Many violations happen to people who are new. Going slowly is not timid; it is how experienced people started too.',
    points: [
      'Weeks 1–2: read (this library), fill in the checklist privately, notice your "whys".',
      'Weeks 3–6: go to a munch or a class; meet people without playing; ask questions.',
      'Before any scene: green & red flags, a safe call, a written negotiation, signals and an aftercare plan.',
      'First scenes: short, sober, with standard-risk activities only; debrief afterwards.',
      'After a month or two: review your limits; some maybes become yeses, some become nos. Both are progress.',
      'Studies found people new to kink are at higher risk of consent violations; slowness protects you.'
    ],
    myths: [{ myth: 'If you are new, you should find a dominant to "train" you quickly.', fact: 'Pressure to move fast is a red flag; good partners welcome a slow start.' }],
    tools: ['TL_VETTING', 'TL_SAFECALL', 'TL_PLAN', 'TL_DEBRIEF', 'TL_LIMITS'], concepts: ['ACT_EDUCATION_SKILL', 'ACT_NEGOTIATION', 'ACT_EVENTS_COMMUNITY'], items: ['CHK_108', 'CHK_112', 'CHK_114'],
    related: ['LIB_COMMUNITY', 'LIB_VIOLATIONS', 'LIB_NEGOTIATION'], sources: [src('ACA practice brief: Kink culture (2020)', 'https://www.counseling.org/docs/default-source/practice-briefs/acapb-kink-culture-2020.pdf'), src('NCSF: Consent violations survey results', 'https://ncsfreedom.org/consent-violations-find-out-the-results-of-ncsfs-latest-survey/')]
  },
  {
    id: 'LIB_AGING', area: 'relationships', minutes: 3,
    title: 'Kink across the lifespan and in later life',
    summary: 'Interest in kink does not have an expiry date. Bodies change; the play can change with them.',
    points: [
      'In the Belgian study the oldest group (48–65) scored lower on BDSM interest than younger ones, but interest was still present.',
      'Interviews with single adults aged 60–83 found many still want sexual and romantic connection despite stereotypes.',
      'Adapt: more warm-ups, supported positions, shorter holds, attention to skin that bruises more easily and to medications.',
      'Long relationships can rediscover kink late; a checklist conversation can be a fresh start.',
      'Older community members often hold a lot of knowledge; mentoring goes both ways.'
    ],
    myths: [{ myth: 'Kink is a young person\'s thing.', fact: 'People of all ages practise; it often becomes more about connection and less about intensity.' }],
    tools: ['TL_HEALTH', 'TL_READY', 'TL_BODYMAP'], concepts: ['ACT_RELATIONSHIP_AGREEMENTS', 'ACT_INTIMACY_AFTERCARE'], items: [],
    related: ['LIB_ACCESS', 'LIB_HEALTH', 'LIB_PREVALENCE'], sources: [HOLVOET, OLDER]
  },
  {
    id: 'LIB_SWITCH', area: 'relationships', minutes: 3,
    title: 'Switching, and roles that change over time',
    summary: 'Many people enjoy both leading and following, with different partners or on different days. Research suggests the two interests often go together.',
    points: [
      'In the Belgian population study, interest in dominant and submissive activities was comparable and highly intercorrelated.',
      'The altered-states study used switches precisely because they can take either role.',
      'Being a switch is a full identity, not indecision.',
      'Negotiate roles per scene ("tonight I lead"), and notice that aftercare needs differ by role.',
      'Roles can shift over years; revisit your archetype choices and checklist roles when they no longer fit.'
    ],
    myths: [{ myth: 'Switches just haven\'t found their "real" role.', fact: 'Liking both is common and stable for many people.' }],
    tools: ['TL_AFTERCARE', 'TL_WHOFOR', 'TL_LIMITS'], concepts: ['ACT_DOMINANCE', 'ACT_SUBMISSION', 'ACT_POWER_EXCHANGE'], items: ['CHK_006', 'CHK_009'],
    related: ['LIB_POWER', 'LIB_ALTERED', 'LIB_MOTIVES'], sources: [HOLVOET, AMBLER]
  },
  {
    id: 'LIB_PAIN', area: 'research', minutes: 3,
    title: 'Pain, pleasure and chronic pain',
    summary: 'Why can chosen pain feel good? Researchers point to stress hormones, endorphin-like systems and context — and some people with chronic pain find chosen pain helps.',
    points: [
      'During scenes, receivers show stress-hormone rises and, in one study, changes in the endocannabinoid reward system and higher pain thresholds.',
      'Context changes pain: anticipation, trust, control over intensity and the ability to stop all shape how it is felt.',
      'A 2025 study of practitioners reporting chronic pain examined how BDSM participation relates to their pain and quality of life.',
      'Some people describe consensual, controlled pain as a way to regain agency over a body that hurts without consent.',
      'Chronic pain still needs medical care; negotiate around flares, medications and which areas are off-limits.'
    ],
    myths: [{ myth: 'Masochists don\'t feel pain.', fact: 'They feel it; the context makes the experience different.' }],
    tools: ['TL_HEALTH', 'TL_BODYMAP', 'TL_READY'], concepts: ['ACT_SENSATION_PLAY', 'ACT_IMPACT_PLAY'], items: ['CHK_028', 'CHK_030'],
    related: ['LIB_DROP', 'LIB_ACCESS', 'LIB_ALTERED'], sources: [PAIN, src('Wuyts et al.: biological mechanisms of a BDSM interaction', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9568047'), src('The biology of BDSM: a systematic review (2021)', 'https://pubmed.ncbi.nlm.nih.gov/34876387/')]
  }
];
