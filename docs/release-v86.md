# V8.6 — No repeated Guess Who materials across three games

Date: 2026-12-13 (Hong Kong)

The four-question Guess Who plan now excludes the two preceding plans. With the active 46-card bank, every consecutive three-game window therefore contains 12 distinct target images. A uniform full permutation is filtered without adding random draws, so the remaining eligible materials stay equally likely and other seeded mechanics retain their original randomness.

One browser-wide history is shared by all characters, maps, formal runs, and standalone Guess Who games. It persists only the two latest plans. Selection is recorded once when an actual IP stair attempt begins; creating a Runner, entering other minigames, automatic demos, and answering a question incorrectly do not consume another plan. A new attempt reserves all four targets even if abandoned partway through.

The storage parser bounds and validates saved IDs. Blocked or full storage falls back to current-tab memory. Tiny legacy test banks relax the oldest exclusions only when the three-game rule cannot fit; the production 46-card bank needs no relaxation.

Validation: all 795 tests passed, including repeated formal/library attempts, storage reloads, rolling three-game windows over 60 consecutive games, exact eligible-card symmetry across all 720 permutations of a small bank, actual MJ/Niu Lai reachability, storage failure, and unchanged wrong-answer behavior. TypeScript checks passed.

Browser play completed three consecutive standalone games with these visible materials:

1. twinkle-twinkle, pooh, donald-trump, my-melody
2. doraemon, kuromi, pompompurin, crybaby
3. labubu, tralalero-tralala, olaf, stitch

All 12 target images were distinct. Existing gameplay, difficulty, audio, layouts, and scores are otherwise unchanged.
