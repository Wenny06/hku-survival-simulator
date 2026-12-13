# V5.2 local audio integration

All 15 new tracks are original local harmonic/noise synthesis, reproduced with `python scripts/create_audio_v52.py`. They use no human recordings, Nintendo samples, online speech engine or sampled commercial melody. The exact keys, runtime files, durations, uses and hashes are in `audio-v52.csv`.

Six chapter music loops and one restrained incident pressure bed make scene changes audible. The crisis stinger is three clear ascending notes and a short riser. The completion cue resolves into a warm chime for the short dialogue. Separate page, chapter-back, clock-release and skill-expiry cues keep player actions distinct.

Audio starts unmuted by default. `AudioManager.tryAutostart()` requests playback without blocking boot. Browser policies can suspend Web Audio until a genuine click/key gesture. `playbackState` reports that suspended state honestly; any first genuine gesture can retry `unlock()`. This implementation never bypasses browser autoplay policies. A deliberate mute remains respected.

Repeated capture and control gestures do not resume an already running context or create duplicate loops. A pending autoplay resume is intentionally not shared as a lock: a later genuine gesture can issue a fresh resume request even when the browser has left the original promise pending.

Current demos use `demo:<chapter>` scenes, with a quieter mix. Tutorial music must not be paused by the main scene transition. Normal pause/background behavior suspends the game mixer; resume keeps the selected scene and avoids duplicated loops. Transient effects remain generation-checked and bounded. Existing classroom/boss human-voice blocking and local MTR recordings are preserved.

Browser policy references checked for this implementation: [MDN Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) and [Chrome autoplay policy](https://developer.chrome.com/blog/autoplay). The implementation requests playback, detects the actual context state, and retries resume during a genuine user gesture rather than claiming guaranteed audible playback before interaction.
