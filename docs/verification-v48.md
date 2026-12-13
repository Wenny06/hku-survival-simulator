# V4.8 verification — 12 December 2026 (Hong Kong)

Scope: expanded local silhouette cards, keyboard-only non-choice gameplay, continuous actual-chapter rehearsals, and two boss ability activations with an eight-active-second cooldown. Existing chapter timing, penalties, routes, avatars, audio and difficulty tuning are preserved.

## Automated rules and build

- Strict TypeScript: `npm run typecheck` — passed.
- Current tests: `npm test` — **187 passed, zero failed**.
- Production build: `npm run build` — passed. Vite's existing large Phaser bundle warning is informational.
- `node --experimental-strip-types scripts/audit_v4.ts` — all eight original-student × route combinations won all five chapters using ordinary model action methods at 1/120s. This is simulation, not manual browser completion. Full results are in `qa-v4-model-results.json`.
- 969 unique runtime images have correct paths and declared dimensions. The 20 additional targets provide 40 local transparent 320×400 runtime PNGs. New image sources, hashes, crops and exact alpha alignment are recorded in `ip-heroes-v48.*` and `ip-toons-v48.*`.
- Trump silhouette retains only the necktie in red. All six hero/figure pairs and all fourteen cartoon pairs were visually inspected in the two contact proofs.

## Browser checks actually performed (Chrome)

The real webpage preview was used, with developer-only acceleration for automated flows where stated. No game model, score, cooldown or success flag was set from browser evaluation; read-only observations used visible DOM and the app's published QA data attributes.

| Check | Actual result |
| --- | --- |
| Alarm introduction | Actual complete room/background and selected sleeper displayed inside the right frame; short narrative/objective on the left. |
| Keyboard takeover | Clicking Try restarts a continuous, isolated live attempt. D moves the alarm; first locked-shadow cue pauses until input. |
| Pause / language | Parent pause froze the child; language changed both panels without replacing the frame; resume preserved the same x=542.4 and warning stageTime=0.175. |
| Alarm full demonstration | Accelerated ordinary-action demo finished five dodges and grip escape; parent outcome `won: true, chapter: alarm`. |
| Maze full demonstration | HKU-route demo navigated the real crowd/geometry to the train; outcome `won: true, chapter: metro`. |
| Race full demonstration | Iris / HKU route used the real encounter/stair/door/puzzle flow; outcome `won: true, chapter: runner`. |
| Classroom full demonstration | Matthew / Admiralty route completed the full classroom; outcome `won: true, chapter: classroom`. Selected student, all classmates, actual professor and actual controls were visually inspected. |
| Boss full demonstration | Chloe / Laser Focus completed 30 seconds using both activations; outcome `won: true, chapter: boss`, model `skillUses: 2`. |
| Boss keyboard + cooldown HUD | First Q changed 2/2 to 1/2 and disabled the button. Repeated/held Q did not retrigger. After cooldown the button enabled; a new Q changed to 0/2. Another Q left uses at 2. Developer QA pilot supplied ordinary evasive movement while keyboard input tested the skill. |

Fixed during browser QA: recreated interface layers could leave the coach capsule empty (cached cue key survived its DOM node); replaying a complete demo could retain its previous completion caption; Enter on a focused navigation button could restart a keyboard sorting rehearsal; movement aliases now release the corresponding coach hold too.

## Semantics retained and clarified

- Maths and IP mistakes still queue exactly **1s** at the door.
- Precise QTE has **3s** total. Memory preview is **2s**, recall has no separate deadline, and the race timer continues.
- Normal scenes retain their rules and tuning. Rehearsal-only 0.7× motion and first-mechanic holds do not affect the real attempt.
- Ability cooldown begins on activation, runs only in active simulation, and freezes on pause. Effects cannot overlap: the 10s Aegis must finish even if its 8s cooldown has elapsed. Two uses reset per boss retry.
- All menus/navigation remain clickable. Gameplay pointer input is restricted centrally to multiple-choice answers and boss movement/skill. Alarm arrows, jump, QTE, item order, face pieces, sleep and food are static keyboard cues rather than touch buttons.
- Rehearsal writes are isolated in memory before any progress/wallet/roster initialization. It cannot alter the real wallet, title history, selection or run results.

## Limits

This revision does not claim a fresh unaided manual complete run of both routes. Complete-route regression was model-driven; browser completion checks for the five new continuous demonstrations were accelerated ordinary-action runs. Physical keyboard/mobile pairing, Safari/Firefox and a new independent audio listening review were not tested. Touch-only completion is intentionally unsupported after the requested keyboard-control restriction. Existing source/audio provenance limitations remain documented; public image availability is not a claim that we own the depicted characters or artwork.

The initial upload was rejected before deployment because the expanded archive exceeded 256 MiB. The build now excludes unregistered authoring sources/proofs from `dist/`, validates every manifest runtime URL, and enforces a 250 MiB budget. Original assets remain unchanged in source.
