// PROVISIONAL knowledge library (0.8.0-beta). 20 short articles, written for this app in original wording.
// Every article links to concepts (ACT_*), checklist items (CHK_*), tools (TL_*) and other articles (LIB_*),
// so js/beta/toolkit/registry.js can build the cross-links in both directions.
// Sources are public pages checked on 2026-12-10; they are reading suggestions, not endorsements.
// Needs owner + educator review before production claims (see docs/TOOLKIT.md).

export const LIBRARY_VERSION = '1.0.0';

export const LIBRARY_AREAS = [
  { id: 'foundations', label: 'Consent & talking' },
  { id: 'safety', label: 'Body safety' },
  { id: 'mind', label: 'Mind & feelings' },
  { id: 'relationships', label: 'Relationships & dynamics' },
  { id: 'community', label: 'Community, law & health' }
];

export const LIBRARY = [
  {
    id: 'LIB_FRAMEWORKS', area: 'foundations', minutes: 4,
    title: 'Consent frameworks: SSC, RACK, PRICK, 4Cs',
    summary: 'Four short mottos the community uses to describe what makes kink different from harm. None of them is a rule book; each puts the weight somewhere else.',
    points: [
      'SSC (safe, sane, consensual) is the oldest and easiest to explain to outsiders. Critics say nothing is fully "safe" and that "sane" stigmatises people with mental-health histories.',
      'RACK (risk-aware consensual kink) admits every activity carries some risk and asks that everyone involved understands the risks before agreeing.',
      'PRICK (personal responsibility, informed consensual kink) adds that each person owns their own choices and preparation.',
      'The 4Cs (caring, communication, consent, caution) add care for each other and caution as an ongoing habit.',
      'All four agree on one thing: informed, freely given, revocable consent from adults who are able to give it.',
      'In practice: learn the risks, say them out loud, agree on what you will do about them, and keep checking in.'
    ],
    myths: [
      { myth: 'If we use RACK, anything goes as long as we said yes.', fact: 'Risk awareness raises the bar: you must actually know and discuss the risks, and the law may still limit what consent can cover.' }
    ],
    tools: ['TL_RISK', 'TL_READY', 'TL_SKILL'], concepts: ['ACT_NEGOTIATION', 'ACT_BOUNDARIES'], items: ['CHK_117'],
    related: ['LIB_NEGOTIATION', 'LIB_LAW_CA', 'LIB_EDGE'],
    sources: [
      { t: 'Safe, sane and consensual (Wikipedia)', u: 'https://en.wikipedia.org/wiki/Safe,_sane_and_consensual' },
      { t: 'Risk-aware consensual kink (Wikipedia)', u: 'https://en.wikipedia.org/wiki/Risk-aware_consensual_kink' },
      { t: 'ACA practice brief: Kink culture (2020)', u: 'https://www.counseling.org/docs/default-source/practice-briefs/acapb-kink-culture-2020.pdf' }
    ]
  },
  {
    id: 'LIB_NEGOTIATION', area: 'foundations', minutes: 5,
    title: 'Negotiation: what to talk about before a scene',
    summary: 'Negotiation is the "informing" part of informed consent: a conversation between equals, before anyone is in a role, about what will and will not happen.',
    points: [
      'Talk out of role, sober, and not already aroused or in a hurry. A coffee or a walk works better than the bed.',
      'Cover: what you each want and why, hard and soft limits, health and injuries, safewords and signals, how long, where, who else knows, protection and barriers, photos, and aftercare.',
      'Say what a word means to you: "spanking" or "rough" means very different things to different people.',
      'Agree what happens if something goes wrong, and when you will check in afterwards.',
      'Changing the plan in the middle of a scene is risky: endorphins and adrenaline change judgment. Slow down or stop instead of adding new things.',
      'Write the key points down (this app\'s Negotiate and Scene plan do that) so nobody relies on memory.',
      'Surprises work when the surprise is inside agreed limits: "something new from this list", never "anything".',
      'Experienced partners can use a shorter check, but never skip limits, health and signals.'
    ],
    myths: [
      { myth: 'Negotiating kills the mood.', fact: 'Many people find the conversation itself builds anticipation, and it is what lets everyone relax during the scene.' },
      { myth: 'A good dominant just knows what you want.', fact: 'Nobody reads minds. Skill shows in how well someone asks and listens.' }
    ],
    tools: ['TL_PLAN', 'TL_SIGNALS', 'TL_BODYMAP', 'TL_HEALTH', 'TL_SCRIPTS'], concepts: ['ACT_NEGOTIATION', 'ACT_BOUNDARIES', 'ACT_ANTICIPATION'], items: ['CHK_114', 'CHK_117', 'CHK_118', 'CHK_081'],
    related: ['LIB_SIGNALS', 'LIB_AFTERCARE', 'LIB_FRAMEWORKS'],
    sources: [
      { t: 'Dunkley & Brotto (2020) The role of consent in the context of BDSM', u: 'https://pubmed.ncbi.nlm.nih.gov/31010393/' },
      { t: 'NCSF BDSM glossary and resources', u: 'https://ncsfreedom.org/wp-content/uploads/2022/07/BDSM-Glossary-and-Resources.pdf' },
      { t: 'Wignall: consent and risk negotiated online (Journal of Positive Sexuality)', u: 'https://eprints.bournemouth.ac.uk/34114/3/JPS%20Article%20Final%20Version.pdf' }
    ]
  },
  {
    id: 'LIB_SIGNALS', area: 'foundations', minutes: 3,
    title: 'Safewords, traffic lights and signals for when words fail',
    summary: 'A safeword is a pre-agreed way to slow down or stop that works even inside a role. You also need a signal that works without words.',
    points: [
      'Traffic lights are the most common system: green = keep going, yellow = slow down or change something, red = stop now.',
      'Pick a word that would never come up in the scene. "No" and "stop" can be part of a role-play, so agree whether they count.',
      'Add a non-verbal signal for gags, hoods, breathless moments or headspace: dropping a held object, three taps, a hum pattern.',
      'Anyone can use the signal, including the person leading. Stopping is never a failure.',
      'When the signal is used: stop, check, care. Do not argue, bargain or sulk. Talk about it later, calmly.',
      'A safeword does not move responsibility: the person leading still watches breathing, colour, responsiveness and mood the whole time.',
      'Some people find it hard to say a safeword (freeze, people-pleasing, headspace). Regular check-ins ("colour?") help.'
    ],
    myths: [
      { myth: 'If they did not safeword, everything was fine.', fact: 'People can freeze or lose words. Watching and asking is part of the job.' }
    ],
    tools: ['TL_SIGNALS', 'TL_SCRIPTS', 'TL_EMERGENCY'], concepts: ['ACT_NEGOTIATION', 'ACT_HEADSPACE'], items: ['CHK_115', 'CHK_116'],
    related: ['LIB_NEGOTIATION', 'LIB_HEADSPACE', 'LIB_FIRSTAID'],
    sources: [
      { t: 'National Domestic Violence Hotline: Healthy BDSM relationships are possible', u: 'https://www.thehotline.org/2017/04/06/healthy-bdsm-relationships-possible/' },
      { t: 'Northwestern CARE: Kink & BDSM', u: 'https://northwestern.edu/care/get-info/sexual-health/pleasure/kink-bdsm.html' }
    ]
  },
  {
    id: 'LIB_WHO_FOR', area: 'foundations', minutes: 4,
    title: 'Who is doing, who is it for? Giving and receiving',
    summary: 'Every touch has two questions: who is doing it, and who is it for. Mixing them up is a common source of quiet resentment, even when everyone said yes.',
    points: [
      'Dr Betty Martin\'s Wheel of Consent separates four positions: doing something for the other person, doing something for yourself (with permission), letting someone do something to you for their benefit, and receiving something done for you.',
      'Kink often runs on these differences: a top can be "serving" a bottom\'s wish for impact, or "taking" with permission; a bottom can be "allowing" or "accepting".',
      'Problems start when one person believes they are giving a gift and the other experiences being used, or the reverse.',
      'Asking "is this for you or for me?" before a scene often clears up who leads, what counts as success, and what aftercare is needed.',
      'Outside the agreed shape (taking without permission, giving to be owed something) is where consent breaks down.'
    ],
    myths: [
      { myth: 'Submissives only give, dominants only take.', fact: 'Either role can be giving or receiving; the agreement decides, not the role.' }
    ],
    tools: ['TL_WHOFOR', 'TL_SCRIPTS'], concepts: ['ACT_POWER_EXCHANGE', 'ACT_SERVICE', 'ACT_TRUST_VULNERABILITY'], items: ['CHK_013', 'CHK_015'],
    related: ['LIB_NEGOTIATION', 'LIB_POWER'],
    sources: [
      { t: 'The Institute of Sexology: 10 reasons to know the Wheel of Consent', u: 'https://www.theinstituteofsexology.org/blog/10-reasons-you-and-your-clients-need-to-know-about-the-wheel-of-consent' },
      { t: 'Psychology Today: Boundaries and the Wheel of Consent', u: 'https://psychologytoday.com/ie/blog/the-wisdom-of-anger/202408/boundaries-and-the-wheel-of-consent' }
    ]
  },
  {
    id: 'LIB_AFTERCARE', area: 'mind', minutes: 4,
    title: 'Aftercare for everyone involved',
    summary: 'Aftercare is the agreed care after a scene: coming back to everyday mode, checking bodies and feelings, and reconnecting. It is negotiated beforehand like everything else.',
    points: [
      'Physical: water, a snack, warmth, checking marks, skin and circulation, treating small injuries.',
      'Emotional: closeness or space, reassurance, praise, quiet, talking or not talking. Needs differ and can change each time.',
      'Tops need aftercare too. Leading an intense scene can leave people drained, guilty or wired.',
      'Plan for the next days, not only the next hour: a message or call the next day is part of aftercare.',
      'If you play with someone new or at an event, agree who does aftercare and where, before you start.',
      'Some people prefer solo aftercare (a bath, a walk, a film). That is fine; say so in advance.'
    ],
    myths: [
      { myth: 'Aftercare is only for submissives.', fact: 'Everyone can need it, including the person who led.' },
      { myth: 'A light scene needs no aftercare.', fact: 'Even a short check-in counts as aftercare and catches problems early.' }
    ],
    tools: ['TL_AFTERCARE', 'TL_DROP', 'TL_DEBRIEF'], concepts: ['ACT_INTIMACY_AFTERCARE', 'ACT_AFTERCARE_REPAIR'], items: ['CHK_097', 'CHK_098', 'CHK_120', 'CHK_122'],
    related: ['LIB_DROP', 'LIB_REPAIR'],
    sources: [
      { t: 'NCSF BDSM glossary (aftercare, negotiation)', u: 'https://ncsfreedom.org/wp-content/uploads/2022/07/BDSM-Glossary-and-Resources.pdf' },
      { t: 'Consent Academy: best practices for consensual kink', u: 'https://consentacademy.teachable.com/courses/2643883/lectures/63129334' }
    ]
  },
  {
    id: 'LIB_DROP', area: 'mind', minutes: 5,
    title: 'Sub drop and top drop: what the research says',
    summary: 'A low mood, tiredness, tearfulness or doubt hours or days after a scene is common enough to have a name. Knowing it can happen makes it less frightening.',
    points: [
      'Studies measuring hormones found that cortisol (a stress hormone) rises in people on the receiving or following side during a scene, but not in the people leading it.',
      'When scenes went well, participants reported lower stress and more closeness afterwards. When they went badly, closeness went down for some people.',
      'A later study also found changes in endocannabinoids (part of the reward system) and raised pain thresholds in submissives during play.',
      'Drop can show up as sadness, irritability, shame, emptiness, clinginess, feeling cold or exhausted, usually within 1 to 3 days.',
      'What tends to help: rest, food and water, warmth, a planned check-in, gentle reminders of what was good, and not making big decisions while low.',
      'Top drop is real: guilt or doubt about having hurt someone you care about is a common pattern.',
      'Drop that lasts more than a few days, or brings up old trauma or thoughts of self-harm, is a reason to reach out to a professional or a crisis line.'
    ],
    myths: [
      { myth: 'Drop means the scene was wrong.', fact: 'Drop can follow great scenes too. It is a reason to care, not to blame.' }
    ],
    tools: ['TL_DROP', 'TL_AFTERCARE', 'TL_DEBRIEF'], concepts: ['ACT_AFTERCARE_REPAIR', 'ACT_HEADSPACE'], items: ['CHK_122', 'CHK_084'],
    related: ['LIB_AFTERCARE', 'LIB_HEADSPACE', 'LIB_MENTAL'],
    sources: [
      { t: 'Sagarin et al. (2009) Hormonal changes and couple bonding in consensual SM activity', u: 'https://pubmed.ncbi.nlm.nih.gov/18563549/' },
      { t: 'Wuyts et al.: biological mechanisms of a BDSM interaction', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9568047' },
      { t: 'The biology of BDSM: a systematic review (2021)', u: 'https://pubmed.ncbi.nlm.nih.gov/34876387/' }
    ]
  },
  {
    id: 'LIB_HEADSPACE', area: 'mind', minutes: 3,
    title: 'Subspace, topspace and altered states',
    summary: 'Intense scenes can bring floaty, foggy or hyper-focused states. They can be wonderful, and they change what a person can judge or agree to.',
    points: [
      'Subspace often feels euphoric, slow or far away; speech and coordination may drop. Topspace can feel sharp, powerful or tunnel-visioned.',
      'In these states people may not feel pain or injury normally, or may agree to things they would not agree to clear-headed.',
      'That is why limits are set before, and why new activities should not be added mid-scene.',
      'Plan a non-verbal stop signal and frequent check-ins when deep headspace is likely.',
      'Bring people back slowly: warmth, water, simple questions, no driving until fully back.'
    ],
    myths: [
      { myth: 'Someone in subspace can still give consent to new things.', fact: 'Most community guidance and NCSF survey respondents treat consent given mid-scene as unreliable.' }
    ],
    tools: ['TL_SIGNALS', 'TL_AFTERCARE', 'TL_READY'], concepts: ['ACT_HEADSPACE', 'ACT_TRUST_VULNERABILITY'], items: ['CHK_084', 'CHK_085', 'CHK_101'],
    related: ['LIB_DROP', 'LIB_SIGNALS', 'LIB_PSYCH_PLAY'],
    sources: [
      { t: 'NCSF Consent Counts survey (mid-scene consent)', u: 'https://ncsfreedom.org/wp-content/uploads/2019/12/Consent-Counts-Survey.pdf' },
      { t: 'The biology of BDSM: a systematic review (2021)', u: 'https://pubmed.ncbi.nlm.nih.gov/34876387/' }
    ]
  },
  {
    id: 'LIB_ABUSE', area: 'foundations', minutes: 5,
    title: 'Kink or abuse? Telling them apart',
    summary: 'Consensual kink and abuse can look alike from outside. The difference is consent that is informed, freely given and can be taken back, and what happens when someone says no.',
    points: [
      'NCSF\'s long-standing definition: BDSM is intimate activity within freely given, informed consent; abuse is acts inflicted without it.',
      'Abuse is about gaining and keeping control over someone; consensual power exchange is a shared, revocable agreement.',
      'Warning signs: pressure to go faster than you want, limits treated as negotiable or "tested", punishment for safewording, isolation from friends or community, secrecy demanded, "a real sub would…", play used to settle real arguments.',
      'In a healthy dynamic you can say no, pause the dynamic, talk to friends, and leave, without fear.',
      'Abuse can happen inside kink relationships too, including from a submissive partner, and can be harder to name there.',
      'If something feels wrong, talk to someone outside the relationship. Domestic-violence services increasingly understand kink.'
    ],
    myths: [
      { myth: 'Bruises mean abuse.', fact: 'Agreed marks can be part of consensual play; the question is whether consent was freely given and respected.' },
      { myth: 'If you agreed to a power exchange you gave up the right to say no.', fact: 'Consent can always be withdrawn, in scenes and in ongoing dynamics.' }
    ],
    tools: ['TL_VETTING', 'TL_REPAIR', 'TL_AGREEMENT'], concepts: ['ACT_POWER_EXCHANGE', 'ACT_ONGOING_DYNAMICS', 'ACT_BOUNDARIES'], items: ['CHK_105', 'CHK_011'],
    related: ['LIB_VIOLATIONS', 'LIB_POWER', 'LIB_COMMUNITY'],
    sources: [
      { t: 'NCSF: BDSM vs abuse (1998 policy statement)', u: 'https://ncsfreedom.org/bdsm-vs-abuse-1998-policy-statement/' },
      { t: 'National Domestic Violence Hotline: Healthy BDSM relationships are possible', u: 'https://www.thehotline.org/2017/04/06/healthy-bdsm-relationships-possible/' },
      { t: 'NCSF: In the Aftermath (guide for survivors)', u: 'https://ncsfreedom.org/wp-content/uploads/2020/04/In-the-Aftermath.pdf' }
    ]
  },
  {
    id: 'LIB_VIOLATIONS', area: 'foundations', minutes: 4,
    title: 'Consent violations: how common, and what to do',
    summary: 'Community surveys suggest roughly a quarter to a third of practitioners have had a limit or safeword ignored at least once. Planning for that is part of playing well.',
    points: [
      'In NCSF\'s 2014 survey, about 29% of 4,500 respondents said a pre-negotiated limit or safeword had been violated.',
      'A 2023 study of 2,888 kink practitioners found about a quarter reported a violation in a kink context; many never reported it to anyone.',
      'Violations range from a misunderstanding (a word meant different things) to deliberate assault. Both deserve a conversation; only one is a mistake.',
      'Right after: get safe, get care (medical if needed), write down what happened while you remember it, and tell someone you trust.',
      'You decide what comes next: a repair conversation, ending contact, telling event organisers, reporting to police, or nothing yet.',
      'New people, and people whose partners were dominant without good communication habits, were at higher risk in several studies.'
    ],
    myths: [
      { myth: 'Bringing it up will ruin your reputation.', fact: 'Good communities take reports seriously; retaliation is itself a red flag about that space.' }
    ],
    tools: ['TL_REPAIR', 'TL_VETTING', 'TL_SAFECALL'], concepts: ['ACT_AFTERCARE_REPAIR', 'ACT_EVENTS_COMMUNITY'], items: ['CHK_121'],
    related: ['LIB_ABUSE', 'LIB_LAW_CA', 'LIB_COMMUNITY'],
    sources: [
      { t: 'NCSF: Consent violations survey results', u: 'https://ncsfreedom.org/consent-violations-find-out-the-results-of-ncsfs-latest-survey/' },
      { t: 'Experiences of reporting consent violations in kink (2023)', u: 'https://journals.sagepub.com/doi/10.1177/10778012221145299' },
      { t: 'Johnson (2025) Running the yellow light: consent negotiation strategies', u: 'https://batadora.trentu.ca/_flysystem/fedora/2026-03/Johnson_trentu_0513N_11242.pdf' }
    ]
  },
  {
    id: 'LIB_LAW_CA', area: 'community', minutes: 4,
    title: 'Consent and the law (Canada first)',
    summary: 'Kink consent and legal consent are not the same thing. This is general information, not legal advice; laws differ by country and change.',
    points: [
      'In Canada, the Supreme Court (R v JA, 2011) held that consent to sexual activity needs a conscious, operating mind throughout. Advance consent to anything done while unconscious is not valid.',
      'That matters for breath play, choking to unconsciousness, heavy intoxication and some sleep scenarios: they can be sexual assault in law even if agreed earlier.',
      'Consent in Canadian law cannot be implied from past consent or from silence (R v Ewanchuk, 1999).',
      'Courts have also treated some consented-to bodily harm as not legally consentable; the boundaries are unsettled.',
      'Outside Canada, the rules vary a lot. NCSF surveys found many practitioners do not know their local law.',
      'For a specific situation, speak to a lawyer; kink-aware legal professionals are listed in directories like KAP.'
    ],
    myths: [
      { myth: 'A signed contract protects us legally.', fact: 'Scene or relationship contracts are communication tools; they generally are not enforceable and do not override criminal law.' }
    ],
    tools: ['TL_AGREEMENT', 'TL_RISK', 'TL_REPAIR'], concepts: ['ACT_RELATIONSHIP_AGREEMENTS', 'ACT_HEADSPACE'], items: ['CHK_027', 'CHK_055', 'CHK_102'],
    related: ['LIB_BREATH', 'LIB_FRAMEWORKS', 'LIB_VIOLATIONS'],
    sources: [
      { t: 'R v JA, 2011 SCC 28 (Wikipedia summary)', u: 'https://en.wikipedia.org/wiki/R_v_JA' },
      { t: 'ABlawg: Consciousness and consent in sexual assault cases', u: 'https://ablawg.ca/?p=1096' },
      { t: 'NCSF Consent Counts statement', u: 'https://ncsfreedom.org/wp-content/uploads/2019/12/Consent-Counts-Statement.pdf' }
    ]
  },
  {
    id: 'LIB_ROPE', area: 'safety', minutes: 5,
    title: 'Rope and restraint safety: nerves first',
    summary: 'Nerve compression is the most common serious rope injury. Circulation problems are easier to notice; nerve problems can arrive with little warning.',
    points: [
      'A 2023 case series of rope injuries found the radial nerve (upper arm) involved in about 90% of people with nerve damage.',
      'Keep ties off the outer upper arm just below the shoulder muscle, the inside of the elbow, wrists bent hard, and the outer thigh near the hip; stay on "meaty" areas.',
      'Check hands and feet often: ask the person to spread fingers, make a fist, bend the wrist back, and say if anything is numb, tingly or weak.',
      'Numbness or weakness means release that limb now, not after the next tie. Early release can turn a long injury into a short one.',
      'Keep safety shears (blunt-tip paramedic shears) within reach every time; locks need keys within reach.',
      'Never leave a restrained person alone, and never tie around the neck.',
      'Nerve damage can add up over sessions; thin people and people with past injuries are more at risk.',
      'Suspension needs in-person training and a rated hard point. Learn floor work first.'
    ],
    myths: [
      { myth: 'If they can feel their fingers, the nerves are fine.', fact: 'Motor weakness can appear without much numbness; test movement, not only feeling.' }
    ],
    tools: ['TL_KIT', 'TL_RISK', 'TL_SKILL', 'TL_BODYMAP', 'TL_EMERGENCY'], concepts: ['ACT_BONDAGE_RESTRAINT', 'ACT_POSITIONAL_RESTRAINT'], items: ['CHK_039', 'CHK_040', 'CHK_041', 'CHK_042', 'CHK_043', 'CHK_046', 'CHK_047'],
    related: ['LIB_FIRSTAID', 'LIB_IMPACT', 'LIB_ACCESS'],
    sources: [
      { t: 'Khodulev et al. (2023) Acute radial compressive neuropathy from rope bondage', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10294117' },
      { t: 'Crash Restraint: basic rope safety', u: 'https://crash-restraint.com/ties/1' },
      { t: 'Helsinki Shibari: nerve safety for rope bondage', u: 'https://helsinkishibari.squarespace.com/articles/nerve-safety-for-rope-bondage' }
    ]
  },
  {
    id: 'LIB_IMPACT', area: 'safety', minutes: 4,
    title: 'Impact play: where and how',
    summary: 'Impact is safest on large muscles with padding, built up slowly, with a clear way to slow down.',
    points: [
      'Usually chosen areas: buttocks, upper back between the shoulder blades (for floggers), the fleshy front and back of the thighs.',
      'Avoid: kidneys (lower back below the ribs), spine and tailbone, joints, neck, head, and any area with recent injury or surgery.',
      'Warm up with light strikes; intensity goes up in small steps with check-ins.',
      'Tips of floggers and whips can "wrap" around the body and land somewhere you did not aim. Practise on a pillow first.',
      'Canes and crops concentrate force on a small area and can break skin; start much lighter than you think.',
      'Face slapping needs its own explicit agreement: open palm, cheek only, never ears, jaw or eyes.',
      'Marks may be visible for days. Talk about work, family and what others might see.'
    ],
    myths: [
      { myth: 'Harder is better.', fact: 'Rhythm, anticipation and build-up often matter more than force.' }
    ],
    tools: ['TL_BODYMAP', 'TL_KIT', 'TL_RISK', 'TL_SKILL'], concepts: ['ACT_IMPACT_PLAY', 'ACT_SENSATION_PLAY'], items: ['CHK_028', 'CHK_029', 'CHK_030', 'CHK_031', 'CHK_032', 'CHK_033'],
    related: ['LIB_ROPE', 'LIB_SENSATION', 'LIB_PRIVACY'],
    sources: [
      { t: 'SexInfo Online (UCSB): A guide to safe BDSM practices', u: 'https://sexinfoonline.com/a-guide-to-safe-bdsm-practices/' }
    ]
  },
  {
    id: 'LIB_BREATH', area: 'safety', minutes: 4,
    title: 'Breath play and neck pressure: the honest version',
    summary: 'Pressure on the neck or restricting breathing is the activity medical researchers warn about most. There is no technique that makes it safe.',
    points: [
      'Choking during sex has become common among young adults: one campus survey found 58% of women students had been choked during sex.',
      'Neck pressure can reduce blood flow to the brain within seconds. Unconsciousness, stroke from damaged arteries, and death are possible, sometimes with no warning.',
      'Brain-imaging research found differences in brain activity in young women who had been choked often and recently.',
      'Many people were choked without being asked first. Consent to sex is not consent to choking.',
      'In Canada, activity that leads to unconsciousness cannot be consented to in advance (R v JA).',
      'After any neck pressure: a changed voice, trouble swallowing, neck pain, a lasting headache, vision changes, confusion or vomiting means emergency care. Signs can start hours or days later, with no marks. Someone should stay with the person for 24 hours.',
      'Lower-risk ways to explore the same feelings (surrender, intensity, being held): hand resting on the collarbone without pressure, holding wrists, breath-holding games where the person controls their own breath, verbal dominance.'
    ],
    myths: [
      { myth: 'Pressing on the sides of the neck instead of the windpipe is safe.', fact: 'That is the blood-flow route to the brain; it is not a safe alternative.' }
    ],
    tools: ['TL_RISK', 'TL_SCRIPTS', 'TL_EMERGENCY'], concepts: ['ACT_SENSATION_PLAY', 'ACT_TRUST_VULNERABILITY'], items: ['CHK_027', 'CHK_050', 'CHK_042'],
    related: ['LIB_LAW_CA', 'LIB_EDGE', 'LIB_FIRSTAID'],
    sources: [
      { t: 'Herbenick et al.: choking/strangulation during sex (2022)', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9333342' },
      { t: 'Huibregtse et al. (2022) Sexual choking and fMRI working memory', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9201570' },
      { t: 'Herbenick et al.: young women\'s experiences with choking during sex', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8579901' },
      { t: 'Training Institute on Strangulation Prevention: Assessment card', u: 'https://nurturing-nonviolence-rccf.sydney.edu.au/wp-content/uploads/2022/04/Strangulation-Assessment-Card-v10.12.18.pdf' }
    ]
  },
  {
    id: 'LIB_EDGE', area: 'safety', minutes: 4,
    title: 'Edge play: what makes it "edge" and how people learn it',
    summary: 'Edge play is a label for activities whose risks cannot be fully removed: blades, needles, fire, heavy psychological play, consensual non-consent. Each one is its own skill.',
    points: [
      'What counts as "edge" is personal, but the common thread is risk of lasting physical or psychological harm.',
      'Learn from experienced educators in person (workshops, mentors), not from videos alone.',
      'Blades and needles: sterile single-use supplies, gloves, sharps disposal, knowledge of bloodborne infection risk, and clear limits on depth and area.',
      'Fire and electricity: a trained spotter, a fire extinguisher or wet towel, no flammable products, never above the waist for electrical toys.',
      'CNC and capture scenes: detailed negotiation, trust built over time, a stop signal that overrides the scene, and a planned way out of role.',
      'Consider whether the risk is worth it for you now. "Not yet" is a valid answer; so is "never".'
    ],
    myths: [
      { myth: 'Experienced players do not need to negotiate edge play in detail.', fact: 'Experience usually means more negotiation, not less.' }
    ],
    tools: ['TL_SKILL', 'TL_RISK', 'TL_KIT', 'TL_PLAN'], concepts: ['ACT_SENSATION_PLAY', 'ACT_ROLEPLAY'], items: ['CHK_024', 'CHK_025', 'CHK_026', 'CHK_023', 'CHK_055', 'CHK_054'],
    related: ['LIB_BREATH', 'LIB_PSYCH_PLAY', 'LIB_HEALTH'],
    sources: [
      { t: 'SexInfo Online (UCSB): A guide to safe BDSM practices', u: 'https://sexinfoonline.com/a-guide-to-safe-bdsm-practices/' },
      { t: 'RACK and edge play (Wikipedia)', u: 'https://en.wikipedia.org/wiki/Risk-aware_consensual_kink' }
    ]
  },
  {
    id: 'LIB_SENSATION', area: 'safety', minutes: 3,
    title: 'Sensation, temperature, overstimulation and sensory reduction',
    summary: 'Wax, ice, clamps, blindfolds and hoods are popular starting points. Most risks come from heat, pressure, time and blocked breathing.',
    points: [
      'Wax: use low-temperature candles made for play, test on your own forearm, keep away from face, hair and broken skin, and keep water nearby.',
      'Ice and cold: short contact, keep moving, avoid holding ice on one spot.',
      'Clamps and pinching: short durations; the release often hurts more than the application.',
      'Blindfolds and earplugs change balance and orientation: guide movement, keep the floor clear.',
      'Hoods and anything near the face: breathing must stay clear at all times, and a non-verbal signal is essential.',
      'Electrical toys: only toys made for the body, never across the chest or above the waist.',
      'Tickling while restrained and overstimulation can take words away: rely on the non-verbal signal and pause often.',
      'Chastity devices: check skin and circulation daily and keep a key or release within reach.'
    ],
    myths: [
      { myth: 'Any candle is fine if you hold it high.', fact: 'Paraffin, beeswax and scented candles burn at different temperatures; use candles made for skin.' }
    ],
    tools: ['TL_KIT', 'TL_RISK', 'TL_BODYMAP'], concepts: ['ACT_SENSATION_PLAY', 'ACT_TEMPERATURE_PLAY', 'ACT_BLINDFOLD_SENSORY', 'ACT_TICKLING', 'ACT_EDGING_PACING'], items: ['CHK_022', 'CHK_023', 'CHK_034', 'CHK_035', 'CHK_036', 'CHK_038', 'CHK_048', 'CHK_049', 'CHK_050', 'CHK_088', 'CHK_089'],
    related: ['LIB_IMPACT', 'LIB_EDGE'],
    sources: [
      { t: 'SexInfo Online (UCSB): A guide to safe BDSM practices', u: 'https://sexinfoonline.com/a-guide-to-safe-bdsm-practices/' }
    ]
  },
  {
    id: 'LIB_POWER', area: 'relationships', minutes: 5,
    title: 'Power exchange, D/s and ongoing dynamics',
    summary: 'Power exchange can last a scene, an evening or be woven into a relationship. The longer it lasts, the more it needs regular review and clear "off" areas.',
    points: [
      'A scene has a start and an end. An ongoing dynamic needs agreements about when it is on, where it never applies (work, children, money, health decisions), and how to pause it.',
      'Protocols and rituals (titles, check-ins, tasks) work best when both people chose them and review them.',
      'The right to stop or renegotiate does not end when a dynamic is ongoing. Build in a safeword that works outside scenes too.',
      'Watch for burnout: a dominant who never gets to be unsure, a submissive who can no longer raise problems.',
      'Schedule reviews (monthly, every three months) out of role, with a list of what is working and what is not.',
      'Research using standard questionnaires found no sign that BDSM practitioners are less psychologically healthy than others; dynamics do not need to be justified by a diagnosis or a backstory.'
    ],
    myths: [
      { myth: 'Total power exchange means the submissive has no say.', fact: 'Even the most structured dynamics are built and kept by ongoing consent.' }
    ],
    tools: ['TL_AGREEMENT', 'TL_LIMITS', 'TL_WHOFOR'], concepts: ['ACT_POWER_EXCHANGE', 'ACT_DOMINANCE', 'ACT_SUBMISSION', 'ACT_PROTOCOL_RITUAL', 'ACT_ONGOING_DYNAMICS', 'ACT_RELATIONSHIP_AGREEMENTS'], items: ['CHK_003', 'CHK_011', 'CHK_016', 'CHK_017', 'CHK_019', 'CHK_102', 'CHK_105', 'CHK_106', 'CHK_107'],
    related: ['LIB_ABUSE', 'LIB_WHO_FOR', 'LIB_MENTAL'],
    sources: [
      { t: 'Wismeijer & van Assen (2013) Psychological characteristics of BDSM practitioners', u: 'https://academic.oup.com/jsm/article-abstract/10/8/1943/6939947' },
      { t: 'NCSF Consent Counts statement (ongoing relationships)', u: 'https://ncsfreedom.org/wp-content/uploads/2019/12/Consent-Counts-Statement.pdf' }
    ]
  },
  {
    id: 'LIB_PSYCH_PLAY', area: 'mind', minutes: 4,
    title: 'Role-play, humiliation and other psychological play',
    summary: 'Words and scenarios can hit harder than any implement. Psychological play is negotiated in specifics: exact words, topics and the way back out.',
    points: [
      'Agree on exact words and themes that are in, and topics that are never touched (body, family, trauma, identity, money).',
      'Agree a clear start and end of role, and a short "de-role" ritual afterwards (name, a hug, a drink of water).',
      'Expect stronger emotional aftercare needs and a higher chance of drop.',
      'Age-role and pet play are adult role-play between consenting adults; they never involve real minors or real animals.',
      'Some people use role-play to process their own past. That can be meaningful; it also deserves extra care and, sometimes, a therapist who is kink-aware.',
      'If a word lands badly, stop and check, even if it was on the list.'
    ],
    myths: [
      { myth: 'Liking degradation means low self-esteem.', fact: 'There is no good evidence for that; what matters is consent and how you feel afterwards.' }
    ],
    tools: ['TL_SCRIPTS', 'TL_AFTERCARE', 'TL_DEBRIEF', 'TL_PLAN'], concepts: ['ACT_ROLEPLAY', 'ACT_CHARACTER_PERSONA', 'ACT_UNIFORMS_COSTUME', 'ACT_DDLG_AGEPLAY_ADULT', 'ACT_PET_PLAY_ADULT', 'ACT_HEADSPACE'], items: ['CHK_005', 'CHK_051', 'CHK_052', 'CHK_053', 'CHK_054', 'CHK_055', 'CHK_085', 'CHK_099', 'CHK_101'],
    related: ['LIB_HEADSPACE', 'LIB_DROP', 'LIB_MENTAL'],
    sources: [
      { t: 'Society for the Advancement of Psychotherapy: a trauma-informed understanding of BDSM', u: 'https://societyforpsychotherapy.org/from-misconception-to-meaning-a-trauma-informed-understanding-of-bdsm/' },
      { t: 'ACA practice brief: Kink culture (2020)', u: 'https://www.counseling.org/docs/default-source/practice-briefs/acapb-kink-culture-2020.pdf' }
    ]
  },
  {
    id: 'LIB_MENTAL', area: 'mind', minutes: 4,
    title: 'Kink and mental health; finding kink-aware help',
    summary: 'Being kinky is not a disorder. Some people still want support, and it helps to find professionals who will not treat kink as the problem.',
    points: [
      'A study of about 900 BDSM practitioners found they did not differ from controls, or differed in the more favourable direction, on several well-being and personality measures.',
      'Psychiatric manuals distinguish consensual interests from a disorder that causes distress or harm.',
      'Many kink practitioners report having had a therapist pathologise or judge them; ask a new therapist directly how they see kink.',
      'Directories such as NCSF\'s Kink and Polyamory Aware Professionals list therapists, doctors and lawyers who say they are knowledgeable (listings are not vetted).',
      '"Kink-aware" is not a protected title; trust how you are treated in the first sessions.',
      'If kink brings up trauma, shame or compulsion that you do not want, that is a valid reason to get support, not a reason to stop exploring forever.'
    ],
    myths: [
      { myth: 'Kinky people were all abused as children.', fact: 'Studies do not support that as a general explanation.' }
    ],
    tools: ['TL_DROP', 'TL_DEBRIEF', 'TL_REPAIR'], concepts: ['ACT_HEADSPACE', 'ACT_BOUNDARIES', 'ACT_TRUST_VULNERABILITY'], items: [],
    related: ['LIB_DROP', 'LIB_PSYCH_PLAY', 'LIB_ACCESS'],
    sources: [
      { t: 'Wismeijer & van Assen (2013) Psychological characteristics of BDSM practitioners', u: 'https://academic.oup.com/jsm/article-abstract/10/8/1943/6939947' },
      { t: 'Kink and Polyamory Aware Professionals directory (NCSF)', u: 'https://kapprofessionals.org/' },
      { t: 'Counselling Directory: kink-aware therapy', u: 'https://counselling-directory.org.uk/kink-aware.html' }
    ]
  },
  {
    id: 'LIB_HEALTH', area: 'community', minutes: 4,
    title: 'Sexual health, hygiene and shared toys',
    summary: 'Kink adds a few health questions on top of ordinary sexual health: shared toys, skin breaks, fluids and barriers.',
    points: [
      'Many sexually transmitted infections have no symptoms. Regular testing, and testing for more than one infection at a time, is public-health advice in Canada.',
      'Talk testing dates, barriers, and other partners as part of negotiation, without shame.',
      'Porous materials (leather, wood, rope) cannot be fully disinfected: keep them per person, especially after any skin break.',
      'Non-porous toys (silicone, glass, metal) can be cleaned between people following the maker\'s instructions; use condoms on shared toys.',
      'Anything that breaks skin brings bloodborne infection risk: gloves, single-use sharps, proper disposal.',
      'Latex allergies are common: nitrile gloves and polyurethane or polyisoprene barriers are alternatives; latex clothing needs the same care.',
      'Free or low-cost testing exists at sexual health clinics; CATIE and Action Canada list options.'
    ],
    myths: [
      { myth: 'No symptoms means no infection.', fact: 'Many infections are silent; only testing tells you.' }
    ],
    tools: ['TL_HEALTH', 'TL_KIT', 'TL_PLAN'], concepts: ['ACT_EROTIC_TOUCH', 'ACT_RELATIONSHIP_AGREEMENTS', 'ACT_FETISH_OBJECTS', 'ACT_FABRICS_TEXTURES', 'ACT_FOOTWEAR_CLOTHING'], items: ['CHK_104', 'CHK_093', 'CHK_094', 'CHK_095', 'CHK_096', 'CHK_025'],
    related: ['LIB_EDGE', 'LIB_NEGOTIATION'],
    sources: [
      { t: 'Government of Canada: Your sexual health matters', u: 'https://www.canada.ca/en/services/health/campaigns/sexually-transmitted-infections.html' },
      { t: 'Action Canada: How often should I get tested?', u: 'https://www.actioncanadashr.org/resources/sexual-health-hub/sexually-transmitted-infections/how-often-should-i-get-tested' }
    ]
  },
  {
    id: 'LIB_COMMUNITY', area: 'community', minutes: 5,
    title: 'Community, events, meeting people and privacy',
    summary: 'Munches, classes and parties are where many people learn. A few habits keep you safer and keep others\' privacy intact.',
    points: [
      'Start with munches: casual social meetups in public places, no play, no dress code. Classes and workshops are next.',
      'At play parties: read the house rules, ask before touching anyone or anything (including toys and people\'s gear), do not interrupt scenes, and find the dungeon monitors.',
      'What happens at events stays there: never name or photograph people without explicit consent. Outing someone can cost them work, housing or custody.',
      'Meeting someone new: public place first, tell a friend (a safe call), your own transport, no play on the first meeting.',
      'Ask around about people (references), and notice how someone talks about their exes and about limits.',
      'Your own privacy: use a scene name, separate email, think before posting photos (faces, tattoos, backgrounds), and remember screenshots last.'
    ],
    myths: [
      { myth: 'Events are a free-for-all.', fact: 'Good events have stricter consent rules than most bars.' }
    ],
    tools: ['TL_SAFECALL', 'TL_VETTING', 'TL_SCRIPTS'], concepts: ['ACT_EVENTS_COMMUNITY', 'ACT_EDUCATION_SKILL', 'ACT_VOYEURISM_CONSENSUAL', 'ACT_EXHIBITIONISM_CONSENSUAL'], items: ['CHK_108', 'CHK_109', 'CHK_110', 'CHK_111', 'CHK_112', 'CHK_072', 'CHK_076', 'CHK_077'],
    related: ['LIB_PRIVACY', 'LIB_VIOLATIONS', 'LIB_ABUSE'],
    sources: [
      { t: 'NCSF BDSM glossary (safe call, munch, dungeon monitor)', u: 'https://ncsfreedom.org/wp-content/uploads/2022/07/BDSM-Glossary-and-Resources.pdf' },
      { t: 'Xtra: the safecall as a community custom', u: 'https://xtramagazine.com/?p=23525' }
    ]
  },
  {
    id: 'LIB_PRIVACY', area: 'community', minutes: 3,
    title: 'Digital privacy, photos and visible marks',
    summary: 'Kink can still cost people jobs, family relationships or custody. Treat photos, messages and marks as things that can travel.',
    points: [
      'Agree before any photo or video: who keeps it, where, for how long, and deletion on request.',
      'Remove identifying details: faces, tattoos, birthmarks, mail and windows in the background, location data in the file.',
      'Messages and apps can be screenshotted or subpoenaed; say sensitive things in person.',
      'Marks: agree where they may and may not appear, considering work, gym, family and medical appointments.',
      'This app keeps everything on your device; still set a passphrase and be careful with exports and saved images, which are readable by anyone who has them.',
      'If you are outed or threatened with it, NCSF and local organisations can sometimes help.'
    ],
    myths: [
      { myth: 'Disappearing messages are private.', fact: 'Anyone can photograph a screen.' }
    ],
    tools: ['TL_PLAN', 'TL_BODYMAP', 'TL_SCRIPTS'], concepts: ['ACT_EXHIBITIONISM_CONSENSUAL', 'ACT_PERFORMANCE'], items: ['CHK_077', 'CHK_079'],
    related: ['LIB_COMMUNITY', 'LIB_IMPACT'],
    sources: [
      { t: 'Kinky dating safety (Deviance)', u: 'https://deviance.com/en/8-points-for-your-safety-when-dating' }
    ]
  },
  {
    id: 'LIB_FIRSTAID', area: 'safety', minutes: 5,
    title: 'First aid for play: the basics everyone should know',
    summary: 'Most scene problems are small. A few are emergencies. Knowing which is which, and having taken a real first-aid course, is part of being prepared.',
    points: [
      'Emergency number: 911 in Canada and the US, 112 in the EU. Know the address where you are playing.',
      'Fainting or feeling faint: stop, release restraints, lie the person flat, loosen tight clothing, give water only once fully alert. If they do not wake quickly, call emergency services.',
      'Unresponsive but breathing: call emergency services, keep checking breathing; first-aid courses teach the recovery position (guidance has changed over the years, so learn the current version).',
      'Not breathing normally: call emergency services and start CPR. Untrained people can give chest compressions only; the operator guides you.',
      'Numbness, tingling or weakness after rope: release immediately, do not re-tie that limb that day, see a doctor if it does not resolve within hours.',
      'Burns (wax, fire): cool running water for about 20 minutes, no ice, no butter.',
      'Panic or flashbacks: stop the scene, drop the role, lower stimulation, use the person\'s name, ask what they need.',
      'Take a certified first-aid and CPR course (Red Cross, St John Ambulance).'
    ],
    myths: [
      { myth: 'Put ice on a burn.', fact: 'Cool running water is the current advice; ice can damage the skin more.' }
    ],
    tools: ['TL_EMERGENCY', 'TL_KIT', 'TL_HEALTH'], concepts: ['ACT_BONDAGE_RESTRAINT', 'ACT_SENSATION_PLAY', 'ACT_IMPACT_PLAY'], items: ['CHK_040', 'CHK_036', 'CHK_026', 'CHK_027'],
    related: ['LIB_ROPE', 'LIB_BREATH', 'LIB_SIGNALS'],
    sources: [
      { t: 'American Red Cross: Fainting', u: 'https://redcross.org/take-a-class/resources/learn-first-aid/fainting' },
      { t: 'Canadian Red Cross: Compression-only CPR', u: 'https://www.redcross.ca/training-and-certification/first-aid-tips-and-resources/first-aid-tips/compression-only-cpr' },
      { t: 'NHS: Recovery position', u: 'https://www.nhs.uk/conditions/first-aid/recovery-position/' },
      { t: 'Canadian Red Cross: First aid facts over myths', u: 'https://www.redcross.ca/training-and-certification/first-aid-tips-and-resources/first-aid-tips/first-aid-safety/facts-over-myths' }
    ]
  },
  {
    id: 'LIB_ACCESS', area: 'community', minutes: 3,
    title: 'Disability, chronic illness and kink',
    summary: 'Disabled people have always been part of kink. Adapting play is a negotiation topic like any other, not an exception.',
    points: [
      'Share what is useful, not your whole medical history: positions to avoid, energy levels, pain patterns, medication effects, devices.',
      'Plan for variable days: a "low-energy version" of a scene, more breaks, warm-ups for joints and muscles.',
      'Some people use kink to meet sensory needs or to have chosen, controlled pain alongside chronic pain. That is valid.',
      'Restraint and positions need extra care with joint hypermobility, circulation conditions, epilepsy and breathing conditions.',
      'Mental-health conditions (PTSD, anxiety) can shape signals: agree on what freeze or dissociation looks like for you and what to do.',
      'Events vary a lot in accessibility; ask organisers ahead.'
    ],
    myths: [
      { myth: 'Disabled people are not into kink.', fact: 'Disabled people are part of every kink community; education has just been slow to include them.' }
    ],
    tools: ['TL_HEALTH', 'TL_BODYMAP', 'TL_READY', 'TL_PLAN'], concepts: ['ACT_BOUNDARIES', 'ACT_NEGOTIATION', 'ACT_POSITIONAL_RESTRAINT'], items: ['CHK_044', 'CHK_047', 'CHK_118'],
    related: ['LIB_NEGOTIATION', 'LIB_MENTAL', 'LIB_ROPE'],
    sources: [
      { t: 'Intersections of sexual communication in BDSM and disability (2022)', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9825129' },
      { t: 'Scarleteen: Wheelchair, bound? Kink and disability', u: 'https://www.scarleteen.com/wheelchair_bound_kink_and_disability' },
      { t: 'Spinal Cord Injury Ontario: kink, consent and creativity', u: 'https://community.sciontario.org/real-talk-with-rachele-kink-consent-and-creativity-a-disabled-perspective/' }
    ]
  },
  {
    id: 'LIB_REPAIR', area: 'relationships', minutes: 4,
    title: 'When a scene goes wrong: debrief and repair',
    summary: 'Even careful people misjudge. What makes a play relationship trustworthy is how you talk about it afterwards.',
    points: [
      'Wait until everyone is rested and out of role; agree a time and place to talk.',
      'Start with what each person experienced, not with defending what was intended.',
      'Separate the event from the person: "the cane landed too hard on my thigh", not "you are careless".',
      'The person who crossed a line: listen fully, acknowledge, do not minimise, say what you will change.',
      'Decide together: change the plan, pause that activity, update limits, or stop playing together. Any of these can be the right answer.',
      'If it was not a misunderstanding but a deliberate violation, repair is not your job; safety is (see Consent violations).'
    ],
    myths: [
      { myth: 'A good apology fixes everything.', fact: 'Trust comes back through changed behaviour over time.' }
    ],
    tools: ['TL_DEBRIEF', 'TL_REPAIR', 'TL_SCRIPTS', 'TL_LIMITS'], concepts: ['ACT_AFTERCARE_REPAIR', 'ACT_BOUNDARIES'], items: ['CHK_120', 'CHK_121', 'CHK_119'],
    related: ['LIB_VIOLATIONS', 'LIB_AFTERCARE', 'LIB_ABUSE'],
    sources: [
      { t: 'NCSF: In the Aftermath', u: 'https://ncsfreedom.org/wp-content/uploads/2020/04/In-the-Aftermath.pdf' },
      { t: 'Dunkley & Brotto (2020) The role of consent in the context of BDSM', u: 'https://pubmed.ncbi.nlm.nih.gov/31010393/' }
    ]
  }
];
