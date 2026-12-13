# Classroom pickup poses V3

Four new poses were generated with the built-in image-generation tool, using the approved front and classroom-idle sprites as identity references. The four students keep their hairstyles, glasses, outfits and bags. All four are awake, visibly bent beside their desk, and reaching to a dropped pen. These images are suitable for the player’s `bend` action and the corresponding neighboring NPC action.

## Files

The runtime manifest is `public/assets/v3/bend/manifest.json`. Its keys are `v3-bend-M01`, `v3-bend-F01`, `v3-bend-M02`, and `v3-bend-F02`. All runtime PNGs are RGBA 384 × 320, with a 312-pixel bottom baseline and preserved genuine alpha. Every file is present in the repository.

`public/assets/v3/bend/sources/bend-atlas.png` preserves the original generated 1247 × 1261 atlas. `sources/generation.json` records the exact final prompt, tool, date and reference. `approved-reference-contact.png` is a mechanical contact sheet of the existing approved sprites. `review-contact.webp` shows the final four exports on a plain review background; that review background is not part of the runtime PNGs.

## Reproduce exports

```sh
python scripts/prepare_bend_v3.py
```

The script separates the four actual quadrants, finds the alpha foreground bounds in each, crops without repainting, applies one uniform nearest-neighbor scale across all students, and places the result on a transparent runtime canvas. `sourceCrop`, `contentPlacement`, and `uniformScale` are stored per export. It checks real transparent and opaque pixels and the final baseline.

## Rendering note

These are full seated-body poses, including chair, legs and the low reaching hand. The old `class_idle` artwork is primarily a half-body desk view. To preserve apparent head size, the bend pose therefore needs a larger display height and a lower floor/feet anchor than an idle pose. A foreground desk layer can cover the chair/legs while leaving the bent torso and reaching arm readable. Do not stretch the images to force the different pose bounds into the old half-body silhouette.

## Review

Reviewed all four normalized exports together. The pen, reaching hand, chair and shoes are not cut. M01/F01 have no glasses; M02 has rectangular glasses; F02 retains round glasses and the short bob. The pixel illustration style and character identity match the reference. No webpage, rules, global manifest, repository settings or deployment was changed in this bounded asset task.
