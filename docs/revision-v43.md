# V4.3 — Classroom energy and stamina

12 December 2026, Asia/Hong_Kong. This revision changes only classroom resources, their UI/art, the related tutorial/report labels and development tests. It retains the two routes, alarm, runner clocks and penalties, professor reactions/rescue, scoring weights and final boss rules from V4.2.

| Parameter | Current rule |
| --- | --- |
| Energy / 精力 | Starts 100; loses 3 per active classroom second after the initial grace |
| Stamina / 体力 | Starts 100; loses 2.4 per active classroom second after the initial grace |
| Initial grace | Exactly 3 active seconds, once per classroom attempt; toggling actions cannot reset it |
| Sleep | Restores 12 energy per second before ongoing drain; effective +9/s after grace |
| Food | One completed 1.35-second bite/sip restores 30 stamina, capped at 100 |
| Available food | Burger → fries → cola → burger, repeating; no one-off three-food limit |
| Interrupted food | Partial progress is retained without awarding a reward; completion pays once |
| One bar at zero | Randomly select three distinct reactions from the six ordinary reactions; block pointer and keyboard use |
| Lock duration | Same three stay locked across frames and questions while either bar remains zero; both positive clears them immediately |
| Recovery controls | Sleep and food are not among the randomly locked reactions; existing professor-state restrictions still apply |
| Both bars at zero | Immediate classroom failure; no marketing rescue spent |
| Below 10 | Transparent red edge vignette, red meter and matching tired/hungry student pose |
| Pause / rescue | Ordinary pause freezes everything. Marketing rescue freezes classroom/resource/action/food state while only its eight-second clock runs |
| Retry | Only the classroom restarts; both bars return to 100, grace and locks reset |

Resource clocks use the same active simulation as the classroom. Steps split at grace, food completion, zero and professor boundaries, so a long frame cannot skip the exact depletion failure. A bite completing at the exact depletion instant restores stamina before exhaustion is evaluated. At 60 seconds the existing dismissal-before-new-call rule remains; double exhaustion still fails immediately if it occurs on that boundary.

New generated art lives in `public/assets/v43/vitals/`, with eight 384×320 alpha PNGs, one tired and one hungry pose for each approved student. Masters, exact prompts, normalization metadata and a contact proof are included. The tired pose is awake with drooping eyelids/yawning, so it does not imply that a player who has not selected sleep can be caught sleeping. When the player actually sleeps or eats, the existing action animation takes priority. The warning affects the edges rather than covering the classroom or controls, and its pulse freezes in pause/quiz and respects reduced motion.

The historical `satiety` model/report field is retained as a compatibility alias to current `stamina`, with the live dictionary consistently labeling it Stamina / 体力. The report still grades energy under the previous weights; this revision does not silently alter boss or grading difficulty.
