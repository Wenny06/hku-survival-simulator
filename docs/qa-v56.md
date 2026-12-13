# V5.6 verification —13 December2026 HKT

## Scope and invariants

This update is limited to the requested guide pointer/content, soothing home music, six loading stickers and scene ambience, shared student cards, owned equipment library and a separate stray-kitten story. The actual runner-model diff adds one story definition only. The complete V5.6 rules-audit parameters compare exactly equal to V5.5:chapter times, six mechanics, three mechanics/stories per race, difficulty, physics, penalties, rewards and grading are retained. Existing paid items, per-student abilities/celebrations, global report/home/loading preferences and save history are retained.

## Automated checks

- `npm test`:332 tests passed, zero failures. TypeScript and diff checking pass.
- New tests cover all14 students' shared cards, sibling selection/equipment controls, native labels, owned-only equipment filtering, entitlement guards, no-spend equipment actions and repeated-click selection semantics.
- The loader tests verify exactly six distinct approved identities across the six surfaces of the same two nonintersecting leaves:U10/U02/U01/M01/U03/U09. No labels or additional paper leaves were added.
- Guide/entry tests cover ten localized steps, unchanged first-visit persistence, explicit replay/skip, actual target selectors and connected arrow geometry/tangent direction, including narrow and clamped targets.
-23 audio tests pass, including new physical PCM/loop checks, first-gesture unlock, pending decode/scene changes and unchanged chapter music. Menu/journal use the new53.33s72BPM original instrumental. Journal day/rain/sunset choose separate breeze/rain/leaves loops. Ogg primaries total656,706bytes; WAV compatibility masters are local. Audio quality was structurally inspected; no human listening sign-off is claimed.
- Kitten tests verify true alpha artwork, human-translation meow lines, small creature presentation, preserved owner-search story and10-story pool with six mechanics.
- The old balance test's single100ms tap depended on the former random stream. It now checks bounded ordinary150ms feedback corrections, actual centre progress, no initial idle progress, same balance object/zero errors, actual elapsed time, boundary reset and normal pilot completion. No model values or success flags were changed to satisfy it.
- `scripts/audit_rules_v56.ts` produces `qa-v56-rules.json`:56 complete ordinary-input model journeys across14 students, both routes and standard/assisted play. All five chapters won, all six games and all10 stories sampled. Parameters exactly match the retained V5.5 audit. This is model simulation rather than human-paced playtesting.

## Browser observations

Managed Vite preview, Chrome1363×936, existing1280×720 logical game.

- All ten guide steps inspected in English and Chinese (20 states):each card client/scroll height194px, no paragraph overflow, zero card/spotlight intersection. Pointer shafts and filled arrowheads remain connected and point toward their controls; shop and My Equipment have separate highlights. Footer controls retain13.125–14.828px bottom clearance. See `home-guide-v56.md`.
- Four default and ten owned collectible cards use the same250-unit card, four columns, artwork/name/quote/native-skill order and independent bottom-right equipment button. Every English quote fits, including two-line long quotes. Native/equipment controls have13.86px horizontal clearance. The final collection row keeps8.06px clearance for its frame/shadow.
- Default unselected Chloe and collected unselected Aurora each opened their own equipment without selecting them. An already cleared Aurora selected on the first face click and opened the passport only on the second. Opening Luna's equipment while Aurora was selected left Aurora selected. No underlying selection was changed by the guide or equipment viewer.
- Equipment reviewed in Chinese and English, fresh and purchased states, with all14 student viewer chips. Its three categories show only owned/free/native items. A real isolated-browser purchase flow bought laser240, peace100 and report-ticket160:wallet5000→4500. Switching the viewed Rowan to native slow/classic victory/journal report through equipment left4500 unchanged and updated the summary. There are zero purchase/shop buttons in the equipment modal. Escape closes it and restores focus; opening it before choosing a student leaves Start disabled. Report previews preserve their complete16:9 skin.
- Rain loading at95% inspected after an ordinary click/page-turn gesture. All six sticker images had nonzero natural width; each identity occurred exactly once. Title/progress/music controls remain static and separate from the book. The same markup serves all three loading scenes and store previews.
- Stray-kitten arrival inspected in the real runner fixture:80×80 sprite sits on the floor, with a translated-meow speech bubble above the actors without covering the protagonist. Completion uses the bounded creature portrait and the right-side cat speaker, including “喵喵喵（谢谢你，人。五星好评。）”. The generic returned bag is excluded for this story. The existing lost-kitten guard story remains separate.
- Final accelerated ordinary-control browser journey with Luna/HKU Main Campus reached the existing one-page report with all five grades, zero failures, zero missing images and no game-origin console errors. Stories sampled:visitor/travel-card/lost-kitten; games:timing/memory/match. Boss spawned209, peak26 visible,26 cleared. The targeted kitten fixture and56-model audit separately cover the new stray story. This browser run is accelerated, not a manual real-time playtest.

Temporary agent QA tabs were closed after inspection. The normal production entry retains returning-device behavior; append `?guide=1` to explicitly review the updated guide on an existing device. Home settings can replay it later without resetting progress or equipment.
