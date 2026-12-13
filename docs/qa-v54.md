# V5.4 verification — 13 December 2026 HKT

This update is limited to the requested professor expressions, Chinese DDL wording and thoughts, balance/timing difficulty, classroom action audio, loading-book student stickers, default home tab and first-visit guide. Existing currency, ownership, history, classroom rescue rules and other game systems remain compatible.

## Automated checks

- `npm test`:296 tests passed, zero failures. The new runtime import in `runner-view.ts` explicitly includes `.ts` for Node's strip-types resolver; no test assertions were weakened.
- `npm run typecheck`:passed after final runtime integration.
- `scripts/audit_rules_v54.ts`:56 complete ordinary-input model flows across14 students, two routes, standard and assisted modes. All five chapters won; all six minigames and all nine incident stories sampled. Exact parameters and per-run outcomes are in `qa-v54-rules.json`. This is model simulation, not human-play difficulty validation.
- Timing tests cover11% hit window, success-only acceleration0.72/0.95/1.18, assist scaling, and separate-pass arming. Balance checks include no idle completion, no held-direction exploit,100 seeds and ordinary150ms steering corrections.
- Professor tests cover four actual alpha assets and seeded nonrepeating active-time cycling, pause and long ticks. Audio tests cover real nonempty local PCM, duration, unique waveforms, bounded peaks and cancellation of active/pending snores without stopping ambience.
- Source copy audit excludes the retired Chinese translation and verifies150 distinct localized thoughts across ten contexts. Loader tests verify three actual game identities and two sequential decorated leaves.

## Browser observations

Managed Vite preview, Chrome,1363×936 viewport; the game uses its existing1280×720 logical plane.

- All seven spotlight-guide steps visually inspected in Simplified Chinese. All seven inspected in English, with every card's scroll height equal to its client height194px: no card overflow, clipped controls or overlapping highlighted targets. Steps cover students, campus, store/coins, collection, achievements, tools and Start.
- Completed guide, reopened it from home settings, skipped it, switched language and replayed it. Confirmed default home page has the four original students unselected and Start disabled.
- A returning-device fixture with `guide=1` displayed the guide and removed that parameter after presentation. Skipping then reloading did not show it again. Tests separately verify genuine empty-storage first visits, legacy returning visits and denied-storage fallback. The test fixture uses isolated storage and never writes production game progress.
- Loading at95% inspected in daylight, rain and sunset. All three transparent student identities loaded. Breeze-triggered page changes were inspected; student photos, map/calendar details and the static title/progress lane remain separate.
- Actual classroom quiz inspected with Luna on the left and a new funny microphone professor bust on the right; question, answer choices and timer remained readable. Random expression timing is additionally covered by unit tests.
- Actual balance and timing incident input views inspected: narrowed central green balance area,11% yellow timing target, intact key/button cues and janitor artwork.
- A complete accelerated browser walkthrough using Luna, HKU Main Campus and ordinary pilot controls reached the final one-page report. Five grades present, zero failures, zero missing images, no game-origin console errors. Sampled stories:janitor, visitor, classmate. Sampled games:rps, timing, balance. Boss spawned209 objects, peak25 visible,25 cleared. This accelerated walkthrough is not a claim of human-paced playtesting or audible listening.

## Review entry

The normal production URL retains once-only first-device behavior. Append `?guide=1` to explicitly test the guide on an existing device; it consumes the query when first displayed. Settings → Home-page guide can replay it later. This does not reset coins, characters, achievements or saved settings.

The four new audio effects were verified structurally and through the mixer regression tests. No human listening sign-off is claimed. Browsers which deny sound autoplay still require the existing first key/click to unlock audio.
