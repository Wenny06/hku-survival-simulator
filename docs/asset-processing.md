# Runtime visual assets

`scripts/process_assets.py` prepares the approved `HKU_Visual_Assets_V1` source masters without modifying them. It requires Python 3 and Pillow. Run it with:

```sh
python scripts/process_assets.py --source /path/to/HKU_Visual_Assets_V1
```

The script exports 319 illustrations and an array in `public/assets/manifest.json`. Each record supplies `key`, `url`, `width`, `height`, `sourceId`, and the inspected source rectangle as `[left, top, right, bottom]`. Exceptional processing is described in `note`. Paths start with `/assets/`.

## Export contract

| Assets | Count | Canvas or treatment |
| --- | ---: | --- |
| `bg-B01` … `bg-B13` | 13 | 1280 × 720 WebP |
| `bg-B03-0` … `bg-B03-3` | 4 | Four separate 1280 × 720 transition plates |
| `bg-B06-admiralty`, `bg-B06-hku` | 2 | Separate route arrival plates, 1280 × 720 |
| `char-{M01,F01,M02,F02}-{pose}` | 64 | Full body 160 × 240; sleep/wake 320 × 224; portrait 192 × 192 |
| `char-{actor}-top_{direction}{0,1}` | 32 | 128 × 160 |
| `char-{actor}-class_{action}` | 32 | 384 × 320 |
| `prof-{state}` | 8 | 320 × 320, approved half-body art |
| `npc-{0..5}-{down,up,left,right}` | 24 | 128 × 160 |
| `student-{action}` | 12 | Standing 160 × 240; classroom 384 × 320 |
| `prop-P01-{0..15}` … `prop-P04-{0..15}` | 64 | Individually trimmed PNG, native proportional dimensions |
| `prop-P05-{0..11}` | 12 | Individually trimmed PNG, native proportional dimensions |
| `ui-U01-{0..15}`, `ui-U02-{0..35}` | 52 | Individually trimmed PNG, native proportional dimensions |

The actor body pose order is `front`, `back`, `idle_right`, `idle_left`, `run0`, `run1`, `run2`, `run3`, `jump`, `stumble`, `climb`, `victory`, `sleep0`, `sleep1`, `wake`, `portrait`. The top-down master has actor rows M01, F01, M02, F02 and direction columns down/down/up/up/left/left/right/right.

The eight classroom states are `class_idle`, `class_notes`, `class_water`, `class_thinking`, `class_laptop`, `class_book`, `class_eye`, `class_called`. The professor states are `teach`, `scan_left`, `scan_right`, `lock`, `mic`, `close`, `forget`, `smile`.

The N02 states are `phone`, `homework`, `books_pick`, `card_drop`, `wait`, `thanks`, `card_pick`, `door_open`, `class_neutral`, `class_smart`, `class_betray`, `class_read`.

## Cropping and animation anchors

Source grids were visually inspected before slicing. Cell edges are search regions, not asserted atlas coordinates. C01–C04 use manually validated row gutters; in particular, equal quarter-height slicing would clip C03's standing shoes. P01 and P04 use inspected row gutters, and U02 uses inspected row and column gutters so neighbouring hand, bottle, book, and reward fragments are excluded. Every region is trimmed to its real alpha bounds using alpha greater than 80, with two source pixels of contour padding. Alpha values below 16 are cleared and their RGB is zeroed to remove invisible colour payload. Other source alpha is retained. No matte is baked into the transparent exports.

Body frames use a standing-pose scale per actor, constrained by the fixed canvas for wider actions. Their bottom baseline is y=234 on a 160 × 240 canvas. Top-down frames use a single scale per actor and baseline y=154. Classroom figures use a single scale per actor and baseline y=312. Professor states use the same 312 baseline. Sleep/wake art shares a scale per actor and baseline y=216. Runtime positioning should use these canvases and anchors instead of the visible bounding rectangle.

Two bounded mechanical corrections were made:

- C01's extra bedside spectacles in `sleep0`, `sleep1`, and `wake` are covered by local scan-line fills sampled from the adjacent clear mattress. The masks avoid the face, pillow edge, arm, and blanket edge. M01 has no glasses in any exported pose. The other actors' approved glasses remain intact.
- The climb cells in C01–C04 have an escalator entangled with the character. To avoid shipping a miniature attached escalator or inventing missing body pixels, each `climb` key uses that actor's approved `run1` raised-knee pose. The runtime combines it with P05's independent escalator modules and a small vertical tween. This is recorded on each climb manifest entry.

Background B03 panels are cropped inside their white gutters. The B06 route strips are separated and fitted to the required runtime canvas; exact route/station wording should be live text. Combined `bg-B03` and `bg-B06` records are retained for traceability, while gameplay uses their split keys.

U03, U04, and V01 are review layouts and are deliberately excluded from the runtime package. Interactive controls, countdowns, quiz choices, reports, and station labels are rendered by the application.

## Useful source-index mappings

| Master | Indexed cells, row-major |
| --- | --- |
| P01 | 0–3 alarm states; 4–7 hands; 8 shadow; 9 warning ring; 10 dust; 11 hit sparkle; 12 square glasses; 13 round glasses; 14 pillow; 15 sleep Zs |
| P02 | 0 gate closed; 1 gate open; 2 travel card; 3 reader; 4 column; 5 bench; 6 railing; 7 tactile paving; 8 train closed; 9 partly open; 10 open; 11 window; 12 red lamp; 13 green lamp; 14 strap; 15 direction sign |
| P03 | 0 low box; 1 tall box; 2 stacked boxes; 3 cleaning trolley; 4 book; 5 open book; 6 book stack; 7 travel card; 8 phone; 9 student card; 10 backpack; 11 help sparkles; 12 handing book; 13 handing card; 14 speed arrows; 15 up sign |
| P04 | 0 pen; 1 notes; 2 full water; 3 empty water; 4 closed book; 5 open book; 6 laptop; 7 updating laptop; 8 microphone; 9 pointing hand; 10 writing; 11 typing; 12 page turn; 13 drinking; 14 raised hand; 15 called student |
| P05 | 0 Admiralty escalator; 1 HKU escalator; 2 railing; 3 floor; 4 Admiralty closed door; 5 Admiralty open door; 6 HKU closed door; 7 HKU open door; 8 reader; 9 column; 10 plant; 11 chair |
| U01 | 0–3 button states; 4 floating panel; 5 slanted panel; 6 keycap; 7 pause; 8 empty bar; 9 teal bar; 10 amber bar; 11 red bar; 12 speech panel; 13 card; 14 selected card; 15 route frame |
| U02 | 0 left; 1 right; 2 up; 3 down; 4 jump; 5 click; 6 alarm; 7 pause; 8 play; 9 retry; 10 close; 11 home; 12 notes; 13 water; 14 think; 15 laptop; 16 book; 17 eye; 18 sound; 19 mute; 20 settings; 21 language; 22 check; 23 loading; 24 face scan; 25 ID; 26 travel card; 27 escalator; 28 help; 29 speed; 30 academic badge; 31 rescue; 32 crown; 33 thought; 34 drop; 35 spotlight badge |

## Validation

The preparation script asserts 319 unique keys. Export QA opens every file, checks its declared size, checks actual alpha on transparent illustrations, and confirms that each canvas has content. Contact sheets are composited over a light neutral background for inspection so that source RGB hidden beneath zero alpha is not mistaken for visible artwork.
