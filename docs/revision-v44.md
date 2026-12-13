# V4.4 — Actual eating poses and device-local campus passports

12 December 2026, Asia/Hong_Kong. Four characters, both routes, existing chapter rules/timing/resource rates, scoring weights, signature abilities and boss difficulty are retained.

## Eating animation

Each approved student now has six true-alpha 384×320 eating sprites: burger hold/bite, fries hold/eat and cola hold/sip. Hand grips and mouth positions are part of the generated student image, rather than a food prop pasted in front of a water bottle. Runtime switches the complete seated pose between two frames during the existing1.35-second food action. The original water pose is used only for the separate Drink Water reaction. Quiz/called-on visuals take precedence over a paused eating action. Normalized images retain baseline310 and the existing classroom display size169×141. There is no floating food overlay.

Sources, prompts, inspected crop rectangles, alpha cleanup, uniform scale and placement are preserved under `public/assets/v44/eating/`. The mechanical script and original-versus-six-frame proof accompany them. New runtime keys are `v44-{student}-eat-{food}-{0|1}`. See `eating-art-v44.md`.

## Unlock and record rules

`RunJourney` accepts only the ordered full-day clears: alarm → metro → runner → classroom → final boss. A complete run is claimed once, at boss success, so repeated report rendering cannot duplicate an award. Skipping to a development fixture or winning a practice chapter does not qualify. Retry of the current main chapter preserves earlier legitimate clears.

`DeviceProgress` keeps separate histories for Matthew, Chloe, Ethan and Iris. A history includes unique earned title IDs, latest title, number of full-day clears, completed campuses, last completed campus and the best actual stars/score pair. Best stars and score are not independently combined into a result that never occurred. The same title earned repeatedly increases the clear count but does not create duplicate title badges.

Return Home and click the already-selected, completed student's card again to open their Campus Passport. Their earned titles, best grade and five chapter buttons appear. Other completed characters can be selected first, then clicked again. Uncompleted characters retain their original full-day start flow. On a new page load, the last completed student and campus are selected.

Both campuses can be selected within the passport. Practice starts a clean chapter with the selected student and route. Successful practice offers Practice again or Titles & chapters. Failures retry only that practice. Boss practice starts with the previously earned signature skill ready. Practice never changes persistent clear counts, titles or best grades. A full-day start from the passport follows the original opening and resets current-run state, without deleting earned titles.

## Browser-local storage

The key is `hku-device-progress-v1`. No game account, network save, database or cross-device synchronization is added. The same browser/profile and site origin retain records after reload. Different browsers/profiles and cleared site data have different/empty histories. Earlier versions intentionally did not save completed runs, so closed historical runs cannot be reconstructed.

Parsing rejects malformed JSON, unknown schema versions, invalid character/route/title IDs and impossible numeric ranges. Only known IDs are rendered through the bilingual title catalog. Storage failures degrade to tab-memory records with an explicit UI message; they do not interrupt play or claim durable saving. A fresh read before writing preserves unrelated records written in another tab. The active run, clocks and chapter progress are not persisted. Existing Site audience/access settings are unchanged.
