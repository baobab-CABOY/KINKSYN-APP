# Toolkit + Library — research, gap analysis, design (0.8.0-beta)

Research round 2026-12-10. All content is **provisional**: written for this app in its own words, needs owner +
educator review (Becca?) before production claims. Readable copies: `docs/questionnaires/{library,toolkit}-v1.md`.

## 1. What already exists elsewhere (landscape)
| Kind | Examples | What they do well | What they miss |
|---|---|---|---|
| Yes/No/Maybe checklists | Scarleteen-style lists, BDSM checklist sites, spreadsheet checklists | Breadth of acts, partner comparison | Static; no risk info, no follow-through after the conversation |
| "Kink tests" | bdsmtest-style quizzes | Engagement | Scores and computed types (we rule these out) |
| D/s habit apps | Obedience, Kneel, Bond, BeMoreKinky | Tasks, rituals, rewards, couple sync | Little safety or aftercare support; accounts + cloud; subscription |
| Negotiation forms | Workshop PDFs (scene + rope + hypnosis checklists), FetLife posts | Thorough questions | Paper; no link to risks, kit, aftercare or debrief |
| Education | NCSF, Kink Academy-type sites, rope-safety sites, research papers | Depth | Scattered; not tied to *your* answers |

**Gap nobody fills:** one private place that follows a scene from *learning → meeting → talking → preparing → playing →
aftercare → reflecting*, where each step uses the previous one's answers. That is the design of 0.8.0.

## 2. What the research says matters most (and how it shaped the tools)
- Consent violations are common: ~29% of 4,500 NCSF respondents had a limit/safeword violated; ~26% in a 2023 study of
  2,888 practitioners → **Green & red flags**, **Safe call**, **Repair log**, article *Consent violations*.
- Mid-scene consent is unreliable (72% of NCSF Consent Counts respondents) and altered states are real
  → **Ready to play?** check, *Altered states* article, "don't add activities mid-scene" in Signals/Negotiation.
- Cortisol rises in bottoms (not tops) during scenes; closeness rises when scenes go well (Sagarin 2009; Wuyts 2020)
  → **Aftercare plan** (for tops too), **Drop watch**, *Sub drop and top drop* article.
- Rope injuries are mostly nerve compression, radial nerve in ~90% of a 2023 case series → body map hint, kit
  (shears), *Rope safety*, emergency step "numbness".
- Sexual choking is common among young adults and linked to brain changes; no safe technique → *Breath play* article,
  risk lens, and **Canada:** R v JA (2011) — no advance consent to activity while unconscious → *Consent and the law*.
- Kink is not pathology (Wismeijer & van Assen 2013); kink-aware help exists (NCSF KAP) → *Kink and mental health*.
- Disabled practitioners are under-served by education → *Disability, chronic illness and kink*, health card flags.

## 3. The 20 tools (data: `js/data/toolkit-v1.js`)
| Phase | Tool | Kind | Uses / feeds |
|---|---|---|---|
| Learn | Search everything | custom | library, tools, 36 concepts, 122 acts, phrases, emergency |
| Learn | Risk lens | custom | checklist risk level + `SAFETY_NOTES` + `RISK_NOTES` + articles → skill path, plan |
| Learn | Skill path | custom | elevated/high acts from your Yes/Maybe |
| Learn | Who is it for? | log | giving/receiving reflection (after Betty Martin's Wheel of Consent, credited) |
| Meet | Green & red flags | card | notes per red flag, no counts |
| Meet | Safe call plan | card | copyable message for a friend |
| Talk | Signals & safewords card | card | full-screen mode during play |
| Talk | Body map | custom | 19 zones front/back: OK / ask / off-limits / injury |
| Talk | Health & emergency card | card | flags with notes; emergency contact shown on "Something's wrong" |
| Talk | Words to say | custom | 8 groups of phrases + own lines |
| Talk | Dynamic agreement | card | ongoing D/s: scope, off areas, pause word, review date |
| Prepare | Scene plan | log | from a negotiation (saved or in progress) + checklist → kit, risk notes, debrief |
| Prepare | Ready to play? | log | things to consider; you decide |
| Prepare | Safety kit | custom | built from a plan or your checklist; tick as you pack |
| Play | Something's wrong | custom | 8 emergency situations |
| Care | Aftercare plan | card | top and bottom needs; copy to partner |
| Care | Drop watch | log | days-after log; 988 crisis line note |
| Reflect | Scene debrief | log | links a plan; flags checklist acts to update |
| Reflect | Limits review | custom | Maybe / Fantasy / unknown / debrief-flagged acts, review dates |
| Reflect | Repair log | log | when something went wrong; reporting info |

## 4. The 24 knowledge bases (`js/data/library-v1.js`)
Consent frameworks · Negotiation · Safewords & signals · Who is it for? · Kink or abuse? · Consent violations ·
Aftercare · Sub/top drop · Altered states · Psychological play · Kink & mental health · Rope safety · Impact ·
Breath play · Edge play · Sensation/temperature/overstimulation · First aid · Power exchange & D/s · Repair ·
Law (Canada first) · Sexual health · Community/events · Digital privacy · Disability & chronic illness.
Every concept (36/36) has at least one article; every article links to tools, concepts, acts and other articles;
every source is https and was opened on 2026-12-10.

## 5. How it connects (the cohesive plan)
- **Scene cycle hub** (`toolkit`) places every tool *and* existing pages (Snapshot, Checklist, Archetypes, Negotiate) in a phase.
- **In:** checklist item "learn" → Risk lens; map concept detail → articles + risk lens; Negotiate summary and saved
  negotiations → "Plan this scene"; SNAP_08 "Prepare a conversation" → Talk phase, "Explore community" → community article.
- **Out:** plan → kit / debrief; debrief → checklist / limits review / repair / drop; risk lens → checklist / plan / skill;
  article → tools, map concepts, acts. One registry (`js/beta/toolkit/registry.js`) computes all links both ways.
- **Privacy:** everything typed goes to `betaPrivate.toolkit` (same rules as boundaries). Copy only on tap.

## 6. Critical review of the whole app (found this round)
1. **[safety, content — owner]** `negotiation-v1.js SAFETY_NOTES.CHK_040` says "avoid the inside of the upper arm".
   The most-injured nerve in rope (radial) runs along the **back/outer** upper arm; the inner arm carries the
   median/ulnar nerves and brachial artery. Suggest: "avoid the upper arm (especially the outer/back side, radial
   nerve) and the inside of the elbow". Not changed (owner content).
2. **[privacy]** `PRIVATE_WRITE_PROMPT` is `false`, so health card, repair log and drop log are saved **unencrypted**
   without a prompt. 0.8.0 shows a passphrase nudge on sensitive tools; recommend turning the prompt on.
3. **[content]** Classic node resources may contain invented titles (already in BACKLOG) — the library now has
   checked sources; consider replacing classic resource lists with library links.
4. **[ux]** Two models side by side (classic + beta) and three names (KINKSYS/KINKSYN/SYNAPSE) still confuse.
5. **[ux]** The tools hub is long on phones (7 phases, 20 tiles); phase anchors help, a collapsed mode may be better.
6. **[ux]** Partner-side tools (two devices) still need an E2EE design; all tools are single-device.
7. **[lost work]** The 0.8.0 Tree view from 2026-12-01 was never pushed and is gone (sandbox reset). Needs a rebuild
   if still wanted.

## 7. Round 2 (0.9.0, 2026-12-11)
- **Research added** (31 articles): prevalence (Joyal & Carpentier 2017 Quebec; Holvoet 2017 Belgium; Richters 2008
  Australia), ICD-11 removal of sadomasochism/fetishism, trauma myth, altered states (Ambler 2017), serious leisure,
  fantasies (Lehmiller; Bivona & Critelli), leather history, stigma/disclosure (Bezreh 2012), kink clinical guidelines
  (2023), motives, pain; practices (pup play — Wignall & McCormack, CNC, erotic hypnosis, age-role rules, service, protocol,
  primal, fetish, exhibition, orgasm control, electro, medical, humiliation); relationships (non-monogamy, connected-toy
  privacy — We-Vibe 2017 settlement, running events — NCSF consent response, dungeon monitors, first 90 days, later
  life, switching).
- **Owner decisions applied**: PR #8 merged; rope note fixed; private-write prompt ON (skipped in demos/examples).
- **Tree rebuilt** with 12 roots; **10 journeys** walked end-to-end by `journeys_smoke.py`; **16-chapter tutorial**.
- **Critique this round**: nav now 12 entries (group it); tree dense on phones; classic resources still unverified;
  journeys are single-device stories — real two-device negotiation still needs E2EE design.

## 8. Not built (on purpose)
No scores, readiness "verdicts", red-flag counts or compatibility. No accounts, sync, AI scene generation or
dating features. No medical dosing. Not legal advice.
