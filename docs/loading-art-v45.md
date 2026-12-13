# Loading cover and packing animation V4.5

Delivered one bright campus cover and twelve original packing poses: four approved student identities × three consecutive frames. Built-in imagegen generated the cover and four genuinely transparent three-pose sheets using the approved references. The book, gripping hands, open bag, partially inserted book and final closure are generated together in each pose.

Runtime manifest: [`public/assets/v45/loading/manifest.json`](../public/assets/v45/loading/manifest.json). It is a normal RuntimeAsset array with 13 entries and is independent of the large gameplay asset manifests.

| Runtime key | URL | Dimensions | Purpose |
| --- | --- | --- | --- |
| `v45-loading-cover` | `/assets/v45/loading/cover.webp` | 1280 × 720 | Bright glass campus loading background |
| `v45-pack-{ID}-0` | `/assets/v45/loading/{ID}-pack-0.png` | 384 × 384 RGBA | Hold teal book above an open bag |
| `v45-pack-{ID}-1` | `/assets/v45/loading/{ID}-pack-1.png` | 384 × 384 RGBA | Lower the book halfway into the bag |
| `v45-pack-{ID}-2` | `/assets/v45/loading/{ID}-pack-2.png` | 384 × 384 RGBA | Book is inside; tuck, zip or fasten the bag closed |

`{ID}` is `M01`, `F01`, `M02`, or `F02`. Select one identity per loading session and preload the cover plus that identity's three poses before the full Phaser preloader. Suggested frame timing is **480 / 480 / 780 ms**. All frames share a bottom baseline at **y=365** with transparent canvas padding. The thin beige tabletop is part of each complete generated packing pose.

The cover has a light-blue sky center, cream campus architecture, sea-green glass, an Admiralty-style skylight, Hong Kong mountain ridge/towers, a tiny silver/teal urban train, a small analog clock and books/backpack at the lower-right edge. It contains **no text, title, logo, badge, watermark or loading UI**. Its open center and upper-left/center area are reserved for real HTML title and progress elements. Students are supplied separately as the animated foreground.

| ID | Preserved approved identity and outfit | Bag | Uniform scale across three frames | Transparent pixels per canvas |
| --- | --- | --- | ---: | ---: |
| M01 Matthew | Brown fringe, no glasses, green/cream varsity over white shirt | Navy backpack | 0.605042 | 83,330–89,351 |
| F01 Chloe | Long wavy highlighted brown hair, cream cardigan, brown inner, gold necklace | Burgundy shoulder bag | 0.662983 | 72,893–75,769 |
| M02 Ethan | Short black hair, rectangular glasses, burnt-orange overshirt, black crossbody strap | Dark-gray crossbody bag | 0.612245 | 86,184–88,187 |
| F02 Iris | Black bob and bangs, round glasses, lavender top | Yellow backpack | 0.593081 | 84,923–87,369 |

## Sources and exact prompts

- Generated sources are retained unchanged at `public/assets/v45/loading/sources/{ID}-three-poses-generated.png`, each 1024 × 1536 RGBA, and `sources/cover-generated.png`, 1672 × 941 RGB.
- The complete exact prompt set, input roles, reference paths and transparency requests are retained in [`sources/prompts.json`](../public/assets/v45/loading/sources/prompts.json). Mode: **built-in imagegen**, one call for each of the four sheets plus one cover call; no CLI/API fallback.
- Both approved references for every student are retained as `sources/{ID}-approved-front.png` and `sources/{ID}-approved-class_idle.png`. The architectural references are retained as `sources/approved-bg-B07.webp` and `sources/approved-bg-B13.webp`. These snapshots are byte-identical to the approved files under `public/assets/characters/` and `public/assets/backgrounds/`; the originals were not changed.
- Source/reference/output SHA-256 hashes, connected alpha components, actual crop rectangles, shared character scales, placements, differences and transparency statistics are in [`normalization.json`](../public/assets/v45/loading/normalization.json).

## Mechanical processing

[`scripts/prepare_loading_v45.py`](../scripts/prepare_loading_v45.py) reproduces all runtime assets, the manifest, metadata and visual proofs with Pillow. Run `python scripts/prepare_loading_v45.py` from the project root.

The script finds real connected components in each sheet's alpha channel and checks the inspected three-pose crops. It never guesses equal atlas cells. The crops include each complete head, arm, hand, book, bag, strap and tabletop. M02's final crop also includes an 87-pixel detached bottom-edge tabletop fragment at source y=1533–1534. A source-wide coverage check confirms **zero pixels with alpha >8 lie outside the three retained crops** for every character.

Only near-invisible alpha haze at **1–8/255** is cleared. All other retained source foreground RGB/alpha is preserved during nearest-neighbour scaling. Each student uses one uniform scale across their three poses; only transparent padding is trimmed after resizing, and complete content is centered on the 384 × 384 canvas with its last visible pixel at y=365. No character, prop or game artwork is drawn programmatically. The cover is center-fitted to 1280 × 720 with nearest-neighbour sampling and encoded as WebP quality 92.

## Proof and validation

[`proofs/packing-contact.png`](../public/assets/v45/loading/proofs/packing-contact.png) places both approved originals beside each student's three final poses. Individual full-resolution strips are `proofs/{ID}-original-and-packing.png`. [`proofs/packing-animation.webp`](../public/assets/v45/loading/proofs/packing-animation.webp) animates all four students side by side for review. Checkerboards and labels occur only in review proofs.

Visual inspection covered all original references, all five generated source images and the final contact sheet. Each row visibly progresses from book above bag, to book partly occluded inside bag, to closed bag with book absent and hands moved to the closure. Clothing, face/hair and glasses remain recognizable beside the originals, and each student uses the approved bag color and type.

Automated processing passed 13 unique keys/URLs, exact 1280 × 720 cover size, twelve RGBA 384 × 384 sprites, baseline 365, transparent edges/corners, final alpha range **0–254**, zero foreground outside inspected crops and byte-identical approved references. Every frame pair differs materially: **64,144–78,148 pixels** differ, including arm, hand, book and bag shape changes. Runtime artwork totals **1,796,801 bytes**; the cover is **251,390 bytes**. Choosing one student keeps the initial cover-and-animation image payload between approximately **0.60 and 0.72 MB**. Sources, documentation, metadata and proofs are not needed in the loading prefetch.

This bounded asset task writes only `public/assets/v45/loading/`, `scripts/prepare_loading_v45.py`, and this document. Global manifests, game code, tests, Git and publication are handled separately.
