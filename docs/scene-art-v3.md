# V3 arrival scenes and running obstacles

Prepared 12 December 2026 using the built-in `image_gen` tool. This is new project artwork; Python processing is limited to mechanical crop, nearest-neighbor normalization, alpha-preserving placement, and encoding. The earlier backgrounds are retained unchanged.

## Arrival plates

Load the JSON array `public/assets/v3/scenes/manifest.json` alongside the other runtime image manifests.

| Runtime key | File | Dimensions | In-scene text |
| --- | --- | --- | --- |
| `v3-arrival-hku` | `/assets/v3/scenes/arrival-hku.webp` | 1280 × 720 | 香港大學 / HKU |
| `v3-arrival-admiralty` | `/assets/v3/scenes/arrival-admiralty.webp` | 1280 × 720 | 金鐘 / Admiralty |

The names are generated as raised white characters on the actual tiled wall, with scene lighting/shadows. They are not separate solid-color rectangles or DOM/Canvas words. Manual review confirmed traditional **學** and **鐘**, and the English spellings. The complete scene includes an open train at the left, a readable middle-left station name, and an exit corridor at right. A clear foreground floor occupies approximately the bottom quarter for the player. Do not paint another station-name rectangle over these images.

The station plates are bright game interpretations rather than claims of a surveyed real station interior. Their small fictional route-map details are illustrative.

Original generated PNGs are preserved in `public/assets/v3/scenes/sources/arrival-*-master.png`. The exact prompts for both stations and the prop atlas are in `public/assets/v3/scenes/sources/prompts.json`. Each station was generated independently with the old corresponding B06 image supplied as a style-only reference, then reviewed. Export uses a near-full 16:9 fit, not a sign crop.

## Transparent running obstacles

Load `public/assets/v3/props/manifest.json` alongside the runtime manifests.

| Runtime key | Subject |
| --- | --- |
| `v3-obstacle-fries` | Red fries carton and golden fries |
| `v3-obstacle-coffee` | Tipped white takeaway cup, coffee spill, green circle |
| `v3-obstacle-dog` | Small friendly tan-and-white corgi facing left |
| `v3-obstacle-cone` | Orange/cream traffic cone |
| `v3-obstacle-bag` | Tan paper lunch bag with green leaf motif |

All five files are RGBA PNGs, 192 × 184 with a shared feet/contact baseline at y=176. Their full source alpha is preserved. Content is fitted within 176 × 168, with aspect ratio retained and bottom alignment. Match visible/collision footprints to the `contentPlacement` metadata instead of treating transparent padding as solid.

The fries/coffee use familiar fast-food visual cues, with no exact official wordmark or Starbucks siren. They are newly generated game illustrations, not downloaded official product photos. The dog is friendly; jumping past it is the intended visual behavior.

The source atlas remains in `public/assets/v3/props/sources/obstacles-master.png`. Its alpha separated the five objects at actual x intervals 68–338, 399–779, 866–1278, 1363–1698, 1791–2132 in the 2172 × 724 source. Crops follow these real object extents, not blind equal columns. Alpha >16 identifies the crop boundary only; it is not used to replace the exported alpha. `sourceCrop` and `contentPlacement` are recorded per file.

`public/assets/v3/props/contact-sheet.png` is a light-background QA contact sheet, not a runtime image asset.

## Successful help outcome

`v3-grandmother-helped` is `/assets/v3/props/grandmother-helped.png`, included in the props manifest. It is 240 × 320 with baseline 312, matching v2 encounter frames. Grandmother is safely standing, holding her walking stick with a relieved smile; a college student beside her supports her elbow. Her gray bun, glasses, purple jacket, floral blouse, dark trousers and burgundy bag preserve the earlier identity. The full bodies, shoes and stick tip remain intact. Source PNG and the exact image-generation prompt are under `props/sources/grandmother-helped-master.png` and `props/sources/success-prompts.json`. The original fallen pose is untouched.

## Rebuild and validation

From the repository root:

```sh
python scripts/prepare_scene_v3.py
```

Requires Pillow. Runtime play/build does not require Python. Validated all eight exported image paths and declared dimensions, six true alpha channels with extrema 0 and 255, and visual crops/foot baselines. Reviewed both generated station images for exact traditional names and the normalized obstacle contact sheet. Integration and game physics validation are performed by the main game implementation.
