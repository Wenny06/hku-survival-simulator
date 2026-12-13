# V6.4 — first-visit gift, softer female chatter and revised challenge rules

- All eight female appearances use 12 new softly voiced pixel-style syllables. The two base voices retain their original syllable timing and mixer gains; male and professor voices, music, button effects and incident alerts are unchanged. See `audio-v64.md`.
- The boss now lasts **40 seconds**, including assisted attempts. All six skills have a complete **5-second cooldown after their effect ends**. Basic skill effects remain 5 seconds; premium effects remain 10 and 8 seconds. HUD, demos, training copy and grading share the revised rules. The first 30 seconds of the hazard ramp are unchanged.
- A chapter's first failure shows a hint; its second offers optional assistance; its third offers optional story continuation. Retrying at the original difficulty remains available. No help or skip is enabled automatically.
- The Space timing window changes from 12% to 10% (45–55% of the track). The three pointer speeds remain 0.9 / 1.2 / 1.5. The demonstration uses the same model.
- Door loading, face puzzle, scanning and seating stay continuous without an iris. Escalator travel, campus changes and the transition into the next chapter retain the iris.
- The new-device guide begins with a red-highlighted free-gift step. Until redemption, the homepage Shop button displays a red `1` and a gentle animated arrow; the shop Students tab displays a red dot. All three indicators disappear immediately after claiming. The reduced-motion preference keeps the arrow static.
- A browser/device with no prior game visit receives one free permanent collectible-character unlock. The player chooses any of the ten looks explicitly in the shop; no coins are deducted. Later unlocks retain their original prices. Existing saves keep their data and prices. A separate entitlement marker prevents reloads, stale tabs or a wallet-only reset from issuing another gift. See `first-look-v64.md`.

## Validation

- Complete automated suite: **461 passed, 0 failed**.
- All 14 characters can complete the 40-second boss in the ordinary-input model pilot. All six skill durations and cooldown boundaries, pause/retry behavior, first-visit migration, ten eligible looks and both UI languages are covered.
- Browser checks: zero-coin Luna unlock followed by restoration of other character prices; failure screens at counts 1, 2 and 3; all five face pieces placed with scanning visible and iris idle; English boss introduction says 40 seconds and 5-second cooldown; both-language gift guides fit without overflow, red emphasis and notification lifecycle verified.
- Full accelerated ordinary-input browser walkthrough: Luna / Admiralty Centre, all five chapters completed, 0 failures, 0 missing images, 40.000-second Boss clear. Timing, memory and three-round match incidents completed; visitor, travel-card and lost-kitten stories encountered. Boss audit: 341 spawned, peak visible 29, 24 destroyed. This checks integration at accelerated simulation speed, rather than human reaction difficulty.
