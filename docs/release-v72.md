# V7.2 — intensified Hell storm, Q reminder and true double-click cards

- Hell remains45 seconds, with two ability uses and7 seconds of cooldown after
  each effect. Its rain interval now ramps0.15→0.05 seconds; ordinary falling
  velocity is330 + random98 +210×ramp, extra late rain has80% probability,
  drift is1.35× and barrage intervals are2.15/1.6/1.1 seconds. Warnings retain
  0.95 seconds and store release velocity so the marked columns remain honest
  across a stage change.
- The previous global protected corridor and its rain culling are removed.
  No passability guarantee or minimum win rate is applied to this requested
  difficulty increase. Barrages still omit columns; unrelated rain may enter
  them. Standard generation retains its published golden frame trace.
- An identical16-seed,45-second generation audit measured507.875 accepted works
  per seed in V7.1 and1254 in V7.2:2.469×. Mean velocity rose359.34→523.78,
  or1.458×. Hazards were cleared only to isolate generation in this measurement;
  these counts are not a claim of human completion. The Hell preview is also
  visibly denser and faster; its Standard presentation stays unchanged.
- In either Boss difficulty,15 active seconds without using a skill shows a
  small animated Q-key reminder inside the existing left skill HUD. It does not
  intercept clicks and disappears upon the first use or the attempt ending.
  Pause freezes it; gentle/reduced-motion preferences use a static reminder.
  Its nodes remain mounted through normal frame updates.
- All14 shared default/collection cards use actual native double-click to open
  a cleared student's passport. Single-click, including on an already selected
  student, selects or retains selection only. Selection updates and lazy-art
  completion preserve the card node, so the browser can recognise double-click.
  The equipment button remains a separate control. Cleared cards also support
  Alt+Enter. Both languages' home hints and first-visit guidance are updated.
  When delayed collectible artwork finishes inside an open passport/equipment
  modal, its focused control is restored after that modal refreshes.

## Verification

-565 automated tests passed,0 failed; TypeScript and diff checks passed.
- Standard golden trace,45-second boundary, both skill uses, full skill durations,
  cooldowns, deterministic pressure, accurate barrage releases and finite/swept
  collision handling remain covered. Removed guarantee tests are replaced by
  pressure and behavior checks for the new specification.
- Real browser click→single-click-again→native-double-click passed for every
  one of the14 cards. Each passport matched its student. Direct double-click on
  an initially unselected cleared student also worked. An uncleared Iris only
  selected; equipment for Luna did not select her while Aurora remained active.
  Cleared Luna's Alt+Enter opened the correct passport.
- Standard English reminder was absent at14.99 and visible at15; Hell Chinese
  reminder was visible at15. It remained inside the left HUD with pointer-events
  none and an active key animation. Q hid it immediately and consumed one of two
  charges. Pause changed its computed animation play state to paused.

Other chapters, resource rules, prices/rewards, ownership, saved records, music,
effects and the browser-local unlimited testing wallet are retained.
