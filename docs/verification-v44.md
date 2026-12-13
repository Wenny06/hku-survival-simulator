# Verification — V4.4

12 December 2026, Asia/Hong_Kong.

## Automated checks

123 tests pass, zero failures/skips. The added tests cover fresh locked state, reload persistence, unique title collection, per-student isolation, the paired best grade, cross-tab merging, untrusted data parsing, storage failure fallback, ordered full-day qualification, one-time awards, practice exclusion and two-frame food texture selection. Retained gameplay/resource/timer/audio rules remain covered. Strict TypeScript checking and the production build pass.

Eight student/campus combinations complete all chapters and the boss through ordinary model actions at1/120s; final classroom energy100%, stamina83.2%, four foods and no call-out. All441 registered runtime images have unique keys and verified local files/dimensions. All24 new eating PNGs have real alpha and baseline310, with distinct hold/consume frames.

## Actual desktop Chrome checks

Two current-revision full routes were completed using the development-only ordinary-input pilot at accelerated speed (300 simulation steps per rendered frame): Matthew/Admiralty in English, Iris/HKU in Chinese. Both had zero retries/collisions, no missing textures, 60s classroom survival and30s boss survival. These are not new normal-speed or human manual runs; V4.3's earlier normal-speed evidence is preserved separately.

Real pointer/keyboard UI actions then verified:

- Fresh uncompleted characters stay locked after repeated card clicks.
- A genuine ordered full-day clear stores one title and unlocks five chapter buttons.
- Fresh navigation followed by an actual reload preserves the earned title and counter.
- Each of alarm, metro, runner, classroom and boss launches through its real chapter button with Matthew and the selected HKU campus intact.
- A complete classroom practice, driven by the guarded development pilot through ordinary actions, shows Practice Complete and returns to the passport with full-clear count still1.
- An uncompleted Chloe remains locked. Completing Iris does not replace Matthew's history.
- The stored title renders correctly as Fully Recharged Scholar / 满电学者. English and Chinese chapter controls were observed.
- Escape closes the passport and restores focus to the selected student. The panel/footer fit the desktop game canvas, without control/text overlap.
- Chloe's new actual burger grip and Ethan's new cola grip were visually inspected in the live classroom. Every character's six poses were also reviewed in the contact proof; no bottle or independent food overlay remains in eating frames.
- No game-origin console errors were observed.

Summarized observed data is in `qa-v44-browser-results.json`. The practice pilot respects the real stored unlock and cannot seed a completion. Production disables all fixtures and pilot activation through `import.meta.env.DEV`.

## Limits

No new human manual full playthrough, physical iOS/Android test, broad Safari/Firefox regression or native-speaker audio review was performed. Local histories depend on the current browser/profile and retained site storage; they do not sync to an account or recover closed runs from older versions. No new human voice or claimed official recording was added. Hosting audience remains unchanged.
