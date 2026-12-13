# V6.5 music level adjustment

All BGM now plays at 80% of its V6.4 mixer level. A single music-only factor is applied in `AudioManager.baseLoopVolume`, covering homepage, loading journal, sleep, all five chapters, demonstrations, completion dialogue, final report, and all legacy fallback music keys. Existing chapter attenuation (0.75), demo attenuation (0.62) and narration ducking (0.18) remain in place. Track selection and source continuity are unchanged.

| Music | V6.4 live loop gain | V6.5 live loop gain |
| --- | ---: | ---: |
| Home / loading | 0.29 | 0.232 |
| Alarm | 0.2025 | 0.162 |
| Metro / train | 0.21 | 0.168 |
| Runner / incidents | 0.2175 | 0.174 |
| Classroom | 0.195 | 0.156 |
| Boss / report | 0.2175 | 0.174 |

These are loop gains before the user's master volume. Demonstrations retain their additional 0.62 factor. Nonmusic gains are unchanged: rain, alarm recording, incident warning, ambience, character chatter, button tick, loading success cue and voices all keep V6.4 levels. No audio assets were regenerated or modified.

Regression coverage checks exact 80% ratios for all current themes and fallback branches, source identity across scene changes, existing demo/ducking ratios, and unchanged nonmusic levels.
