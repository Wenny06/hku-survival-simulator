# Classroom eating art v44

Delivered 24 original upper-body eating animation sprites: four approved student identities × burger/fries/cola × hold/consume frames. Built-in imagegen produced four genuinely transparent six-pose sheets from the approved seated idle references. The food and gripping hands were generated together; the result contains no water bottle, pasted food overlay, desk, labels, or backdrop.

Runtime manifest: [`public/assets/v44/eating/manifest.json`](../public/assets/v44/eating/manifest.json). It is a normal RuntimeAsset array, with keys `v44-{M01|F01|M02|F02}-eat-{burger|fries|cola}-{0|1}` and URLs `/assets/v44/eating/{ID}-{food}-{frame}.png`. Frame `0` holds the food before eating; frame `1` bites, eats a fry, or sips through the cup straw.

All 24 runtime PNGs are RGBA **384 × 320**, with a seated bottom baseline at **y=310**. Every sprite has zero-alpha corners and transparent padding on all four canvas edges. The final alpha range is **0–254**, preserving the generator's actual foreground alpha rather than forcing opacity.

| ID | Preserved identity | Uniform scale across six frames | Final transparent pixels per canvas |
| --- | --- | ---: | ---: |
| M01 Matthew | Brown fringe; no glasses; green/cream varsity; navy pack | 0.689735 | 70,910–74,502 |
| F01 Chloe | Long gray-gold highlighted hair; cream cardigan; dark inner; burgundy bag | 0.731235 | 63,579–65,127 |
| M02 Ethan | Short black hair; rectangular glasses; brick-red shirt; crossbody strap | 0.688222 | 70,722–75,075 |
| F02 Iris | Black bob; round glasses; purple hoodie; yellow pack | 0.688073 | 64,819–68,046 |

The burger frames show both hands gripping the wrapper/bun and lifting it to the mouth. Fries use a gripped red carton plus a fry pinched between fingers, then moved to the lips. Cola uses a gripped red lidded takeaway cup, then a straw-to-lips sip. The original facial proportions, hair, glasses, costume colors and bag silhouettes remain recognizable beside the approved originals.

## Sources and exact prompts

- Generated sources are retained unchanged at `public/assets/v44/eating/sources/{ID}-six-poses-generated.png` (1024 × 1536).
- Exact approved reference snapshots are retained at `public/assets/v44/eating/sources/{ID}-approved-class_idle.png`. Each snapshot is byte-identical to `public/assets/characters/char-{ID}-class_idle.png`; the originals were not changed.
- The complete exact imagegen prompt set and input roles are in [`sources/prompts.json`](../public/assets/v44/eating/sources/prompts.json). Mode: built-in imagegen, `transparent_background: true`, one six-pose sheet per character.
- Source/reference/output SHA-256 hashes, detected foreground bounds, per-frame source crops, uniform scales, placements and alpha statistics are in [`normalization.json`](../public/assets/v44/eating/normalization.json).

## Cropping and normalization

[`scripts/prepare_eating_v44.py`](../scripts/prepare_eating_v44.py) reproduces the 24 runtime sprites, manifest, metadata and proofs using Pillow. Run `python scripts/prepare_eating_v44.py` from the project root.

The script finds actual connected alpha components and verifies them against the visually inspected six-pose bounds. It never divides the atlas into guessed equal cells. The sheet has generous transparent gutters; every entire head, hand, carton, burger, cup and straw fits inside its inspected component crop. A source-wide coverage check confirms **zero foreground pixels with alpha >8 lie outside the six crops** for each character.

Only near-invisible alpha haze at values **1–8/255** is cleared. Other foreground RGB/alpha stays intact. Each character uses one shared scale across all six poses, based on the approved source height and median generated torso height; nearest-neighbor resizing preserves pixel clusters. Each result is centered near the original horizontal center and placed with its lowest visible pixel at y=310. No game artwork was drawn or composited programmatically.

## Visual proof and validation

[`proofs/eating-contact.png`](../public/assets/v44/eating/proofs/eating-contact.png) places each approved original beside its six final frames. Individual full-size strips are `proofs/{ID}-original-and-eating.png`. Checkerboards and labels occur only in these review proofs, not in runtime sprites.

Visual inspection covered all four source sheets and all four original-versus-final strips. Automated validation passed for 24 unique keys/URLs, RGBA mode, exact 384 × 320 dimensions, baseline 310, transparent corners, no foreground lost beyond inspected crops, unchanged approved references, and materially different hold/consume frames. Animation pairs differ by 49,481–59,563 pixels, consistent with generated arm/hand/food/mouth movement rather than duplicate frames.

This bounded change writes only `public/assets/v44/eating/`, `scripts/prepare_eating_v44.py`, and this document. Gameplay integration, global manifests, tests, Git operations and publishing are handled separately.
