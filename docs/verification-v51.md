# V5.1 verification — 12 December 2026, Hong Kong

This update addresses the supplied Chinese loading overlap, rain preview overflow, mismatched library thumbnail, unreliable store run preview, incorrect maze crowd occlusion, misplaced movement key hint, clipped classroom keycaps and scrolling report.

## Completed automated checks

| Check | Actual result |
| --- | --- |
| Strict TypeScript | `npm run typecheck` passed at the integrated V5.1 checkpoint. |
| Rules/resource/UI contracts | `npm test`:229 passed,0failed. Includes6 new report/loading/shop contract tests,5 metro regressions and3 shop regressions in addition to the215 earlier checks. |
| All original students/routes | `scripts/audit_v4.ts`:8/8 complete ordinary-action model journeys won;1282 previously registered images checked. |
| Full14-student routes | `scripts/audit_v50.ts`:56/56 model journeys won (14 identities×2 routes×standard/assisted), all5chapters each; six incident mechanics exercised. Current result is copied to `qa-v51-flows.json`. |
| Production build | Passed with64 transformed modules. Distribution verifies1483 registered URLs, excludes264 authoring/proof files (239,925,418bytes), and contains143,666,721 runtime bytes (137.0MiB). |

These model journeys use ordinary gameplay methods at deterministic simulation steps. They are not unaided manual play or proof of the appearance of the rendered scene.

The new pure-render tests verify all3 physical report themes in both languages, all5 chapter cards and every grading component, all9 metrics, earned titles and footer controls, with no collapsed/scrollable report content. Story continuation produces no fabricated challenge grade. Names are escaped and duplicate title awards produce only one badge.

Loader tests cover a single progress surface, five untitled turning paper leaves, no character/name markup, monotonic real progress (95% remains95% after a lower/invalid update), language changes preserving95%, first music start only once,100% clamping and listener cleanup. The visible UI never moves with a flipping leaf.

Shop tests verify all14 students remain available, pose/run controls are absent, exact background and report resources are used for product images and previews, the rain layer is contained to the stage, and previewing never buys/equips/spends coins. Existing ownership and histories remain unchanged.

## Implementation and resource status

- Loading uses CSS 3D perspective with a physical cover, separate paper leaves, thickness, ribbon, shadows and breeze. It does not claim a WebGL engine or an externally recorded video. Static title/progress controls occupy an independent layout; no character name is rendered.
- Store scene previews reuse the same `bookVisualHTML` and matching scene resource. Rain uses a local clipped `.shop-rainlayer`; the previous page-wide weather layer is removed from the shop.
- The complete final report is one fixed sheet. Its outer illustrated skin is decorative; live text and metrics use a clean inner paper grid. No scrolling or expanding grading sections remain.
- Maze play and its Canvas demonstration share one `metroRenderPlan`. Each person and foreground fixture is sorted by feet on the ground plane. The demonstration no longer places a random unchecked crowd or crops every person based only on the hero's position.
- Crowd spawn checks walls and existing feet; no invalid random fallback is kept. Movement prevents feet from interpenetrating while respecting fixed obstacles. Standard25s and assisted35s deadlines remain.
- Movement hint keycaps are in a dedicated HUD surface; classroom action keycaps sit inside their cards. The existing game running animation remains, while store running is deliberately removed.
- New V5.1 background generation sources, prompts, hashes and conversion metadata belong with the V5.1 asset ledger. Final resource/build counts must come from the completed manifest/build, not estimates.

## Browser verification

Chrome used the managed Vite preview with isolated development fixtures and normal visible UI actions/read-only DOM measurements. No hidden model flags were changed through browser evaluation.

| Surface | Actual V5.1 observation |
| --- | --- |
| 3D book loader | Morning English and Chinese reviewed, including cover opening, five moving paper leaves, breeze button and no character/name. Rainy Chinese loader at95% had100.06px gap between title group and progress; no copy-column overflow. Sunset English95% and the live Chinese switch were also reviewed with the same100.06px gap/nooverflow;95% remained95%. Language change also preserved the live progress in tests. Backgrounds are the newly generated study room/shelter/indoor library. |
| Rain/library store previews | Actual preview buttons switched between rain shelter and indoor sunset library; both thumbnails and stage use matching local images and the same animated book. Stage bounds345×364px, overflow hidden; rain is constrained to that stage/window. No full-page rain overlay or full-size character behind the scene. |
| Store pose controls | Students tab contains14 choices; count of pose controls/data-act shop-pose is0. The unreliable running exhibition was removed. Physical ticket/report preview reviewed separately from the avatar. |
| Maze demonstration | Chinese introduction and a later moving frame reviewed. All crowd/props/hero now use the same collision-safe positions and foot-depth plan; corner guidance remains in the separate lower key lane. |
| Real maze | Started the challenge and held D450ms. Stable top-left arrow/WASD key group, green player marker,25s deadline and crowded scene reviewed; old floating key-hint absent. |
| Classroom | Six action keycaps measured fully inside their respective cards; no horizontal card overflow. Chinese and English scenes reviewed. The rescue-count label then received a cream badge and its low-vitals message was placed below it; final browser measurement showed6.39px clear gap below the sleep/eat controls. |
| Final reports | All3 skins in both languages checked. Four remaining theme/language combinations were measured:5chapter cards,9metrics,3footer buttons,0outer or inner overflow; journal Chinese and student English reviewed visually. Scroll wheel left report and paper scrollTop0 with scrollHeight equal clientHeight. |
| Admiralty Centre full route | U10 accelerated browser ordinary-action run completed all5chapters with0failures and0missing images; active simulated time160.556s, maze11.986s remaining. This is automatic, not a human playthrough. |
| HKU Main Campus full route | M02/Ethan normal-speed browser ordinary-action run (`normalSpeed=true`) completed all5chapters with0failures and0missing images. Active simulation163.164s; maze9.587s left; check-in70.172s left; boss30s. It is automated input, not an unaided manual playthrough. |

The first report snapshot exposed no overflow, and the previous cream-on-cream explanation text/cropped cap issues are no longer present. A final source archive and native publish response accompany delivery.

## Limits

The fixed1280×720 game composition scales with the viewport. A single-sheet report necessarily uses compact secondary grading text; core ratings, metrics and actions remain separate from decoration. This revision has not yet established a fresh physical-phone, Safari/Firefox or independent audio-listening-panel result. Browser sound needs a user gesture. Records/unlocks stay in the same browser profile/device; clearing site data clears them. Publication and final source archive are verified separately after the matching source is built and saved.
