# V8.3 — Random pair layouts and automatic needle restart

Date: 2026-12-13 (Hong Kong)

- Flip Pairs keeps five pairs and ten cards. Each fresh game shuffles the entire deck and avoids equal cards sharing horizontal or vertical edges. A bounded fallback guarantees a valid board even with a constant fixture random generator.
- Pin the Wheel still requires three pins at slow, normal, and fast speeds. A miss shows a 0.55-second rebound and a 0.7-second restart hint, then automatically restores the original nine fixed pins, zero successful insertions, and the first pin's slow speed. The retry button is removed. A miss adds its penalty once; pausing freezes the restart timer.
- Formal and standalone running now use a 150-second clock (2:30). Existing assistance still adds 30 seconds. Tutorial and library copy match the timer. Standalone speed/density progression remains proportional to the run duration.
- Updated needle demonstration text. Existing leaderboard preparation and football duplicate-feedback fix from V8.2 remain intact.

Validation: all 782 tests passed, TypeScript checks passed, and browser play verified all five shuffled matches and the automatic reset from one successful pin to zero after a collision. Pair tests cover repeated rounds, constrained layouts, and legal reveals in formal and standalone games across 512 seeds. Needle tests cover pause behavior, one penalty per miss, frame partitions, and automatic demonstration recovery.

Browser proofs: [Shuffled pairs](proofs/v83-pairs.jpg), [Needle automatic reset](proofs/v83-needle-reset.jpg).

Real global rankings still require the external setup documented in [the backend guide](leaderboard-backend-v82.md).
