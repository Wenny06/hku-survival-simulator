# V4.9 motion A — approved identities, fresh raster poses

Generated on 12 December 2026 using the built-in `image_gen` tool. No API/CLI fallback and no procedural character rig were used.

## Runtime deliverables

`public/assets/v49/motion-a/manifest.json` contains **57 unique local PNGs**, all192×288RGBA with real transparent margins and opaque body pixels.

| Identity | New running | Celebrations | Full standing frightened/called |
| --- | --- | --- | --- |
| U01 Aurora |run0–run5|peace, hug|called|
| U02 Celine |run0–run5|peace, hug|called|
| U03 Nico |run0–run5|peace, hug|called|
| U04 Jade |run0–run5|peace, hug|called|
| U05 Felix |run0–run5|peace, hug|called|
| M01 Matthew |existing art retained|peace, hug|called|
| F01 Chloe |existing art retained|peace, hug|called|
| M02 Ethan |existing art retained|peace, hug|called|
| F02 Iris |existing art retained|peace, hug|called|

Keys are `v49-{studentId}-{pose}`, e.g. `v49-U01-run0`, `v49-M01-peace`, `v49-F02-called`. Every file includes the complete body, hair, shoes and approved accessories. Wings, robes, sunglasses, hats, glasses, bags and clothing stay on their approved identity.

## Sources and reproduction

- `sources/generation.json`: seven original generation jobs, exact prompts, retained master paths and tool output paths.
- `sources/original-called-generation.json`: the additional four original-student frightened poses.
- Eight generated masters are retained under `sources/`.
- `scripts/prepare_motion_a_v49.py`: deterministic offline alpha cleanup, subject extraction, normalization, manifest/metadata/CSV/proof reproduction. Requires Pillow, NumPy and SciPy.
- `motion-a-v49.json` and `.csv`: exact source SHA256, detected body crop, search region, output alpha bounds and scale for every runtime sprite.
- `public/assets/v49/motion-a/motion-metadata.json`: compact integration metadata and per-identity run scale corrections.

Run from repository root:

```sh
python scripts/prepare_motion_a_v49.py
```

## Cropping and scale decisions

The atlases were visually inspected. Generated subjects can cross nominal grid boundaries: Aurora's second-row crown and wings were outside a blind4×2cut. The processor detects all large opaque-body components across the complete master, sorts them into the inspected row/column order and then trims each actual subject. Detached stars/question marks and faint generator haze are removed; a2pixel edge margin retains antialiasing. Alpha below24is discarded and body alpha at240or above becomes255. Existing old assets are not overwritten.

Each identity uses **one uniform scale across its six run phases and two emotes**. There is no independent width/height stretching or fitting of each run frame. The called-on atlas is first calibrated to that identity's standing native source height, because it was generated at a different source resolution. Feet use baseline282(exclusive alpha bounds); shadows and scenery are absent.

To match the new run body against the prior idle silhouette at the same scene scale, the compact metadata records run-only corrections:

| Student | Run render correction |
| --- | ---: |
| U01 |1.121849|
| U02 |1.036893|
| U03 |1.065868|
| U04 |1.053254|
| U05 |1.026923|

These are shared per identity, not frame-specific resizes. Integrators may instead normalize using actual alpha/head anchors. Keep the feet anchored after applying a correction. Do not stretch an image to match an arbitrary rectangle. Suggested cycle is `0,1,2,3,4,5` at roughly10–12frames/s, then calibrate against movement speed; original four-frame cycles benefit from a lower frame rate around7–8frames/s.

## Visual and technical validation

- Viewed all five generated running/emote sheets and both called-on sheets plus the original-four emote sheet.
- Inspected the normalized complete contact proof; corrected the Aurora crown/wing cut caused by nominal cell boundaries before final export.
- All57runtime entries have unique keys, true RGBA,192×288dimensions and alpha extrema0/255.
- Each U01–U05cycle has six distinct byte/pixel images, not two frames duplicated with a one-pixel offset.
- Nine identities in this batch have genuine new peace, bag-hug and full standing frightened poses.
- `proofs/contact.webp`: full output contact sheet.
- `proofs/U01-run.gif` through `U05-run.gif`: loop preview with a stationary canvas.
- `proofs/original-runs-audit.webp`: read-only audit of the original four running sets.

The original four running identities remain usable. M01run3has a notably lower forward lean than its other phases; M02uses close variants of the two major strides. F01/F02are more coherent. They should use stable head/torso and foot anchors rather than individual bounding-box-height fitting. No claim is made that these asset-only checks replace a full game rendering test in both routes; scene integration belongs to the main implementation.
