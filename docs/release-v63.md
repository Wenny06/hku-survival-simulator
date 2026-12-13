# V6.3 — sprite, scene-settings and skill cooldown repair

## Repairs

- Hugo's sleeping sprite contained the edge of a neighbouring sprite. An alpha
  component scan covered all 900 active student sprite URLs, followed by visual
  inspection of all fourteen classroom pose sets, 168 run frames, and victory
  poses. 65 affected source URLs now use explicit render-only crops. Legitimate
  hats, wings, food, Zs and emotion marks are retained; original raster bytes and
  canvas positions are unchanged. Phaser, tutorial Canvas and DOM store/gear/
  report images share the same crop metadata. DOM clipping accounts for image
  object-fit letterboxing and does not resize the retained character.
- Five collectible students' bend images were actually copies of sleeping art.
  New awake pencil-reaching poses replace only U06–U10 `class_bend` actions.
  All fourteen bend poses use the same floor-reaching size and baseline in both
  formal play and demonstrations. The revised cast-b manifest uses a versioned
  request so old browser caches cannot retain the incorrect action mapping.
- Retained body/head bounds are used by the existing nearby thought placement.
  Removed edge pieces no longer distort a student's thought anchor.
- All six skills now finish their effect, then begin a complete eight-second
  cooldown. Four basic effects remain five seconds; premium effects remain ten
  and eight seconds. Both skill uses respect the same boundary. Pausing does not
  consume active time or cooldown. HUD, descriptions and Boss demonstration use
  the same after-effect cooldown sequence.
- Homepage settings has separate homepage-scene and loading-scene links. Each
  opens the matching store tab without spending coins or changing equipment.
- Loading-scene store previews show the selected scene's title/description,
  replacing the unrelated selected student's name, quotation and signature.

## Layout and regression verification

- Full suite: **448 passed, 0 failed**; TypeScript and whitespace checks pass.
- Reviewed English settings, classroom tutorial, a nine-title completed-student
  passport, and scene-store preview geometry. Their controls, copy and borders
  fit within the game plane; product lists and title lists retain their intended
  internal scrolling. No blanket style or page redesign was introduced.
- Browser: Hugo sleep is clean on the right, with a nearby thought bubble. His
  rebuilt bend pose reaches below the desk instead of using sleeping art or the
  shorter sitting rectangle. Jade victory art is cropped correctly in the store.
- Browser: settings navigates directly to both scene categories; previewing the
  rainy loading scene changes its title/details without a student skill block.
- Browser: after the active-effect inspection interval, the skill button is
  disabled with a visible 7.8-second cooldown. Unit tests cover the complete,
  unshortened 5/10/8-second effects and exact cooldown boundaries for all skills.
- Accelerated ordinary-input pilot: Hugo / HKU, all five chapters complete,
  **0 failures and 0 missing images**, Boss time 45 seconds. Scores
  100/64/100/97/100. Timing, memory and three-round match incidents complete.
  This is a regression run, not a measure of human completion time.

See `sprite-audit-v63.md`, `sprite-crop-evidence-v63.json` and
`layout-audit-v63.md` for asset and page-specific evidence.
