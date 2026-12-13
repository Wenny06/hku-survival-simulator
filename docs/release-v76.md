# V7.6 — sausage vendor, three incident games and ten guessing cards

- Added the sausage-vendor NPC with an integrated transparent pixel-art stall.
  His arrival uses the exact first two requested quotations, with a 6.4-second
  opening exchange for readability; his outcome uses the third quotation.
  Existing NPC openings retain four seconds. The new event participates in
  the same independent sampling as all other scenarios.
- Expanded the incident pool from six to nine. Each race still samples three
  distinct games and three distinct NPC scenarios independently. New games:
  twelve-card/six-pair memory matching; three exact-change rounds with repeatable
  coins; and sorting six parcels among books, food and electronics. Ordinary
  mouse and keyboard controls share production-model actions. New mistakes
  use the existing one-second queued door penalty, once per mistake.
- The pairs deck remains private to the model. Only open/matched faces are
  exposed to views, labels and public debug state. Mismatches remain visible
  for 0.8 active seconds, block extra flips, then turn down; all six pairs must
  match. Pausing freezes all model clocks. Existing six game parameters remain.
- Teaching loops now demonstrate all nine real games with ordinary actions.
  New panels fit the existing logical game viewport in both languages.
- Added ten celebrity materials, including Bruce Lee and Michael Jackson, to
  the existing 36-card guessing bank. All 46 targets share one Fisher–Yates
  shuffle; category filtering affects distractors only. Each race's four target
  questions remain unique and a wrong retry retains its original target.
  Source credits accompany the two sourced images; the other eight use newly
  generated pixel illustrations. Runtime image pairs are 320×400.
- An explicit order check with no correct positions displays red feedback;
  checks with previously locked positions but no new matches use a distinct
  message. Swapping still neither checks nor locks anything automatically.

## Validation

- All 647 automated tests pass. TypeScript and production build pass. Fairness
  coverage includes exhaustive four-item permutations, 100,000 seeded draws,
  and 400 real guessing stair runs reaching all 46 targets.
- Engine regression: 256 complete runner races won, collectively covering all
  nine games and eleven NPC scenarios. Fresh QA model state cannot retain old
  card knowledge. New change targets are solvable; all real-model demos finish.
- Browser: sausage NPC sprite and all three exact quotations load correctly;
  opening bubble and outcome portrait keep the face clear. Twelve facedown
  cards contain no image identities; two flips expose exactly two faces.
  English coin/parcel panels have no vertical overflow; submitting 5+2+1 for
  target eight advances a round and sorting Snacks into Food advances a parcel.
  A zero-correct order check retains zero locked items and displays the exact
  red message at computed color rgb(180,64,54), after fixing a legacy style
  override detected during visual QA.
