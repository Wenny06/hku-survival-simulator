# V8.5 — Earlier pure-run difficulty and Guess Who audit

Date: 2026-12-13 (Hong Kong)

## Pure running only

- Increased initial speed from 680 to 760 and reduced initial obstacle centre spacing from 1400 to 1150.
- Every ten active seconds, both speed and density advance one tier. At 90 seconds elapsed the ninth tier reaches speed 1224 and spacing 1041, then stays fixed through the end of the 150-second run. Assistance keeps its existing longer timer and the same 90-second cap.
- Density changes compress only unseen future obstacles beyond a 1400-unit guard. Visible or already hit objects never receive the new spacing. Alternating low/high hurdles retain at least 0.85 seconds between centres at peak speed.
- Formal running chapter speed, hazards, timer and collision rules are unchanged. The library description matches the new schedule.

## Guess Who probability audit

No sampling change was necessary. Runtime boot awaits all five manifests before creating the game, registering all 46 unique targets and their 92 distinct silhouette/reveal PNGs. Michael Jackson (`michael-jackson`) and Niu Lai (`niulai`) are both in the actual runtime bank; Niu Lai is separate from the Meituan kangaroo.

The active targets use one flat Fisher–Yates shuffle with four draws without replacement. Every card has marginal probability 1/46 at each question position and 4/46 per four-question game. Categories affect the later textual distractor choices, not target selection. Independent games may repeat targets.

New runtime regression tests validate all asset paths and image dimensions, then play all four actual question positions in the formal and standalone stairs across 25,000 seeds for each path. All 46 targets are reachable with matching distributions, no duplicates within a game, and valid answer options.

Validation also covers all ten pure-run tiers, every cap/boundary, pause, offscreen-only spacing changes, unchanged formal courses, and zero-collision 150-second pilot runs across 32 seeds at both 60 and 120 FPS. The previous current-pin automatic retry and concise needle instructions remain in this release.
