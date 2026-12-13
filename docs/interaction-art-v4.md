# V4 interaction art

Nine new generated sprites support the captured alarm, three-food breakfast task,
and five-item hidden-order stair puzzle. Approved character and background art is
unchanged. Sources were generated using the built-in image-generation tool from
the existing `prop-P01-1.png` clock palette/style reference; the alarm additionally
uses `v2/alarm-hand.png` as the hand reference. The images are new artwork rather
than copied fragments of the existing confirmation sheets.

## Runtime assets

Local manifest: `public/assets/v4/interaction/manifest.json`. Entries use the
existing `RuntimeAsset` fields and include precise source crops and placement.

| Key | Runtime PNG | Canvas | Foot baseline |
| --- | --- | --- | --- |
| `v4-alarm-grip` | `alarm-grip.png` | 320 × 300 | 288 |
| `v4-food-burger` | `food-burger.png` | 192 × 192 | 180 |
| `v4-food-fries` | `food-fries.png` | 192 × 192 | 180 |
| `v4-food-cola` | `food-cola.png` | 192 × 192 | 180 |
| `v4-item-student-card` | `item-student-card.png` | 192 × 192 | 180 |
| `v4-item-travel-card` | `item-travel-card.png` | 192 × 192 | 180 |
| `v4-item-umbrella` | `item-umbrella.png` | 192 × 192 | 180 |
| `v4-item-laptop` | `item-laptop.png` | 192 × 192 | 180 |
| `v4-item-noodles` | `item-noodles.png` | 192 × 192 | 180 |

URLs start with `/assets/v4/interaction/`. Each canvas has real alpha. The art is
bottom-aligned with 12 pixels below its baseline; use the manifest baseline when
placing it on a scene plane. UI cards can center the visible `contentPlacement`
bounds instead. The captured clock's combined hand/clock visible content is
237 × 276 at (41, 12) within its 320 × 300 canvas. The short wrist points upward;
wiggle the complete sprite and transition to the existing free alarm on escape.

The white/navy ID has a tiny portrait. The travel card is teal with a geometric
wave and amber corner, without a portrait. They are intentionally separate
objects, consistent with the game's student-card and transit-card distinction.
The breakfast has recognizable fast-food colors without official logos.

## Reproducible export

Run `python scripts/prepare_interaction_v4.py` using Pillow. The script:

1. Reads untouched generated masters under `sources/`.
2. Uses individually inspected isolation cells, then trims each actual alpha
   silhouette. Alpha > 24 locates content bounds so near-transparent export noise
   cannot enlarge a sprite; original per-pixel alpha remains inside each crop.
3. Resizes with nearest-neighbor interpolation into the documented canvas and
   baseline. No art is drawn or repainted in Python.
4. Writes sprite PNGs, a local manifest, and a review-only contact sheet.

Preserved masters and exact generation prompts:

- `sources/alarm-grip-master.png` — 1312 × 1199.
- `sources/breakfast-master.png` — 2172 × 724; three isolated objects.
- `sources/student-life-master.png` — 2172 × 724; five isolated objects.
- `sources/generation.json` — full prompts, reference paths, tool and original
  generated filenames.

## Checks performed

- Executed the export script successfully for all nine entries.
- Verified exact canvas sizes, transparent alpha extrema (0 and 255), content
  inside canvases and all bottom bounds at or above the specified baseline.
- Opened `review-contact.webp` and inspected every final sprite. No items are
  cut off or merged. The grip has a natural curled hand and short wrist, with the
  clock face visible. Every prop remains recognizable at runtime resolution.

Only asset-level validation belongs to this bounded task. Gameplay timing,
scene integration and browser testing are handled by the main implementation.
