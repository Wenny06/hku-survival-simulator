# V4.7 verification — 12 December 2026 (Hong Kong)

## Automated checks

- 177 current rule/resource/economy tests pass; zero failures or skipped cases.
- Strict TypeScript passes. Final production build is run again by the publishing workflow.
- Original four students × both routes: eight deterministic ordinary-action model playthroughs pass at 1/120s. `qa-v4-model-results.json` contains the individual outcomes.
- Runtime registry: 929 unique image keys, every file exists with its declared dimensions; 475 belong to the ten new fixed students. PNG exports retain actual alpha. All new front/portrait/classroom idle alpha bounds have a regression check for meaningful visible scale.
- Three normal marketing rescues work; the fourth call fails once. Each rescue freezes lecture/resources and keeps its own eight-second clock. Wrong/late answers fail. Caught sleeping/eating bypass rescues and fail immediately.
- Resource grace, slower 1.8/s and1.5/s drain, inclusive40/20/0 thresholds, nested1/2/3 locks, recovery and double-zero failure pass.
- Six ability types complete model storm rehearsals. Aegis expires at10active seconds. Supernova clears exactly three waves and protects8seconds. Storm time remains30seconds; use cannot be repeated within one attempt.
- Fixed purchases, exact wallet deduction, no negative balance, duplicate purchase, reload, per-student equipment and one-time exact legacy cosmetic refunds pass.
- Guided lessons reject wrong input, retain a2s memory preview, do not time out recall, require piece/slot pairs, block demo luggage, wait for the shadow and clear held input on pause.

## Actual browser checks

Performed in the existing Chrome cloud browser against the managed Vite preview. All interactions used the browser UI. Read-only DOM datasets captured the developer rehearsal results. Automated full routes use the existing dev-only ordinary-action pilot with accelerated active simulation; they are **not claimed as human manual full playthroughs**.

| Full-route case | Character / ability | Outcome | Chapter stars | Missing textures / failures |
| --- | --- | --- | --- | --- |
| Admiralty Centre | Aurora U01 / Deadline Shield |Complete report,4.6overall|5 /3 /5 /5 /5|0 /0|
| HKU Main Campus | Rowan U07 / purchased Celestial Aegis |Complete report,4.6overall|5 /3 /5 /5 /5|0 /0|
| HKU final corrected-art regression, Chinese UI |Same U07 / Aegis |Complete report,4.6overall|5 /3 /5 /5 /5|0 /0|

The final HKU report has energy100, stamina72.8333, five correct classroom reactions, zero call-outs, zero failed attempts. Boss:209spawned, peak24,15cleared. Aurora's shield route has209spawned, peak26. Stable U01/U07 IDs remain through the entire actual phase trace. Art normalization, native food poses and the completed classroom HUD were visually checked after the last export correction.

Manual UI checks:

- Collection has ten distinct illustrated fixed students; no create/edit/name/gender/wardrobe controls remain.
- Aurora preview, actual integrated sleeping bedroom, and the new Rowan food-in-hand classroom pose have coherent proportions and no pasted water-bottle/food overlay.
- Aurora unlock:1915→1235 (680exact); refresh preserves selection, ownership and wallet.
- Rowan unlock:1691→1531 (160exact). Aegis purchase/equip:1531→31 (1500exact). Reload/full HKU route keeps the equipped Aegis. Supernova remains disabled when unaffordable.
- The retired-cosmetic refund credits160once in this browser and does not repeat on refresh. Old original-student titles remain accessible.
- Returning Home and clicking Rowan again opens his saved passport, two full clears, titles, best4.6result and all five chapter choices. These runs are separate from Aurora and the original students.
- Alarm guided movement and left/right escape require input before Next. Maze lesson can be completed around luggage into the target. Runner memory, sort, maths, silhouette and five-piece check-in lessons respond to their real visible controls. Classroom wrong-example feedback, matched reaction, nap, wake, food and marketing-answer steps all complete. Boss movement/Q lessons complete.
- Language change preserves a completed guided step. Chinese rule reference explicitly explains matching nearby classmates, food/sleep catches,3rescues,4th-call failure, resource rates and40/20/0locks. Guided IP and marketing answer labels were localized after inspection.
- Ten-second Aegis activation was visually inspected with guardian rings/feathers. Pausing at9.7s freezes its remaining time; Resume continues from that value.
- Lazy loading now preloads original resources, library portraits and the active new character only; switching students queues that student's missing pose set and disables Start until ready. Subsequent browser loads were much quicker after the change.

No game-origin console errors were observed during the browser checks. The cloud browser extension emitted its unrelated metadata message.

## Explicit limits

- Supernova's mechanics and six-skill survival were exercised by rule/model tests; its expensive purchase was not earned and bought in the manual browser session. The UI affordability case was checked.
- Guided practice is an assisted, isolated teaching sandbox with controlled examples, not a second complete scored campaign. Looping demonstrations are local Canvas animations, not downloaded video files.
- Several generated animation frames intentionally reuse a valid pose, mirror it, or add a small bob. Exact reuse/source metadata is retained. New characters are not advertised as40unique hand-drawn frames each.
- Physical mobile devices, Safari/Firefox and independent native-speaker audio review were not comprehensively re-tested for this revision. Existing audio recordings/cues remain unchanged.
- Browser-local coins/unlocks/titles are profile/origin specific; no cross-device/account sync or active-run resume is provided.
