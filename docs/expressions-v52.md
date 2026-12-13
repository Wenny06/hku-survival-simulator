# V5.2 dialogue expression portraits

42 original transparent dialogue busts cover all14 students, with happy, worried and determined expressions for each identity. These are actual newly generated chest-up images, not full-body sprites enlarged into tiny faces. Approved hair, clothing, hats, glasses, bags and wings were used as identity references.

Two built-in image-generation jobs produced separate21-bust atlases. Complete prompts, original alpha masters and identity reference sheets are retained in `public/assets/v52/expressions/sources/`. No external API or browser voice/image service is required at runtime.

`scripts/prepare_expressions_v52.py` identifies21 actual major alpha-connected components in each master, orders them by real row/column positions, retains nearby detached facial/accessory details, and extracts each subject separately. It does not blindly equal-slice the atlas: several wings/hats extend beyond an equal grid cell. The only removed edge residue is source alpha<=8, whose arbitrary matte RGB is invisible at normal opacity. Remaining real alpha is preserved.

Every portrait is256×320RGBA, with one shared scale per identity across its three expressions and chest baseline310. Generation/normalization source hashes and exact component crop boxes are recorded in the manifest and CSV/JSON ledgers. Each identity has3 genuinely different images. A proof sheet was visually reviewed for all14 identities, all3 expressions, correct glasses, hair/accessories, full hats/wings, no character overlap and retained transparency.

Runtime keys: `v52-portrait-{studentId}-{happy|worried|determined}`. Example: `/assets/v52/expressions/U10-worried.png`. The14 IDs are M01,F01,M02,F02,U01–U10. RuntimePNG bytes:4,551,578. Source masters/proofs belong in source delivery; the existing distribution pruner excludes the unregistered `sources/` and `proofs/` directories.

Reproduction requires Python with Pillow, NumPy and SciPy, then `python scripts/prepare_expressions_v52.py`. It uses only retained local masters and does not regenerate or redesign the students. Game code should display these bottom-anchored busts with `object-fit:contain`; no legs should be inferred or filled in. U01 wings and U10 hat naturally occupy more width, so their face occupies a slightly smaller share of the transparent canvas.
