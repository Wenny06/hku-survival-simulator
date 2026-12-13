# V5.0 Motion A

84 genuine runtime run frames for Matthew, Chloe, Ethan, Iris, Aurora, Celine and Nico. Each identity has12 separately generated right-facing phases at16fps, true-alpha192×288 canvases and baseline282. The character-front PNGs are identity/style references; outfits, hair, glasses, bags and costume details are preserved. Iris retains her long denim skirt after a targeted regeneration.

Built-in image generation produced one4×3 atlas per identity. Prompts and originals are retained in `sources/`. `prepare_motion_a_v50.py` identifies actual connected subjects before row ordering; it never cuts nominal cells blindly. One scale serves the whole cycle. Head registration avoids foot-box horizontal wobble; contact phases touch the virtual ground, airborne phases retain their real knee-lift gap. No frames are mechanical duplicates, mirrored body parts or generated via geometric limb warping.

`motion-metadata.json` and this directory’s CSV/JSON provide source hashes, actual alpha bounds, crops, scale, anchors, and flight lift. `proofs/contact.webp` and animated `proofs/run-preview.webp` are inspection artifacts; they are not runtime textures. Source master proof directories may be omitted from deployment while staying in source.

`render-scale.json` maps each identity to one correction factor. It matches the approved standing alpha-height/texture-width ratio at equivalent192px width to the new cycle contact height. Apply the same factor to both dimensions across all12 frames in Canvas and DOM previews.
