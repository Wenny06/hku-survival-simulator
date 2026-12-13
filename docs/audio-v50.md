# V5.0 original chatter and interaction audio

This revision adds **34 local WAVs** to `public/assets/v50/audio/manifest.json`. Each is mono, 24kHz, signed16-bit PCM. `scripts/create_audio_v50.py` reproduces them deterministically with seed702550. `audio-v50.csv` records each output name, source interval, duration, purpose and SHA256.

| Group | Files | Duration each | Production and use |
| --- | ---: | --- | --- |
| Professor babble |6|0.105–0.129s|Harmonic pulses shaped by six vowel-formant envelopes; brief nonlexical professor dialogue texture|
| Four original student voice families |24|0.105–0.129s|Six syllables per original appearance family, selected by the session's character template for dialogue and short thoughts|
| Match, balance, timing, thought cues |4|0.300s|Original soft pitched interaction feedback; the thought cue is also available as a gentle notification|

The sounds contain no human speech recording, browser speech engine, external stream or Nintendo sample. The four voice families supply the ten additional fixed students through the existing appearance/template configuration. This is intentionally stylized game chatter, not intelligible English/Chinese voiceover. On-screen words remain fully readable; language changes affect their dictionary text rather than selecting a live TTS voice.

`AudioManager` reads this manifest alongside the older local audio registries. Chatter uses the SFX path at low volume and is capped to a short burst; ordinary pause/mute/scene-generation cleanup still applies. Classroom and boss continue blocking human `voice` tracks. Existing key feedback, ambience, music, skill sounds and supplied transport recordings remain; this revision does not relabel any transport recording as original or officially licensed.

## Design research

The user requested concise visible input guidance and Animal Crossing-like chatter. Official references were viewed for the general interaction and sound concepts:

- Nintendo, [How to Complete the Tutorial (Nintendo Labo Software)](https://www.nintendo.com/en-gb/Support/Nintendo-Labo/How-to-Complete-the-Tutorial-Nintendo-Labo-Software--1368824.html).
- Nintendo, [Animal Crossing: Wild World manual](https://www.nintendo.com/eu/media/downloads/games_8/emanuals/nintendo_ds_21/Manual_NintendoDS_AnimalCrossingWildWorld_EN.pdf), sound settings/animal voices.

These links are research references only. None is a runtime dependency, source recording or claim of permission to reuse Nintendo audio. The original formant synthesis is the project's implementation.

## Scope and limits

The new files' durations and production format can be checked from the local WAVs; final automated results and browser audio observations belong in `verification-v50.md`. An independent listening panel or native-speaker review has not been performed. Browser audio requires the first user gesture. Earlier real-recording sources, edits and rights-status limitations remain in `audio-v45.md` and `audio-v46.md`.
