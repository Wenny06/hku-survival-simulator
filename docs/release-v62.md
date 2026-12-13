# V6.2 — three-round incidents and forty-line student voices

This revision implements the latest gameplay/presentation checklist and its
follow-up: each of the fourteen protagonists has **40 lines**, rather than the
earlier requested 15–20. All existing audio assets and mixer settings remain.

## Changes

- The incident match game requires three distinct valid adjacent swaps, each
  forming at least a line of three. A swap clearing six or more tiles earns one
  round; idle time or cascades cannot skip a round. Round progress is visible.
  The shared production-model demonstration now completes all three rounds.
- The Space timing game's yellow area is 12% wide (0.44–0.56), previously 7%.
  All three pointer speeds and their progression are unchanged.
- Starting formal play from any of the five demonstrations is immediate.
  Runner incidents enter and exit without a black iris. Stair/escalator, floor,
  campus and other existing scene transitions retain it. Bypassed transitions
  commit their scene key immediately to avoid repeatedly freezing the model.
- Each student has 24 distinct situational inner thoughts and 16 playful
  repeated-error remarks (eight stair, eight incident): 560 bilingual lines.
  Context and actual student identity determine which pool is used. All English
  lines are unique; all Chinese lines are unique. Reading times, cooldowns and
  near-head placement are preserved. See `personality-v62.md`.
- Classroom reaction choices have a three-second window, including assisted
  play. The separate quiz answer window remains eight seconds. The demonstration
  explicitly explains that 1–6 choices can also be clicked with the mouse.
- Professor art is selected once per context/spoken-line token; active time,
  typewriting and redraws do not change it. Story lines, live questions and demo
  questions use stable tokens. Other dialogue portraits remain turn-bound.
- Every protagonist has their own worried/dejected side portrait after a failed
  chapter, including practice. One shoulder-droop gesture settles rather than
  looping or changing the face. Existing failure-story portraits already match
  the student. See `failure-avatar-v62.md`.
- The Boss requires 45 active seconds. Countdown, win boundary, grading and
  instructions use that duration. The original first-30-second hazard ramp is
  preserved; the final density continues for the extra 15 seconds. Pauses still
  consume no survival time, and all fourteen identities can complete the storm.

## Verification

- Full suite: **434 passed, 0 failed**, with TypeScript and whitespace checks.
- Browser: live match game stayed in input at rounds 1 and 2, and entered the
  NPC dialogue at round 3. Its iris remained idle and retained `initial:runner`.
- Browser: classroom demonstration shows the mouse-click instruction and the
  3-second timeout explanation. Clicking Start Challenge enters classroom
  immediately; the iris remains idle with its previous scene key.
- Browser: live 1–6 reaction clock shows `3.0s`; clicking Notes records the actual
  result. A live quiz professor image stayed `/assets/v2/professor-scan.png` from
  7.8 to 0.6 seconds remaining, then the selected answer began the next sentence.
- Browser: Celine's Boss failure panel displays her own worried portrait, a
  dejected cloud and the settled shoulder-droop pose without clipping.
- Accelerated ordinary-input pilot: Celine / Admiralty Centre, all five chapters
  complete, **0 failures, 0 missing images**, Boss time **45 seconds**. Scores
  100/59/100/97/100. Three incident types timing/memory/match and the visitor,
  travel-card and lost-kitten stories occur. This is an accelerated regression
  run, not a measurement of human completion time.
