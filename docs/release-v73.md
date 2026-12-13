# V7.3 — unaided Hell Boss retries

- A failed Hell Boss attempt offers exactly Keep challenging and Change Boss
  difficulty, in full runs and chapter practice. Its hint/help/skip tiers and
  practice-menu failure action are suppressed regardless of failure count.
- Assistance and chapter-skip actions also pass the same policy to the rescue
  ledger, so hiding the buttons is not the only guard. Hell entry removes active
  Boss assistance carried from a previous Standard attempt. Sticky assistance
  and skip evidence remains, preserving existing best-record exclusions.
- Standard Boss and every other chapter retain the original1/2/3 failure tiers,
  assistance, skipping, practice navigation, rewards and record behavior.
- Both difficulties' timing, fall pressure, skills, cooldowns and Q reminder are
  unchanged from V7.2. Character cards and all other systems are unchanged.

## Validation

-571 automated tests passed,0 failed; TypeScript and diff checks passed.
- New policy/ledger tests cover all chapter/difficulty combinations, default
  tiers, arbitrarily high restricted failure counts, blocked mutations, removal
  of active help, and retained assistance/skip history.
- Browser: Chinese Hell chapter practice after eight failures, including prior
  assistance, displayed exactly the two requested actions, no help/skip/hint,
  and assisted=false. English Hell after three failures also showed only two.
  Keep challenging restarted45 seconds without help. Change Boss difficulty
  reopened the selector with Hell selected.
- Standard practice after three failures retained retry, difficulty selection,
  assistance, story skip and practice-menu actions plus its hint/details. Its
  assistance button restarted the35-second challenge with the help indicator.
