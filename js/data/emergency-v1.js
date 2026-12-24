// "Something's wrong" cards. Short, ordered, sourced. status: waiting for clinician review — never call them "reviewed" before that.
// Every source was opened on EMERGENCY_CHECKED. Changing a step = open its source again and update the date.
export const EMERGENCY_CHECKED = '2026-12-23';
export const EMERGENCY_STATUS = 'Written from public first-aid sources. Waiting for clinician review.';

const S = {
  cpr: { t: 'Canadian Red Cross: Compression-only CPR', u: 'https://www.redcross.ca/training-and-certification/first-aid-tips-and-resources/first-aid-tips/compression-only-cpr' },
  faint: { t: 'American Red Cross: Fainting', u: 'https://redcross.org/take-a-class/resources/learn-first-aid/fainting' },
  neck: { t: 'Training Institute on Strangulation Prevention: Assessment card', u: 'https://nurturing-nonviolence-rccf.sydney.edu.au/wp-content/uploads/2022/04/Strangulation-Assessment-Card-v10.12.18.pdf' },
  neck2: { t: 'NYC: Medical care after strangulation', u: 'https://www.nyc.gov/assets/endgbv/downloads/pdf/understanding_strangulation_choking.pdf' },
  spine: { t: 'American Red Cross: Head, neck and spinal injury', u: 'https://www.redcross.org/take-a-class/resources/learn-first-aid/head-neck-spinal-injury' },
  allergy: { t: 'HealthLink BC: Severe allergic reaction', u: 'https://www.healthlinkbc.ca/health-library/health-features/severe-allergic-reaction-anaphylaxis' },
  allergy2: { t: 'Food Allergy Canada: Giving epinephrine', u: 'https://foodallergycanada.ca/giving-epinephrine-you-can-do-it' },
  opioid: { t: 'Ontario: 5 steps to respond to an opioid overdose', u: 'https://www.ontario.ca/files/2026-02/moh-naloxone-5-step-insert-en-2026-01-26.pdf' },
  overdose: { t: 'Canadian Red Cross: Naloxone 101', u: 'https://www.redcross.ca/training-and-certification/first-aid-tips-and-resources/first-aid-tips/wellness-and-injury-prevention/naloxone-101-what-it-is-and-how-it-works' },
  alcohol: { t: 'MyHealth Alberta: Alcohol poisoning', u: 'https://myhealth.alberta.ca/Alberta/Pages/alcohol-poisoning.aspx' },
  breath: { t: 'MedlinePlus: Breathing difficulties, first aid', u: 'https://medlineplus.gov/ency/article/000007.htm' },
  asthma: { t: 'British Red Cross: Asthma attack', u: 'https://www.redcross.org.uk/first-aid/learn-first-aid/asthma-attack' },
  nerve: { t: 'Cureus 2023: Radial nerve injury in rope bondage', u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10294117' },
  priapism: { t: 'NHS: Priapism', u: 'https://www.nhs.uk/conditions/priapism-painful-erections/' },
  priapism2: { t: 'NHS 111 Wales: Priapism', u: 'https://111.wales.nhs.uk/encyclopaedia/p/article/priapism/' },
  object: { t: 'CommonSpirit: Object in the rectum', u: 'https://www.commonspirit.org/conditions-treatments/object-in-the-rectum' },
  bleed: { t: 'American Red Cross: Life-threatening bleeding', u: 'https://www.redcross.org/take-a-class/resources/learn-first-aid/bleeding-life-threatening-external' },
  burn: { t: 'NHS: Burns and scalds', u: 'https://www.nhs.uk/conditions/burns-and-scalds/' },
  panic: { t: 'Mind: Panic attacks', u: 'https://www.mind.org.uk/panic-attacks' }
};

export const EMERGENCY = [
  { id: 'E_CALL', title: 'Not responding, or not breathing normally', urgent: true, steps: [
    'Call 911 (Canada / US) or 112 (EU) now. Put the phone on speaker and say where you are.',
    'Get everything off that stops them breathing: gag, hood, anything on the neck or chest. Cut the rest free.',
    'Not breathing normally: start CPR, even if you were never trained. Push hard and fast in the centre of the chest, about 100 times a minute. The operator will guide you.',
    'If you are trained, add rescue breaths. They matter most when breathing was blocked.',
    'Breathing but not waking: roll them on their side, stay, and keep checking their breathing.'
  ], sources: [S.cpr, S.faint] },
  { id: 'E_NECK', title: 'After pressure on the neck (choking, rope, arm, collar)', urgent: true, steps: [
    'Stop. They do not get neck pressure again, even if they feel fine.',
    'Call 911 now if they passed out, lost bladder or bowel control, had a seizure, or have trouble breathing, speaking, walking or moving one side.',
    'Go to emergency for: a hoarse or changed voice, trouble swallowing, neck pain or swelling, a bad or lasting headache, blurred vision, vomiting, confusion, memory gaps, red dots on the skin or eyes. If pregnant, go in any case.',
    'Injury can be there with no marks, and signs can start hours or days later.',
    'Someone they trust stays with them for the first 24 hours and watches for these signs.',
    'Tell the staff "there was pressure on the neck". They need to know to look for it.'
  ], sources: [S.neck, S.neck2] },
  { id: 'E_BREATH', title: 'Trouble breathing', urgent: true, steps: [
    'Take away anything on or near the face, neck or chest at once.',
    'Help them sit up in the position that feels easiest. Use their own inhaler if they have one.',
    'Call emergency services. Don\'t wait to see, unless it is their usual asthma and the inhaler is clearly helping.'
  ], sources: [S.breath, S.asthma] },
  { id: 'E_ALLERGY', title: 'Allergic reaction (latex, food, bites)', urgent: true, steps: [
    'Swelling of face or throat, trouble breathing, widespread hives, vomiting or feeling faint after contact: treat it as severe.',
    'Use their epinephrine auto-injector right away, then call 911 or your local number.',
    'No better after 5 minutes: give a second dose if there is one.',
    'They go to hospital even if they feel better. It can come back.',
    'Remove the cause, such as latex gloves or condoms.'
  ], sources: [S.allergy, S.allergy2] },
  { id: 'E_SUBSTANCE', title: 'Too much alcohol or drugs', urgent: true, steps: [
    'Can\'t be woken, slow or stopped breathing, snoring or gurgling, blue or grey lips: call 911 now. Say what they took if you know.',
    'Give naloxone if you have it and opioids are possible. If you aren\'t sure, give it. No change after 2 to 3 minutes: give another.',
    'Not breathing normally: start CPR.',
    'Breathing: roll them on their side so they can\'t choke. Never leave them to "sleep it off".',
    'In Canada, the Good Samaritan Drug Overdose Act can protect people who call from simple possession charges.'
  ], sources: [S.opioid, S.overdose, S.alcohol] },
  { id: 'E_FALL', title: 'Fall, or a suspension that came down', urgent: true, steps: [
    'Ask them not to move and to answer out loud. Keep them as you found them, unless they can\'t breathe there or need CPR.',
    'Call 911 for: pain in head, neck or back; weakness, tingling or numbness; confusion; vomiting; a seizure; blood or fluid from nose or ears; or a fall from higher than their own height.',
    'Loosen or cut only what presses on breathing or blood flow, without bending the neck or back.',
    'Keep them warm and keep talking. No painkillers before a professional has seen them.'
  ], sources: [S.spine] },
  { id: 'E_FAINT', title: 'Fainted or feels faint', steps: [
    'Stop the scene. Bring them down with support and release restraints.',
    'Lay them flat on their back. Loosen tight clothing. If awake, have them cross their legs and tense the muscles.',
    'No standing up fast. Food and water only once fully alert.',
    'Call 911 if they don\'t wake within a minute, aren\'t better in 1 to 2 minutes, hit their head, or faint again.'
  ], sources: [S.faint] },
  { id: 'E_NERVE', title: 'Numbness, tingling or weakness (rope, cuffs)', steps: [
    'Release that limb now. Don\'t finish the tie.',
    'Test: spread fingers, make a fist, bend the wrist back.',
    'No more restraint on that limb today.',
    'Can\'t lift the wrist or fingers, or not back to normal within a few hours: see a doctor. Recovery can take months.'
  ], sources: [S.nerve] },
  { id: 'E_BLEED', title: 'Bleeding', steps: [
    'Press firmly and steadily on the wound with clean gauze or cloth. Gloves if they are right there.',
    'Blood that spurts, flows without stopping, or fills about half a soda can: call 911.',
    'Keep pressing until it stops or help arrives. Don\'t lift to look.',
    'Deep, gaping, or from genitals or anus and not stopping: medical care today.'
  ], sources: [S.bleed] },
  { id: 'E_BURN', title: 'Burn (wax, fire, friction, electricity)', steps: [
    'Cool running water for 20 minutes. No ice, butter or cream.',
    'Take off clothing and jewellery nearby, but nothing that is stuck.',
    'Once cool, lay cling film loosely over it. Don\'t burst blisters.',
    'Large or deep, on face, genitals or bottom, or from electricity or chemicals: emergency care.'
  ], sources: [S.burn] },
  { id: 'E_RING', title: 'Ring that won\'t come off, or an erection that won\'t stop', steps: [
    'A ring that is stuck with swelling, pain, numbness or colour change: go to emergency now. They can cut it.',
    'An erection that lasts more than 2 hours, or more than 1 hour and painful with sickle cell disease: go to emergency.',
    'No ice, no alcohol, no more sex. Don\'t drive yourself.',
    'They see this often. Waiting is what causes lasting damage.'
  ], sources: [S.priapism, S.priapism2] },
  { id: 'E_OBJECT', title: 'Something stuck inside', steps: [
    'Stop trying to pull it out. Digging or tools can push it further or cause injury. No laxatives.',
    'You can\'t get it out: go to emergency today, and say what it is and when.',
    'Belly pain, bleeding or fever, or it is sharp or broken: go now.',
    'Staff have seen it before. You don\'t have to explain more than that.'
  ], sources: [S.object] },
  { id: 'E_STUCK', title: 'Can\'t release a lock or knot', steps: [
    'Cut with safety shears. Don\'t struggle with knots.',
    'No key: stay with them and call a locksmith.',
    'Pain, numbness, swelling or trouble breathing: call emergency services instead.'
  ], sources: [] },
  { id: 'E_PANIC', title: 'Panic, crying, flashback, frozen', steps: [
    'Stop. Drop the role. Use their real name.',
    'Lower everything: lights up, gag and blindfold off, space if they want it.',
    'Stay calm and ask simple questions: "Do you want me close or a bit back?"',
    'Help them notice the room: something they can feel, see or hear.',
    'Stay until they are back. Talk about it later, not now. New chest pain or trouble breathing: call emergency services.'
  ], sources: [S.panic] }
];
