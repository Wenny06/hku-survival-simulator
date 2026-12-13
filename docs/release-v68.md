# V6.8 — full-site audit and targeted repairs

13 December 2026, Hong Kong. Existing prices, rewards, difficulty, music levels,
35-second Boss duration, seven-second post-effect cooldown and skill durations
are unchanged. No external leaderboard or database was added.

## Confirmed repairs

- Achievement Album and Play Records now share the same 160×36 logical-unit
  button geometry, font and padding. Completed-card hints are small, regular
  grey text inside the existing card, without an additional external row.
- Aurora, Celine and Nico had knee-cropped pencil-reach sprites. Three complete
  transparent crouches repair those classroom poses and their identical
  packing-animation aliases. New measured head/body bounds preserve local,
  non-overlapping thought placement. Other characters and poses are retained.
- Runner incident practice now explains each of its six actual controls. The
  matching, balance and timing games no longer inherit a typing-game prompt.
  The timing coach leaves the moving pointer running instead of forcing an
  incorrect Space press to dismiss a frozen first instruction. Sort and face
  puzzle copy now mentions the real mouse controls.
- The assisted classroom warning meter uses its actual longer looking duration
  rather than the standard duration, removing the initial full-bar plateau.
- Home settings now traps Tab across its eight buttons/input, closes with Escape,
  restores focus, preserves focus through translated/toggled settings and blocks
  activation of underlying home actions. Its volume slider remains keyboard
  operable. Rehearsal preference updates retain a legitimate zero volume.
- Sequential saves from already-open equipment viewers merge current persisted
  choices, preserving other students' abilities/celebrations and shared report,
  loading and home styles. Per-field pending edits survive failed writes and
  merge with newer unrelated choices after storage recovers. Successful saves
  clear pending fields; a temporary failure cannot permanently pin stale data.
- Audio manifests, downloads and decoding have bounded eight-second loads.
  A stalled optional file cannot indefinitely prevent music or hold an arrival
  announcement open. Expired sounds do not play late. The same safe manifest
  loader handles narration metadata during startup; malformed entries are
  ignored. Existing songs, sound effects, volumes and scene policies are kept.

## Live browser coverage

Managed Chrome at 1363×936; the game's existing 1280×720 logical surface scales
within that viewport. Fixtures used isolated storage, leaving player saves alone.
Every row below completed all five chapters through the ordinary-input QA pilot,
with zero failed attempts, five chapter grades, no missing images and a 35-second
Boss result. These were accelerated integration runs, not human-paced difficulty
assessments. Both campus render/narration routes were exercised.

| Campus route | Students completing the full flow |
| --- | --- |
| Admiralty Centre | Matthew, Ethan, Aurora, Nico, Felix, Aria, Luna |
| HKU Main Campus | Chloe, Iris, Celine, Jade, Sienna, Rowan, Hugo |

- All fourteen equipment selectors showed the correct student without changing
  the selected game character. Skills, celebration and report categories were
  checked; Luna's celebration preview retained the full image and controls.
- All six shop categories rendered with no broken images and panels contained
  within the game surface; product grids retain their intended internal scroll.
- The passport links both measured 170.375×38.328 CSS pixels. Home hints measured
  9.584px, weight400, rgb(137,148,147), and stayed inside their character cards.
  Both English and Chinese home cards were visually checked.
- Settings Tab visited language, sound, volume, motion, both scene links, guide
  replay and Close before wrapping. Escape closed the dialog and returned focus
  to Settings. Home on the slider reached zero.
- All eleven first-entry guide steps were inspected. The one-time free character
  unlock cost zero, changed collection count from0 to1, restored ordinary prices
  for remaining characters and removed the unclaimed-gift badge/arrow.
- The three repaired crouches were selected through actual classroom action
  buttons and visually checked on both campus backgrounds.

## Automated and asset checks

- Full suite: **514 passed, zero failed**. TypeScript and source-diff checks pass.
- Separate model audit: 400 runner runs (200 seeds × standard/assisted) completed,
  covering all six incident games and ten NPC stories; each selected three
  distinct games/stories. 256 classroom seeds completed. 384 Boss/skill samples
  were inspected for timing/cooldown/state invariants, without treating heuristic
  pilot collisions as an application defect.
- Runtime registry audit checked1,268 non-IP keys and file dimensions. All fourteen
  character families, failure poses, train scenes and thought bounds were checked.
  Active student sprite URLs are897: six old bend/packing URLs are replaced by
  three shared corrected URLs; tests still cover every registered sprite.
- Audio checks cover71 tests and174 manifest entries; all declared primary audio
  files exist. Equipment storage adds nine stale-viewer/quota/recovery cases.
- Existing best-record exclusion, immutable archived cards, first-look entitlement,
  canonical prices, scene transition policy and persistent demo-loop tests pass.

See `character-audit-v68.md` and `audit-ui-storage-v68.md` for asset provenance and
the storage review. Generated assets and measured crop metadata are source
controlled; original illustrations remain available in the source repository.
