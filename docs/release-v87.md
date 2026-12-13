# V8.7 — Final-clear eligibility and Hell Boss rating bonus

Date: 2026-12-13 (Hong Kong)

- Record eligibility follows each chapter's final successful attempt. Enabling help, failing with help, or rewinding does not permanently taint a run. A later ordinary clear replaces the earlier mode. Actually clearing a chapter with assistance or skipping it still excludes the full run from best results and rankings.
- The live ledger stores final completion modes, and the winning model's real assisted flag determines each clear. Record snapshots, final cards, local best results, personal rankings, and submission validation use the same interpretation.
- Old saved records with complete final-mode evidence are reclassified from their saved winning modes. Missing evidence stays conservative. Recovered best scores do not add completion counts, coins, or achievements.
- Complete Hell Boss runs gain 0.3 overall stars and 6 overall points, capped at 5 stars and 100 points. Chapter scores remain unchanged. The shared pure rating calculation is used by the game and API contract, with a matching append-only SQL migration prepared for future backend deployment.
- Canonical historical Hell totals gain the bonus exactly once; already adjusted totals remain stable. Inconsistent totals are retained as records without becoming leaderboard candidates.
- The report's existing rating-note row shows the amount actually added after caps. Record and leaderboard explanations now refer to actual assisted clears rather than earlier help toggles.

Validation: all 807 tests passed, including every chapter's assisted-fail/ordinary-clear sequence, actual assisted clears, skips, rewinds, legacy record normalization, idempotent best restoration, score caps, repeated parsing, and frontend/backend agreement. TypeScript checks passed. Browser inspection confirmed the Hell report shows capped bonus amounts without changing the report layout.

The real leaderboard database remains unconfigured. This release updates its prepared validation code and includes migration `202612130002_hku_leaderboard_hell_bonus.sql`; no external database was deployed or modified.
