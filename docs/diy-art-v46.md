# V4.6 DIY student art

12 December2026, Asia/Hong_Kong.

## Renderer contract

`src/avatar-renderer.ts` is a deterministic composable pixel rig, rendered with native Canvas2D at a96×144 body or192×160 seated working resolution and enlarged with smoothing disabled. It creates complete transparent character frames, not independent food stickers or filtered copies of the four approved students. The established Matthew/Chloe/Ethan/Iris artwork is unchanged.

Exports:

- `DiyAppearance`: gender male/female; hair0–5; top0–3; bottom0–3; onepiece null or0–3; eyes0–3; glasses0–3; hat0–3; bag0–3.
- `renderDiySprite(appearance, pose, frame=0): HTMLCanvasElement`.
- `loadDiyArt(): Promise<void>`: preloads the two local neutral scene images. It resolves even if an image fails; the complete scene renderer then has a simple local painted fallback.
- `renderDiyRoom(appearance, 'sleep'|'reach'|'wake', frame=0)`: complete1280×720 scene.
- `renderDiyTrain(appearance, frame=0)`: complete1280×720 crowded train with custom student seated on the empty bench.
- `clearDiyRenderCache()`: releases intermediate canvas references before rebuilding a saved student. Each internal cache is bounded.

| Poses | Canvas | Anchor/use |
| --- | --- | --- |
| front, idle_right, idle_left, back, run0/run1/run2/run3, jump, stumble, victory |192×288| Bottom centre, transparent outside the actor |
| top_left0/1, top_right0/1, top_up0/1, top_down0/1 |192×288| Bottom centre; side/up/front head and bag direction follow movement |
| portrait |192×192| Centre; eye colour and clear-lens glasses remain visible; hats fit inside canvas |
| class_idle, class_notes, class_water, class_thinking, class_laptop, class_book, class_bend, class_called, class_sleep |384×320| Bottom centre, complete seated pose including hands and prop |
| class_eat_burger, class_eat_fries, class_eat_cola, frame0/1 |384×320| Whole pose switches hold/consume position; bottle drawn only by class_water |
| class_tired, class_hungry |384×320| Half-closed eyes/under-eye shading or hungry expression |
| packing0/1/2 |384×320| Book held, lowered into selected bag, then bag closed |

Four tops are cream tee, teal varsity jacket with contrasting sleeves, brick button-up and lavender hooded sweatshirt. Bottoms are navy jeans, tan trousers, grey cargo trousers and a denim skirt for female / dark shorts for male. Onepieces use four different palettes and detail treatments: male denim/navy overalls and tan/olive full-coveralls; female cream dress, teal buttoned dress, brick pinafore and a wide lavender dotted dress with a bow. Eye colours are brown/blue/hazel/green. Frames include seam, cuff, pocket, zipper/buckle, shoe-sole, hair-strand and iris highlights. Arm and leg joints change with action; sleep is closed-eye and table-resting; food is gripped in the hand rather than pasted in front of a water bottle.

The12 hairstyles correspond to the agreed catalogue indices. Each combines its own silhouette and palette: male brown sidepart, black crop, chestnut waves, ash-blond curtains, navy long part and silver curls; female black bob, brown long waves, ash-highlight waves, auburn ponytail, blue pixie and silver braids. Headgear is none/cap/beanie/bucket, glasses none/round/square/sunglasses, bags navy/wine/yellow/charcoal.

## Complete scenes and anchors

The original integrated bedroom/train artworks include a fixed approved student, so they are not reused unchanged for a DIY student. Two new neutral counterparts were generated with the built-in image tool using the retained existing scene as an edit reference. Their originals are preserved; `scripts/prepare_diy_art_v46.py` only converts toRGB, normalizes1280×720 with nearest-neighbour sampling and writes local WebP files. It records SHA256 provenance in the manifest. No external image or avatar service is requested at runtime.

Bedroom: the custom head, shoulder and bent forearm are rendered directly onto the empty pillow. A masked redraw of the exact generated duvet pixels naturally occludes the torso along the blanket edge. It is one complete texture. Sleeping frames have a1.5px breathing offset; reach uses a bent elbow rather than an elongated arm. The table occupies y611–720 and remains free for the existing y661 alarm game. The player lies in the left portion around x235–440, y405–565; the existing right-side opening controls remain unobstructed. The bed removes glasses/headgear during sleep; awake state restores selected eyewear.

Train: a single empty bench seat at x430 is reserved in a dense surrounding crowd. The custom student's seated frame is composited at bottom centre(430,635), display244×450, with a train-only0.82 head scale and higher seated waist, into the full train canvas. The body covers the seat cushion and legs descend to the floor. A slight one-step breathing offset is available through frame0/1. Existing gate and station-arrival scene images are neutral, so no additional replacements were required for them.

## Exact generated scene prompts

Built-in edit mode, no CLI/API key. Input references were viewed before the edit. Both outputs were inspected.

### room-neutral

Reference: `public/assets/v2/v2-bedroom-F02-0.webp`.

> Use case: precise-object-edit. Asset type: pixel game bedroom background for a modular customizable student. Edit the attached bedroom reference. Preserve the exact cozy bright pixel style, camera, furniture, foreground wooden desk, bed geometry, cream duvet, books, plants and sunny turquoise window. Remove ONLY the sleeping student and yellow backpack; replace their entire occupied area with a clean empty cream pillow and gently folded cream bed sheets, keeping the bed entirely plausible. The pillow must be empty at lower left, centered around x250 y480 on a1280x720 canvas, no face/head/body/arm/shirt anywhere. The duvet extends from x400 across to x970. Keep foreground desktop across bottom y610–720 so a movable alarm can later be rendered there. Neutral warm daylight, high pixel illustration craftsmanship matching reference. No text, no UI, no alarm clock, no extra people. Landscape16:9.

### train-neutral

Reference: `public/assets/v2/v2-train-M01.webp`.

> Use case: precise-object-edit. Asset type: crowded bright Hong Kong metro pixel game background with one intentionally vacant seat for a modular player avatar. Edit the supplied train scene, preserving camera/perspective, entire carriage geometry, windows, straps, poles and all surrounding crowd. Remove ONLY the seated brown-haired young man in the green-and-cream varsity jacket near left-center and his navy backpack from between his feet. Replace his occupied region with an empty turquoise bench seat and floor, keeping every other commuter and their clothes unchanged. Reserve the single empty seat centered around x445 in1280x720coordinates, seat cushion y485, floor foot position y655. It must be large enough to insert one seated student, with clear area for head from y240. Do not add a replacement student to the empty seat. Bright sky and teal windows, detailed polished pixel art, no text, no UI. Landscape16:9.

## Inspection and reproduction

Generated backgrounds were visually inspected for a genuinely vacant pillow and bench, preserved crowds, bright scene style and usable coordinates. The renderer passes an isolated strict TypeScript check. A real Chrome contact-sheet inspection caught an overhanging fringe and a low train seat position; both were corrected, and the lying head was rotated to match the pillow. Full-project/game-flow validation remains root's responsibility. A development-only `/assets/v46/diy-art/proof.html` contact sheet imports the real renderer and shows the12 hairstyles,8 onepiece looks, action/food/packing poses, and complete scenes when served by Vite. This proof is an inspection aid and is not a gameplay route.

Normalize the included masters without an image service:

```
python scripts/prepare_diy_art_v46.py
```

Only generated scene masters and mechanical exports are raster assets. The avatar itself remains an editable native pixel rig so every saved wardrobe combination can consistently animate without generating thousands of incompatible sheets. Existing fixed-character sprite assets remain untouched.
