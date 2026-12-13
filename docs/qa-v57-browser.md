# V5.7 focused browser verification

13 December 2026, Hong Kong. Checked the managed Vite preview in Chrome at a1363×936 viewport. All checks used DEV fixtures with isolated in-memory device storage; real player ownership, coins and guide history were not modified.

## Equipped homepage weather

- Rain homepage: visible moving rain streaks over the actual menu background. Computed particle animation was `home-rain55`, running. The real audio mixer reported `menu:rain`, with only `bgm_v56_healing` and `amb_v56_rain`, context running/unlocked and audible state true.
- Purchased/equipped sunset through the real Campus Store controls using fixture coins, then closed the store: actual menu switched to sunset/leaves. Mixer switched to `menu:sunset`, healing BGM plus `amb_v56_leaves`; rain was no longer an active loop.
- Enabled “reduce shake and flash” through Settings: `.gentle-home55` was present while leaf animations remained running. Calm ambient motion is independent of the game shake/flash preference.
- Night homepage: real menu star particles used running `home-star55` animations at differing visible opacities; mixer used `menu:night`, healing BGM and `amb_v56_breeze`.
- Audio verification here inspected the live WebAudio context and active mixer loops. It does not claim a separate human listening test. Automated mixer tests cover pause/mute/unlock, stale decode cancellation and leaving the menu.

## Sorting and demonstration

- Entered the real first stair at0% with five unlocked, enabled tiles.
- Mouse-clicked two tiles: order changed; found count stayed0/5, matched count0, disabled count0.
- Clicked the real Check Order button: found count became1/5 and exactly one correct tile gained its checkmark, matched class and disabled state.
- Inline illustration fit inside the existing panel and included a separate miniature Check Order button. Its sort-specific8second cycle demonstrates two clicks, an unrevealed swap, explicit check and then lock/reveal. Matching retains its previous4.8second cycle.
- Runner chapter demo at its balance segment rendered the shared standard rail as `left:42.08%;width:15.84%`, equivalent to the new ±0.18 steady region. It retained the current arrows, scene, character and production game panel.

## Penalty thoughts

- Made two wrong maths choices using real controls with Luna: observed two one-second queued penalties and the normal personality aside. Bubble was immediately above Luna with a short tail, clear of the maths panel.
- Made two wrong memory inputs with Hugo, including the normal refreshed preview: observed the personality aside immediately above Hugo, clear of the right-side incident game.
- Both bubbles reserved the whole sentence height before typewriting. Ordinary thoughts and reading duration were unchanged. Final integration accounts for the actual Phaser image origin as well as display size.

## Browser full journey smoke check

Ran the existing accelerated ordinary-input QAPilot with Luna/U10 on HKU Main Campus. It reached the final report with all five chapter grades, zero failures and no missing images. Incident mechanics were timing, memory and match; stories were visitor, travel-card and lost-kitten. Boss spawned209 objects, peaked at26 visible, destroyed26. The browser error log was empty.

This is an accelerated integration smoke check (`normalSpeed:false`), not a human-paced playthrough. The separate model audit in `qa-v57-rules.json` covers56 complete five-chapter flows across all14 students, both campuses and standard/assisted settings, all six mechanics and all ten stories. Full regression suite:343 passing tests; TypeScript check passed.
