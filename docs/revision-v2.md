# V2 implementation record

Latest user feedback is authoritative over the original P00–P12 specifications.

| Feedback | Current implementation |
| --- | --- |
| Complete bedroom, integrated student | Four new two-pose room illustrations, one bed per scene. No old sleeper-card overlay. Connected forearm reach is anchored to that character’s wrist. |
| Faster, harder alarm | Warning windows decrease 0.48 → 0.43 → 0.36 → 0.31 → 0.27s; gaps also shorten, and hit width grows slightly. Movement remains sufficient to escape the final lock. |
| Transition proportions/direction | Doorway/entrance/gate/arrival actors sized to architecture, left/back/right directions appropriate to each shot. New closed/open gate states synchronized to the card beep, and integrated seated train images. |
| Crowded maze and pillar clipping | 70 moving commuters, additional fixtures/carts. Feet collide with column bases; matching foreground crops occlude actors walking behind. NPC motion also respects physical walls. |
| Difficult runner and three-hit failure | 80s, speed 680, swept horizontal collision plus obstacle height, one hit per obstacle, immediate failure at three hits. |
| No passive stairs, leg motion | Three input-only modes: 20 Space taps, 22 alternating directions, four arithmetic answers. Run poses change from valid step input; idle pose stops. Uses background’s actual foreground stair. |
| Mandatory randomized encounters | Three unique samples from seven: assignment, fallen grandma, Korean lunch seller, supporting a bullied classmate, dropped books, lost visitor, dropped travel card. Physical NPC group blocks motion. Three local keys, per-key 1.25s window, wrong/late costs 1.5s and retries. Safe short keys avoid OS Command shortcuts. |
| Door fits scene and appears once | No added door sprite or repeated final corridor. Correct existing entrance triggers fixed 10-second wait, then 2-second loading. Both count. |
| Five-piece face check | Five asymmetric portrait sections, shuffled tray, local matching IDs. Select/place, drag or keyboard. Finishing placement atomically signs in before animation; no camera access. |
| No classroom human voice | AC/paper/pen/chair ambience and nonvoice feedback. Mixer refuses voice playback in all classroom/quiz contexts, including delayed loads. |
| Professor fits classroom | Newly generated full-body board/scan/question poses, appropriate scale, lectern foreground layer. |
| Teaching interrupted by choices | Rounds at 8/18/29/40/52s, 1.1-second turning warning, approximately 3.2-second decisions. Question effects randomly assigned each round; normal play receives a new seed per attempt. |
| Three reductions, three increases | Exactly −32, −18, −8 and +100, +50, +33 points. Sleep always belongs to unsafe responses during questions. Short clues indicate relative risk; exact effects are shown after choice. One selection per round. |
| Sleep bonus | Toggle during teaching. +7 energy/s up to 100. Wake during warning; sleeping when the question opens triggers +100 and the rescue mechanism. |
| New titles and five-star report | Energy titles and weighted 100-point grade. 5★ additionally needs energy 100, 60s survival, success, 0 call-outs. Current-attempt stats only. |
| Local retries, language/mobile | Current chapter only; EN/ZH dictionaries, pause/resume/background handling, horizontal touch buttons including puzzle pointer capture. |

## Grade

Energy contributes 40 points; classroom survival 25; convincing responses 15; time saved 10 (five each for train ≥15s and check-in ≥30s); clear travel/retries 10. Each runner hit subtracts 1.25 from the five collision points; each retry subtracts 1.5 from the five retry points, floored at zero. Thresholds are 35/55/75/90 for 2/3/4/5 stars. Without five-star eligibility, a score over 90 is capped at four stars. A failed run is capped at three stars, although the standard result flow is reached on success.

Titles are Still Needs a Nap (0), Running on Reserves (>0), Battery on the Mend (≥40), Power Nap Professional (≥75), Fully Recharged Scholar (100). Numeric report metrics remain available regardless of title.

## Runtime art and provenance

`asset-integration-v2.csv` lists all 29 new exports. `scene-art-v2.md` records complete-bedroom/train prompts, mechanical crops and wrist/seat geometry. Sources are retained under `public/assets/v2/sources/` together with original generated PNGs. `prepare_root_v2.py` exports the generated professor, gate and encounter masters; it does not repaint anatomy using Python. The four original identity atlases remain the normal playable walking/running/portrait resources.

The base 319-image manifest includes legacy reserves. V2 replaces B01/B02 sleeper compositions, B05 train hero overlays and C10 pasted professor portraits in the corresponding active scenes. U03/U04/V01 remain layout references: all controls, counters, questions, results and puzzle interactions are real elements.

## Audio

The revised classroom generator is noise-only, independent of browser speech services. Legacy synthesized professor voice files remain in the audio pack as unused reserves; they are blocked in chapter four. Other 42 local cues are unchanged. Media reference failures and the real/synthetic distinction remain in `audio-sources.json` and `audio-v2.md`.
