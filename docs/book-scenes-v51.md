# V5.1 loading environments

Three original raster environments were generated with the built-in image generation tool. They are not screenshots or enlarged old thumbnails. Complete generation prompts and original PNG masters are retained under `public/assets/v51/sources/`.

| Runtime key | Environment | Composition |
| --- | --- | --- |
| `v51-loading-day` | Bright campus study room | Natural oak desk, teal-framed window and campus in morning light |
| `v51-loading-rain` | Inside a glazed transit shelter | Dry oak table and bench, umbrella at far left, rain and a tram outside |
| `v51-loading-sunset` | Inside a golden-hour library | Reading desk, indoor shelves, harbour and campus through the window |

All runtime backgrounds are 1280×720 WebP. They contain no people, journal, large title board, baked UI words or progress text. The actual moving book is rendered separately with CSS3D, and live typography is kept outside its moving leaves. The sunset library is an indoor room, so the shop and loaded product show the same place.

`scripts/prepare_book_scenes_v51.py` performs a single centered 16:9 normalization and WebP encoding, creates the exact runtime manifest, records SHA256 hashes and emits a contact proof. It can be rerun from the retained masters. Product previews should consume the same three registered runtime resources, rather than a separate symbolic icon.

`public/assets/v51/proofs/contact.webp` contains each full environment and a larger view of its empty right desk. Those clear desk regions were visually inspected before integration. No optional paper/cover raster is required: the existing book implementation owns its code-native materials, lighting and page motion.
