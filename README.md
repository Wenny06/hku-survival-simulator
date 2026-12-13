# HKU Survival Simulator · 港大生存模拟器

This lightweight delivery keeps the exact V91 game and publication configuration. Unused authoring originals and proof sheets are omitted; all runtime assets and automated-test fixtures remain. The built website is byte-identical to the full V91 build.

## GitHub Pages project package — V91

This export is configured for **Wenny06/hku-survival-simulator** and the game URL
**https://wenny06.github.io/hku-survival-simulator/**. Keep the existing personal
website repository **Wenny06.github.io** separate.

1. Create a new public repository named `hku-survival-simulator` on branch `main`.
2. Commit this folder's contents at the repository root, including `.github`,
   `.env.production`, `package.json`, `package-lock.json`, `src` and `public`.
   Do not upload the ZIP itself. GitHub Desktop is suitable for these many assets.
3. Open the new repository's **Settings → Pages → Build and deployment → Source**
   and choose **GitHub Actions**.
4. Push the files. The included **Publish HKU Game** workflow builds and publishes
   `dist`. If the initial run happened before step 3, rerun it from **Actions**.
5. In Supabase, add `https://wenny06.github.io` (no repository path) to the
   comma-separated `LEADERBOARD_ALLOWED_ORIGINS` secret while keeping the existing
   Sites origin. The public leaderboard API URL is already in `.env.production`.
   Keep database/service credentials only in Supabase Secrets.

If the repository name changes, update `base` in `vite.config.ts` before publishing.
Local Vite development also opens under `/hku-survival-simulator/`. Runtime asset
resolution includes JSON requests, artwork, music, demonstration images and sprite
crop/head bounds. Source manifests retain their canonical paths.

Validation: **830 tests passed**, type checking and the production build passed,
**1,664 registered asset URLs checked**; project-path browser checks covered the
loading screen, home, game thumbnails and a real practice scene. This export has
not yet been pushed to GitHub. Revision notes below describe the original game.


Revision 6.0 — 13 December 2026, Hong Kong. TypeScript 5.8.3, Vite 6.3.5, Phaser 3.90.0. English is the default; menus, automatic demonstrations, contextual key cues, rules, questions and reports have Simplified Chinese equivalents. Changing language preserves the current demonstration or game attempt.

V6.0 keeps exactly six runtime music themes: home, alarm, metro, runner, classroom and boss. Gate/train use the metro theme; every runner subscene, incident and completion dialogue retains the runner theme. Chapter endings keep their existing theme without gameplay ambience, and the final report continues the boss theme until returning home. Each of the five chapter BGM gains is75% of its V5.9 value; the home gain and doubled input tick are unchanged. Loading/home weather audio is fully removed while visual weather remains. Classroom sleep/eating Foley is rejected before loading or playback in both the game and demonstration; other interaction and crisis sounds remain.

The small click-to-swap illustrations now retain their own animation time and lesson identity across player selections, swaps, checks and language changes. Rebuilding the surrounding interface no longer resets the illustration. Pause and OS reduced-motion preferences still apply.

Scene changes use a centred circular iris:0.24seconds to close, commit the next view at full black, then0.26seconds to open. It covers phase changes, runner floor/mode changes and equipped home-background changes. Initial entry opens once. Gameplay clocks and input are frozen during the effect; ordinary UI/result-state changes inside one scene do not repeatedly trigger it. Pause freezes the iris and temporarily exposes Resume controls; reduced-motion preference skips the effect.

Professor artwork now varies by teaching, looking, question, callout, quiz and outcome context. Non-microphone teaching/scanning/question poses are included alongside the funny microphone expressions, with no immediate repeat and readable1.65second beats. Full/bust framing follows each asset in both formal play and the classroom demonstration. Professor callout lines increase from12 to24. The basic bilingual marketing-question bank increases from8 to18: ten additions, still sampled randomly with shuffled options, three rescue opportunities and eight seconds per question.

Validation:387 tests passed, including audio routing/continuity, animation preservation, iris timing, professor expression and quiz-bank checks. `docs/qa-v60-browser.md` records actual controls, source IDs, animation clocks, iris pause/resume, classroom rendering and an accelerated complete five-chapter browser run. No difficulty, reward, scoring, ownership or character-art changes were made in this revision.

## Retained V5.9 features

V5.9 fixes interruptions caused by restarting a music source whenever an incident changed its input/preview/result state. The mixer now keeps matching loop sources running across both repeated scene updates and related scenes. Only obsolete tracks are stopped when music or ambience actually changes. Explicit chapter entry still clears old effects/voices and pending work, while retaining any shared music source. Pause, mute, voice ducking, distinct chapter themes and terminal stop behavior remain intact.

The common player keyboard/click tick is exactly twice its previous gain; its pitch and duration, other effects, music levels and quiet weather are unchanged. The standard balance game's green region increases from ±0.18 to ±0.28 (rail width15.84%→24.64%). Assistance increases from ±0.24 to ±0.34. Steering, wind, progress decay, required steady time and the yellow timing challenge remain unchanged. The chapter demonstration reads the same production balance model and therefore shows the same wider green region.

See `docs/qa-v59-rules.json` for balance/model checks and `docs/qa-v59-browser.md` for real key/button continuity checks. No gameplay, economy, character art or equipment changes outside this scope are included.

## Retained V5.8 features

V5.8 replaces the music with eight original, soft pixel-game arrangements: a spacious80BPM music-box home theme, plus distinct wake-up, metro, train, runner, classroom, incident and final-boss melodies. Chapter introductions use their corresponding new tune at a lower demonstration gain. Home and journal weather now use very quiet breeze, leaf brushes or sparse glass-like raindrops; the previous continuous rain wash is not selected. Gameplay warnings, effects and spoken route recordings retain their existing triggers. Pause, mute, voice ducking, default sound and first-gesture unlock remain respected. Same-scene home/journal redraws preserve the music phrase; chapter retries still cancel old audio.

Real asset loading reaches100%, shows a short loaded message and attempts one650ms success chime before the menu. Only a sound that actually starts receives a720ms reading/listening beat. A muted or autoplay-blocked context continues immediately, never queues the chime for a later unrelated click, and audio decode can delay completion by at most500ms. The Phaser scene remains inactive until this finish step returns. The six loading character stickers and existing home guide are unchanged.

The celebration-card clipping came from the whole product article and its inner preview sharing the same CSS class. Those classes are now distinct, so the preview's fixed height and overflow rules cannot crop the whole card. Full pose, title, description and equip button fit within each card; multiple owned products scroll inside the existing equipment panel. The equivalent report-preview class collision is also separated. Ownership, prices, equipment choices and all game rules remain unchanged.

See `docs/audio-v58.md` and its CSV for the original score/ambience sources and signal measurements, and `docs/qa-v58-browser.md` for focused browser checks. Automated regression:353 tests passed; TypeScript check and production build passed.

## Retained V5.7 features

V5.7 changes only equipped-home weather playback, a modest balance adjustment, explicit sorting checks and their inline demonstration, and the placement of repeated-mistake thoughts. The real home now loops rain with rain ambience, sunset leaves with rustling leaves, and twinkling night stars with a quiet breeze, alongside the existing healing BGM. Calm weather remains active under the setting that reduces game shake/flash; OS reduced-motion, pause, mute and browser audio-unlock safeguards remain respected. Equipping a different home retires the old ambience; previews do not equip it.

Sorting never reveals or locks a correct position while swapping. Only Check Order or Enter evaluates the current arrangement, locks its correct positions and advances progress. Previously checked locks remain fixed; no new penalty is added. Its short mouse animation now demonstrates click → click → swap without revealing → click Check Order → reveal/lock. The six production incident mechanics and random-three selection are unchanged, and their chapter demonstration still uses the production model.

Standard balance widens the steady region from ±0.16 to ±0.18, reduces the required steady time from4.2 to4seconds and slightly softens wind/drift. Assistance and the seven-percent yellow timing window/speed progression remain unchanged. Penalty thoughts anchor to the actual visible hero, reserve their full bilingual sentence before typewriting and use a short pointer near the head; their triggers, personality lines and lifetime are unchanged.

Validation:343 tests passed; TypeScript check passed. `docs/qa-v57-rules.json` records56 five-chapter MODEL flows (14students ×2routes ×standard/assisted),32 fully arranged sorting boards and100-seed balance calibration, plus the shared-model demonstration. This automated audit is distinct from browser visual checks recorded in `docs/qa-v57-browser.md`.

## Retained V5.6 features

V5.6 introduced the requested home, equipment, loading/audio and additional kitten-story refinements. All14 original/collectible students share the same card layout: artwork, name, personality quote, immutable native skill and clear status, with a separate bottom-right Equip button. One click selects; clicking the already selected cleared student again opens the existing passport. The Equip control never selects a student or opens that passport. Collected cards use the same four-column style and bounded library viewport.

My Equipment beside Campus Store opens an owned-only library grouped into abilities, celebrations and report cards. A student's card opens their own equipment directly. Viewing another student in the library never changes the current game selection. Equip actions use the existing ownership guards and never purchase, award or spend coins. Abilities and celebration choices remain per student; the report skin remains global. Signature-only free access, all fixed prices, earned coins, purchase receipts and historical records retain V5.5 behavior.

The home guide has ten bilingual steps, including repeated-click passports, card equipment and My Equipment. A continuous curved arrow ends in a connected filled triangle aligned to its tangent. First-device-only presentation, skip, state key and explicit `?guide=1` replay remain unchanged. Advancing a guide step does not click its target or alter equipment/selection.

The same two nonintersecting book leaves now contain six actual approved character stickers exactly once across their six physical page faces: Luna, Celine, Aurora, Matthew, Nico and Hugo. No character-name labels are added. The menu and loading journal use an original relaxed72BPM felt-piano/modal-string composition. Loading rain pairs with gentle rain, daylight with breeze, and sunset with leaf rustle. Other chapter and demonstration music remains unchanged; existing mute, pause, decode guards and first-gesture unlock apply. Primary Ogg downloads are small, with local WAV compatibility masters.

A distinct stray-kitten incident adds the kitten itself as the speaker, with “Meow meow meow (human translation)” / “喵喵喵（人话翻译）” requests and thanks. The original lost-kitten owner-search remains. The story pool is now10; there are still exactly six minigames, three distinct stories and three distinct mechanics per race. The kitty has a small80×80 world sprite and a bounded creature portrait for completion dialogue. Chapter durations, difficulty, penalties, rewards, scoring, route art, physics and all other V5.5 gameplay parameters are unchanged.

## Start and build

Node 22.18+ (24 recommended). Dependencies are pinned.

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npm run preview
```

Use the URL printed by Vite. Serve `dist/` over HTTP; `file://` is unsupported. In the managed workspace use `sites-preview start /absolute/checkout` and its returned URL. The existing published Site keeps its audience. There is no gameplay account, backend leaderboard, online LLM, camera, school-system connection or runtime YouTube dependency. Browser storage does not sync between devices/profiles.

## Students, coins and permanent unlocks

Matthew, Chloe, Ethan and Iris retain their original approved art and signature skills. DIY creation/editing is removed from the UI and runtime bundle. The Campus Store contains ten additional fixed illustrated students alongside the original four. Preview a gentle idle pose on the left; explicitly unlock a student with earned Campus Coins. The shop running toggle is removed; gameplay retains the generated running animation. The original four are labelled Default Students / 默认形象. The home collection lists students already owned. No real-money purchases.

| Student | Look | Coins | Native skill |
| --- | --- | ---: | --- |
| Aurora | Pearl/amber campus angel with wings |680|Deadline Shield|
| Celine | Jade/rose palace scholar, inspired by Qing palace aesthetics |720|Paper Shredder|
| Nico | Indigo-haired cyan techwear commuter |380|Laser Focus|
| Jade | Frog beanie and pink/green campus outfit |460|Time Buffer|
| Felix | Cat-ear headphones and orange/cream hoodie |420|Deadline Shield|
| Sienna | Terracotta curls and teal studio overalls |180|Paper Shredder|
| Rowan | Blond coastal casual, striped shirt and shorts |160|Time Buffer|
| Aria | Silver bob, lilac space-streetwear bomber |360|Laser Focus|
| Hugo | Wavy hair, round glasses, navy suit and satchel |240|Deadline Shield|
| Luna | Moon/star witch hat and navy/lilac campus outfit |620|Paper Shredder|

The selected fixed ID follows the player through complete lying-in-bed scenes, travel, four-direction movement, run/jump, classroom, food poses, face puzzle, boss and results. Each student has an independent local passport/title history. Old DIY records remain stored for compatibility but cannot be selected or recreated. Previously bought DIY cosmetics are refunded once at their exact catalogue prices. Existing coins, purchased standard skills, original students and histories are retained.

Chapter coin bases:8/12/18/22/32 (alarm/metro/runner/classroom/boss), plus2 per star; chapter practice pays half rounded down. A full clear adds25; a student's first clear50; a new campus for that student15. Titles/achievements provide one-time bonuses. Old histories receive catch-up once. Duplicate callbacks/reloads cannot duplicate rewards. Genuine repeated practice wins may earn their reduced chapter reward. Clear screens include the breakdown.

Local keys: `hku-device-progress-v1` (histories), `hku-avatar-workshop-v1` (retained wallet/ownership/reward ledger), `hku-fixed-cast-v1` (selection/equipment), `hku-campus-styles-v1` (victory/report/loading equipment), plus language/sound/loading preferences. An in-progress run is not saved. Clearing browser site data resets local records. Storage failure uses tab memory.

## Optional rescue after repeated chapter failures

The counter belongs to this chapter in this journey. At **2 failures** a short targeted hint appears. At **3** the player can explicitly choose free assistance or retry the original challenge. At **5** they can also watch a brief story continuation and move on. No assistance or skip is automatic. Retries retain earlier chapter clears; a new full day resets rescue choices/counters.

| Assistance | Exact change |
| --- | --- |
| Alarm | Shadow warning ×1.35; grip decay 14 instead of23 per second; still five dodges and six-second grip. |
| Maze | 35s instead of25s; identical crowd and collision geometry. |
| Race | 150s instead of120s; precise-key events4.5s instead of3s. Memory remains2s followed by untimed recall while total time runs. Wrong maths/IP still queue1s. |
| Classroom | Turn warning1.6s instead of1.15; response5.8s instead of4.2; resource drain×0.75. Three marketing rescues and caught sleep/eating rules remain. |
| Boss | Spawn interval×1.28; falling speed×0.9. Still30s and two skills with8s cooldown. |

Assisted clears award chapter base coins (practice half) and display an Assisted label. Story continuations award no chapter-clear coins or challenge grade. Their passports unlock chapter practice after the full journey, while standard high scores, standard full clears and campus-completion bonuses remain separate. Old balances, owned students/skills, titles and standard records are retained.

## Campus Store and adventure journal

All14 students can be previewed before selection/purchase, using a gentle idle loop with no pose/run buttons. Victory products can still show the associated celebration. During gameplay every student retains12 distinct generated right-facing running frames at16fps, registered to a shared identity scale and virtual foot baseline. Airborne knee poses retain lift instead of dropping the torso. The existing peace/hug/startled-standing art remains. Every product uses an illustrated raster icon; rock/paper/scissors use cute object art rather than emoji. Every skill has its own illustrated motif plus live particles/rings/beam movement, an effect countdown and an equip sound; previews consume neither coins nor boss charges.

| Optional item | Campus Coins |
| --- | ---: |
| Peace-sign victory |100|
| Hug-the-schoolbag victory |120|
| Confetti celebration |90|
| Transit ticket report |160|
| Student-card report |180|
| Rainy journal scene |140|
| Sunset journal scene |180|

Classic victory, campus-journal report and daylight loading scene are free. Equipment persists locally: poses are per student; report/loading themes are global. The loading page has three distinct places: a sunny campus study desk, a sheltered rainy transit table, and a true indoor library at sunset. A dimensional journal opens its cover and turns two sequential, decorated paper leaves, with perspective, thickness, shadows, ribbon and breeze. Six actual game students—Luna, Celine, Aurora, Matthew, Nico and Hugo—appear as transparent photo stickers among campus pictures, maps and tickets. There are no character-name labels. It uses CSS 3D geometry, not a pre-rendered video or a second game scene. Animated rain or floating leaves accompany the appropriate setting. Title, Chinese name, tagline, real asset-progress bar and language/music controls occupy a static layout separate from the moving book. Shop scene previews use the same book markup and exact background image, confined to their own stage. Browsers require a key/click to start audio; loading is never delayed just to prolong the animation.

The entire report fits one fixed sheet with no scroll body, expandable sections or hidden grading. All five chapter grades and grading components, nine metrics, overall score, selected student/route, earned titles and navigation appear together. Its three physical formats remain a campus scrapbook, perforated transit ticket and student badge. Names, metrics, stars, grading and controls remain live HTML, not baked into the art. Cream/translucent panels and dark teal text replace the former dark-blue outcome treatment. Success/failure now has a short scene before its outcome controls. Classroom callouts use a microphone close-up, the selected student's startled standing pose and a visual-novel answer layout. The quiz retains its full8s after the callout; story scenes do not consume gameplay time. Escape/pause/background freeze the relevant simulation/audio as before. Gentler screen effects can be selected in settings.

## Automatic visual demonstrations before every chapter

The left panel gives a short story, one goal and three concise reminders. The right panel immediately plays a local Canvas demonstration using the selected student's actual registered scene and pose artwork. There is **no Try mode, embedded iframe, secondary game boot or loading screen**. Replay restarts the demonstration. Keycaps visibly depress at a deliberately slow pace around important input moments; the cue lane sits below the illustrated play area rather than covering another text panel. Movement guidance shows arrow-key and WASD alternatives before the relevant movement example.

These are guided visual loops, not recorded video files and not playable practice. They do not run a second copy of the full game or award/spend coins, record deaths or alter the active run. Language, sound and pause update the existing demonstration. Leaving the introduction destroys the animation. There is no external video service.

| Chapter | Demonstrated actions |
| --- | --- |
| Alarm | Shadow lock, horizontal arrows/A–D, five-dodge goal and alternating escape keys |
| Maze | Arrows/WASD, green player marker, a route around pillars/crowds and entry into the train door |
| Race | A short Space-jump clip followed by three short incident examples; the next loop shows the other three. Stair ordering, maths, IP cards and the face puzzle are deliberately not revealed. |
| Classroom | Neighbour observation,1–6 reaction keys, Z nap/wake, E eat/stop, resource locks and the rescue-answer layout |
| Boss | Mouse/arrows/WASD movement, Q, two uses and the cooldown |

## Current game rules and controls

Two equivalent routes: **Admiralty Centre / 海富中心** and **HKU Main Campus**. They share gameplay/difficulty and change location, backgrounds, station names and broadcast. These are game interpretations, not navigation.

| Section | Controls | Rules |
| --- | --- | --- |
| Alarm | A/D or ←/→ only | Five consecutive dodges; first hit resets the streak, second fails. Then alternate left/right within 6s to fill the draining grip ring. |
| Crowd maze | WASD or arrows only | 25s; 70 NPCs, solid pillars, rails and four extra fixtures. Enter the upper-right door fully before zero. |
| Race | Space/↑/W only | 120s; auto-run, three collision limit, fixed final-corridor geometry, exactly three stairs. |
| Precise keys / memory | Displayed keyboard keys only | Three keys within 3s; five memory keys visible for 2s, then untimed recall while the race clock continues. Wrong inputs refresh the sequence. |
| RPS | 1/2/3 or click the choice | 4s per round, retry until a win; illustrated rock, paper and scissors. |
| Campus match | Select neighbouring tiles | Swap to form rows/columns of3; clear6 items. Invalid swaps revert. The race clock continues. |
| Balance | A/D or ←/→ | Steer within the ±0.28 centre region for4s of accumulated stability. The race clock continues. |
| Timing | Space | Hit the gold zone on3 distinct passes. The race clock continues. |
| Item order | Click two items or use1–5; Enter or Check confirms | Only an explicit check reveals and locks correct positions and earns stair progress. A small animation demonstrates swapping, then checking. No swap penalty. |
| Maths / silhouettes | 1–4 or click an answer | Four questions per stair. Wrong answers queue exactly 1s each at the door. |
| Face puzzle | Mouse drag, or click a piece then its position | Assemble five portrait pieces inside the camera frame. Only queued penalties delay access, then2s loading. Final valid placement locks success. |
| Classroom | 1–6 reactions; Z nap/wake; E eat/stop; 1–4 rescue answers | Reaction choices during a question and quiz answers may also be clicked. Sleeping/eating are keyboard only. |
| Boss | Mouse/WASD/arrows; Q or skill button | 30s of coursework. Two uses; 8s cooldown from activation, with no overlapping effects. |

Menus, navigation, settings and start/continue buttons stay clickable. Sorting, face puzzle, matching, choice games and classroom answer cards retain mouse support; movement and typed key sequences use the keyboard. A hardware keyboard is still required for a full journey; touch-only completion is not claimed.

A race samples3 distinct incident mechanics from precise keys, memory, RPS, matching, balance and timing. A persistent red incident heading stays visible through its story, instructions, challenge and short completion animation. The story gets3s and the instructions3.75s; no3–2–1 countdown is inserted. Story/instruction/outcome reading pauses the race clock. Active challenges, including untimed memory recall, continue the total race clock. Wrong maths/IP answers still queue exactly1s each at the door. Short contextual thoughts appear in open scene space during movement and teaching, and are hidden during incidents, puzzles and professor questions.

Esc/Pause freezes gameplay, cooldowns, questions, audio and lesson animation. Leaving the tab pauses and requires Resume. Phone portrait pauses and requests landscape. Switching gameplay/answer/transition modes clears held input. Failure retries only the current section; boss failure preserves the completed classroom. Successful chapter clears have a vignette, rating, coin result and charge animation. Play Again retains the selected student/campus but starts a new run.

## Classroom rules, fully explained

One fixed professor,60active seconds. Observe **the three classmates beside you** when the professor seeks an answer. After a1.15-second visible turn, a4.2-second window opens. Choose the same action as any of them with1–6 or its card. Their three matching actions randomly reduce current suspicion by1/6,1/8 or1/10. The other three randomly add50, add33⅓, or fill suspicion to100. Suspicion has no passive decrease. One question accepts only one reaction.

Not responding, or suspicion reaching100, calls the player up. There are **three** marketing-question rescue opportunities per classroom attempt. Each question has8seconds, pauses the classroom/professor/resources and uses1–4 or answer buttons. A correct answer sets suspicion to25 and gives2seconds of protection. A wrong answer or quiz timeout fails; a **fourth** ordinary call-out fails. Used opportunities do not reset when answering correctly. The HUD shows remaining rescues.

**Caught sleeping or eating fails immediately, regardless of remaining rescues.** Stop those actions during the visible professor-turn warning before the question opens. They cannot be selected as question answers. Both resources reaching zero also fails without a rescue.

Both energy and stamina start at100. The first3active seconds are a grace period; afterward energy drains1.8/s and stamina1.5/s. Z restores12energy/s before drain; Z again or an ordinary action wakes the player. E eats a random food in1.35seconds; E again interrupts without an instant reward. Burger restores25stamina; fries12.5; drink100/12 (~8.3). The next item is random only after consumption. Food poses replace the whole character, with the actual food held in the hands and no water-bottle overlay.

The lower resource controls stable nested reaction locks: **at40 locks1; at20 locks2; at0 locks3.** Recovery progressively releases them; both above40 clears all locks. Locked actions reject keyboard and pointer input. Sleep and eating stay available during teaching. Below10 gives translucent red edges and a matching tired/hungry pose.

## Boss skills and difficulty

Each distinct main-chapter clear charges one quarter of the continuous Campus Courage bar. Retries cannot farm charge. All four clears fill it. The original skills remain five seconds: Deadline Shield, Laser Focus shockwave beam, Time Buffer slowdown and Paper Shredder pulses. The native skill comes with each student; standard skills may also be bought/equipped across students. Previously purchased skills remain owned.

| Purchased ability | Price | Effect |
| --- | ---: | --- |
| Celestial Aegis · 天穹守护 |1500|10seconds of invincibility, luminous guardian rings and wing-like light feathers |
| Deadline Supernova · DDL超新星 |2000|Three full-screen clearing waves at0/2.6/5.2seconds, with8seconds of protection |

Two ability activations per boss attempt. An 8-active-second cooldown starts on activation; the current effect must also finish before the second activation. The HUD shows uses left, active duration and cooldown. Retry restores both uses. Survival time stays normal while abilities run. The softened storm retains escalating waves and gaps, with longer warnings (0.9s), slightly slower falling work, a wider spawn interval and fewer late doubles. Seed7025 with an ordinary action pilot: shield run209spawns/peak26, versus the previous264/peak39. Character collision size remains unchanged.

## Reports, local titles and chapter selection

Each of five chapters has an independent0–100 rubric shown on its clear screen and in the final report. Overall stars are the arithmetic mean of chapter stars. Classroom five stars still require full energy. Reported values are from this run/final classroom attempt. The album has cumulative titles/achievements for completions, routes, retries/deaths, boss losses, helping, naps, foods, water and rescues.

After a full-day clear with a student, return Home and click that selected student again for their Campus Passport, titles, best run and chapter selection. Practice does not increase full-day clear counts or overwrite best complete runs. New fixed students use stable IDs U01–U10; the original four use their existing IDs.

## Assets, audio and implementation map

The new10students use generated fixed raster art referencing the original approved four, with transparent normalized sprites and **complete generated bedroom/train scenes**. No DIY canvas rig is imported by `src/main.ts`. The game registry contains1285 unique image entries, including the36-target IP card bank and3 V5.1 environment replacements plus205 V5.0 additions:168 running frames,31 icon/object/effect sprites and6 loading/report backgrounds. The new V5.0 run cycles use12 distinct generated raster phases per identity; unrelated legacy poses may still reuse or mirror an appropriate frame. This is not a claim that every game animation is separately hand-drawn. Exact source/crop/reuse metadata and full generation prompts are retained in the two cast directories and their documentation.

To reduce first-load cost, preload the original resources, the collection front/portrait images and the currently selected new student's full pose/scene set. Other new pose sets load on selection, with Start temporarily disabled until complete. Browsing collection thumbnails does not preload every bedroom/train image.

Key source files:

- `src/main.ts`: session, Phaser/DOM integration, input, rendering and reports.
- `src/game/fixed-cast.ts`, `src/cast-ui.ts`: validated roster, prices, native/equipped skills and collection/shop UI.
- `src/game/workshop.ts`: retained wallet, reward ledger, fixed purchases and one-time cosmetic refund.
- `src/game/training.ts`, `src/training-ui.ts`, `src/demo-guide.ts`, `src/demo-guide.css`: short bilingual onboarding copy and direct Canvas visual demonstrations. The old rehearsal-storage compatibility helpers remain, but there is no playable practice or iframe in the current onboarding UI.
- `src/runner-view.ts`: six incident presentations, item-order hints and the mouse face-puzzle layout.
- `src/game/thoughts.ts`, `src/skill-fx.ts`, `src/style-v50.css`: timed inner thoughts, live skill layers and the light illustrated interface.
- `src/loading-journal.ts`, `src/loading-book.css`: shared CSS 3D journal and independent live loading text/progress.
- `src/campus-shop.ts`, `src/campus-shop-v51.css`: contained exact-product previews, gentle idle, no running controls.
- `src/final-report.ts`, `src/final-report.css`: complete single-sheet report without scrolling.
- `src/metro-view.ts`, `src/game/commute-v2.ts`, `src/style-v51.css`: shared feet-depth painter plan, valid crowd movement/spawning and fixed keyboard hints.
- `public/assets/v51/manifest.json`: three replacement loading/preview environments with retained generation sources and provenance.
- `public/assets/v50/*/manifest.json`, `docs/*-v50.*`: new runtime resources and exact provenance; processors under `scripts/prepare_*_v50.py` reproduce crops/registration from retained masters.
- `src/game/input-policy.ts`: central pointer gameplay restrictions.
- `public/assets/v48/ip-heroes/manifest.json`, `ip-toons/manifest.json`: 20 additional local card pairs; normalized source/crop/hash metadata is under `docs/ip-*-v48.*`.
- `scripts/prepare_ip_heroes_v48.py`, `prepare_ip_toons_v48.py`: offline regeneration from retained originals.
- `src/game/classroom-v2.ts`: revised classroom clocks, locks, food and three rescue opportunities.
- `src/game/boss.ts`, `src/game/skills.ts`: softened storm and six abilities.
- `src/i18n.ts`, `src/copy-v*.ts`: unified bilingual text; later revisions override older wording.
- `public/assets/v47/cast-a/manifest.json`, `cast-b/manifest.json`: new actual runtime art.
- `scripts/prepare_cast_a_v47.py`, `prepare_cast_b_v47.py`: reproduction from retained generated masters.
- `docs/cast-a-v47.md`, `cast-b-v47.md`, `asset-integration-v47.csv`: prompts, sources, image handling and integration ledger.

Classroom and boss still block human voice tracks. V5.0 adds original short nonlexical formant-babble effects for professor/student dialogue and inner thoughts; these are synthesized game chatter, not sampled Nintendo speech, intelligible human recordings or browser TTS. The three locally stored real recordings remain: SoundCloud closing warning14.210625s; edited Admiralty26.310s (next station/interchange only); HKU12.408s. Subtitles follow the actual audio clock and keep transparent backgrounds. Runtime never loads SoundCloud/YouTube. Earlier source/audio ledgers remain under `docs/audio-v45.md` and `docs/audio-v46.md`; recordings are not represented as our original or official licensed audio. Existing environment music, footsteps, alarms, event/clear/failure effects and voice ducking remain. New premium mechanics use the existing synthesized skill sounds with layered clearing pulses. The34 new local WAVs (30 chatter syllables and4 gentle interaction cues) are reproduced by `scripts/create_audio_v50.py`; exact durations, source status and uses are recorded in `docs/audio-v50.csv` and `docs/audio-v50.md`.

## Verification and limitations

Use `npm test`, `npm run typecheck` and `npm run build` for the real project checks. `node --experimental-strip-types scripts/audit_v4.ts` validates1282 registered image paths/dimensions and all8 original-student/route model flows. `node --experimental-strip-types scripts/audit_v50.ts` checks56 complete ordinary-action model flows (14 students ×2 routes × standard/assisted),28 runner seeds and all six incident mechanics. These deterministic simulations are distinct from browser play or human assessment of visual quality.

The current revision's actual test/build/browser outcomes and remaining checks are recorded in `docs/verification-v51.md`; `verification-v50.md` preserves the previous revision's checkpoint. All new art has retained generated masters, prompts, crop/hash metadata and proofs. Browser review distinguishes direct UI interaction from accelerated automatic full journeys. Physical-phone input, Safari/Firefox and independent native-speaker audio review are not comprehensively re-tested in this revision. Browser audio still needs the first user gesture. There is no account/cloud synchronization and no claim of completely hand-animated assets.

Production builds omit authoring `sources/` and `proofs/` copies from `dist/` after checking every registered image/audio URL. Originals, processors and provenance stay in the source repository/ZIP. This keeps the hosted runtime under the deployment size limit without removing in-game art or audio.
