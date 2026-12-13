# V6.1 protagonist thought anchor audit

Scope: the 14 playable students in the running scene, its ordinary inner monologue and mistake remarks, and the classroom question/demo inner monologue. This audit changes placement data only; it does not change lines, timing, scoring or gameplay.

## Student and asset coverage

| ID | Student | Sprite alpha / head-band data | Baked bedroom animation |
|---|---|---|---|
| M01 | Matthew | Measured | Both original frames |
| F01 | Chloe | Measured | Both original frames |
| M02 | Ethan | Measured | Both original frames |
| F02 | Iris | Measured | Both original frames |
| U01 | Aurora | Measured | Sleep 0/1, reach 0/1 |
| U02 | Celine | Measured | Sleep 0/1, reach 0/1 |
| U03 | Nico | Measured | Sleep 0/1, reach 0/1 |
| U04 | Jade | Measured | Sleep 0/1, reach 0/1 |
| U05 | Felix | Measured | Sleep 0/1, reach 0/1 |
| U06 | Sienna | Measured | Sleep 0/1, reach 0/1 |
| U07 | Rowan | Measured | Sleep 0/1, reach 0/1 |
| U08 | Aria | Measured | Sleep 0/1, reach 0/1 |
| U09 | Hugo | Measured | Sleep 0/1, reach 0/1 |
| U10 | Luna | Measured | Sleep 0/1, reach 0/1 |

900 unique transparent student sprite URLs are measured from the manifests loaded by the app: original `char-*`, fixed cast, V49/V50 movement, V52 expressions, V2 sleep, V3 bend, V43 tired/hungry and V44 eating. The pixel alpha bbox protects every visible part, including hats, wings, hair, desk edges and the feet. A separate alpha head band records the horizontal extent of the upper 32% of the silhouette, so a leaned sleeping head is not replaced by the centre of the wide classroom chair/desk bbox. This band is an anchoring region, not a facial landmark detector.

All 48 bedroom source frames were inspected together, with original F01, M01, M02 and fixed U02, U07, U10 also inspected at source resolution. Their visible student rectangles are manually calibrated in the 1280 × 720 game plane, with conservative unions of each two-frame animation. M02 is protected by a head/torso/forearm rectangle union rather than one filled bbox: its high crown remains protected at y=158, while the empty space above its right shoulder stays available for the thought beside its face. The bed blanket is not treated as a separate student. Luna's hat, long hair and reaching hand are protected.

## Scene and path coverage

| Scene / inner thought path | Speaker source and anchor |
|---|---|
| Sleep / alarm | The student is baked into the bedroom background. Use `bedroomThoughtAnchor(actualBackgroundKey)`, never the foreground clock or a stale hero sprite. |
| Metro ordinary / bump | Current `hero` top-view sprite, 62 × 77, origin `(0.5, 1)`, feet `(metro.x, metro.y + 6)`. Sprite crop belongs to background occluders; the player is not cropped. |
| Runner ordinary / bump | Current `hero` at its actual jump/projection position. The corridor projection changes x, floor y and rendered size; no fixed `(300,460)` thought anchor is used. |
| Runner stair mistakes | Current animated hero at the smoothed `stairFoot` position. Use the same near-head layout and alpha bounds as ordinary remarks. |
| Runner incident mistakes | Current protagonist hero, not the event NPC. Nearby incident UI remains an obstacle. The outcome VN scene hides the world hero, so no hidden actor can anchor a leftover remark. |
| Runner door / loading / face puzzle | Current visible hero at the campus-specific door position. Existing display conditions may suppress ordinary remarks during these modes; suppression must not create a default anchor. |
| Runner seated / won | `arrival-seat` is a separate image, and there is no current ordinary thought context. Do not reuse the hidden runner hero. |
| Classroom playing | Current `hero` full frame/alpha, including food, sleep, bend and low-vital poses. Original bend uses 240 × 200 at feet y=567; other classroom poses use 169 × 141 at feet y=515. |
| Classroom question | DOM protagonist is `.vn52-secondary-left` while the professor speaks on the right. Fit the image's real alpha pixels through `object-fit` and ancestor clipping, then anchor the `.vn52-thought` bubble beside that visible protagonist. |
| Classroom demonstration question | The same `renderVNDialog` / `.vn52-thought` path as the live question, in the demonstration's own UI root. It needs the shared DOM adapter after each update/render. |
| Boss ordinary | Current moving front hero, 76 × 114 with feet origin 1. Anchor follows the mouse-driven position and may wait if no nearby unobstructed space exists. |
| Gate / train | No ordinary thought contexts are generated. Gate and the train arrival segment contain a live hero; early train art contains a baked character. Empty/missing visible anchors hide a thought, without a guessed fallback. |
| Chapter story / incident outcome | These render speaker dialogue, not the inner-thought node. No additional inner-thought producer is present. |
| Menu / shop / equipment / loading / report / generic tutorials | Character card quotations and instruction labels are UI copy; no protagonist inner-thought bubble is generated. |

The exhaustive source search found these inner-thought producers: `ThoughtBubble` (ordinary plus collisions), `PenaltyThoughts` (stair/incident mistakes), and the `thought` option on `renderVNDialog` (live/demo classroom questions). The development inspection fixture reuses these paths. `renderArrivalBubble` is a separate NPC/player speech exchange rather than inner monologue; its initial fixed speaker coordinates are not a thought-anchor fallback.

## Geometry contracts

- `worldSpriteThoughtAnchor({x,y,width,height,originX,originY,url,flipX?})` applies actual display dimensions/origin, including the generated movement baseline `282/288`, before alpha/head-band transforms. It returns `null` for unknown artwork or invalid dimensions.
- `bedroomThoughtAnchor(backgroundKey)` returns the real baked student's body rectangle, head rectangle and face point; unknown/non-bedroom keys return `null`.
- `spriteBoundsForURL(url)` and `spriteHeadBoundsForURL(url)` return normalized bounds plus source dimensions. Absolute URLs and query suffixes resolve to the same measured asset.
- Callers must only supply the actor painted for the current frame (`used` and visible), never a map entry left from a previous scene. When a near-head box cannot avoid the whole visible student and current HUD/panel, it waits instead of moving to a distant screen corner.

## Verification

`tests/thought-assets-v61.test.ts` verifies all 900 runtime sprite URLs, all 48 background keys, and 68/112-high near-head bedroom bubbles without student overlap. A second 48-frame sweep uses the exact English alarm HUD rectangles measured in the browser, including the hint panel, timer and charge chip, with 68/90/112-high thoughts. `tests/world-thought-v61.test.ts` checks all 14 students in run/classroom/top-view/boss examples, a sideways sleeping head, actual 282/288 feet origins, horizontal mirroring and missing/invalid inputs. Browser scene inspection is performed by the integrating agent; this document does not claim pixel-perfect browser QA by itself.
