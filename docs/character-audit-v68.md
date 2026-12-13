# V6.8 character-path and image audit

13 December 2026, Hong Kong. This audit checks authored runtime assets and
identity/pose wiring. The integrating audit separately exercises live gameplay.

## Coverage

Rebuilt the actual non-IP startup registry from the manifests consumed by
`main.ts`: 1,268 entries, all unique keys, all files present, with the real PNG
dimensions agreeing with the manifests. All fourteen playable identities have
their required movement, classroom, food, portraits, celebration and scene keys.
No identical image hash is shared across two playable character identities.

| Characters | Six classroom reactions | Sleep / three foods | Complete bend | Run / four directions | Failure / celebrations | Train visual review |
| --- | --- | --- | --- | --- | --- | --- |
| Matthew, Chloe, Ethan, Iris | Pass | Pass | Pass | Pass | Pass | Pass |
| Aurora, Celine, Nico | Pass | Pass | Repaired | Pass | Pass | Pass |
| Jade, Felix | Pass | Pass | Pass | Pass | Pass | Pass |
| Sienna, Rowan, Aria, Hugo, Luna | Pass | Pass | Pass | Pass | Pass | Pass |

The role ID remains distinct from the base animation/audio template. Fixed-cast
selection, classroom, metro, runner, failure and report paths use the selected
student ID. Choosing a different student does not open that student's passport;
a subsequent click on the selected cleared student does. Existing near-head
thought placement preserves the actual visible sprite bounds and does not use
another character or a distant fallback.

All classroom pose contact sheets and all fourteen train/carriage scenes were
visually reviewed. The three earlier repaired train scenes remain selected for
U01/U03/U04; the other eleven scenes were retained.

## Repaired defect

Aurora/U01, Celine/U02 and Nico/U03 had pencil-reach images cut off at the knee
or robe hem. Those half-body pictures were displayed in the full floor-pose
rectangle. Their `packing2` images were byte-identical aliases of the same
truncated pictures, so the defect also appeared in the successful chapter
packing animation.

Three complete awake crouching poses now replace those six manifest keys. Both
legs and shoes remain inside each 384×320 transparent canvas, with at least
eight pixels of bottom clearance. The original image files and all other poses
remain unchanged. New head/silhouette metadata follows the new crouched head,
keeping its thought bubble near the actual speaker and clear of the body.

| Student | Final project asset |
| --- | --- |
| Aurora | `public/assets/v68/poses/U01-class_bend.png` |
| Celine | `public/assets/v68/poses/U02-class_bend.png` |
| Nico | `public/assets/v68/poses/U03-class_bend.png` |

Generation used the built-in `image_gen` tool, one transparent edit per student.
The matching `char-ID-front.png` was the exact identity/outfit reference;
`char-U05-class_bend.png` supplied only the complete crouching pencil-reach
action/style reference. The prompt specifies both eyes open, complete legs and
shoes, one yellow pencil, transparent margins and no desk/chair/other person.
The full prompt set is saved in `public/assets/v68/poses/prompt-set.json`;
source/runtime hashes, reviewed source rectangles and alpha measurements are
in the adjacent `provenance.json`. `scripts/prepare-bend-repairs-v68.py` records
nearest-neighbour normalization and padding of the generated output. It does
not paint or modify any old raster.

## Validation

- 21 targeted tests passed: the new complete-bend tests plus existing source
  crop, world thought, failure, card selection and train-art checks.
- Tests retain the original source hashes, verify the six aliases, RGBA canvas
  dimensions, transparent margins and measured body/head bounds, and place a
  non-overlapping thought bubble beside each corrected crouch.
- TypeScript and source-diff checks passed.
- All 32 thought/crop/bend tests passed after the replacement. Active unique
  sprite URLs are now 897: the former 900 URLs minus six cropped action files
  plus three shared complete-pose files. Coverage still checks every actual
  manifest entry and explicitly checks all six retired and three replacement
  URLs; metadata for older saved URLs remains available.

Existing U06–U10 eating hand images intentionally reuse each source for both
frame keys. They retain their approved art; no new animation or pose change was
introduced during this defect repair.
