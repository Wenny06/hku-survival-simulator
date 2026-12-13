# V4.9 verification — 12 December 2026, Hong Kong

This revision implements the user's confirmed progressive rescue, unified store, victory poses, report themes and campus-adventure journal. Existing standard difficulty/controls/route structure are retained. Previously bought students, skills, coins and titles remain local and compatible.

## Checks actually run

- TypeScript `npm run typecheck`: passed.
- Rules/assets `npm test`: **200 passed, zero failed** (187 prior +13 new). The new cases cover exact2/3/5 thresholds, opt-in assistance, separate rewards/history, story idempotency, all102 new student poses, flight registration, three journal scenes, professor art and11 local sound files.
- `node --experimental-strip-types scripts/audit_v4.ts`: all8 original-student/route combinations complete all five chapters via ordinary action methods. **1077** unique runtime image paths/dimensions verified.
- `node --experimental-strip-types scripts/audit_v49.ts`: all**56** complete model flows (14 students ×2 routes × standard/assisted) win all five chapters at1/120s. Full data: `qa-v49-flows.json`. This is deterministic model simulation, not human play.
- Production build `npm run build`: passed. Runtime packaging validates every registered URL and excludes only unregistered authoring masters/proofs. The Phaser bundle size warning remains informational.

## Browser verification actually performed

Chrome used the real Vite webpage. Fixtures write into an isolated in-memory copy of storage; real player coins/history were not changed. Read-only DOM QA markers were observed. No hidden models, success flags or timers were modified from browser evaluation.

| Check | Observed result |
| --- | --- |
| Matthew / Admiralty full journey | Browser ordinary-action automatic walkthrough, accelerated100 simulation subframes per rendered frame, reached final report. Zero failures; all five grades; no missing images. Selected identity stayed Matthew from sleep through result. Classroom60s; boss30s. |
| Luna / HKU full journey | Same accelerated browser regression reached final report; zero failures and no missing images. Selected identity stayed Luna throughout. Classroom60s; boss30s. |
| Store | Four original +ten paid students present, left large preview; Run uses new real six-frame art. Skill preview showed a5s effect/countdown, with no purchase/charge consumption. |
| Purchase | Ticket report purchase changed test balance5000→4840 exactly once and then showed Equipped. |
| Report | Wheel scroll moved the body, grading disclosure expanded, and Change Student / Campus returned to the menu. Footer remains visible. English→Chinese preserved the completed report and displayed all five ratings. |
| Third maze failure | Original and assistance options both present. Choosing assistance started at00:35 and set the explicit assisted marker. |
| Fifth alarm failure | Hint, original retry, free help and story continuation all present. Story option played its scene, then showed Story continued, no challenge grade and no clear-coin reward; completion marker was `alarm:story`. |
| Classroom callout | Microphone close-up plus selected student's startled pose, followed by an unobstructed four-answer visual-novel layout. Quiz began at7.9s after skipping the scene. Correct Price answer set suspicion25 and played the professor's response. |
| Journal | Daylight scene, animated packing, stamps, language/sound controls visually inspected in English and Chinese. Three distinct day/rain/sunset art sheets were also inspected. |

Fixed during this review: ticket-theme footer buttons and rubric contrast; story-skip link contrast; duplicated quotation marks for original students; bilingual mini-report wording; English professor response retained correctly when switching language; story-only passports avoid a fabricated0-star best record. A regression test caught a migration issue where a story visit could count as a standard second-campus clear; that is fixed and tested across reloads.

## Art/audio integration

- **108** new runtime image entries:102 student motion/emote/standing assets +3 journal backgrounds +3 professor close/dialogue poses.
- Ten paid identities have actual six-pose right-facing run cycles. All14 have peace/hug/called-standing images. True alpha, source crops, shared scales, foot/contact anchors and airborne offsets are recorded in the corresponding manifests/metadata and preparation scripts. Original four characters' approved appearance remains; an excessively low original Matthew frame is avoided in its existing cycle.
- **11** new original synthesized local WAVs include journal music, page/stamp, unlock/equip, assistance, callout/caught and expiry effects. No new human voices or official transport recording claims. Previously supplied local MTR recordings/cues are unchanged.
- The original masters/prompts/proofs/processors stay in source, separate from production runtime assets. See `motion-a-v49.*`, `motion-b-v49.*`, `journal-v49.*`, `public/assets/v49/audio/manifest.json` and preparation scripts.

## Limits

The two full browser routes were accelerated automatic ordinary-action regressions, not fresh unaided manual playthroughs. No fresh Safari/Firefox/physical mobile test or independent listening session was performed. Gameplay remains keyboard-first under the user's requested restriction; touch-only completion is not supported. New loading music requires the browser's first user gesture. Data remains on the same browser/profile/device; clearing site data clears unlocks. Existing audio/image provenance limits from earlier revisions remain documented.
