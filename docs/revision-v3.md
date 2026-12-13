# Revision 3 developer rules

12 December 2026, Hong Kong time. This is implementation documentation. Player-facing tutorial copy deliberately leaves some classroom consequences to discovery.

| Requested change | Implemented behavior |
| --- | --- |
| Softer alarm and larger clock | Warnings 0.85/0.80/0.73/0.67/0.62s, shorter tracking phase, visible locked shadow. Clock display width83; collision width64. The palm drops vertically at the target; no elastic arm. The two integrated sleeping/reaching poses remain. |
| Shorter metro | 35 seconds. 70 commuters, pillar-base physics and foreground layers retained. |
| Real integrated traditional station signs | New generated backgrounds carry 金鐘 / Admiralty and 香港大學 / HKU in the wall. Removed the old runtime text rectangle. |
| Two-minute runner | 120 seconds, same three-hit failure. Five added obstacle types plus original people/boxes/carts. |
| Event onboarding | 0.65s red sliding alert; story5s; instructions5s; countdown3s; live three-key sequence; outcome1.35s. Race clock pauses during alert/story/instructions/outcome and resumes at countdown start. No early keys or automatic escape. |
| Random events and key variety | Three unique samples from seven. Includes English-speaking visiting student asking directions. Letters, digits, arrows and Space; no operating-system Command/Ctrl combinations. Per-key1.5s, wrong/late penalty1.5s and sequence reset. |
| Success animation / safe exit | Grandmother crossfades to a newly generated standing/helped pose. Visitor/vendor move aside; returned objects rise/return. On release, obstacles within1400 world units ahead are removed; no immediate obstacle in the player’s face. |
| HKU stair misalignment | Feet now follow HKU treads (975,593)→(1140,331), Admiralty (1080,650)→(1225,434), with input-driven running frames and visual interpolation. No idle progress. |
| Replace alternating stair | Four silhouette questions selected without replacement from12 real local IP cards. General category hint; name choices; short color reveal on success. Same-category distractors are preferred, including extra verified name-only alternatives. |
| Harder arithmetic | Four questions: one-digit +/−; two-digit multiply/divide; root/square; simple derivative evaluated at a point. Four unique numeric options each. |
| Replace fixed door penalty | Each incorrect IP or math answer queues2s. No immediate artificial2s subtraction; the queued delay is spent once at the door. Feedback locks duplicate clicks. Zero mistakes skips waiting, accepts the student card, then a student-card/reader pulse and beep precede the2s face-check load. No forgotten-card claim. |
| Static final corridor obstacles | A shared world-to-scene transform projects both the moving player and stationary objects. Final corridor length900 and speed185 give consistent pixel-scale collision geometry. Earlier scrolling lanes keep their existing speed. |
| Observe NPCs instead of obvious hints | Six cards: notes, water, thinking, laptop, book, bend. Every question shuffles three distinct matching actions across three visible neighbors. No safe/risky text or numeric preview on the cards. Choice window4.5s. |
| Relative suspicion effects | Matching actions reduce the current value by1/2,1/3,1/10, randomly assigned. Other actions fill the bar to100, add50, or add100/3. Starting suspicion20. One valid choice per question; exact applied effect shown afterward. |
| Separate nap and hidden consequence | Z / independent button toggles sleep during teaching. Energy +7/s to100. A sleeper still asleep when the professor fully faces the class fails immediately, with no rescue. The visible1.1s turn allows manual waking, but the tutorial never explicitly warns of instant failure. |
| Rescue and rating | Non-sleep suspicion thresholds retain one8s marketing rescue. Class time and actions freeze during the rescue; correct answer returns to25 with2s protection. Stars and energy titles retained; 5★ requires full energy and clean60s survival. |
| Clear subtitles and four names | Spoken captions have no filled background, only text outline/shadow. Names Matthew, Chloe, Ethan, Iris; individualized bilingual first-person quotes. |

## Files and sources

Current model filenames retain the `v2` suffix to avoid unnecessary API churn; their implementations and active tests are V3. Legacy tuning in `config.ts` belongs to archived V1 models and is labelled accordingly.

`asset-integration-v3.csv` lists all36 additional runtime images. Newly generated sources and exact prompts are stored with each V3 asset folder. `ip-sources-v3.json` records actual downloaded media URLs, hashes, foreground masks and card placement; `ip-distractors-v3.json` records verified names used only as choices. No license is asserted from the mere existence of a source URL.

`scene-layout.ts` is the rendering source of truth for stair feet and the fixed final corridor. The final static corridor uses a near1:1 world/pixel scale so collision widths remain consistent with the drawn obstacles.

## Timing and lifecycle

All timers use supplied active simulation deltas. Reading and outcome stages still animate their own local timer while freezing the race. Global Pause/background suspension freezes both. Start of an encounter stage clears held input; a held Space from running cannot answer its first QTE symbol. Re-entrant question clicks are blocked by feedback state. Piece drag uses one captured pointer stream; final placement locks success before scanning.

Character/route state continues through the common session. Chapter failures reset only that chapter; no history or progress is persisted across reloads. Door/card/face check remain local simulations.
