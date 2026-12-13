# A small unowned campus neighbour

`stray-kitten` is a tenth incident story, separate from the existing `lost-kitten` guardian-and-owner reunion. The protagonist helps a stray kitten find a sheltered nook and fresh water. The kitten itself speaks both its opening request and its thanks, using `喵喵喵（…）` in Chinese and `Meow meow meow (…)` in English. The selected protagonist answers each turn. The same shared four-second opening and4.8-second two-speaker resolution remain; the crisis and the six minigame rules/timings are unchanged.

Each run still draws three distinct stories and three distinct mechanics from exactly the same six games. The expanded pool is covered by complete ordinary-input runner regressions across24 deterministic seeds, while existing V5.3 coverage checks all32 seeds as before.

`v56-event-stray-kitten` is an original full-body transparent ginger kitten generated with the built-in image tool. The exact prompt and original master are in `public/assets/v56/npcs/sources/`. The runtime sprite uses a256×256 true-alpha canvas, with all four paws, ears and tail intact and a floor baseline at250. Runtime size is59,028bytes. Processing is limited to transparent-bound cropping, nearest-neighbour scale and placement on the common canvas; no raster anatomy reconstruction is used.

The world sprite should render at80×80 logical pixels, with its paws on the same ground as the protagonist. It should not use the human NPC's214-pixel display height or the generic returned-book/bag effect. Its completion dialogue opts into `portraitKind:'creature'` and the scoped `kitten-v56.css`, keeping the animal at240×230 rather than the human portrait scale. Human dialogue styles are untouched.

Validation includes exact translated-meow text shape, speaker ordering, independent identity from the guardian story, six-game/three-sample invariants, nonempty RGBA image dimensions/bounds, runtime and master hashes, and a creature-only dialogue class. The generated original and normalized sprite were visually inspected for anatomy, transparency, pixel style and no labels/people/scenery.
