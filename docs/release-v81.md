# V8.1 — Games & Chapters selection and gameplay previews

- Rename the entry and viewer to Games & Chapters / 游戏与章节. Keep the entry
  visible before any full clear, disabled with a small lock and unlock hint.
  Its dimensions, font, padding and border match the Achievement Album button.
- Ordinary minigames and chapters ask only for a cleared student. Boss practice
  additionally offers a deduplicated, price-sorted pool of every skill recorded
  in any cleared student's saved setup, plus the existing difficulty selection.
  Revalidate the global skill pool at start and retry; do not grant ownership.
  Celebration/report styles are retained silently from the selected student's
  saved clear, and previous home selection is restored on exit.
- Replace all nineteen catalogue stickers with 16:9 captures of the actual
  production gameplay UI: fourteen minigames and five full chapters. Images are
  compressed JPEGs; the manifest includes every runtime thumbnail URL.
- Pure running alone accelerates smoothly from 680 to 1224 world units/second
  across 120 active seconds (1.8×). Arcade-only obstacle spacing leaves a viable
  jump window at peak speed. The complete runner chapter's speeds stay unchanged.
- Needle rotation increases from 1.65 to 2 rad/s (~21%). Preserve the launch,
  visible landing, deflection and retry animation durations in play and demos.

## Validation

- All 740 automated checks pass; TypeScript and git whitespace checks pass.
  Progressive running tests cover monotonic speed, unchanged full-chapter speed,
  60/120 FPS and 32 complete 120-second seed runs with visible-obstacle control.
  Needle animation, collision and retry regressions pass.
- Browser review confirms the locked entry, equal button dimensions, ordinary
  student-only selection, and Matthew actually entering and restarting Boss
  practice with Ant recorded by Aria. Pause-return retains normal home selection.
  Chinese/English catalogue layouts and real thumbnail loading were inspected.
- All 1,664 registered runtime URLs are present in the production build.
  Expanded distribution: 243,897,313 bytes.
- UI proof: [Chinese catalogue](proofs/v81-games-and-chapters.jpg).
