# V6.1 selected uploaded audio

These are the user's supplied recordings, preserved as original MP3 bytes in
`public/assets/v61/audio/sources/`. They are not new compositions or synthetic
replacements. The source names, SHA-256 hashes, source measurements, processing
and final measurements are recorded in `audio-v61.csv` and the asset manifest.
No ownership or licensing terms are inferred from the filenames.

| Uploaded recording | Runtime key | Intended use | Decoded runtime duration |
| --- | --- | --- | --- |
| 闹铃.mp3 | `amb_v61_alarm` | Alarm chapter and its demonstration, as a loop | 16.000 s |
| 雨.mp3 | `amb_v61_home_rain` | Equipped rainy homepage only | 119.504 s |
| xm3617.mp3 | `sfx_v61_loaded` | Loading reaches 100%, before entering home | 1.488 s |

The event-arrival sound keeps the V6.0 recording, following the user's later
instruction. The fourth uploaded recording is not part of this revision's
assets. No loading-page environment sound is introduced.

`python scripts/prepare_audio_v61.py` regenerates the selected runtime assets
from the preserved source copies. Initial import can instead pass
`--source-dir` with the attachment folder. This does not edit the input MP3s.
The script resamples to 32 kHz, removes DC, applies one fixed level adjustment
and a soft peak knee, and writes Vorbis Ogg plus 16-bit PCM WAV fallback files.
For alarm and rain, 80 ms and 160 ms circular endpoint overlaps respectively
avoid a silent gap at the loop seam; every part of the source is represented,
with endpoints overlapping. One-shot duration is unchanged, with only a 2 ms
attack and 25 ms tail fade.

| Runtime key | PCM RMS | PCM peak |
| --- | ---: | ---: |
| `amb_v61_alarm` | 0.079912 | 0.513794 |
| `amb_v61_home_rain` | 0.037926 | 0.419525 |
| `sfx_v61_loaded` | 0.099598 | 0.501831 |

These are asset measurements before the runtime mixer. The homepage rain is
placed quietly beneath home music; its original continuous rain content is
retained, with occasional peaks softened. The alarm remains recognizable and
stops with the alarm interaction. The loading-ready interval must allow the
complete 1.488-second success recording to finish. Source MP3s are for authoring
and provenance only; runtime URLs reference only Ogg/WAV derivatives.

The asset tests verify the uploaded source hashes, encoding, bounded waveform
levels, loop seam continuity, content correlation and complete success-cue
duration. Run `node --test tests/audio-assets-v61.test.mjs`.
