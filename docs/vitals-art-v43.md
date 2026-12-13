# V4.3 classroom low-resource art

Eight original character pose variants were generated with the built-in image generator, each using its own approved `char-<ID>-class_idle.png` as an identity-preserving edit reference. There is no replacement cast or scene redesign.

| Character | Tired | Hungry |
| --- | --- | --- |
| M01 / Matthew | `v43-M01-tired` | `v43-M01-hungry` |
| F01 / Chloe | `v43-F01-tired` | `v43-F01-hungry` |
| M02 / Ethan | `v43-M02-tired` | `v43-M02-hungry` |
| F02 / Iris | `v43-F02-tired` | `v43-F02-hungry` |

Runtime files are `public/assets/v43/vitals/<ID>-<pose>.png`. `manifest.json` in that directory is a normal asset-entry array containing `key`, `url`, `width`, `height`, `baseline`, `sourceId`, source/reference provenance and state metadata. All eight runtime files are **384 × 320 RGBA**, with **bottom exclusive alpha bound 310** and transparent outer margins. Place them with the same 384 × 320 classroom upper-body coordinate system; no added desk or background is baked into the variants.

Tired variants show a small yawn, a lowered head and partially open eyes. They deliberately represent exhaustion while awake, rather than the separate sleep action. Hungry variants show a mild frown and one hand on the stomach. The four established hair, glasses, clothing and bag identities remain recognizable. Images are generated pose variants, so small contour/gesture differences from the approved idle frames are expected; the contact proof allows visual review.

## Reproducible preparation

Run `python scripts/prepare_vitals_v43.py` (Python 3 and Pillow). It does not call a remote generator or fabricate new art. It uses the preserved generated sources under `public/assets/v43/vitals/sources/`, measures actual alpha foreground, removes the generator's near-invisible alpha haze below 8/255, crops visible bounds, resizes by nearest neighbor at the measured head-scale factors, and aligns the visible bottom to y=310. A second foreground measurement after downscaling handles sparse edge tips that disappear under nearest-neighbor sampling. This is actual alpha-based cropping, not uniform atlas splitting. Source PNGs remain unchanged.

`generation-inputs.json` and one `.prompt.txt` per source preserve the exact prompts and edit-reference identity. Absolute initial generator paths are provenance only: once the preserved `sources/` PNGs exist, regeneration does not depend on those scratch paths. `normalization.json` records input bounds, canvas dimensions, scale, output bounds, placement, alpha range and transparent pixel count.

## Validation

- Inspected all four approved source sprites before editing.
- Inspected all eight generated outputs and the final three-column original/tired/hungry contact proof.
- Preparation asserts exactly 384 × 320 output, true transparency, visible foreground, unclipped side margins and final alpha bottom at 310 for all eight sprites.
- No desk, scene, text, particles, status icons or opaque background is present in runtime sprites.
- Proof file: `public/assets/v43/vitals/contact-proof.png` (QA reference only, never a runtime sprite sheet).

Gameplay, UI warnings, rule tests, runtime registration and publishing are owned by the main implementation task. This asset task changes only its assigned vitals directory, preparation script and this documentation.
