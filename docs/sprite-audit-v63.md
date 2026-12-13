# Sprite repairs V6.3

The sleeping Hugo screenshot contained a piece of the neighbouring sprite at
the right edge. The same framing mistake appeared in other casts and poses.
The audit scanned alpha components for all 900 active student sprite URLs,
visually reviewed all fourteen students' classroom poses, all 168 current run
frames, and all victory/peace/hug poses. Small disconnected symbols were
reviewed individually: sleep Zs, food, hats, wings and emotion marks remain.

65 affected source URLs now have explicit **render-only** source clips. The
original raster bytes, source canvas dimensions and canvas origins are kept.
`sprite-crop-evidence-v63.json` records every rectangle, original SHA256,
retained silhouette bounds and removed opaque-pixel count. The preparation
script asserts that the largest connected character component remains whole.

The casts U06–U10 had a separate issue: their `class_bend` files were identical
to their sleeping images. Five identity-preserving awake pencil-reach sprites
were generated for Sienna, Rowan, Aria, Hugo and Luna. Only these five manifest
actions point to the new versioned PNGs. Sleeping art and every other action
retain their original URLs. The new art has complete bodies and shoes, retains
its character's clothing/accessories, and uses transparent 384×320 canvases
with eight pixels of bottom clearance. Generated-master hashes and normalized
runtime hashes are recorded in `public/assets/v63/poses/provenance.json`.

## Generation mode, final paths and prompt set

Mode: **built-in image_gen**, one transparent-background call per character.
Each call used the character's existing `public/assets/v47/cast-b/U0X-front.png`
as its identity reference, plus
`public/assets/v47/cast-a/char-U05-class_bend.png` as its action/style reference.
The generated images were inspected, then normalized with nearest-neighbour
resampling and transparent canvas padding. Final workspace root:
`/workspace/scratch/f0d0931a00af/hku-revision/.sites-checkout/.sites-checkout`.

| Character | Final project asset path |
| --- | --- |
| U06 Sienna | `public/assets/v63/poses/U06-class_bend.png` |
| U07 Rowan | `public/assets/v63/poses/U07-class_bend.png` |
| U08 Aria | `public/assets/v63/poses/U08-class_bend.png` |
| U09 Hugo | `public/assets/v63/poses/U09-class_bend.png` |
| U10 Luna | `public/assets/v63/poses/U10-class_bend.png` |

The final prompt set used this shared specification, substituting the subject
description from the following table for each call:

```text
Use case: identity-preserve.
Asset type: a corrected transparent PNG character sprite for a bright
pixel-art campus game.
Input images: Image 1 is the exact character identity/outfit reference.
Image 2 is ONLY the crouching/bending action and pixel-rendering reference;
do not copy its cat ears or clothing.
Primary request: Draw ONE [subject], in the same chibi proportions, crisp
chunky pixel outline and shading. The character is awake, leaning/crouching
beside their seat to pick up one yellow pencil on the floor. Their right hand
reaches down and their left arm rests on a bent knee. Both eyes are open.
Keep coherent limbs and full shoes. Preserve the character's face, hair,
glasses/hat, accessories and outfit.
Composition: Three-quarter right-facing as Image 2, centered horizontal
composition for a 384×320 sprite, generous transparent margin.
Background: True transparent background.
Avoid: Desk, chair, classroom, floor plane, text, Z letters, sleeping,
duplicates, neighbouring fragments, extra props, watermark and blur.
```

| Call | Subject substitution and identity constraints |
| --- | --- |
| U06 | Sienna: chestnut wavy bob, hoop earrings, cream sleeveless top, denim overalls, mustard crossbody bag and white sneakers. |
| U07 | Rowan: blond wavy hair, blue eyes, pale blue-and-white striped shirt with rolled sleeves, tan shorts, navy crossbody bag and white sneakers. |
| U08 | Aria: short silver-lavender bob, purple bomber jacket, dark top, navy jeans, black belt, purple crossbody bag and white sneakers. |
| U09 | Hugo: wavy brown hair, round black glasses, navy suit and waistcoat, cream shirt, burgundy tie, brown messenger bag and brown shoes. |
| U10 | Luna: long purple-black hair, navy moon-and-star witch hat and capelet with gold trim, white blouse, lavender skirt, dark tights, brown boots and navy magic bag. |

## Renderer contract

`spriteClipForKey(key)` and `spriteClipForURL(url)` return source-pixel
rectangles or null. Phaser uses `setCrop`, retaining the original image origin.
Canvas draws the clipped pixels at `clip.x * displayedWidth / sourceWidth`
and `clip.y * displayedHeight / sourceHeight`, with proportionally scaled
dimensions. DOM images clip within their actual object-fit image rectangle.
Clipping must never resize the retained silhouette to fill its old canvas.

`correctedSpriteBoundsForURL(url, head)` returns retained silhouette/head-band
bounds in original-canvas normalized coordinates. It returns null for unknown
or unaffected art, allowing the existing metadata to remain the fallback.
The same metadata is used for near-head thought placement, so a removed edge
fragment cannot pull the bubble away from the character.

The floor-reaching action uses the floor layout consistently for all fourteen
students. It must not inherit the shorter seated-at-desk rectangle.

## Verification

- Original source SHA256 values remain unchanged for every clipped URL.
- Every explicit clip retains its full connected character, props and limbs.
- Source-key aliases, URL paths and both manifest mirrors agree.
- Corrected metadata stays within the retained source rectangle.
- All five new bend sprites are RGBA, 384×320, distinct from sleeping art,
  transparent at the top/bottom margins and complete after normalization.
- No automatic component removal is applied to unaffected characters.
