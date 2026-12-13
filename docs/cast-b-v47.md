# V4.7 fixed cast: Sienna, Rowan, Aria, Hugo and Luna

These are generated fixed raster characters, not the V4.6 editable canvas rig. The original four students, their approved outfits and all old source images remain unchanged.

| ID | Name | Fixed design |
| --- | --- | --- |
| U06 | Sienna | Terracotta curly bob, cream camisole, teal overalls, yellow crossbody |
| U07 | Rowan | Tousled blond hair, blue/white striped shirt, tan shorts, navy crossbody |
| U08 | Aria | Silver bob, lilac space bomber, charcoal shorts, blue leggings, white boots |
| U09 | Hugo | Sandy waves, round glasses, navy three-piece suit, burgundy tie, brown satchel |
| U10 | Luna | Dark-blue hair, star-and-moon hat, navy/lilac cape, pleated skirt, star satchel |

## Art and generation

Built-in image generation was used for all ten source boards: one 24-pose sprite atlas and one integrated scene board per student. Sources are in `public/assets/v47/cast-b/sources/`. Full generation prompt strings, the exact per-student design and the input-reference roles are retained in `sources/generation-prompts.json`.

Style references were the existing `char-F01-front.png`, `char-M01-front.png` and `char-F02-class_idle.png`. Scene references were the V4.6 neutral room and train. Prompts request refined anime pixel art, bright clean colors, dark outlines, coherent anatomy and the original game's student proportions. The new room and train scenes contain the generated student as part of the complete picture: lying under the duvet with a natural reaching arm, or seated at normal scale among commuters. No standing cutout is pasted into a bed or empty seat.

## Runtime files and processing

`public/assets/v47/cast-b/manifest.json` contains **235 assets**: 210 transparent sprite files and 25 complete 1280×720 scene frames. Stable keys are `char-Uxx-{pose}`, `v47-bedroom-Uxx-sleep-{0,1}`, `v47-bedroom-Uxx-reach-{0,1}` and `v47-train-Uxx`.

Run `python scripts/prepare_cast_b_v47.py` to reproduce runtime assets from the retained generated sources. It performs mechanical cropping, nearest-neighbor fitting and alpha cleanup; it never draws or regenerates a character. `crop-metadata.json` and `scene-crop-metadata.json` record actual visually checked crop coordinates and source SHA-256 values. The scene boards use different actual panel layouts; the script trims each panel to 16:9 before scaling, rather than stretching a character to fit.

Bodies are 192×288 with bottom baseline 284. Classroom and packing sprites are 384×320 with baseline 316. Portraits are 192×192. Generated true alpha is retained; incidental background pixels with alpha below20 are cleared and nearly opaque interior pixels are normalized. The sprites have no baked rectangles. Food poses are distinct raster drawings holding a hamburger, fries or soda, with no water bottle left underneath.

Some runtime keys intentionally reuse a corresponding generated pose: the four-frame run cycle repeats its two distinct run drawings; each classroom food animation repeats its matching food drawing; bend/called/tired/hungry reuse the closest corresponding generated posture. Top-view step frames reuse a fixed directional drawing. Packing uses the seated/notes/book poses. Sleep/reach frame1 may reuse frame0 when the source has no second drawing; scene motion is provided by the game's tween. These are declared reuse decisions, not claims of newly painted extra frames.

## Verification

All235 manifest URLs exist, have the declared dimensions and unique keys. Every character PNG has an alpha channel with transparent pixels. The five front poses and representative sleep, reach and crowded-train scenes were visually inspected. `cast-b-proof.jpg` is an unregistered review contact sheet, not a gameplay background.

Root QA correction: normalization now explicitly upscales small alpha crops as well as downscaling. In particular, U07 classroom alpha height is300px at baseline316, compared with the approved original ~302px; the earlier thumbnail-only194px export was replaced before delivery. Front, portrait and top-down crops are likewise normalized.
