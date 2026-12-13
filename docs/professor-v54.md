# V5.4 professor microphone expressions

Four separate original `image_gen` generations preserve the approved V4.9 professor's black spiky hair, rectangular glasses, dark suit, striped tie and friendly classroom-comedy identity. The microphone is visibly offered toward the student on image left, with complete hands. The expressions are exaggerated politeness, a knowing grin, game-show delight and wide-eyed deadpan pressure. No baked text, extra characters or scenery.

Runtime keys are `v54-prof-mic-0` through `v54-prof-mic-3`, listed in `public/assets/v54/professor/manifest.json`. All four are true-alpha 256 × 320 chest-up portraits at a common source scale with baseline 310. Register them as `portraitKind: 'bust'`; they are not full-body portraits. Runtime PNGs total 271,594 bytes. Generation masters, prompts and the contact proof are retained in `sources/` and `proofs/` and excluded from runtime loading.

`ProfessorMicCycle` in `src/game/professor-mic-v54.ts` chooses a different expression on each `begin()` and each 1.65 active simulation seconds. Read `.key` for the current sprite. Call `tick(dt, paused)` only for active professor callout/quiz time and `end()` when that presentation ends. Passing a seed gives deterministic tests; the default samples randomness once at construction. It never immediately repeats an expression across beats or calls and does no random selection in render frames. The image can update in the existing portrait element without remounting the dialogue.

The normalization script only crops transparent bounds, applies nearest-neighbour scaling at one shared factor, and composites the original alpha portraits on equal transparent canvases. It does not draw or reconstruct artwork. The manifest retains source and runtime SHA-256 hashes, crop, anchor and alpha bounds.

Validation: `node --experimental-strip-types --test tests/professor-mic-v54.test.ts tests/professor-art-v54.test.ts`. The four originals and the normalized contact proof were visually checked for identity, readable expression changes, intact microphone grip, leftward offer, no text, transparent background and complete hand outlines.
