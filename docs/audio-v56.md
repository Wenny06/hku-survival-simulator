# V5.6 home music and loading atmospheres

The new home music is an original sixteen-bar,72BPM instrumental in C major/relative minor: warm major9/major7 voicings, soft felt-piano-like modal strings, a quiet bass and a slow answering melody. It has humanized note onsets/velocities and short stereo room reflections. It replaces the former brighter home/loading underscore only. There are no drums, square-wave pulse instruments, downloaded songs, soundfonts, voice recordings or commercial samples. The complete composition and synthesis are in `scripts/create_audio_v56.py`.

| Runtime key | Length | Scene | Base mixer gain |
| --- | ---: | --- | ---: |
| `bgm_v56_healing` |53.333344s, stereo|Home and all loading scenes|0.34|
| `amb_v56_breeze` |18s, mono|`journal:day`, or plain `journal`|0.13|
| `amb_v56_rain` |18s, mono|`journal:rain`|0.17|
| `amb_v56_leaves` |18s, mono|`journal:sunset`|0.15|

The breezy scene uses low broad air and slow irregular swells. Rain uses an even glass-rain texture, lower water noise and many small irregular droplet grains. Sunset uses low air plus uneven dry-leaf brush/rustle clusters and softened friction crackles. These are original deterministic environmental-noise Foley rather than field recordings. Note/grain tails wrap around the loop; room reflections use circular delays. The primary assets are compact32kHz Ogg Vorbis; each declares its32kHz,16-bit PCM WAV compatibility master. `audio-v56.csv` and the runtime manifest contain exact durations, hashes, RMS/peak and adjacent wrap metrics. Primary first-fetch assets total656,706bytes; with the retained compatibility masters, added runtime size is10,939,550bytes.

`AudioManager` fetches the new manifest, selects exactly one matching ambience below the healing BGM for loading, and uses the BGM alone for the home menu. Every scene transition cancels pending old decodes and stops old loops. Loading to the menu therefore retires its rain/wind/leaves. The existing first-gesture unlock, deliberate mute, volume, pause/resume, voice restrictions and ducking remain in place. `sleep`, all chapters/demonstrations, runner incidents and completion dialogue retain their previous underscore mappings.

Verification: all23 audio tests pass, including four new tests for local PCM/hashes/loop continuity, exact scene selection, first-gesture denial/retry, mute, pause, pending decode cancellation and unchanged chapter/demo music. TypeScript also passes. These checks inspect synthesis and mixer behavior; no human listening sign-off is claimed.
