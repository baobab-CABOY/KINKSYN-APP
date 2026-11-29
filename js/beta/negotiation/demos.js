// Three demo negotiations (synthetic people) that show every zone. Loaded with app.negoLoadDemo(id).
import { newNegotiation } from './engine.js';

const P = (a, b) => ({ a, b });
const S = shared => ({ shared });

export const NEGOTIATION_DEMOS = [
  {
    id: 'first_date',
    title: 'First time together · short',
    sub: 'Mia & Jules, new to each other, no checklists. Light and sensual, clear limits.',
    build() {
      const n = newNegotiation({ version: 'short', names: { a: 'Mia', b: 'Jules' } });
      Object.assign(n.answers, {
        checkin: P('grounded', 'gentle'), substances: P('sober', 'light'),
        frame: S('sensual'), duration: S('medium'), roles: P('lead', 'follow'),
        loves: P('slow neck kisses, being asked what I want', 'hearing "good", ice on my back'),
        limits: P(['no_photos'], ['no_sex', 'no_marks']), limits_note: P('', 'Please no hair pulling'),
        signals: S(['traffic', 'checkins']),
        aftercare: P(['cuddles', 'talk'], ['water', 'blanket', 'reassurance'])
      });
      n.answers.activities = {
        CHK_090: P('yes', 'yes'), CHK_091: P('yes', 'yes'), CHK_048: P('yes', 'yes'), CHK_034: P('yes', 'yes'),
        CHK_037: P('yes', 'maybe'), CHK_028: P('yes', 'maybe'), CHK_004: P('yes', 'yes'), CHK_007: P('maybe', 'yes'),
        CHK_039: P('maybe', 'no'), CHK_020: P('yes', 'yes'), CHK_096: P('yes', 'yes'), CHK_086: P('maybe', 'maybe')
      };
      return n;
    }
  },
  {
    id: 'impact_couple',
    title: 'Long-term couple · long, with checklists',
    sub: 'Sam & River bring both checklists: the list is targeted. Impact play, a wrist issue, one high-risk wish.',
    build() {
      const checklistA = {
        CHK_028: { interest: 'appealing', roles: ['doing_or_giving'] }, CHK_029: { interest: 'appealing', roles: ['doing_or_giving'] },
        CHK_030: { interest: 'appealing', roles: ['doing_or_giving'] }, CHK_032: { interest: 'curious', roles: ['doing_or_giving'] },
        CHK_033: { interest: 'curious', roles: ['doing_or_giving'] }, CHK_004: { interest: 'appealing', roles: ['doing_or_giving'] },
        CHK_005: { interest: 'appealing', roles: ['doing_or_giving'] }, CHK_039: { interest: 'appealing', roles: ['doing_or_giving'] },
        CHK_027: { interest: 'curious', roles: ['doing_or_giving'] }, CHK_017: { interest: 'appealing', roles: [] },
        CHK_097: { interest: 'appealing', roles: [] }, CHK_066: { interest: 'appealing', roles: [] }, CHK_087: { interest: 'not_interested', roles: [] }
      };
      const checklistB = {
        CHK_028: { interest: 'appealing', roles: ['receiving'] }, CHK_029: { interest: 'appealing', roles: ['receiving'] },
        CHK_030: { interest: 'appealing', roles: ['receiving'] }, CHK_032: { interest: 'curious', roles: ['receiving'] },
        CHK_033: { interest: 'not_interested', roles: [] }, CHK_004: { interest: 'appealing', roles: ['receiving'] },
        CHK_005: { interest: 'curious', roles: ['receiving'] }, CHK_039: { interest: 'appealing', roles: ['receiving'] },
        CHK_027: { interest: 'curious', roles: ['receiving'] }, CHK_017: { interest: 'appealing', roles: [] },
        CHK_097: { interest: 'appealing', roles: [] }, CHK_066: { interest: 'curious', roles: [] }
      };
      const n = newNegotiation({ version: 'long', names: { a: 'Sam', b: 'River' }, checklistA, checklistB });
      Object.assign(n.answers, {
        context: S('long_term'), agreements: S('none'),
        checkin: P('grounded', 'grounded'), substances: P('sober', 'sober'),
        health: P(['none'], ['joints', 'latex']), health_note: P('', 'Left wrist is sore this week'),
        feelings: P(['powerful', 'connected'], ['released', 'held', 'challenged']),
        frame: S('intense'), duration: S('medium'), intensity: P('4', '4'), roles: P('lead', 'follow'),
        impact_detail: S(['warmup', 'fleshy', 'build_slow', 'no_spine']),
        bondage_detail: S(['shears', 'hands', 'never_alone']),
        power_detail: S(['scene_only', 'opening', 'closing', 'titles']),
        loves: P('hearing River count out loud', 'counting the strokes, being held tight after'),
        limits: P([], ['face']), marks: P('hidden', 'hidden'),
        words: P(['praise', 'titles', 'degrading'], ['praise', 'titles']), words_note: P('', 'No comments about weight'),
        triggers: P('', 'Being ignored after the scene'),
        safer_sex: S(['fluid_bonded', 'toys_clean']), media: S('none'),
        signals: S(['traffic', 'word']), signals_note: S('pineapple'),
        aftercare: P(['talk', 'cuddles'], ['blanket', 'water', 'reassurance', 'next_day']), debrief: S('next_day')
      });
      n.answers.activities = {
        CHK_028: P('yes', 'yes'), CHK_029: P('yes', 'yes'), CHK_030: P('yes', 'yes'), CHK_032: P('yes', 'maybe'),
        CHK_004: P('yes', 'yes'), CHK_017: P('yes', 'yes'), CHK_005: P('yes', 'maybe'), CHK_039: P('yes', 'yes'),
        CHK_097: P('yes', 'yes'), CHK_066: P('yes', 'maybe'), CHK_033: P('maybe', 'no'), CHK_027: P('maybe', 'maybe')
      };
      n.answers.safety = { CHK_032: ['done_before'], CHK_005: ['done_before', 'gear'], CHK_027: [] };
      return n;
    }
  },
  {
    id: 'rope_switches',
    title: 'Rope night, mismatched · long',
    sub: 'Alex & Kai both want to be tied, one had two drinks, and suspension is on the wish list.',
    build() {
      const checklistA = {
        CHK_040: { interest: 'appealing', roles: ['receiving'] }, CHK_041: { interest: 'appealing', roles: ['receiving'] },
        CHK_043: { interest: 'appealing', roles: ['receiving'] }, CHK_048: { interest: 'appealing', roles: [] },
        CHK_051: { interest: 'appealing', roles: [] }, CHK_065: { interest: 'appealing', roles: [] }, CHK_084: { interest: 'curious', roles: [] }
      };
      const n = newNegotiation({ version: 'long', names: { a: 'Alex', b: 'Kai' }, checklistA });
      Object.assign(n.answers, {
        context: S('played_before'), agreements: S('unsure'),
        checkin: P('grounded', 'tired'), substances: P('sober', 'light'),
        health: P(['circulation'], ['none']), feelings: P(['held', 'released'], ['held', 'seen']),
        frame: S('explore'), duration: S('open'), intensity: P('2', '4'), roles: P('follow', 'follow'),
        bondage_detail: S(['shears']), roleplay_detail: S('Strangers at a gallery opening; "curtain" ends the scene.'),
        loves: P('leather against my skin', 'eye contact'),
        limits: P(['no_photos'], []), marks: P('none', 'any'),
        words: P(['pet_names'], ['praise', 'dirty']), media: S('talk'),
        safer_sex: S(['not_relevant']), signals: S(['word']), signals_note: S('red'),
        aftercare: P(['blanket', 'quiet'], ['cuddles', 'talk']), debrief: S('right_after')
      });
      n.answers.activities = {
        CHK_040: P('yes', 'yes'), CHK_041: P('yes', 'yes'), CHK_043: P('yes', 'yes'), CHK_048: P('yes', 'yes'),
        CHK_051: P('yes', 'yes'), CHK_065: P('yes', 'yes'), CHK_084: P('maybe', 'yes'), CHK_077: P('no', 'yes'), CHK_090: P('yes', 'yes')
      };
      n.answers.safety = { CHK_040: ['done_before'], CHK_041: ['done_before'], CHK_043: [] };
      return n;
    }
  }
];
