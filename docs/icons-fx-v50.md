# V5.0 illustrated shop, minigame and ability assets

Created with the built-in image generator from four project-specific prompts. The visual direction is bright, carefully shaded pixel art, cream highlights, teal contours, amber and lavender accents. No emoji, symbol fonts, baked labels or words are used in runtime sprites.

## Runtime inventory

All URLs and exact crop/source data are in `public/assets/v50/icons-fx/manifest.json` and `docs/icons-fx-v50.json` / `.csv`.

| Keys | Contents | Runtime size |
| --- | --- | --- |
| `v50-icon-shield`, `laser`, `slow`, `pulse`, `aegis`, `supernova` | Protective glass/star shield; golden prism shockwave; mint hourglass; paper shredder vortex; pearl guardian wings; violet supernova |160×160 RGBA|
| `v50-icon-victory-classic`, `peace`, `hug`, `confetti` | Graduation trophy; knitted-sleeve peace gesture; hugged schoolbag; star confetti popper |160×160 RGBA|
| `v50-icon-report-journal`, `ticket`, `student` | Illustrated journal; perforated transit ticket; student ID/lanyard |160×160 RGBA|
| `v50-icon-loading-day`, `rain`, `sunset` | Campus desk; rainy window nook; sunset library |160×160 RGBA|
| `v50-rps-rock`, `paper`, `scissors` | Friendly actual object illustrations, not disembodied hands or emoji |160×160 RGBA|
| `v50-match-0`…`5` | Red textbook, teal coffee, green leaf, gold star, purple backpack, amber pencil |128×128 RGBA|
| `v50-fx-shield`, `laser`, `slow`, `pulse`, `aegis`, `supernova` | Open shield halo; rising golden beam and shockwave; clock halo; orbiting paper; open guardian wings; open nova ring |512×512 RGBA|

There are **31** runtime PNGs. The VFX are intended as motifs/layers for runtime movement, scale, particles and fades; they are not a pre-rendered animation strip. Their transparent centers preserve the player silhouette. In particular `fx-laser` includes a real upright beam and elliptical ground wave; `fx-aegis` contains spreading wings; `fx-pulse` uses actual orbiting paper fragments.

## Processing and verification

Run `python scripts/prepare_icons_fx_v50.py` with Pillow, NumPy and SciPy. Existing `sources/*-master.png` files make processing independent of the generating tool. `sources/prompts.json` retains the complete four generation prompts and the original RGBA masters remain unchanged.

Regions identify each generated object; final trims follow actual subject alpha within those regions rather than blindly preserving grid gutters. Almost invisible alpha≤8 noise is cleared. Small neighbour fragments visibly truncated at a cell boundary are excluded and their exact rectangles are recorded in `removedTruncatedNeighbourComponents`. Near-opaque icon interiors are normalized to255; VFX glow alpha is otherwise retained. Uniform nearest-neighbour scaling centers the resulting contours on padded square canvases.

All31 runtime images were checked for their declared dimensions and true alpha. Icon opaque/transparent extrema are0/255. The contact proof was visually inspected after crop cleanup: `public/assets/v50/icons-fx/proofs/contact.webp`. The sources and proof are authoring files and can be omitted from deployment without omitting registered runtime PNGs.
