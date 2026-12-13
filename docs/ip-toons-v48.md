# Who Am I additions — v4.8

14 new source-backed character pairs: Dobby, Olaf, Chiikawa, Hachiware, Usagi,
Peppa Pig, Doraemon, Patrick Star, SpongeBob, Monkey D. Luffy, Harry Potter,
Elsa, Totoro and Mario. Existing v3 and v4 cards are untouched.

Runtime manifest: `public/assets/v48/ip-toons/manifest.json`.
Each entry provides `id`, bilingual `names` and `category`, `silhouetteUrl`,
`revealUrl`, retained source path/URL/hash, source dimensions and precise crop.
`docs/ip-toons-v48.json` duplicates the full ledger and the CSV is a flat index.

All cards are **320×400 RGBA**, with complete subjects contained in **272×334**
and the feet/base anchored at **y366**. No character labels are baked into the
runtime images. The silhouette has **exactly the same alpha** as its reveal;
only RGB is replaced with black. Both images have actual transparent backgrounds.
The contact proof shows every pair side by side on a pale mint inspection surface.

Five originals are from the official Chiikawa, Peppa Pig and ONE PIECE publishers.
Nine originals are public third-party cutouts, with their exact source pages
recorded. These are downloaded artwork, not generated replacement drawings.
The sources retain their owners' copyright; no redistribution license was
independently verified. Nothing is downloaded at game runtime.

Mechanical processing is reproducible with Python 3, Pillow, NumPy and SciPy:

```sh
python scripts/prepare_ip_toons_v48.py
```

Publisher labels on the Chiikawa trio are removed with explicit source regions.
Peppa Pig's surrounding white splash and Luffy's white source backdrop are
removed only where connected to the outside, preserving enclosed white details.
Detached source decorations such as Doraemon's musical notes are excluded using
the main character component. Original retained source bytes are not edited.

Validation checks exact pair alpha equality, visible foreground coverage, bounds,
canvas size and all file paths. All 14 pairs were visually inspected in the proof.
