# V5.3 original campus NPCs

Two original, generated pixel-art characters extend the existing campus encounter pool:

- `v53-event-janitor`: friendly older janitor with grey cap, teal work shirt, dark work trousers, rubber boots, mop, yellow bucket and plain wet-floor cone. The cleaning tools identify the incident without baked-in lettering.
- `v53-event-lost-kitten`: friendly campus security guard in a light blue and navy uniform, safely holding a ginger kitten with a teal collar. This is a new guardian NPC asking the player to help locate the kitten’s owner.

The built-in image-generation tool generated each character separately with `transparent_background: true`. Existing assignment and vendor sprites were style references, rather than edit targets. The new designs are not recolors or recombined body parts. Full prompts are retained in `public/assets/v53/npcs/sources/prompts.json`, alongside both original RGBA masters. There is no scenery, UI, text, speech balloon, ground slab or watermark in either runtime asset.

`scripts/prepare_npcs_v53.py` removes only generated fringe pixels with alpha≤8, crops actual alpha bounds, nearest-neighbour downsamples and centers the complete character group on a 256×384 RGBA canvas. Both groups end at baseline378. No face, body, clothing or prop is redrawn by the normalizer. Manifests and CSV/JSON ledgers retain original/runtime SHA-256, source crop, anchor and scale. Only190,166 bytes of runtime PNGs are added; generated masters and the contact proof remain reproducible source artifacts and may be excluded from deployment.

Both normalized characters were visually inspected, including the janitor’s complete shoes/mop/cone and the guard’s intact kitten/tail. `tests/npcs-v53.test.ts` checks exact keys, separate source/runtime hashes, RGBA transparency, dimensions, clear canvas edges, complete anchored silhouettes and preserved generated masters. Result:1/1 passed.
