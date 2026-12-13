# V6.3 layout self-audit

This audit covers the real UI paths for home, collection, settings, passports,
shop categories, equipment categories, chapter failures, the three final-report
skins, demonstrations and runner incidents. It complements the separate student
sprite audit. It does not claim that a CSS source review replaces browser checks.

## Confirmed finding

The loading-scene shop preview rendered the selected student's name, quotation
and signature ability beneath the journal illustration. Those labels describe
the wrong product: the chosen loading scene has its own name and description.
This was confirmed in the browser and handed to the integrating agent for a
targeted `campusShopHTML` correction. Report previews intentionally retain the
student's identity because they are personalised report cards.

## Browser layout evidence

The integrating agent measured the actual DOM after loading. Coordinates below
are CSS pixels in the captured browser; the game surface ran from y=84.656 to
y=851.344. The UI retains its 1280×720 logical plane when scaled for landscape
screens.

| Surface | Observed containment |
| --- | --- |
| English home settings, including both new scene links | Panel y=129.61–806.375. Client/scroll height both 673. Close button bottom 734.7 and final note bottom 767.1 remain inside the panel. |
| English classroom demonstration | Story y=173.03–822.6, client/scroll height both 650. Start Challenge bottom 778.875 remains within the story and game surface. |
| Long demonstration caption | Client/scroll height both 82; the inspected two-line caption is not clipped by the control lane. |
| Passport with nine earned titles | Panel y=114.469–821.516, client/scroll height both 703. Footer bottom 795.03 leaves approximately 26px below it; chapter grid ends at y=652.1. |
| English home-scene shop | Main layout and product actions fit. Products client height 445 versus scroll height 811 represents its intended internal product-list scroll, not hidden content. |

No additional CSS override was justified for these measured surfaces. In
particular, increasing every modal's size or reducing all text would change
working layouts without addressing the reported image fragment.

## Source-level containment review

- Home and collection use the same 250-unit student-card slot. Selection and
  equipment are separate controls; the equipment button has reserved bottom
  space rather than covering the quotation or portrait.
- Passports reserve a footer row. Earned titles have a bounded 53-unit list with
  internal scrolling, so additional titles do not grow the entire sheet without
  limit. Nine titles were browser-verified; the maximum-length list was reviewed
  structurally rather than claimed as a separate browser capture.
- Shop columns use `min-width:0` and `min-height:0`; six category buttons can
  wrap. Product lists scroll independently. Preview illustrations are contained
  in a clipped stage rather than painting over adjacent product cards.
- Equipment has a fixed 664-unit sheet, a horizontally scrollable student
  selector, and a separate scrollable item grid. Celebration thumbnails reserve
  118 units with `flex:none` and `object-fit:contain`, preventing the former
  collapsed-card clipping.
- Failure panels bound the text/action column with its own vertical scroll.
  Student failure portraits retain their own identity and fit the side column.
- All three report skins use explicit row budgets. The many-title variants
  release additional room for title rows; footer actions have fixed height and
  do not depend on the chapter rubric's text height.
- Event and stair panels have height limits ending within the 720-unit game
  surface; long descriptions use their existing internal scroll. The face
  camera and draggable tiles remain inside their frame.
- Achievement albums use their own 658-unit scroll surface. The longer roster
  does not push controls outside the game surface.
- Boss skill text and countdown are in a bounded HUD. Duration and cooldown
  arithmetic are audited separately from the layout, so a readable label cannot
  conceal an incorrect cooldown rule.

The UI uses the same logical geometry in PC and mobile landscape. This audit
preserves that established scaling and does not introduce a separate redesign.
