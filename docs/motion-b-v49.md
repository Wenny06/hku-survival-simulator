# V4.9 generated motion assets — U06–U10

Runtime manifest: `public/assets/v49/motion-b/manifest.json`.

This pack contains 45 new transparent raster sprites for Sienna (U06), Rowan (U07), Aria (U08), Hugo (U09) and Luna (U10). Each character has six successive right-facing run phases, a peace-sign victory pose, a bag-hug victory pose and one startled standing/called-on pose. The approved names, clothing, hairstyle, glasses, hats, bags and palette are retained.

## Creation and provenance

The built-in image-generation tool was used with the approved V4.7 front sprite for identity/style reference. It produced one eight-pose atlas per student plus one five-student standing/startled atlas. A focused five-student hug correction sheet removes duplicated hip bags from three emotes; every final hug has exactly one bag held against the chest. Exact prompts are retained in `public/assets/v49/motion-b/sources/prompts.json`; masters are `sources/U06-master.png` through `U10-master.png` , `sources/called-master.png`, and `sources/hug-corrected-master.png`. The focused correction prompt is retained as `sources/hug-correction-prompt.txt`. No external image service, CLI fallback, avatar rig or procedural body drawing was used.

`crop-metadata.json` records actual inspected foreground-component bounds, atlas hashes, common pixel scale and flight registration. `docs/motion-b-v49.csv` maps every runtime key to its source and hash. Master files contain genuine alpha; faint low-alpha generation gutter noise is excluded while the subject contour is retained. Near-opaque interior alpha is normalized to 255.

## Preparation

Run `python scripts/prepare_motion_b_v49.py` from the repository. It is offline and deterministic, using Pillow, NumPy and SciPy already available in the development environment.

Segmentation follows connected subject alpha; row membership and horizontal order are checked after segmentation, rather than blindly splitting a nominal grid. Each student’s running/peace atlas uses ONE scale so changing leg extension cannot independently stretch the head or torso. Contact frames use foot baseline 282 in a 192×288 canvas. Flight frame vertical offsets register the head to the contact-frame median, preserving the natural gap below the feet when knees tuck. No nonuniform scaling is applied. The corrected hug and separate startled sheets are normalized independently to the matching standing-body height.

All six run sprites per identity have distinct image hashes and genuinely different painted poses. Peace/hug/called are separate painted poses. This is a six-frame stylized run cycle, not a claim of full hand-animated in-between coverage or a reconstructed anatomical skeleton.

## Inspection and checks

- Every sprite is 192×288 RGBA with alpha extrema 0 and 255.
- The 30 run sprites use true generated phase changes, not mirrored or shifted duplicates of two old poses.
- Source/crop records identify every sprite; originals remain untouched.
- `public/assets/v49/motion-b/contact-proof.webp` was visually inspected for outfit continuity, right-facing motion, complete hats/hair/feet/bags, clean alpha, and readable emotes.
- The images preserve the approved refined bright pixel style. Minor illustrated hair/cloth movement and natural head bob remain across the stylized poses; runtime timing/interpolation is handled by the main game.

No core code, existing assets, runtime registries, dependencies or publication settings were modified by this bounded asset task.
