# V7.0 — classroom resource locks and recovery reminders

## Changes

- After the existing three-second grace period, energy drains at2.0 points/s
  instead of1.8; stamina drains at1.65 points/s instead of1.5. Recovery rates,
  food gains/timing and the assistance multiplier are unchanged.
- The lower of energy and stamina determines the number of locked reactions.
  Thresholds are inclusive; the two bars' lock counts are never added together.

| Lower resource value | Locked reactions |
| --- | --- |
| Above50 | 0 |
| 50 | 1 |
| 40 | 2 |
| 30 | 3 |
| 20 | 4 |
| 10 | 5 |
| 0 | 6 |

  Values between thresholds retain the preceding lock level. Locked identities
  remain stable while resources worsen or recover, and options progressively
  unlock as the lower bar rises above each threshold. Z/E remain usable during
  teaching even when all six reactions are locked. The existing both-empty
  failure condition is retained.
- At50 or below, the classroom shows red resource meters, restrained red edges
  and a compact red-text keyboard diagram: Z for energy, E for stamina, or both
  when needed. It stays clear of character heads and the professor. Meter text
  uses ceiling values so a displayed50 corresponds to the actual warning band.
- The reminder is contextual. During teaching it asks for recovery; while eating
  it waits for the bite to finish. During a warning, an active sleeper/eater is
  told to wake or put food down. Otherwise it asks the player to wait for teaching.
  Quiz/result screens hide the coach. Pause freezes motion; gentle and reduced
  motion preferences use static cues. Per-frame meter updates retain the same
  keyboard nodes instead of restarting their animations.
- The classroom demonstration uses the production resource model and decay
  constants, shows the50-point crossing and matching Z/E reminder, then performs
  real recovery. Chinese/English rules, practice hints and locked-option copy
  describe all six thresholds.

## Validation

- Full regression suite:541 passed,0 failed. TypeScript and diff checks pass.
- Browser checks verified energy50 gives Z and one lock; stamina50 gives E and
  one lock; both40 give both keys and two locks; one bar at0 gives all six locks;
  and both50.1 give no locks or warning. Actual Z/E input recovered resources
  and unlocked reactions.
- The two-row coach's client and scroll heights both measured129px. Live checks
  found no overflow or character-head overlap. The Chinese demonstration also
  retained its layout and showed the new red/key cues.
- Threshold boundaries, stable lock order, recovery, quiz/pause behaviour and
  persistent animation nodes have dedicated regression coverage.
- A complete accelerated five-chapter browser run with Luna on the HKU route
  finished with zero failures and no missing images. The classroom survived
  all60 seconds, made five correct reactions, restored stamina through three
  foods and finished with no locked reactions. The unchanged Boss ran35 seconds.
  This is an ordinary-input automated smoke run, not a real-time human playtest.
- Browser pause froze both key and red-edge animations; both computed animation
  play states were paused while the pause menu was visible.

The five-chapter structure, sixty-second classroom, three-second response window,
three quiz saves, Boss timing/skills, other minigames, music/effects, saved records,
prices and rewards are unchanged. V6.9's browser-local infinite testing wallet
and audible startup remain intact.
