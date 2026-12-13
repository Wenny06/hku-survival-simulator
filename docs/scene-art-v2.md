# Integrated scene art V2

Twelve runtime plates were prepared from newly generated cohesive pixel illustrations using the built-in `image_gen` tool. Each plate includes the selected student in the scene. Do not paste an additional student sprite, bed, pillow, or sleeper over these plates.

## Runtime files

`public/assets/v2/scenes-manifest.json` is a separate array and is intentionally independent of the global asset manifest. It contains eight `v2-bedroom-{ID}-{frame}` keys (M01, F01, M02, F02; frames 0 and 1), and four `v2-train-{ID}` keys. Every runtime WebP is 1280 × 720.

Bedroom frame 0 is asleep; frame 1 is a small sleepy turn with an integrated arm beginning a reach. Each room has one bed, one pillow, one duvet, and an empty foreground tabletop. Train scenes include the selected student seated naturally among a dense rush-hour crowd, with both feet on the floor. Character hair, glasses, outfits and bags follow the approved identities.

## Interaction anchors

Coordinates are in the final 1280 × 720 plate, with bounds written `[left, top, right, bottom]`. `scene-geometry.json` and each manifest entry provide bed bounds, table height, wrist, shoulder, elbow, palm and fingertip points. These points are estimates reviewed against the final images, intended for interaction placement rather than collision masks. `rightHandOrigin` is the visible wrist at the end of the sleeve; connect any extra reach animation to that wrist and account for the existing painted hand.

| Student | Frame 0 wrist | Frame 1 wrist | Table top y | Train face center | Train seat center |
| --- | --- | --- | --- | --- | --- |
| M01 | 418, 493 | 415, 506 | 604 | 450, 302 | 437, 466 |
| F01 | 482, 528 | 465, 554 | 608 | 461, 276 | 457, 489 |
| M02 | 470, 399 | 455, 481 | 571 | 454, 277 | 491, 478 |
| F02 | 479, 545 | 499, 551 | 612 | 439, 302 | 472, 489 |

An alarm center near y=655 with x restricted to 175…850 remains on the table in every room. Keep train scenes as full integrated plates: `heroFace`, `heroSeat`, `heroBounds` and `heroFeet` describe the existing hero, not an insertion position for another actor.

## Generation and provenance

`public/assets/v2/sources/` preserves all nine original generated PNGs, including the first M02 bedroom attempt and its correction, plus `bedroom-prompts.json`, `train-prompts.json`, `bedroom-M02-layout-correction.txt`, and `generation-records.json`. The record includes the original generated image paths and selected-source status. The workspace reset removed original generated files; their exact PNG bytes were recovered from preserved image-generation results into this checkout. No regeneration was used for recovery.

The four bedroom calls requested two equal 16:9 views stacked on an 8:9 sheet. M01, F01 and F02 returned 1182 × 1330 sheets and split directly at y=665. M02 returned a taller 965 × 1629 sheet even after the correction. Its final two wide plates use the lower 543-pixel portion of each panel, preserving the whole student, mattress, bed frame and tabletop without stretching anatomy. The M02 crops are `[0,271,965,814]` and `[0,1086,965,1629]`. Uncropped sources remain available.

`scripts/prepare_v2_scene_art.py` reproduces the twelve WebPs and separate manifest from the preserved source PNGs. Processing is strictly mechanical splitting, 16:9 cropping, nearest-neighbor scaling and WebP encoding; it never composites an actor or furniture onto a background. Train sources are 1672 × 941 and receive only the near-full 16:9 crop and scaling.

## Validation

Reviewed all eight bedroom frames and all four train plates after conversion. Confirmed cohesive lighting/perspective, recognizable selected students, single-bed integration, clear tabletop, natural seated train posture, feet on floor, and complete character/crowd scenes. Structural checks confirm all twelve manifest URLs resolve to 1280 × 720 WebPs and all have interaction anchors and original source crops.
