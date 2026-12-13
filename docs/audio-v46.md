# V4.6 — Short Admiralty arrival recording

12 December 2026, Asia/Hong_Kong.

The train announcement now retains **next station Admiralty and interchange
information only**, in the original Cantonese → Mandarin → English order. It
omits all three right-door sentences as well as the later terminus, thank-you
and exit announcements. The original recording, normalized V4.5 master and
all V4.5 exports remain unchanged.

The new primary MP3, Ogg and PCM16 WAV master each decode to **26.310 seconds**.
The existing train lead/tail policy would therefore yield a27.710-second
transition, rather than66.176seconds, while still allowing the complete edited
recording to finish. The recording is not sped up and contains no synthesized
replacement speech.

## Runtime integration

Merge `/assets/v46/audio/manifest.json` after the V4.5 audio manifest. Its single
entry overrides the existing `voice_arrival_admiralty` key; no game/route key
change is required. It declares:

- `/assets/v46/audio/voice_arrival_admiralty-short.mp3`
- `/assets/v46/audio/voice_arrival_admiralty-short.ogg`
- `/assets/v46/audio/masters/voice_arrival_admiralty-short.wav`

Both `duration` and the nine rebased cues belong to the edited waveform. The
Chinese subtitle is “下一站：金钟，乘客可以转乘港岛线、荃湾线或南港岛线。” English
captions convey the same retained content. Traditional background station art
“金鐘” remains a separate visual element and is not changed by this edit.

## Sentence edit map

| Language | Original range | Edited range |
| --- | --- | --- |
| Cantonese, with original opening ambience | 0.00–8.80s | 0.00–8.80s |
| Gap | inserted0.32s | 8.80–9.12s |
| Mandarin | 11.70–20.65s | 9.12–18.07s |
| Gap | inserted0.32s | 18.07–18.39s |
| English | 23.80–31.72s | 18.39–26.31s |

Removed source ranges are8.80–11.70s,20.65–23.80s and31.72–64.776s. Each retained
segment receives an8ms edge fade to avoid discontinuity clicks. The edit uses
the already normalized48kHz mono master; there is no added gain or speech time
stretching.

Cut positions were chosen using the retained V4.5 multilingual ASR, Silero VAD
and10ms RMS evidence. In particular the English interchange phrase's VAD ends
at31.518s and the next sentence's speech starts around31.938s; cutting31.72s
preserves the phrase's tail while excluding the following sentence. The
corresponding Mandarin/Cantonese cuts fall in their sentence gaps. These are
machine-assisted evidence checks, **not a human/native-speaker listening
claim**.

## Subtitles in the edited waveform

| Language | Edited time | Phrase |
| --- | --- | --- |
| Cantonese | 2.16–3.49s | Next station: Admiralty. |
| Cantonese | 3.78–5.87s | Interchange station for the Island Line, |
| Cantonese | 6.08–8.63s | Tsuen Wan Line and South Island Line. |
| Mandarin | 9.42–11.24s | Next station: Admiralty. |
| Mandarin | 11.82–14.52s | Interchange station for the Island Line, |
| Mandarin | 14.82–17.87s | Tsuen Wan Line and South Island Line. |
| English | 18.63–20.62s | Next station: Admiralty. |
| English | 20.95–23.33s | Interchange station for the Island Line, |
| English | 23.49–26.13s | Tsuen Wan Line and South Island Line. |

## Reproduce and verify

Run `python scripts/trim_admiralty_v46.py` with FFmpeg available. The script
performs sample-accurate trimming/concatenation from the retained master,
exports MP3/Ogg/WAV, decodes all three formats to measure real sample counts,
verifies all cue boundaries and language order, and verifies the retained
original/master hashes against the V4.5 ledger. Exact edits, hashes, file sizes
and validation are in `/assets/v46/audio/edit-ledger.json`.

No SoundCloud closing, HKU announcement, BGM or effect file is modified. This
remains a user-supplied third-party recording; the edit does not change
ownership or assert an independent redistribution licence.
