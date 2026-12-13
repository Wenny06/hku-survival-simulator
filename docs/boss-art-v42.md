# Boss coursework sprites — V4.2

12 December 2026, Hong Kong time. Eight original, distinct coursework objects were generated with the built-in image generation tool for the upgraded assignment-rain Boss. Existing characters and scenes were not edited.

| Runtime key | Visual |
| --- | --- |
| `v42-work-assignment` | Cream clipped assignment sheet, blue pen, red correction mark |
| `v42-work-paper` | Lavender research packet with abstract graph and teal bookmark |
| `v42-work-group` | Teal group-project folder with three-person symbol |
| `v42-work-presentation` | Open navy laptop with bold orange/teal bar chart |
| `v42-work-case` | Blue hardcover case-study book and amber bookmark |
| `v42-work-review` | Green clipboard, checkmarks and yellow pencil |
| `v42-work-final` | Thick burgundy final-report binder |
| `v42-work-reading` | Offset teal, blue and coral reading-book stack |

The art uses bright modern pixel clusters and dark navy contours matching the retained game props. There are no logos or baked labels; the linework/graphs are illustrative, not actual academic content. Runtime labels should remain real text.

## Files

- `public/assets/v42/boss/manifest.json`: eight normal RuntimeAsset entries.
- `public/assets/v42/boss/work-*.png`: eight RGBA sprites, each256×256, baseline240.
- `public/assets/v42/boss/contact-proof.webp`: review contact sheet; not a runtime sprite.
- `public/assets/v42/boss/sources/`: both unmodified generated masters and exact generation/framing prompts.
- `scripts/prepare_boss_v42.py`: reproducible mechanical export, requires Pillow, NumPy and SciPy.

## Processing and checks

The first generated sheet placed some sprites close to the outer edges. A targeted built-in edit retained the object designs but inset every object. The second sheet contains disconnected alpha speckles in its outer gutters. Inspected per-object rectangles avoid those gutters, and a largest-foreground connected-component mask removes remaining disconnected speckles. This operation preserves the selected object's original alpha and never composites a fake background or infers alpha from RGB colors. No equal-grid assumption is used for cropping.

Each selected foreground is trimmed, fitted within224×224 using nearest-neighbor resizing, centered on a256×256 transparent canvas and anchored to y240. The manifest records source bounds, cropped bounds, placement, master SHA-256 and processing note.

All eight exports passed size, alpha-extrema, genuine transparent-pixel and baseline checks. Their contact sheet was visually inspected: all eight are complete, distinct and separated, with no outside gutter artifacts carried into runtime. The combined atlas and contact sheet are not game UI or animated spritesheets. Falling rotation, lighting and skill particles should be implemented by the renderer.

Generated source and final outputs are included; no external URL is needed at runtime. No official brand artwork or official recording is claimed.
