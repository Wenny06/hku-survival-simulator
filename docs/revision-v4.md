# Revision 4.2 implementation record

12 December 2026, Asia/Hong_Kong. Latest timing adjustment: wrong maths/IP answer1s, memory preview2s, untimed recall while total race time runs, ordinary key-entry round3s. RPS stays4s. Latest user requirements override V3. Character appearance, names/quotes, campuses, integrated bedrooms/train, sound pack and existing report weights remain.

## Alarm

Warnings: 0.78, 0.73, 0.67, 0.62, 0.57 seconds; tracking unchanged. Attack gaps: 0.50, 0.46, 0.41, 0.36, 0.32. Existing press/recovery and two-hit rules retained. Five uninterrupted dodges now enter a six-second grip instead of winning.

A deliberate alternating left/right input earns 13 points, at least 70ms apart. Same-side and instantaneous duplicate input do nothing. Progress drains 23 points/s and clamps to zero. The ring displays progress and time; expected arrows flash. At 100 the grip releases, the clock jumps/rotates for 0.65s, then wins. At six seconds without success it fails only the alarm. Main slap palm remains a vertical short-hand sprite. New grip is generated original art with real alpha.

## Metro

25 seconds, existing 70 deterministic NPCs. Four extra objects use shared model/render footprints: two travel bags, a caution cone, and a cleaning trolley. Exact bounds are exported in `qa-v4-model-results.json`. They use existing normalized props and feet-based painter ordering. The text label above the hero is replaced by a small green triangle. Both whole-body boarding and time-zero rejection remain.

## Runner

120 seconds retained. Three different event mechanics are shuffled across the existing random stories; tutorials do not disclose the count. Alert0.65s, story3s, instructions3.75s, no countdown. These readings and outcome1.35s freeze race time. Challenge, memory preview and RPS result time run the race clock. Failed challenge attempts consume actual time, without the old extra1.5s penalty.

- Keys: three distinct displayed symbols, three seconds total, no per-key reset. Error/timeout generates a new sequence.
- RPS: uniform independent random opponent is drawn only after player choice. Spinner is visual and not a precomputed answer. Win/draw/loss feedback0.8s, timeout feedback0.65s. Only win completes; others retry.
- Memory: five distinct keys previewed2s, then hidden recall without a separate timer. A wrong entry regenerates five keys and preview. Total race time still runs and can expire. Actual hidden sequence is also omitted from DOM debug data during recall.

Five sorting objects are student card, travel card, umbrella, laptop and noodles. Hidden answer is a permutation; initial order is a derangement. Select two unlocked objects to swap; matching positions lock after a swap/check. Each match earns20%. Earned progress is walked at45%/s, with a0.25s summit settling interval. No passive ascent without earned matches and no swap/wrong-order penalty.

IP stair: four unique image questions from16 actual targets, including new CRYBABY, Twinkle Twinkle, DIMOO and MOLLY, retaining Labubu and other V3 targets. ID-based choice pools are deduplicated, including superseded name-only distractors.

Math stair: one-digit sum/difference; two-digit×two-digit (21–88 by12–88) with equal units-digit distractors; cubic/quadratic derivative evaluated at2; one of four symbolic calculus questions. Hard keys are independently checked with quadrature and finite differences. Wrong math/IP answers still queue exactly1s each, once, applied at the door; feedback locks repeated clicks. Sorting never enters this counter.

Obstacle count increases from four to five on each scrolling lane. Dogs accelerate toward the runner at450units/s² up to260units/s once within700units. Relative speed is used in swept collision tests. Static final corridor, three-hit failure, safe post-event clearance, two-second loading and atomic final puzzle placement remain.

## Classroom and finale

Turn0.9s; response3.8s. Six ordinary reactions remain unchanged and unclued. Three displayed peer actions map to reductions of current suspicion by1/6,1/8,1/10. Other actions randomly map to max100,+50,+100/3. No passive suspicion decrease.

Sleep restores7energy/s. Four awake seconds are free; thereafter energy loses2.5/s, computed from only the portion beyond the threshold. Sleeping resets the awake counter. Three food activations finish burger, fries, cola, each1.35s; each stops on completion, interrupted progress is retained, full food cannot be farmed. Satiety grows by one third and never passively falls.

Caught sleep, caught food, missing a prompt and max suspicion all use the same one-rescue path. First call pauses class/energy/food/professor and runs the eight-second local marketing question. Correct restores25 suspicion and2s protection; wrong/timeout fails. Any second call fails. Class60s boundary wins before a new call.

On lecture clear, the session captures its final data and earns the fourth distinct chapter charge. A separate intro explains the30-second final storm and current signature ability. Boss failure retries only the storm, keeps completed class data and grants the same fresh single activation per boss attempt.

| Character | Ability | Five-second action |
| --- | --- | --- |
| Matthew | Deadline Shield | Ignore work collisions |
| Chloe | Laser Focus | Clear a164px-wide upward shockwave beam lane, considering paper half-width |
| Ethan | Time Buffer | Work speed and spawn cadence at28%; normal survival clock |
| Iris | Paper Shredder | Clear nearby work in225px radial pulses every0.24s |

Pointer/touch positions map through the1280×720 canvas; arrows provide fallback. Q/button uses ability once. Boss avatar display is76×114(previously61×91); collision radius19 centers43px above feet. Hazards enter above the screen; spawn interval tightens0.34→0.13s, with extra rain late, crosswinds, aimed falls and0.7s telegraphed barrages that retain two adjacent empty lanes. Barrage cadence tightens3.2→2.4→1.7s. Labels cover Assignment, Paper, Group Work, Presentation, Case Study, Peer Review, Final Report and Reading List. One swept collision fails unless shielded. Skill/clock/hazards all freeze on ordinary pause. Thirty-second victory has boundary priority.

`SkillCharge` stores unique main-section IDs; no repeat clear can farm quarters. Game replay resets it; changing language does not. The report adds satiety, boss time, cleared work and skill while preserving V3 energy-led scoring.


## V4.2 visual and verification additions

Eight original alpha pixel sprites depict homework, research paper, group folder, presentation laptop, case book, review clipboard, report binder and reading books. Exact sources/prompts and processing are in `boss-art-v42.md`. Trails and debris follow simulation time and pause with gameplay. Skill visual footprint matches the model: shield clears contacts, shockwaves move along the beam, time buffer shows a clock field, shredder uses multiple expanding rings. Human voices remain blocked. The big final countdown is hidden only in the boss to keep work visible; top timer remains.

The development pilot now supports `speed=1&audit=timing`. Its deliberate-error extension calls only normal action methods and never writes game clocks, outcomes or scores. It lets ordinary keys time out, holds memory input beyond the old3s limit, then enters a wrong key, and answers one IP and maths question incorrectly. Production cannot activate it because `qa` is gated by `import.meta.env.DEV`. Both final normal-speed browser routes completed without retries; evidence is in `qa-v42-browser-results.json`.
