# Fixed character artwork, V4.7 — Cast A

The five fixed students are Aurora (U01), Celine (U02), Nico (U03), Jade (U04) and Felix (U05). They are additional fixed characters; none replaces or alters the four approved originals.

All ten master images were made with the built-in image generator. Identity/style references were the original F01/M01 full-body artwork and F01 classroom pose; scene references were the previously generated neutral bedroom and crowded train. Exact prompts are retained in `public/assets/v47/cast-a/sources/prompts.json`.

The sprite sheets are genuine raster character artwork. They are not rendered from the removed DIY canvas rig. Each character has a 6×4 sheet containing 24 distinct action/direction poses. Complete four-panel scene sheets supply sleeping, reaching, seated and blinking variants with the student already painted into the scene at an appropriate scale. These scenes do not paste a standing full-body sprite onto a bed or train seat.

## Runtime contract

`public/assets/v47/cast-a/manifest.json` contains 240 unique resources, 48 for each character.

| Resource | Dimensions | Notes |
| --- | --- | --- |
| `char-Uxx-front/back/idle_right/idle_left/run0..3/jump/stumble/climb/victory` | 192×288 | Bottom baseline 282; two generated running strides reused across four frame keys. Left idle mirrors right idle. |
| `char-Uxx-portrait` | 192×192 | Cropped from the generated classroom idle pose. |
| `char-Uxx-top_down0/1`, `top_up0/1`, `top_left0/1`, `top_right0/1` | 128×160 | Four generated top-view directions; second frames have a one-pixel walking bob. |
| `char-Uxx-class_*` | 384×320 | Generated idle, notes, water, thinking, laptop, book, bend and sleep; called/hungry/eye reuse idle, tired reuses sleep. |
| `char-Uxx-class_eat_burger-0/1`, `...fries-0/1`, `...cola-0/1` | 384×320 | Three genuinely different generated food-in-hand poses; a water bottle is not overlaid with food. Second frames have a one-pixel eating bob. |
| `char-Uxx-packing0/1/2` | 384×320 | Book/check/reach pantomime using generated classroom poses. These are not newly generated literal bag-packing frames. |
| `v47-bedroom-Uxx-sleep-0/1`, `...reach-0/1` | 1280×720 | Complete generated scene; duplicate frame keys retained for the scene engine's breathing motion. |
| `v47-train-Uxx`, `v47-train-Uxx-1` | 1280×720 | Complete generated crowded train with the student seated; second variant closes the eyes. |

## Processing and verification

Run `python scripts/prepare_cast_a_v47.py` from the repository. The script uses committed source masters when they are available; original generator outputs are needed only when masters have not yet been copied. It validates nonempty crops, preserves real RGBA, removes near-transparent gutter noise below 64/255 alpha, normalizes scale and baseline, and exports complete scene panels. No character is redrawn programmatically.

The actual sheet size is 1254×1254, not the nominal prompt size. Crops are based on the inspected 6×4 cell layout and then trimmed to actual subject alpha. `atlas-metadata.json` records exact observed subject crops; each manifest entry records source path, SHA-256 and crop.

Reviewer proof: `public/assets/v47/cast-a/cast-a-proof.png`. This proof is not runtime UI.

All 240 exported resources were checked for existence, size, nonempty alpha and unique keys. The five front sprites were visually reviewed together on a light background. The five complete scene sheets were visually reviewed for lying/seated pose, hand length and character-to-environment proportion. Browser integration and gameplay are the main developer's validation responsibility.
