# V5.9 focused browser verification

13 December 2026, Hong Kong. Managed Vite preview in Chrome at1363×936. All checks used DEV fixtures with isolated device storage; real ownership, coins, equipment and guide records were not changed.

## Music source continuity

Read the running mixer's source IDs through its live DOM diagnostics, then used real keyboard and UI controls. A retained ID identifies the same AudioBufferSourceNode; it is not a freshly restarted track with the same filename.

- Balance incident: before input, `bgm_v58_incident` source4 and `amb_v52_incident` source5 were active. Pressed Left, Right, A and D. Both source IDs remained4/5 and their gains remained0.28/0.18.
- Memory incident: before input, BGM/ambience source IDs were4/5. Pressed a wrong key, visibly switching from recall to a refreshed memory preview. IDs remained4/5. Waited for recall, pressed a wrong key again, and switched language with the real button. Preview/recall and language changed correctly, with IDs still4/5 and context running.
- Homepage: music source1 and breeze source2 remained unchanged after selecting Matthew and opening My Equipment.
- Common input diagnostics reported peak gain0.0522 at the existing0.58 master preference, versus the previous0.0261. The focused oscillator test also checks the release endpoint is doubled, with the same pitch and40ms duration. Other sound-effect and BGM levels/assets are unchanged.

These are actual source-identity and gain checks, not a separate human listening study. Automated mixer regressions additionally verify retained music across runner subscenes, alarm grip, journal/menu, weather swaps and demo/game gain changes; pending decode cancellation, voice ducking recovery, chapter transient reset, pause/mute and terminal stop behavior are retained.

## Wider balance region

- Real standard balance game exposed steadyLimit0.28 and rendered `left:37.68%;width:24.64%` for its green band. This is approximately56% wider than the previous15.84% band.
- The runner chapter demonstration rendered the exact same band values from the production model.
- Assistance uses steadyLimit0.34 (29.92% rail width). Forces, target hold times, yellow timing window/speeds and unrelated rules are unchanged.
- `qa-v59-rules.json` records100-seed calibration and56 complete five-chapter model flows. Completely idle play still cannot auto-complete. The wider region intentionally permits some well-placed single corrections to coast to success; no other force or timer was made harder to prevent this.

## Full browser integration

The existing accelerated ordinary-input QAPilot reached the final report with Luna/U10 on HKU Main Campus, all five chapter grades present, zero failures and no missing images. The browser error log was empty. This is an accelerated integration smoke check (`normalSpeed:false`), not a human-paced playthrough.

Full automated regression suite:364 tests passed. Focused audio checks:43 passing tests including8 new continuity checks. Model audit:56/56 full flows passed, covering all six incident mechanics and all ten story variations. Production build and source-diff checks run before publication.
