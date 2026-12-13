# V7.4 — Ant passive, chapter restart and Aria carriage repair

## Changes

- Added Gap Survivor: Ant / 夹缝生存·蚁人版, a permanent shared purchase
  costing 4,000 coins, higher than every existing skill. All 14 students can
  equip it after purchase. Native skills and ordinary purchase rules remain.
- Ant wakes at exactly 10 active Boss seconds, smoothly shrinks from full size
  to 14% between seconds 10 and 20, and stays tiny until that attempt ends.
  Actual width, height, collision radius and foot-anchored collision center
  shrink together. It needs no Q input, charges, cooldown or expiry timer.
  Direct hits still fail the attempt. Pause freezes progress; a retry resets it.
- Store trial, owned-equipment selection, bilingual teaching, difficulty copy,
  HUD, failure hints and assistance details distinguish passive and active
  skills. The store trial compresses the wait/ramp solely for demonstration.
  A small locator helps track the tiny character without covering it.
- The six existing active skills retain their effect durations, uses, cooldowns,
  effects and collision behavior. Standard/Hell duration and storm pressure are
  unchanged. Hell retains its unaided retry policy.
- Added Restart this chapter / 重来本关 to the live gameplay pause menu. It
  starts a fresh current-chapter model and preserves the run, earlier chapters,
  equipment, wallet, difficulty and sticky help/skip evidence.
- Repaired Aria U08's integrated train scene: the neighboring uniformed
  passenger now has complete lower legs, socks and shoes. Both routes select
  the repaired registered plate; Aria and the other passengers are preserved.

## Validation

- All 605 automated tests pass with zero failures. TypeScript, production
  build and diff checks pass; all 1,606 registered runtime URLs resolve in the
  distribution. Existing bundle-size advisory is unchanged in kind.
- Unit coverage includes exact Ant awakening, smooth shrinking, scaled gap
  passage and direct-hit vulnerability, pause/retry behavior, all 14 equipment
  entitlements, real purchase funds and persistence, test-wallet separation,
  bilingual passive teaching, unchanged active-skill frame traces, restart
  state retention and registered train-art integrity.
- Browser: purchased/equipped Ant through the real store and owned-equipment
  controls; verified loaded artwork, highest price, shrinking store trial and
  complete English card contents inside the border. At Boss seconds 15/25,
  model and rendering report 57%/14% body size with no manual-use cooldown.
- Browser: Luna on the HKU route completed all five chapters with Ant, zero
  failures and no missing images. Standard Boss lasted 35 seconds and recorded
  automatic skill use correctly. English Hell teaching retained 45 seconds and
  described automatic persistent shrinking.
- Browser: repaired U08 carriage displays the formerly missing passenger legs
  and shoes correctly. The English pause panel contains the new restart button
  without overflow. Restarting Hell Boss retains 45 seconds and restores Ant's
  full-size ten-second wait; restarting a runner balance encounter returns to
  floor zero, distance zero, 120 seconds and no active encounter.
