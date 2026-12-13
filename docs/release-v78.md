# V7.8 — held launcher, fair demonstrations and precise incident feedback

- All fourteen characters now hold a two-handed rocket launcher throughout a
  Cannon-equipped Boss challenge. Formal play, teaching and store previews use
  the same character-specific poses and muzzle anchors. The generated teal,
  olive, cream and brass rocket has travelling outer shockwave rings; its
  existing three-round, no-CD, no-shield, 318-unit corridor rules are unchanged.
- The runner teaching loop is running/jumping, three randomly selected
  incidents, then sorting stairs. It repeats with a fresh group. The nine-game
  shuffled bag covers every incident once per three cycles, avoids adjacent
  group overlap and never demonstrates football in this large guide. Sorting
  visibly submits checks; the needle clip shows flight, its tenth-pin landing,
  a one-second hold and the following dialogue.
- All 46 guessing targets and all nine incident types retain flat equal
  probability. A race samples four unique guessing targets and three distinct
  incidents, independently of NPC scenes. Dalgona shapes are uniform on new
  attempts and retries. It remains held-left-mouse/trackpad tracing. Pairs
  displays mouse and keyboard controls together; needle prominently uses Space.
- Needle rotation is 1.65 radians/second. Space launches a 0.24-second flight;
  impact, not keypress, decides success. An inserted tenth pin stays visible
  for one second. A blocked needle highlights its blocker, visibly deflects
  for 0.55 seconds and then offers retry. The active-time model pauses cleanly.
- Football has matching cute rear-view shooter/front-view keeper pixel art,
  a larger black-and-white ball and no goal target circles. Input is locked
  through shot resolution; the next shot begins with the ball back at the
  shooter's foot and the keeper neutral. Its small independent control loop
  preserves its clock across player operations and fits inside its frame.
- The runner allows 150 seconds, preserving the existing assisted 30-second
  bonus. The first three obstacle hits are safe; the fourth fails in either
  mode. Active teaching, hints and the /4 HUD agree.
- Each explicit sorting check with no newly correct positions adds exactly
  one second of door delay and a red explanation. At least one newly correct
  position makes the check free; previously locked positions do not count. Swapping alone
  never checks, locks or penalizes. The small sorting coach remains independent.
- Requested names are Tralalero Tralala and 你的胆子真是肥嘟嘟的.

## Validation

- All 711 automated tests pass; TypeScript and git diff checks pass.
- Production build verifies all 1,645 registered runtime URLs. Expanded output
  is 241,677,740 bytes, below the deployment cap; authoring masters are omitted.
- Exact permutation checks and 100,000 actual race plans verify flat sampling;
  30,000 shape/retry/demo seeds and 256 ordinary complete runner races pass.
- All fourteen holding poses were visually inspected together; their alpha,
  dimensions, distinct assets and per-character muzzle/foot anchors are tested.
- Browser checks: two zero-correct sorting submissions give 1s then 2s, with
  the red explanation. Needle Space visibly starts flight; a blocked result
  exposes retry. Its teaching frame shows 10/10 with the green inserted pin.
- Browser football: the ball resets to translate(310 192), the keeper to its
  neutral position, and the independent coach keeps its identity and advancing
  clock across the shot. All controls and coach keys remain inside their cards.
- Full browser journey: Aria / HKU / Cannon completes all five chapters with
  zero failures, no missing images, a 35-second standard Boss and a saved final
  report (4.4/5, 90/100). Needle, timing and balance were the sampled incidents.
