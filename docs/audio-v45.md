# V4.5 local audio pack

`public/assets/v45/audio/manifest.json` is a standalone array containing 35
assets. Every entry includes its `key`, `kind`, local MP3 `url`, `oggUrl`, WAV
`masterUrl`, decoded `duration` in seconds, and `origin`. Recorded voices also
include bilingual `subtitle` text and phrase-level `cues` with `start`, `end`,
`en`, `zh`, and the language being spoken. Times use the recording's unchanged
start as zero. The pack never requests a streaming service at runtime.

## Recordings

| Key | Decoded duration | Source | Timed cues |
| --- | ---: | --- | ---: |
| `voice_close_recorded` | 14.210625 s | User-preferred [SoundCloud track](https://soundcloud.com/mtrsound/mtr2014-18-mtr), public progressive MP3 | 3 |
| `voice_arrival_admiralty` | 64.776000 s | User upload `金钟.mp3` | 21 |
| `voice_arrival_hku` | 12.408000 s | User upload `香港大学.mp3` | 3 |

The SoundCloud page and its advertised public progressive stream were fetched
successfully. The track is attributed to uploader **MTR Sound / mtrsound** and
its title identifies the 2014 platform-door warning with an 18-tone cadence.
The page reports an all-rights-reserved recording; it is a user-selected third
party source, not an original game composition. The uploader's title is
provenance, not an independent verification of corporate authorship. The exact
retrieval notes are in `evidence/source-retrieval.json`.

The preferred source was selected instead of the supplied `关门.mp3` (25.608 s).
That original upload remains untouched. The selected source's decoded duration
is 14.210625 s; MP3 container and SoundCloud page durations include different
padding estimates. The voice manifest uses the decoded WAV/browser duration.
All three voice MP3 and Ogg outputs preserve their WAV master's sample count.
For original effects, `duration` reflects the decoded primary MP3;
`masterDuration` and `oggDuration` record the exact other-format durations.
Vorbis granule rounding adds or removes up to 20 ms on some short effects,
and MP3 adds 0.25 ms to the footsteps loop. No voice has either discrepancy.

No source was trimmed, looped, accelerated or rearranged. All voices retain
playback speed 1. The only voice processing is two-pass FFmpeg loudness
normalization targeting −18 LUFS, a −2 dBTP ceiling, conversion to 48 kHz mono,
and 8 ms edge fades. Copied originals and SHA-256 hashes are kept under
`sources/` and in `asset-ledger.json`; the files in the upload directory are
never overwritten.

### Closing warning timing

| Time | Content |
| --- | --- |
| 0.00–3.34 s | Original non-speech lead and alert tones retained |
| 3.34–4.95 s | Cantonese platform-door warning |
| 5.37–7.00 s | Mandarin platform-door warning |
| 7.34–10.10 s | English: “Please stand back from the platform doors.” |
| 10.10–14.210625 s | Original closing tone cadence and tail retained |

This full warning fits a 25-second maze when started at least 14.211 seconds
before its intended completion. The unselected 25.608-second upload contains a
longer warning cycle; it was not shortened to fit a gameplay timer. Runtime
mixing should allow an already-started recording to finish on a result overlay
when necessary.

### Arrival timing and text

Admiralty includes the next-station/interchange/right-hand-door announcement,
then the terminus, thanks, and all-passengers-exit announcements. The actual
recording cycles Cantonese, Mandarin and English for those sections. The
transition must reserve at least **64.776 seconds** after audio starts, including
its retained ambient tail. Its final English exit phrase ends around 63.19 s.
HKU has three language passes; its English “Next station, HKU” segment ends
around 10.15 s, with the original tail retained through **12.408 seconds**.
An audio-end event with a duration-based fallback is preferable to a short
fixed train-transition timer.

The full Chinese `subtitle.zh` strings follow the user's supplied wording.
Phrase captions are bilingual semantic subtitles: Cantonese and Mandarin
variants can share the same Chinese meaning. Correct station/line names from
the user context replace obvious machine homophones such as “Ash Malti” and
“Israel line.” These audio captions do not replace the traditional station-name
artwork or labels: **金鐘** and **香港大學** remain the visual station names.

## Original nonverbal music and effects

All 32 remaining assets are deterministic original Python DSP. The WAV masters
contain the actual mixed waveforms; MP3 and Ogg files are browser-ready local
encodes. They use different instrument/noise designs and musical keys. No
generated speech, voice samples, or classroom/boss announcements are present.
Synthesis seed: `702545`.

| Keys | Design |
| --- | --- |
| `bgm_runner_fast` | 132 BPM, E dorian, 8 bars / 14.545458 s; plucked melody, warm bass and soft syncopated drums |
| `amb_steps_light` | 7.272979 s MP3 / 7.272729 s WAV; quiet alternating shoe/cloth texture aligned to the runner beat |
| `bgm_boss_tense` | 152 BPM, B minor, 8 bars / 12.631583 s; pulsing bass, suspended glass notes and restrained percussion |
| `amb_alarm_grip` | 4 s; quicker alternating twin-bell alarm, 240 strikes/minute |
| `sfx_input` | Soft tactile click and pitched glint |
| `sfx_event_alert`, `sfx_event_success` | Distinct descending amber bell and ascending green confirmation |
| `sfx_stair_step`, `sfx_stair_sort`, `sfx_stair_math`, `sfx_stair_ip` | Shoe thud, paper slide, xylophone answer and electronic token sparkle |
| `sfx_sleep` | Fabric settling and a warm cushion tone |
| `sfx_eat_burger`, `sfx_eat_fries`, `sfx_eat_cola` | Soft bread/paper crunch, crisp grains, and fizz/bubbles/glass |
| `sfx_charge_quarter`, `sfx_charge_full` | Short progress sparkle and longer complete-charge arpeggio |
| `sfx_skill_shield`, `sfx_skill_laser`, `sfx_skill_slow`, `sfx_skill_pulse` | Shimmering chord, layered zap, low descending sweep, and rounded radial pulse |
| `sfx_clear_alarm`, `sfx_clear_metro`, `sfx_clear_runner`, `sfx_clear_classroom`, `sfx_clear_boss` | Five scene-specific clear cadences |
| `sfx_fail_alarm`, `sfx_fail_metro`, `sfx_fail_runner`, `sfx_fail_classroom`, `sfx_fail_boss` | Five quieter, scene-specific descending failure cadences |
| `sfx_metro_bump` | Padded collision thud and clothing scrape |

Musical masters use complete bars, circular delay tails and 8 ms seam tapers.
Music peaks are limited below −9 dBFS; short-effect peaks are below −6 dBFS.
Keep scene music and footsteps on separate gains, duck both under recorded
speech, and avoid stacking repeated UI sounds at full volume. `design` and
`bpm` fields in the manifest describe the intended use; the runtime owns gain,
ducking and triggers.

## Rebuild and evidence

Run `python scripts/prepare_audio_v45.py` with Python, NumPy, SciPy, FFmpeg and
FFprobe installed. `--only synthesis` and `--only voices` rebuild one group
while retaining the other group's manifest entries. `--source-dir` can point
to the original uploads when the copied sources are not yet present. After
the originals are copied, rebuilding needs no network or speech model.

`asset-ledger.json` records source and output hashes, durations, peak/RMS levels,
and normalization measurements. `evidence/voice-cues.json` is the editable cue
source. Each voice has a 10 ms RMS CSV and an SVG waveform overview whose
numbered bands correspond to its cue order. These plots show energy and
caption intervals, not recognition confidence.

Verification used the small multilingual faster-whisper model with word
timestamps, targeted Chinese/English passes, Silero VAD and energy-boundary
review. Raw machine results are included under `evidence/machine-*`; they
contain recognition mistakes and rejected non-speech hallucinations. In
particular, a high-no-speech-probability hallucination over the closing lead
tones was rejected. Machine homophones were resolved with the user-provided
station/line names and the consistent phrase context.

**Verification limit:** Video Tool returned audio blocks, but this model could
not receive audio input. No manual listening check is claimed. Cue timing and
text are machine-assisted and should be treated accordingly. `validation.json`
records decoding of every local MP3/Ogg, sample-duration checks, subtitle
bounds, distinct masters and measured voice loudness. Runtime browser mixing,
transition completion and scene guards are verified by the main application
work rather than this asset-generation script.
