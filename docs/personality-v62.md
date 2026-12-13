# Forty lines for each of the fourteen students

Each live student now has **40 distinct bilingual lines**: 24 situational inner
thoughts and 16 playful complaints after repeated mistakes (eight for stairs,
eight for incidents). All 560 English lines and all 560 Chinese lines are
globally unique. These are authored voices rather than a shared sentence with
different character names substituted into it.

| Student | Voice and recurring ideas |
|---|---|
| Matthew | Confident performer; dramatic entrances, audience, stunt work, encores |
| Chloe | Composed, quietly sharp; etiquette, outfits, poise and polite complaints |
| Ethan | Methodical planner; spreadsheets, forecasts, experiments and error rates |
| Iris | Bookish sceptic; reading, footnotes, evidence, air-con and academic distance |
| Aurora | Helpful angel; folded wings, blessings, shared supplies and misplaced self-care |
| Celine | Palace scholar; court manners, memorials, imperial permission and edicts |
| Nico | Neon commuter; booting, bandwidth, buffering, updates and hardware |
| Jade | Shy little frog; lily pads, small hops, quiet answers and pond-sized worries |
| Felix | Sleepy cat; nine lives, paws, treats, catnaps and very slow blinks |
| Sienna | Creative student; colour palettes, whitespace, briefs, drafts and revisions |
| Rowan | Relaxed coastal student; currents, tides, sea breeze and unhurried optimism |
| Aria | Space-minded dreamer; docking, gravity, orbit, mission control and wandering thoughts |
| Hugo | Campus detective; witnesses, clues, alibis, coffee and case files |
| Luna | Moonlight witch; spells, enchantments, spellbooks and inconvenient magical limits |

Every ordinary bank covers alarm, metro, running, doors, classroom, Boss,
collisions, hunger and fatigue. Classroom and Boss each have four lines; hunger
and fatigue each have three. The selected student's real ID controls the bank,
including collectible students whose gameplay appearance uses one of the four
original templates. Per-student/context counters prevent switching characters
from sharing a phrase cursor. Archived no-ID callers retain the old generic bank.

No scoring, penalty thresholds, reading lifetimes or cooldowns change here.
Mistake remarks remain playful, target the particular choice rather than the
player's identity, and trigger only from actual wrong/timeout events after the
existing repeat threshold. DDL remains DDL in Chinese. Existing near-head bubble
placement and complete-sentence reservation are reused.

Verification: `tests/personality-v62.test.ts` checks exact counts, all ten
contexts, global uniqueness, real-ID routing, separate cycles, reachability of
all mistake remarks, preserved cooldowns, and near-head/full-text fit.
