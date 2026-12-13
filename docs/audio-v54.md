# V5.4 classroom Foley

Four original local nonverbal effects replace the classroom’s old sleep and food cues. Reproduce them with `python scripts/create_audio_v54.py`; NumPy and SciPy are authoring dependencies only. Runtime uses ordinary 44.1 kHz mono 16-bit PCM WAV and the existing mixer. Exact files, durations and hashes are in `audio-v54.csv`.

Burger and fries combine irregular band-limited crumb/crunch friction with quiet closed-mouth resonances. Cola is a short straw sip with liquid movement and a restrained swallow, rather than a sparkle or glass chime. The 1.90-second snore has a rough glottal/nasal inhale, a pause and a breathy exhale. It fits the existing 2.4-second nap cue interval without a looping sample. These are deterministic procedural Foley, not human recordings; no words, commercial samples, songs or UI note sequences are used.

The parent integrator maps classroom and tutorial actions to `sfx_v54_eat_burger`, `sfx_v54_eat_fries`, `sfx_v54_eat_cola`, and `sfx_v54_snore`. Bedroom ambience and other effects are retained. `AudioManager` loads the additional manifest and otherwise preserves generation, mute, pause, voice guards and loop mixing. Asset checks verify nonempty PCM, duration, edge feathering, absence of clipping and unique hashes.

Verification: the three new checks plus sixteen existing audio regressions pass (19/19); TypeScript checking passes. PCM inspection is structural, not a claim of a human listening test. A bounded Video Tool inspection confirmed the review track has audio, but this model did not receive perceptible audio samples, so no audible-quality sign-off is asserted.
