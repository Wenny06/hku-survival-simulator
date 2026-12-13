# V5.8 music and quiet atmosphere

Every note, melody, arrangement, drum tap and weather grain is created locally by `scripts/create_audio_v58.py`. No downloaded song, recording, soundfont, speech or third-party sample is used. Existing versions are retained unchanged.

## Music direction

Eight distinct sixteen-bar scores use soft band-limited triangle, wood/marimba plucks, music-box bells, a rounded triangle-flute and a warm sine bass. These are deliberately softer than a raw square-wave arcade soundtrack: no distorted lead, cymbal wash, piercing alarm motif or heavy drums. Notes have smoothed attacks/releases, low percussion levels and short warm stereo reflections. The home melody leaves more space and has no drums. The quicker stage tunes change melody, chord route, rhythm and lead/answer instrumentation rather than merely speeding up one song.

| Key | BPM | Musical character |
| --- | ---: | --- |
| `bgm_v58_home` | 80 | C-major music-box/wood-pluck answering lullaby, no drums; home, loading journal and quiet dialogue |
| `bgm_v58_wakeup` | 104 | D-major wooden pluck and chip offbeats; bouncy waking-up call and response |
| `bgm_v58_metro` | 112 | F-major triangle and hollow wood; syncopated travel motif and soft shuffle taps |
| `bgm_v58_train` | 86 | G-major soft triangle-flute and spacious music-box arpeggios; no percussion |
| `bgm_v58_runner` | 120 | C-major bell lead and staccato triangle replies; gentle platform-game bounce |
| `bgm_v58_class` | 92 | A-relative-minor/major wood pizzicato and airy replies; curious tiptoe rhythm |
| `bgm_v58_incident` | 124 | G-major rounded chip lead, bell answers and short puzzle-game phrases |
| `bgm_v58_boss` | 128 | Mischievous D-minor/major arcade finale, round dual voices and restrained low taps |

All music masters are stereo 32 kHz PCM, RMS approximately 0.085–0.09 and peak at most 0.42, leaving room for interaction sounds. Circular note tails and short delays retain decay across loop boundaries. Final playback volume is additionally controlled by the common mixer, user master level, mute/pause and speech ducking.

## Quiet weather

The new atmosphere intentionally does not resemble the previous constant broad noise layer. Breeze is low, gentle window air. Sunset has occasional low-passed leaf brushes with very soft air, with no sharp crackles. Rain contains 44 irregular small softened glass drops over 24 seconds, **no continuous rain/noise layer**, no thunder and no heavy splashes. Quiet gaps are a deliberate part of the sound.

Conservative peak caps make the final sparse ambience quieter than target RMS normalization alone: breeze about 0.0204 RMS / 0.10 peak, droplets 0.0127 RMS / 0.18 peak and leaves 0.0126 RMS / 0.12 peak before the further low mixer gain. These are subtle background layers below the music, not competing soundtracks. Loading and equipped-home weather share the appropriate gentle sound.

## Loading completion

`sfx_v58_loaded` is a single 650 ms ascending C–E–G–C music-box sparkle, with its last tail faded to silence. It is a non-looping success cue intended for actual loading completion at 100%, before entering the homepage. Playback triggering and browser gesture/mute behavior live in the common application/mixer code.

## Formats and verification

Each key has an Ogg primary and local 16-bit WAV compatibility master. `public/assets/v58/audio/manifest.json` and `docs/audio-v58.csv` record exact durations, channels, BPM, RMS, peak, boundary step and SHA256 for both encodings. Authoring uses NumPy/SciPy and FFmpeg; the browser uses neither dependency. Focused tests validate local file hashes, 16-bar durations, conservative PCM levels, bounded high-frequency energy, loop seams, genuinely quiet rain gaps and the fully fading one-shot. Numerical checks document output characteristics, not a claim of a separate human listening study.
