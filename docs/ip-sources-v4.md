# V4 IP silhouette expansion

Four new image-backed quiz targets were prepared from POP MART official web images on 12 December 2026 (Hong Kong). Existing Labubu stays in the v3 catalog and is not duplicated.

| Target ID | English / Chinese name | Official source page | Downloaded source |
| --- | --- | --- | --- |
| `crybaby` | CRYBABY / CRYBABY | [Crying Again Series — BABY BROWN](https://www.popmart.com/us/products/1532/crybaby-crying-again-series-figures) | [`crybaby.png`](https://global-static.popmart.com/globalAdmin/1727150198003____baby-brown____.png) |
| `twinkle-twinkle` | Twinkle Twinkle / 星星人 | [Official Twinkle Twinkle character badge; scarf-and-bench pose](https://www.popmart.com/us/products/9061/twinkle-twinkle-live-the-ordinary-series-figures) | [`twinkle-twinkle-icon.png`](https://prod-america-res.popmart.com/default/92890eec09668efed4cb7719cccb542b_____400x400.png) |
| `dimoo` | DIMOO / DIMOO | [Official DIMOO character badge; black cat hood and pink wings](https://www.popmart.com/us/products/3678/dimoo-the-missing-day-series-figures) | [`dimoo-icon.png`](https://prod-america-res.popmart.com/default/11b6893f71b95e73540c90384af8289f_____400x400.png) |
| `molly` | MOLLY / MOLLY | [Classical Retro 2 — You Are Not Alone Rebirth 2006 (Original Ver.)](https://www.popmart.com/us/products/1348/molly-anniversary-statues-classical-retro-2-series-figures) | [`molly-classic.png`](https://prod-global-static.oss-us-east-1.aliyuncs.com/globalAdmin/1719993983444____you-are-not-alone-rebirth-2006-original-ver____.png) |

The official Twinkle Twinkle product page identifies the series as 星星人 in its page title. Brand spellings CRYBABY, DIMOO and MOLLY are retained in the Chinese UI.

All four chosen sources contain genuine alpha. The preparation script preserves source alpha, crops foreground bounds, fits each image within 272 × 334 pixels, and anchors its base at y=366 on a transparent 320 × 400 canvas. Silhouettes use the exact foreground alpha, thresholded to a solid black shape. This is mechanical processing of downloaded images; no IP artwork was generated.

The selected variants include a scarf-and-bench Twinkle Twinkle, a cat-hood DIMOO, and a classic MOLLY with its display block and companion. These integrated product props remain visible in both silhouette and reveal. The Snow White MOLLY badge and three scene photos were investigated but are not runtime targets.

The manifest contains only these four new targets. CRYBABY, DIMOO and MOLLY should supersede the v3 same-ID name-only distractors during catalog merging. Category is `Designer toys` / `潮玩`, consistent with v3.

Original downloads are retained unchanged in `public/assets/v4/ip-expansion/sources/`. Exact download URLs, official page URLs, dimensions, SHA-256 values, usage status, extraction bounds, variant notes and limitations are recorded in `docs/ip-sources-v4.json` and the runtime manifest.

Verification: all 8 output PNGs are 320 × 400 with transparency; silhouettes and reveals share the same position and foreground shape. The contact sheet was visually reviewed. No remote service is needed to display these assets at runtime.

Copyright remains with the respective IP owners. Public access and official provenance are recorded; a redistribution license was not independently verified.

Rebuild: `python scripts/prepare_ip_v4.py` (Pillow required).
