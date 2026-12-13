# V4.5 — Campus courage, recorded journeys and an achievement album

12 December2026, Asia/Hong_Kong. Prior pixel cast, both routes, maze25s, runner120s, memory preview2s/untimed recall, one-second wrong-answer door penalties, three stairs, collisions and the dense thirty-second boss are retained.

## Journey audio and feedback

The preferred14.210625s SoundCloud warning was retrieved, so the supplied closing fallback is unused. Uploaded Admiralty64.776s and HKU12.408s announcements remain complete and play at speed1. Arrival scenes wait for both their complete duration and the audio end signal; slow decoding cannot cut an announcement short. Silent/failed audio has a duration fallback. The audio-context clock drives phrase captions and freezes on pause. The train still seats the selected student and uses the correct traditional station art. Skip stops current voice, effects and loops before the next scene.

The32 added nonverbal tracks include runner132BPM, boss152BPM, soft steps, urgent alarm grip, alerts, event success, four stair cues, sleep, three food cues, five clear/fail jingles, crowd bumps, charge cues and four ability sounds. An independent35ms UI tick follows actual key/control activation and works during gameplay pause. Backgrounded gameplay audio stays suspended. Classroom/boss human voices remain blocked. See audio-v45.md and the source/usage ledger for exact provenance, cue boundaries, decoded durations and processing.

## Classroom

Both bars still begin100, have3s initial grace, and drain3 energy/s and2.4 stamina/s. A nap adds12 energy/s before drain. Completed food takes1.35s and adds25 for a burger,12.5 fries or100/12 cola. Each completed item draws the next food randomly; cancelling or resuming a partial bite neither pays nor rerolls. Whole food-gripping student poses remain in use.

The worse resource sets a nested lock tier: below60→2; below40→3; below20→4; zero→5. A shuffled order is retained while depleted so switching which bar is worse never rerolls locks. Recovery progressively releases options; both at least60 clears all locks. Both zero still fails. Below10 retains red transparent edge warning and tired/hungry appearances.

The visible professor turn remains0.9s. Caught asleep/eating fails immediately, without opening/consuming a rescue. Other questions still allow one8s rescue when suspicion reaches100 or a3.8s reaction prompt expires without a choice. Rescue pauses both resources and classroom history while its independent clock runs. Correct responses still reduce current suspicion by1/6,1/8,1/10; wrong responses add50, one-third of the bar, or fill it. No passive suspicion reduction is introduced.

## Charge, chapter stars and titles

The old four charge dots are replaced by a continuous Campus Courage meter. Each distinct main-chapter success increments25%; repeats cannot farm it. A cute book-to-bag animation and chapter-specific prop/jingle accompany success; failure has a little trip/bonk/door animation and its own sound. The pre-boss full-charge flourish introduces the existing signature skill; active boss charge visibly drains over five seconds.

Every won chapter receives a transparent rubric in chapter-grades.ts, with an expandable breakdown. Stars derive from90/75/55/35 thresholds. Overall stars are the mean of all five chapter stars, including the boss. Class fifth-star eligibility still requires full energy. The report shows all five chapter grades, overall mean and points, failed attempts and run metrics. Grade titles depend on the whole day rather than only classroom energy.

Nineteen bilingual cumulative achievements cover first/five full days, both campuses, a clean day, all five-star chapters,5/10 failures,3/10 boss losses,50 cleared works,5 helps,8/20 water choices,30s sleep,10 foods,5 burgers,3 rescues, and caught eating/sleeping. Practice counts toward attempt achievements without qualifying as a full-day grade. The album is available from Home, report and completed student's passport, with per-student tabs, locked conditions and earned badges. Existing browser records migrate additively under the same validated key; old titles remain. No historical chapter scores are invented. Storage failure still falls back honestly to current-tab memory.

## Loading

A generated1280×720 campus cover provides the loading backdrop. A randomly drawn approved student holds a book, lowers it into their own bag, then closes the bag through three actual alpha-bearing frames. The real asset-loader progress updates without rebuilding/restarting the animation per file. Loading does not impose a minimum duration. There are13 added loading image assets; all454 runtime images remain registered and locally checked.
