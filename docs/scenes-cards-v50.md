# V5.0 loading environments and report skins

Six genuine raster assets were created with the built-in image generator. The
prompt set and initial generated-image capture paths are retained in
`public/assets/v50/scenes-cards/sources/prompts.json`; every selected PNG master
is copied beside that file. This is new artwork referenced from the established
bright campus pixel palette, not a resized game screenshot or painted SVG.

## Loading environments

- **Day:** bright open campus window and preparation desk, with a rolled map and
  transport tickets, a blank cream planning board and clear lower-right surface.
- **Rain:** sheltered mint-glass transit/campus nook, wet tram rails, campus trees,
  umbrella and rain boots. It has a different spatial composition from the desk.
- **Sunset:** an open library terrace, arched reading-room windows, warm peach sky
  and stone floor, with a blank exhibition board for the game title.

All three have a shared clear live-title region and a clear lower-right placement
for an enlarged packing student. The normalizer's `layout.json` records title,
progress, packer, rain and leaf-animation coordinates. Actual rain/wind motion
belongs to the application; these files provide the illustrated environments.

## Report skins

- **Journal:** physical stitched green-bound campus scrapbook, cream grid paper,
  ribbon, campus postage and pressed-leaf decorations.
- **Ticket:** a collectible perforated transit ticket with edge punches, a mint
  detachable stub, subtle security pattern and a small illustrated train.
- **Student:** cream identity card inside a clear mint badge holder, lanyard clips,
  an empty portrait frame and a quiet campus skyline along the bottom edge.

All names, labels, results, stars and buttons remain live HTML; the artwork has no
baked UI words or statistics. Use theme-specific portrait coordinates from
`layout.json`. These backgrounds are deliberately light for dark teal text and
are intended to replace the previous dark blue rectangular report treatment.

## Processing / verification

Run `python scripts/prepare_scenes_cards_v50.py` to reproduce the six1280×720 WebP
runtime files, manifest, source SHA256 ledger and contact proof from retained
masters. Processing only normalizes the complete master frame; it never paints
over or procedurally substitutes the image. All selected masters and all six
runtime results were inspected visually for composition, clean data zones,
distinct scenery, palette and text placement compatibility.
