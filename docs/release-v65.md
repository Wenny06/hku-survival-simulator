# V6.5

- Every BGM is multiplied by 0.8 relative to V6.4, including homepage, loading, five main chapters, demonstrations, outcomes and fallback tracks. Existing chapter/demo balance and source continuity remain intact.
- Boss survival target is now 35 seconds. The ordinary and assisted targets, countdown, grading and both-language demo/training descriptions agree. The first 30 seconds of the hazard ramp, 5-second post-effect cooldown and all skill effect durations are unchanged.
- Browser verification: tutorial says 35 seconds / 5-second cooldown; formal challenge begins at 00:35 with no demo-to-game iris. Music remains audible while ordinary inputs work.
- Gameplay checks cover the exact 35-second win boundary, all 14 character pilots, all six skills, pause/retry, grading and instructions.

- Complete automated suite: **464 passed, 0 failed**. Homepage browser playback gain measured 0.232 (previously 0.29); audio tests cover the exact 0.8 multiplier across all active and fallback music.
