# V5.0 verification — 12 December 2026, Hong Kong

This revision implements demonstration-only onboarding, six race-incident mechanics, mouse face-puzzle input, revised illustrated shop/loading/report surfaces, twelve run frames per student, contextual thoughts and original nonlexical dialogue chatter. Standard25-second maze,120-second race,1-second wrong maths/IP penalty,2-second memory preview with untimed recall, resource rules, boss rules, ownership and opt-in progressive rescue remain unchanged.

## Automated checks

Checks below were executed against the V5.0 source. Browser journeys are explicitly distinguished from model tests.

| Check | Recorded result |
| --- | --- |
| Strict TypeScript | `npm run typecheck` passed after V5.0 integration and after the custom mouse-drag/fixture fixes. |
| Rules and resource tests | `npm test`:215 passed,0 failed (200 prior +7 runner +3 demonstration +5 resource/thought cases). |
| Registry and original routes | `scripts/audit_v4.ts`:1282 unique runtime image paths/dimensions verified; all8 original-student/route ordinary-action model flows completed. |
| Full cast/route model flows | `scripts/audit_v50.ts`:56 ordinary-action model flows (14 identities ×2 routes × standard/assisted),28 runner seeds, all six incident mechanics. Detailed data in `qa-v50-flows.json`. |
| Production build | Passed. 1480 registered URLs checked;1598 deployment files;142,640,417 bytes (136.0MiB). 259 authoring/proof files omitted from distribution; retained in source. |

The deterministic model audit uses the game's ordinary action methods at1/120s, including all six incident modes, four stairs questions each for maths/IP and full-cast resource identity checks. It is not a human playthrough or a substitute for visual/browser verification.

## Browser checks actually performed

Chrome used the real Vite page. Development fixtures use isolated in-memory storage, so test purchases and unlocks do not change player progress. Browser work uses normal visible UI controls and read-only DOM observations; no hidden success flag, model or timer is changed from browser evaluation.

| Check | Observation / status |
| --- | --- |
| Runner introduction, English/Chinese | Immediate actual-art demonstration, no Try button; Replay restarts the jump clip; no iframe or inner loading page. Slow visible keycaps, left short story and right scene/cue lane reviewed without overlapping text boxes. Language change preserved the demonstration. |
| Illustrated transit report | New perforated physical ticket art, live ratings/metrics and footer controls reviewed. Footer label contrast then strengthened with a cream chip. |
| Campus Store | Actual raster product icons, labelled coin balance and only Idle/Run preview controls reviewed. A skill preview displayed its active countdown without purchase. Laser preview beam/shockwaves strengthened and visually rechecked with4.9s countdown; F01 run preview used the new12-frame cycle. Student-card preview also reviewed. |
| Day loading scene | New title board and lower-right packing composition reviewed. Inherited CSS clipped the enlarged student and positioned the tagline incorrectly; those rules were fixed. Enlarged complete packing figure, readable title/progress and language change were visually rechecked on the new rainy transit shelter. The separate sunset library terrace and7 animated wind leaves were also reviewed; sunset progress was shifted upward to keep its music prompt inside the board. |
| Face puzzle | New left instructions/tray and right camera layout reviewed. Click-piece then click-slot successfully placed one piece. Native HTML5 drag was unreliable; replaced with a direct pointer-following drag ghost. Direct pointer drag was used to place all five pieces and reach CHECKED IN; the total timer continued and successful check-in locked before the transition. |
| Incident games | Match keyboard cursor/Enter and pointer swaps exercised; a valid row cleared3/6. Memory showed2s preview, no on-screen key pad, then untimed keyboard recall; five correct keys reached outcome while the total race clock decreased. Balance steering exercised; timing and generated RPS round/retry interfaces reviewed. Red incident label remained visible. |
| Sort | Two pointer selections swapped positions; Check order locked one correct place and moved the hero20%, with0s penalty. Small swap demonstration reviewed. Legacy low-contrast hint was fixed and rechecked as rgb(75,106,92) on the cream panel. |
| Full browser routes | Accelerated automatic ordinary-action browser journeys: U10→Admiralty Centre and M01→HKU Main Campus both reached all five chapter grades and final report,0failed attempts,0missing images. Active simulated times163.415s /163.290s. These are automated journeys, not unaided manual play. |
| Report themes / controls | Actual full journal, ticket and student-ID themed reports reviewed. Student report scrolled221px, grading summary expanded, and pinned footer controls remained available. |
| Classroom callout | Professor microphone close-up, frightened selected student, typewriter dialogue and cream VN panel visually reviewed without overlapping the normal HUD. |

## Regression issues found and fixed during review

- Removed the previous playable rehearsal/iframe path from the current onboarding UI; direct scene demos no longer trigger a secondary boot loader.
- Fixed inherited loading-page top/absolute rules so the larger packing student and tagline can occupy their intended safe regions.
- Replaced unreliable native face-piece dragging with direct pointer tracking, while keeping click-then-place input.
- Preserved finite/infinite timer distinctions: memory recall and the three new games have no individual countdown, while the main race clock continues.
- Fixed legacy cream-on-cream QTE clock and sorting explanation contrast.
- Matched the demonstrated match-board arrow/Enter controls to actual keyboard cursor input.
- New match boards reject/revert invalid swaps and refill with legal moves; balance requires actual steering; timing cannot score repeatedly on a single sweep.

## Resource/provenance checks

There are205 new runtime images (168 running phases,31 icon/object/effect sprites,6 scene/card skins) and34 original local synthesized WAVs. Source masters, complete prompts, alpha/crop/hash metadata and proofs are retained separately from runtime resources. Each of14 run cycles has12 genuinely distinct raster poses, a common per-identity scale, recorded virtual-ground/flight registration and matching game/shop/demo rendering. See `asset-integration-v50.*` and the four group-specific V5.0 ledgers.

The new dialogue sound is original nonlexical formant synthesis inspired by brief game chatter, not sampled Nintendo speech, intelligible human recordings or browser TTS. Existing local transport recordings remain as previously documented. See `audio-v50.md`/`.csv` and the earlier audio ledgers.

## Limits

Do not describe accelerated automatic browser journeys as unaided manual play. No complete fresh physical-phone, Safari/Firefox or independent listening-panel test has been recorded. A keyboard is required for full gameplay; mouse remains supported for sorting, puzzle placement and choice-style interactions. Browser sound needs the first user gesture. Records/unlocks remain local to the same browser profile/device; clearing site data clears them. Generated frame registration reduces visible jitter but does not imply every older pose is independently hand-animated. Production publication is verified separately through the deployment response; the final delivery includes the source archive.
