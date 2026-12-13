# V8.4 — Retry only the missed pin

Date: 2026-12-13 (Hong Kong)

- A blocked needle automatically retries the current shot after the existing rebound and brief hint. Earned pins, insertion count, wheel position, and current speed remain intact. No retry button is needed.
- Shortened the bilingual instructions to operation-only text: “SPACE／点击发射，把针插进空隙。” Updated demonstration and library captions to match.
- All 782 tests passed. Regression coverage verifies retained progress after missing the second or third shot, current speed, one penalty per miss, pause behavior, and both full-game and standalone entry points.
- Browser play confirmed a third-shot collision automatically returns to a ready state with 2/3 insertions and all 11 existing pins retained.
