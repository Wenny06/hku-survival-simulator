# V7.5 — Italian Cannon and new-device full-store trial

- Added 拿我的意大利炮来！ / Bring My Italian Cannon!, costing 2,800 coins.
  Each Boss attempt has three instant Q/button shots with no cooldown,
  duration, charge wait, shield or immunity. A shot clears existing falling
  work whose center is inside the 220-unit column above the player's collision
  center. Side/below work, warnings and future spawns remain dangerous. Each
  flash stays anchored to its firing position. Retry restores three shells.
- Added transparent pixel cannon art, bilingual store/equipment integration,
  three-shot teaching/demo, failure advice, ammo HUD and brief shot effects.
  All existing skills retain their contracts, including Ant's permanent
  per-attempt shrinking and the previous six active-skill frame traces.
- Replaced the new-device one-character gift with a fixed 24-hour temporary
  full-store entitlement. The first-visit wall-clock deadline survives reloads;
  temporary use never enters permanent ownership or paid-skill ledgers and
  never deducts coins. Expiry normalizes selected characters, equipment and
  cosmetics to valid owned/default choices. Prior paid unlocks, the old claimed
  character gift, coins and score cards are preserved. Existing devices are
  not reissued a trial; unclaimed old gift markers migrate once.
- First-visit guidance emphasizes the full-store benefit in red and explains
  the deadline. The home store notification/arrow and all six store category
  red dots persist while active. Home and store countdowns update live; expiry
  removes the trial controls and red notifications.

## Validation

- 625 tests pass; TypeScript and production build pass. Tests cover exact
  expiration, reload/migration, malformed markers, no ownership promotion,
  all 14 students and cosmetic categories, preserved paid unlocks/records,
  cannon geometry, immediate repeated firing, vulnerability and retry reset.
- Browser: new zero-coin visitor saw red-highlighted guide and full collection;
  equipped Cannon free with coins unchanged and all six red dots retained.
  Q/button/Q immediately consumed exactly three shells with cooldown and
  remaining duration both zero. Exhaustion disabled further firing.
- Browser: a short-deadline isolated trial equipped Ant, expired while its
  store remained open, removed all trial dots and restored the 4,000-coin
  purchase control with zero coins and an expiry notice. English Hell
  teaching displayed three instant shots, no cooldown/protection and 45s.
