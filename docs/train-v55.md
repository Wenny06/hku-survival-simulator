# V5.5 seated train anatomy repair

The screenshot identifies a navy-uniform seated NPC whose knees terminate at the teal bench edge. A visual inventory of all14 integrated train plates found the same defect in Aurora(U01), Nico(U03) and Jade(U04). The other11 plates have continuous lower legs or ordinary foreground occlusion. The defect belongs to the baked scene illustration, not the character anchor or animation code.

Three complete images were edited with the built-in `image_gen` tool, referencing the corresponding existing train plate. The navy-uniform girl now has two continuous lower legs, navy knee socks and dark loafers resting on the carriage floor. The edit preserves the selected protagonist, scene composition, other passengers, carriage, handles, window skyline and art direction. No fake floor panel, bag, actor overlay or code-drawn patch conceals the missing limbs.

Original target plates:

- `public/assets/v47/cast-a/v47-train-U01.webp`
- `public/assets/v47/cast-a/v47-train-U03.webp`
- `public/assets/v47/cast-a/v47-train-U04.webp`

Edited masters are retained under `public/assets/v55/train/sources/`. `scripts/prepare_train_v55.py` performs only aspect-preserving nearest-neighbour fit and WebP format conversion to1280×720. The three runtime plates total1,101,128bytes. Their manifest records original edit-source and final-runtime hashes. `proofs/train-anatomy-contact.webp` preserves before/after visual comparisons; sources and proofs are omitted from the deployment copy by the existing distribution pruner.

`src/game/train-art-v55.ts` exports `trainSceneKey(StudentId)`: the three repaired students resolve to `v55-train-U01`, `v55-train-U03`, or `v55-train-U04`, while all eleven unaffected identities retain their approved V2/V4.7 plates. Fetch `/assets/v55/train/manifest.json` with the other image manifests.

The three generated outputs and normalized before/after proof were visually inspected. All three schoolgirl lower-leg pairs now connect cleanly to their visible knees and end in floor-contact loafers. Protagonist identity, pose, outfit and environment remain coherent. `tests/train-art-v55.test.ts` checks complete14-student mapping, distinct runtime records, dimensions, source existence and SHA-256 integrity. The focused test passes.

The full prompt set is retained in `public/assets/v55/train/sources/prompts.json`; generation used the built-in image tool, with no external model/API fallback.
