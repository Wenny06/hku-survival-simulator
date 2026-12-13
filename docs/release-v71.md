# V7.1 — optional Hell DDL Challenge

- The Boss introduction offers Standard Storm (the existing35 seconds) and
  Hell DDL Challenge (45 seconds). Each new full day or chapter practice starts
  on Standard; retries retain the selected mode. Failure screens can return to
  this selector without discarding earlier chapter results.
- Both modes retain two ability uses, seven seconds of cooldown after an effect
  ends, all four basic five-second effects and the original premium durations.
- Standard generation preserves the published V7.0 RNG/frame trace. Hell rain
  intervals ramp from0.30 to0.10 seconds, falling speeds increase, late extra
  rain has42% probability, and telegraphed barrages recur at2.7/2.05/1.5 seconds.
  Barrages warn for0.95 seconds and leave open columns.
- Every Hell projectile is screened against a116px-wide moving escape passage
  at the normal player baseline. Its maximum90px/s movement is below the700px/s
  keyboard limit. A shared storm clock keeps this protection valid through Time
  Buffer and assistance, including overlapping random rain and barrages. Unsafe
  generated works are omitted; telegraphed works are never relocated.
- The demonstration reflects the selected35/45-second target with a mode and
  countdown display; Hell's preview is denser and faster. Changing the selection
  remounts that preview without a scene transition or restarting the BGM.
- Boss grading uses the selected survival target. Current and archived cards
  retain difficulty/duration metadata; old45-second records remain labelled
  Standard. Best-run comparison, assistance exclusions and rewards are unchanged.

## Verification

- Full regression:558 tests passed,0 failed; TypeScript and diff checks passed.
  The final expanded challenge name also passed the three focused UI checks.
- Tests include the pre-change Standard trace, exact45-second finish, all six
  ability budgets/cooldowns, seed determinism, pressure comparison and legacy
  record compatibility.
-64 full45-second passage tests cover slow effects and assistance. Another70
  visible-hazard pilot runs completed with100ms decisions and700px/s movement,
  without teleporting or reading the protected route. Broader calibration won
  350/384 runs across six abilities; heuristic losses are not treated as proof
  of an impossible board. This is model calibration, not a human difficulty study.
- Browser checks verified Standard is selected by default, Hell starts at45,
  Q consumes one of two uses, and changing difficulty/language preserves the
  existing BGM source. Both language layouts fit the introduction. After a
  failed Hell attempt, returning to the selector and choosing Standard starts35.
- An accelerated five-chapter browser run with Luna on the HKU route finished
  with zero failures and no missing images. Hell lasted45 seconds, spawned482
  accepted works and reached31 visible works; the Boss score was100. Its saved
  run contained bossDifficulty=hell, bossSeconds=45 and eligible=true. The
  rendered report showed the Hell label and45-second target without clipping.

V7.0's resource thresholds and recovery reminders remain active. Music, input
sounds, other chapters, art, coins, ownership and the testing wallet are retained.
