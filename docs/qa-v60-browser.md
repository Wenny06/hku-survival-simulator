# V6.0 browser and integration verification

13 December 2026, Hong Kong. Managed Vite preview in Chrome at1363×936. Tests used DEV fixtures with isolated storage; real player records were not changed.

## Independent swap illustrations

Used actual mouse controls. The browser's read-only evaluation wrapper cannot expose getAnimations(), so the app records the actual CSS pointer-animation currentTime immediately after each UI replacement in DOM diagnostic attributes. Those attributes do not control the animation.

- First-stair sorting: the same lesson ID1 survived both item clicks and explicit Check Order. Animation time advanced86.403→305.265→657.582ms instead of restarting. Check still revealed/locked correctness only after the explicit button.
- Incident matching: lesson ID1 remained unchanged across first tile selection and adjacent swap; actual animation time advanced101.540→370.076ms. The surrounding board and selection updated normally.
- Dedicated tests cover node reuse, time restoration, translated text, paused animations, absent animations and diagnostic attributes that must not invalidate node equality. The existing8s sort and4.8s matching cycles are retained.

## Music and cancelled Foley

- Rain-equipped homepage had only bgm_v58_home active, gain0.29; no rain/leaf/breeze source was active.
- The live matching incident used bgm_v58_runner at0.2175 rather than the former separate incident music. Its crisis ambience remained as requested by earlier gameplay requirements.
- Classroom used bgm_v58_class at0.195 with classroom ambience. Toggled E/Z/Z/E through eat/stop/nap/wake with real keyboard input: the gameplay action changed, ordinary input gain remained0.0522, BGM/ambience source IDs stayed unchanged, and no eating/snore effect started (last effect stayed the loading success chime in this frozen-clock fixture).
- Mixer tests verify exactly six selected BGM keys; five chapter gains×0.75; home gain unchanged; no weather loop requests; all runner/metro subscene music identities retained; chapter-complete and report continuity; sleep/eat sounds rejected before file fetch; and preservation of pause/mute/voice safeguards.
- These checks inspect actual sources/gains and automated waveform policies, not a separate human listening test.

## Circular scene change

- Selected Matthew and started from the real homepage. Observed the centred black iris near its closed midpoint (aperture0.0043, SVG circle radius3.15logical units), followed by the bedroom view opening outward and the iris returning to idle. Screenshot inspection confirmed the circular cutout.
- Started the next scene and pressed Escape during the active iris. Clock froze in opening at aperture0.0226; the mask became hidden so the pause controls were reachable. Clicking Resume completed the same transition normally.
- Root integration freezes all model simulation while the iris runs, breaks accelerated QA subframes as soon as a transition starts, commits target paint only at full black and defers runner event consumption until that midpoint. Boss pointer movement is also blocked during the effect. The independent IrisClock tests cover midpoint commit, duplicate requests, pause, cancellation and reduced motion.

## Professor and questions

- A live random quiz displayed the non-microphone v2-prof-scan portrait in the existing right-hand dialogue slot, with the protagonist on the left. Screenshot inspection confirmed the intended large torso crop and readable answer panel. The asset used the full-crop class; the question clock and three-rescue HUD remained.
- Observed the existing CRM question rendering with shuffled choices. Data/render tests separately validate the ten new bilingual questions, four choices each and a single valid answer, for18 total questions; random sampling and the three-opportunity/eight-second rule are unchanged.
- Context-cycle tests cover non-microphone pools, scene changes, readable beats, no immediate repeats and pause freezing. Callout copy now contains24 bilingual lines.

## Full flow

The accelerated ordinary-input pilot completed all five chapters with Luna/U10 on HKU Main Campus, zero failures and no missing images. The report showed92/100 and all five chapter grades, while bgm_v58_boss continued at0.2175 with an idle iris. Browser error log was empty. This is an accelerated integration smoke check (normalSpeed:false), not a human-paced playthrough.

Full suite:387 tests passed. Production build and source-diff checks run before publication. Historical audit files and old media are retained as source records; the latest audio policy supersedes their former runtime selections.
