# U04–U10 running art — V5.0

Seven identity-preserving running atlases were generated with the built-in image generator, using each student's approved `v47` front image as the visual reference. Exact production prompts and reference paths are retained in `public/assets/v50/motion-b/sources/prompts.json`; the seven original generated RGBA masters are retained beside it.

There are **84 runtime PNGs**: `v50-U04-run0` through `v50-U10-run11`, all192×288 with real alpha. Each is genuinely distinct raster pose art, rather than repeated older frames, CSS limb transformations or mechanically interpolated duplicates. The original faces, hairstyle, outfit, bag and accessories are retained: Jade's frog beanie/pink jacket; Felix's orange cat headphones/hoodie; Sienna's teal overalls/yellow bag; Rowan's striped overshirt/tan shorts; Aria's silver bob/lilac jacket; Hugo's round glasses/navy suit; Luna's moon hat/capelet/lilac skirt.

## Runtime registration

- Manifest: `/assets/v50/motion-b/manifest.json`.
- Names: `v50-{studentId}-run0`…`run11`.
- Canvas192×288; virtual ground/contact anchor282; suggested playback16fps.
- `/assets/v50/motion-b/render-scale.json` maps each identity to a **single** `runRenderCorrection`. Apply that same factor throughout its twelve frames, retaining originY282/288. Every manifest entry also carries the same factor and fps.
- One source pixel scale is used across each entire identity atlas. Actual connected alpha is segmented first; sheet rows only establish order after exactly12 foreground subjects have been verified.
- Horizontal registration uses the head's upper-third alpha median, rather than centering the continually changing foot silhouette. This reduces sideways jitter.
- Head/torso height is kept stable throughout the gait with only a tiny1px phase bob. Shorter reach/flight silhouettes retain their genuine raised feet; they are not grounded by pushing the whole torso downward. `flightLift` records each frame's distance from the virtual baseline, including nonzero lifts on reaching frames. No per-frame body stretching or limb repainting is performed.

Preparation script: `python scripts/prepare_motion_b_v50.py` (Pillow, NumPy, SciPy). It validates unique raster hashes, RGBA mode, exact runtime dimensions, true transparent/opaque extrema, actual alpha bounds and recorded baseline lift. Source hashes/crops/shared scales are in `motion-metadata.json`, the CSV and JSON provenance records.

## Inspection

Each source atlas and the full runtime contact proof were visually inspected for identity, right-facing motion, bag duplicates, clipping and body consistency. The combined twelve-frame animated proof and per-identity animated WebPs are available under `public/assets/v50/motion-b/proofs/`; proofs are authoring artifacts, not runtime assets. Reaching/flight silhouettes intentionally have a gap below the feet. The root game's scene/background scale remains a separate integration check.
