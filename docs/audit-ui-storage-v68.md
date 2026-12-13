# V6.8 UI, economy and storage audit

13 December 2026, Hong Kong.

## Confirmed fixes

- The passport's Achievement Album and Play Records links inherited different sizes. One higher-specificity rule now gives both a 160-unit width, 36-unit height, 12-unit font and identical padding. Their actions and order are unchanged.
- Following the requested presentation correction, completed-card hints sit inside the lower part of the original 250-unit card, in 9-unit regular grey text. The former external-caption row/viewport expansions and night-only white bold treatment are removed. Both home cards and collection cards retain their existing images, quotes, signatures and equipment buttons.
- Two already-open roster instances could overwrite each other's equipment: after one equipped Matthew with Laser Focus, another equipping Chloe with DDL Shield reset Matthew to his signature. Student selection could similarly erase another saved equipment change. Roster writes now reload the current persisted map before applying the one requested change.
- Two already-open style viewers could erase different students' celebrations or another viewer's homepage scene while equipping a report. Style writes now merge the latest persisted preferences before applying their change.
- Failed equipment/style writes preserve pending changes by field: selected student, each student's skill, each student's celebration, and each shared style category. Reload merges those pending fields with unrelated choices saved by another viewer. Once a write succeeds, pending markers clear and ordinary reload behavior resumes; one temporary failure cannot permanently pin old preferences.

## Checks

- Four new stale-instance cases reproduced failures before the fix; all pass after the fix. A fifth new case verifies repeated equipment changes after quota denial. Four further recovery cases verify temporary failure, another viewer's edit, successful recovery, and later remote edits, covering skills, selection, celebrations and shared styles.
- 88 focused tests pass across all 14 characters' entitlements, canonical prices, the one-device free look, shop categories, the owned-only equipment library, equipment persistence/recovery, progress/history isolation, immutable saved cards, best-run exclusion, scene settings, the home guide and character cards.
- Signature skills remain character-specific and free; other abilities retain their existing purchase requirements. Cosmetic prices, item ownership, coin rewards and free-look eligibility are unchanged.
- Record browsing remains read-only; saved reports retain their original skin, hero pose, route, grades and metrics. Assisted or skipped runs remain in history and cannot become a standard best result.
- Browser verification, full-game pilots and publication are recorded by the parent audit.

This audit does not claim a simultaneous multi-process localStorage transaction guarantee. The change prevents sequential writes from already-open viewers from replacing a newer persisted preference map.
