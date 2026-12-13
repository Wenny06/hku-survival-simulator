# V5.0 runtime art integration

The revision adds **205 registered runtime image files**, with original generated masters kept separately from runtime files. The combined registry audit reports1282 unique image keys and paths. `asset-integration-v50.csv` maps every new runtime key to its source master, source SHA256, use and output SHA256. It complements, rather than replaces, the original asset IDs and earlier integration ledgers.

| Group | Count | Runtime use | Reproduction |
| --- | ---: | --- | --- |
| Motion A |84|12 right-facing run phases each for M01/F01/M02/F02/U01/U02/U03|`scripts/prepare_motion_a_v50.py`|
| Motion B |84|12 right-facing run phases each for U04–U10|`scripts/prepare_motion_b_v50.py`|
| Icons, RPS, match items, FX motifs |31|Illustrated shop products, three cute RPS objects, six match items, six layered ability motifs|`scripts/prepare_icons_fx_v50.py`|
| Loading environments/report skins |6|Three different loading places; physical journal, ticket and ID report artwork|`scripts/prepare_scenes_cards_v50.py`|

All new art was generated as raster artwork with the built-in image generator. Exact prompts and selected masters remain in each `public/assets/v50/*/sources/` directory. These are not cropped screenshots of game UI, emoji fonts or resized placeholder symbols. The original four identities and ten existing fixed students are the run-frame appearance references. No default character was redesigned.

The run frames are192×288 true-alpha canvases,12 distinct frames per student,16fps. One uniform scale and one render correction per identity apply across the whole cycle. Virtual contact baseline282 and recorded `flightLift` preserve airborne leg movement. Connected subject segmentation and measured alpha bounds determine crops; the processor does not blindly divide the atlas into nominal equal cells. Head/torso registration reduces lateral wobble. Main scenes, shop preview and demonstrations share this runtime frame selection and scale correction.

The31 icon/object/motif sprites have real transparency. FX motifs are layered with live Canvas particles, rings, beam motion and fades; they are not an opaque overlay pasted across the avatar. Report backgrounds contain no baked player names, scores, controls or statistics: live DOM fills the physical card shapes. Loading environments have distinct composition, with rain and wind/leaf motion rendered by the UI. Their layout coordinates reserve title/progress regions and a larger lower-edge packing student.

The earlier bedroom, train, movement, classroom, eating and standing poses remain where appropriate. New run animation is not a claim that every pose in the full game has twelve independently generated frames. Existing source photographs, broadcast recordings and third-party IP cards keep their previous provenance and limitations.

Production `npm run build` runs `prune-distribution.mjs`: it omits unregistered authoring masters/proofs only from `dist/`, validates every registered runtime URL and checks the250MiB expanded-runtime budget. Source masters, prompts, proof sheets, crop metadata and processors remain in the source repository and source ZIP.

See `motion-a-v50.*`, `motion-b-v50.*`, `icons-fx-v50.*` and `scenes-cards-v50.*` for detailed processing records, alpha/crop data and visual proofs. Actual typecheck, tests, build and browser outcomes are recorded separately in `verification-v50.md`.
