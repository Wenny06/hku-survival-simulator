# Voice-free classroom audio, revision 2

Chapter four now uses quiet ventilation, paper movement, pen strokes, and two soft chair scrapes. Every sample is generated from filtered random noise. There are no human recordings, speech synthesizers, voice models, dialogue, pitched vocal textures, or source audio inputs in this loop. This revision supersedes the classroom lecture description in `docs/audio.md`.

## Asset ledger

| Item | Current value |
| --- | --- |
| Runtime key and file | `amb_classroom` · `public/assets/audio/amb_classroom.ogg` |
| Compatibility master | `public/assets/audio/masters/synth_amb_classroom.wav` |
| Source | `scripts/create_classroom_ambience.py` · NumPy noise synthesis · seed `702504` |
| Duration | Exactly 20 seconds, 960,000 samples |
| Format | Mono, 48 kHz; runtime Vorbis, master PCM 16-bit |
| Master peak / RMS | `0.09207153` / `0.01379044` (−20.72 / −37.21 dBFS) |
| Decoded Ogg peak / RMS | `0.09211043` / `0.01355259` |
| Loop boundary sample step | `0.00012207`; background is periodic and all one-shot movements finish before the boundary |
| Runtime / master size | 145,776 / 1,920,044 bytes |
| Manifest change | Existing `amb_classroom` entry only: environmental provenance replaces speech provenance; lecture subtitles removed |

SHA-256:

```text
amb_classroom.ogg
14c1391cadef2d64a6da670b34546408e09520936a657602cb678d0ad3792b19

masters/synth_amb_classroom.wav
6aeb976d6db341c0075cc47ebe2f189595d0e9bdcc943d3a5510968da12dbe6b
```

All 42 other manifest entries and all other audio asset bytes remain unchanged by this revision. Existing train/MTR speech and outside-class dialogue remain available. Classroom speech assets remain in the pack for compatibility, but the mixer rejects their playback in chapter four.

## Mixer behavior

`AudioManager.setScene()` identifies classroom, class, quiz, lecture, and chapter-four scene names as voice-free. `voice()` rejects every request in those contexts before loading or ducking the ambience. `play()` resolves the manifest before deciding whether a requested key is a voice, closing the pending-manifest bypass. The final source-creation guard rejects manifest voice entries as well.

Scene entry stops and disconnects existing speech and transient sounds, invalidates pending decodes, and starts the environmental loop. The voice restriction survives `stopAll()`, so a chapter-four result overlay cannot reintroduce speech; an explicit subsequent `setScene()` outside class restores voices. Classroom pause/resume suspends and continues the existing ambience without duplication. Outside class, a voice decoded during pause waits in the suspended context and continues on resume. Generation checks prevent old speech or loops from appearing after a scene change.

Classroom environmental action effects remain available, including pen, paper, water, keyboard, and game feedback sounds. Subtitle and game-event decisions belong to the scene controller; the mixer does not change rules or game timing.

## Rebuild

With NumPy and an FFmpeg build supporting libvorbis installed:

```sh
python scripts/create_classroom_ambience.py
```

The dedicated script rebuilds only the classroom Ogg/WAV pair and updates only its existing manifest entry. It uses deterministic synthesis and FFmpeg bitexact output settings. Two successive runs in this environment produced identical hashes above.

The legacy full-pack `scripts/create_audio.py` still generates the previous lecture. When rebuilding that pack, run the dedicated environmental script afterward, before publishing or testing:

```sh
python scripts/create_audio.py
python scripts/create_classroom_ambience.py
```

## Validation

Validated on 2026-12-11 with NumPy 2.3.5, FFmpeg 7.1.6, and Node 24.24.0:

- The audio manager's strict TypeScript typecheck passed.
- FFprobe reported mono Vorbis at 48 kHz and exactly 20 seconds; FFmpeg decoded the complete runtime file without errors.
- WAV and decoded Ogg checks confirmed non-silence, bounded peaks, 960,000 samples, and a quiet loop boundary.
- A manifest comparison confirmed exactly 43 entries, with the other 42 entries unchanged and no classroom lecture subtitle.
- Eight mock Web Audio behavioral tests passed: classroom/context voice blocking through both public APIs; pending-manifest protection; active and pending outside-speech cleanup on class entry; pending loop cleanup; restrictions across stop/pause/resume; restored MTR voices, replacement, gain ducking, volume and mute outside class; speech decoding while paused; and voice-free WAV fallback.

The content guarantee comes from the generator's exclusive use of noise synthesis, with no speech inputs. File and mocked playback checks do not claim human listening or native-language review.
