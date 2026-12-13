# V4.9 campus adventure journal and professor story art

Generated 12 December 2026 with the built-in image generation tool. No CLI/API fallback, procedural stand-in illustration, external stock artwork or baked game UI was used.

Runtime manifest: `public/assets/v49/journal/manifest.json`.
Processor: `scripts/prepare_journal_v49.py` (offline, Pillow).
Exact generation/edit prompts: `public/assets/v49/journal/sources/prompts.json`.
The four original PNG masters, source SHA-256 and professor crop rectangles are retained.

## Journal scenes

- `v49-journal-day`: bright free morning scene.
- `v49-journal-rain`: the same desk and campus view during a light rainy afternoon.
- `v49-journal-sunset`: the same composition in gentle peach/lavender sunset light.

All three are complete 1280×720 WebP backgrounds. The journal is open left/centre; its pages are blank for real DOM title/progress/status. Only peripheral decorative tickets/stickers are drawn. The lower-right desk is open for the independently animated packing student. Scene geometry and suggested live-UI coordinates are in `layout.json`; keep the main title away from the centre fold at approximately x525.

The first scene was generated from the project's approved bright pixel palette and campus art style. The two weather/time variants were identity-preserving edits of that scene, keeping object positions and usable page regions. Normalization to the logical game resolution uses nearest-neighbour resizing.

## Professor storytelling

The approved `public/assets/v2/professor-question.png` supplied the identity reference: adult East Asian man, short black hair, rectangular glasses, navy suit and blue diagonally striped tie.

- `v49-prof-close`: leans towards the player with a handheld microphone.
- `v49-prof-ask`: open palm and speaking/questioning expression.
- `v49-prof-caught`: restrained disapproving expression, free hand on hip.

Each transparent PNG is 384×480, bottom baseline y472. The master is not blindly divided into thirds: transparent gutters were inspected, then subject alpha bounds were cropped. A single scale is shared by all three poses to keep the head/torso consistent. Original generated alpha is retained, with only the inspected outer crop and nearest-neighbour normalization.

`contact-proof.webp` was visually checked for usable page space, consistent composition, professor identity, intact microphone/hands, transparency and lack of text/UI overlays. Runtime dimensions/alpha are also validated by the processor. Animation, audio, UI placement and asset registration are handled by the main game implementation.
