# V6.7 — character play records

- Every completed full-day run now saves an immutable report for its character, including the original report skin, hero pose, route, date, chapter grades, earned titles, overall stars/score and report metrics. Saved cards do not change when current equipment or scoring rules change.
- The passport has a Play Records button beside the Achievement Album. The viewer has all 14 characters, a best-standard-run card and a newest-first list showing each run's stars, score and completion mode. Twenty-row pagination retains access to every record; the history scrolls inside the panel.
- Best compares stars first and score second, always as a pair from one actual run. Any use of assistance or story skipping anywhere in that full-day run disqualifies it, including assistance later disabled or a skipped section later replayed after rewinding. Those runs remain in the history with explicit chapter labels.
- Archival happens after the last chapter's rewards and titles are added. The run ID is immutable/idempotent, so repeated UI renders and opening old cards cannot duplicate rewards or history. Chapter practice does not fabricate a full-day result.
- Full report data uses browser IndexedDB without an arbitrary history-count cap. Unavailable IndexedDB falls back to localStorage; blocked/full storage keeps tab-memory records with an honest UI message. Records remain local to the browser and site origin. Previously saved fallback cards are recovered when IndexedDB becomes available again.
- Old saves retain their existing paired best stars/score and known chapter results. Old versions did not store complete report snapshots, so the legacy detail view identifies missing fields instead of inventing dates, statistics or a report card.
- Completed character cards, including collectible students, now show a bilingual double-click hint below the card border. Selection and passport click behavior are unchanged.

## Validation

- Complete automated suite: 494 passed, 0 failed; TypeScript and diff checks passed.
- Browser checks verified that an assisted 5-star/100 run cannot replace a standard 4-star/86 best, original skins/poses render from saved snapshots, character browsing does not select a different game character, all 14 tabs appear, 29-run history has 20+9 pages, and the new passport entry remains inside its border.
- A complete Luna/HKU pilot finished all five chapters with zero failures and no missing images. Its saved IndexedDB card retained the exact final 4.6 stars/92 score, 335 coins and four titles after navigating away and reloading. The saved run ID remained unchanged with no duplicate entry.
- All three archived card skins and the legacy summary were checked in the browser. The final collection row keeps both the complete card border and its caption within the scroll viewport after focus returns; the default four-card homepage keeps a clear gap before the campus choices.
