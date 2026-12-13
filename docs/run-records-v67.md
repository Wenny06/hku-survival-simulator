# Full-run record storage — V6.7

`RunRecords` saves a report snapshot for every completed full run, separately for all fourteen currently playable characters. A snapshot contains the exact saved star/score pair, chapter rubrics, final metrics, earned titles, route, timestamp, game version, Boss target, report skin and character pose key. Historical reports are never regraded when later releases change game rules.

The best-run comparison considers only standard full runs with all five valid chapter grades and standard completion modes. Any assisted or skipped chapter in the final modes **or** the sticky per-run chapter-use lists disqualifies the whole run. A later ordinary retry cannot erase that evidence. Assisted runs and story runs, including a run which skips all five chapters and has a zero aggregate, remain in the chronological archive. Eligible bests compare stars first, then score, keeping the original earlier card on an exact tie.

Primary persistence uses an IndexedDB object store with a unique run ID. Its read/write transaction checks and inserts atomically, so the first card for a run ID is immutable and a second tab cannot overwrite it. There is no arbitrary per-character retention count. Database opening and transactions have bounded waits; blocked/unavailable IndexedDB falls back to localStorage and then page memory. If persistence fails, the validated card remains readable in the current page and `persistent` becomes false for memory-only storage. Full cards saved in the local fallback are imported when IndexedDB later recovers.

Existing pre-V6.7 best summaries stay in `DeviceProgress`; this module does not invent report snapshots for historical data which the old game never saved. The records UI can show that legacy summary separately.

## Integration

- Construct `new RunRecords(storage)` after the existing first-visit grant has initialized. Await `.ready` before booting the game UI.
- For development fixtures and embedded rehearsals, pass `{indexedDB:null}` to keep writes in their isolated storage. An explicitly selected development QA database may use `{indexedDB:window.indexedDB,databaseName:'hku-run-records-qa-v67'}`.
- After full-run completion rewards and final titles are applied, call `append(snapshot)` using `session.runId` as the ID. The archive accepts repeated rendering/capture calls without duplicate cards.
- `list(studentId?)`, `get(id)` and `best(studentId)` return detached copies. `refresh()` merges records saved by other tabs before opening the archive.
- `persistent`, `storageKind` and `lastError` expose whether cards are durable or only retained for the page.

Fourteen focused tests cover the storage adapters and record model, including all fourteen characters, immutable report cards, malformed data, exact ties, sticky help, all-skipped runs, duplicate/stale tabs, recovery from storage failure and an archive longer than one hundred cards.
