# V5.5 verification —13 December2026 HKT

## Scope

Passport footer/frame, native-only free skills and canonical product prices, four homepage themes, three seated-NPC anatomy repairs, personality-specific repeated-error thoughts, harder balance and timing games. Existing five-chapter game flow, nine incident stories/six mechanics, save history and purchased items are retained.

## Checks

- `npm test`:315 passed, zero failures. Added economy, visible shop-render, mistake-thought, train-asset and difficulty coverage. Existing tests were updated only where the requested paid-slow rule, narrower targets or longer balance demo changed expected behavior.
- TypeScript and `git diff --check`:passed. Production build verifies every registered local asset and omits authoring sources/proofs from the deployed copy.
- `scripts/audit_rules_v55.ts`:56 full ordinary-input model journeys across14 students, both routes, standard and assisted play. All five chapters won, all six games and nine stories sampled. See `qa-v55-rules.json`; this is model simulation rather than a claim of manual play.
- Balance calibration:100 seeds per mode,150ms ordinary feedback corrections all finish with zero failures (slowest standard5.58s); idle/single-tap/held-direction strategies do not win. Timing window7%, pointer speeds0.9/1.2/1.5 after successful hits only. Balance demonstration11s contains4.4s interaction and both4.8s resolution beats; timing fits10s.
- All14 students start with exactly their native signature available; every other skill requires its shared positive fixed purchase price. Tests cover actual EN/ZH purchase-button labels, equipment after purchase, duplicate-purchase prevention and retained legitimate paid items. The old zero-price slow starter entitlement is removed; new paid receipts retain paid slow across reloads. No coins are deducted by migration.
- Home themes have fixed prices0/0/180/220 and global equipment. Previews use the actual image/weather helper and never mutate wallet, ownership or selected theme. Each scene uses a registered1280×720 generated image. Existing day and new rain are free; sunset and night require purchases.
-84 localized repeated-error lines across14 distinct personalities; tests cover second/fourth mistakes, one count per consumed event batch, pause, cooldown, reset and discarding old pending remarks. Random RPS outcomes are excluded. Active remarks are cleared when their challenge ends.

## Browser evidence

Managed Vite preview in Chrome at1363×936, logical game1280×720.

- Passport reviewed with nine titles in both languages. Panel client/scroll heights703/703; English titles fit two rows. The complete footer button and shadow end32.91 screen pixels above the lower border. All five chapter buttons remain visible. See `profile-frame-v55.md`.
- Fresh-wallet Luna shop shows only native Paper Shredder free, with five nonnative coin purchases including Time Buffer200. Returning paid items stay equipable. Bought shield180:wallet5000→4820 exactly once; signature label remained Paper Shredder and current equipment separately showed Shield.
- Home Scenes is before Journal Scenes. Verified full16:9 left preview and product thumbnails without clipping, explicit free labels and correct purchase prices. Equipped free rain:wallet5000 unchanged, actual home changed to rain with42 animated streaks plus glass drops. Night home showed18 twinkling star elements; sunset showed10 falling leaves. Default landing still showed four original students unselected. Weather ignores pointer input and reduced-motion/gentler-effects stop its animation.
- Repeated actual wrong math answers:one-second penalty each, the second error produced Luna's magic-themed thought. Its bounds began787.98px horizontally, beyond the question panel's695.33px right edge. Repeated wrong memory inputs produced Hugo's detective-themed thought at42.59px left/324.23px top, clear of the event panel and NPCs. Text/counter changes were observed through normal controls, without hidden-state mutation.
- Repaired Aurora train scene inspected in the game:the adjacent navy-uniform NPC has two connected lower legs/socks/shoes grounded on the carriage floor. All three before/after generated repairs were separately inspected; the other11 plates retain their approved art. See `train-v55.md`.
- Final accelerated ordinary-control browser pilot using Aurora/Admiralty reached the report with all five chapter grades, zero failures, zero missing images and no game-origin console errors. Incidents sampled janitor/visitor/classmate and rps/timing/balance. Boss spawned209, peak25 visible,4 cleared. The live held-key polling is restricted to live control so it does not overwrite the demonstration/pilot's ordinary steering input. No model state or rules are bypassed to win. This run is accelerated, not human-paced playtesting.

No new human listening claim is made; V5.4 audio remains covered by the existing mixer/PCM regressions.
