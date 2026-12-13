# V8.2 — Leaderboard preparation and arcade updates

Date: 2026-12-13 (Hong Kong)

## Leaderboard

- Added Global Rankings and Personal Rankings, cropped character portraits, real shop skill icons, nickname entry, pagination, empty/error/offline states, and keyboard/focus support.
- Personal rankings show the best ten canonical full-run records across characters and routes. Help, skips, and incomplete runs are excluded. Legacy missing skill data is labeled explicitly.
- Added a persistent browser identity and validated client/server contract. Nicknames become fixed after online registration. A browser identity does not identify a physical device across browsers, cleared storage, or domains.
- Supabase migration, Edge Function, configuration example, deployment guide, and handler tests are included. No real Supabase project or production database has been connected. The Global Rankings screen states this clearly.
- Kept online registration errors visible while the global list refreshes.

Setup: [Leaderboard backend guide](leaderboard-backend-v82.md).

## Gameplay

- Pin the Wheel requires three successful insertions in both the full run and game library. Speeds are 1.5, 2.0, and 2.65 radians/second: slow, normal, then challenging. Flight, visible landing, deflection, and retry remain animated; retries preserve successful pins.
- Updated the automatic demonstration and the actual gameplay thumbnail for the three-pin rule.
- Standalone pure running progressively increases speed from 680 to 1224 and reduces obstacle spacing from 1400 to 1041. It alternates low and high obstacles. The formal running chapter is unchanged.
- Removed the duplicate external football result/door-wait feedback line for both saved and successful shots.

## Validation

- 778 tests passed, including leaderboard records, shared validation, mocked HTTP handlers, UI, needle flight/progression, runner difficulty, and existing regression coverage.
- TypeScript checks and production build passed. The production distribution verifies 1664 registered asset URLs and omits authoring assets.
- Browser checks: Chinese and English leaderboard states, nickname validation, personal top ten, empty records, visible three-pin success/retry, and football feedback.
- Browser preview uses isolated development fixture records; screenshot: [Leaderboard preview](proofs/v82-leaderboard.jpg). These are demonstration records, never fake global players.
- Supabase SQL and deployment have not been exercised against a live database. Real global rankings require the external setup in the guide.
