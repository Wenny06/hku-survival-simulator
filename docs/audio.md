# Audio pack

The game has 43 local runtime clips: 7 loops, 18 short sound effects, and 18 spoken lines. Every current runtime clip is game synthesis. The two supplied YouTube references have **not** been downloaded, heard, or incorporated. Their ordinary media requests returned HTTP 403 Forbidden after public metadata was retrieved. No authentication, proxy, token, client, or access-control workaround was attempted.

The manifest is `public/assets/audio/manifest.json`. Each entry contains `key`, local `url`, `kind`, `origin`, and `duration`; speech and the classroom lecture also have `subtitle.en` and `subtitle.zh`. Cantonese, Mandarin and English announcement sentences are separate files in that order. There are no remote audio URLs or browser text-to-speech dependencies in gameplay.

## Provenance and pending source material

| Reference | Public metadata retrieved | Attempted media | Result |
| --- | --- | --- | --- |
| [Ule3AHs8SUc](https://www.youtube.com/watch?v=Ule3AHs8SUc) | MTR announcement compilation, 37:07; uploader chapters identify Next Station at 04:27–05:32 | 04:27–05:32 reference excerpt | HTTP 403; no playable source audio acquired. Route content within this chapter has not been verified. |
| [PbJEeN3jnyI](https://www.youtube.com/watch?v=PbJEeN3jnyI) | MTR platform door chimes, 00:17 | Complete 00:00–00:17 reference | HTTP 403; no playable source audio acquired. No chime segment could be auditioned or selected. |
| [bVCH_PxNlzA](https://www.youtube.com/watch?v=bVCH_PxNlzA) | Listed in the development brief as an Admiralty Centre environment reference | None | Reference only; not fetched or incorporated. |

The exact attempts, source URLs, proposed ranges, generated cue ranges, output names, scene uses, and statuses are recorded in `audio-sources.json`. Proposed reference ranges are not presented as verified edit decisions. Runtime `sfx_door` is an original two-note game cue, clearly marked as synthesized. It is not a recovered MTR chime.

The remaining source replacements are: a verified door chime, the three close-door recordings, the three Admiralty recordings, the three HKU recordings, and any requested recorded location ambience. The current accurate-script game-synthesized announcements keep both routes playable; no recording from a different station is substituted. Chinese voices are eSpeak NG language synthesis, not a Cantonese or Mandarin speaker recording, and have not had a native-speaker pronunciation review.

## Runtime integration

`src/audio.ts` exports `AudioManager` (named and default). Its interface is:

```ts
async unlock(): Promise<void>
setMuted(value: boolean): void
setVolume(value: number): void
setScene(scene: string): void
play(key: string, volume?: number): void
voice(key: string): void
pause(): void
resume(): void
stopAll(): void
get muted(): boolean
```

Call `unlock()` directly in the first user gesture. The Web Audio context starts resuming before manifest loading. All files decode locally and lazily. Master volume defaults to 58%, with quieter loop and effect buses. Spoken lines lower the loop gains to 18% of their existing level, then restore them. A single voice owner and generation guards prevent overlapping lines or a late decode from playing after a skip, retry or scene change.

`setScene` always stops the previous loops, current speech and effects, including sounds still decoding. Call it once per scene/movement-mode transition, not every frame. `pause` suspends the context, preserving the exact spoken position; `resume` continues it. `stopAll` invalidates pending sound requests. Mute does not alter game timing or subtitles.

| Scene name contains | Loops |
| --- | --- |
| alarm / bedroom / dodge / wake | amb_alarm |
| metro / maze / station / gate / mtr | amb_metro, bgm |
| train / arrival | amb_train |
| runner / run / parkour / steps / campus | amb_steps, bgm |
| escalator | amb_escalator, bgm |
| still / idle | bgm |
| class | amb_classroom |
| menu / select / title | bgm |
| pause / result / fail / success / report / instruction / help / loading | none |

For runner movement use `runner:steps`, `runner:escalator`, and `runner:still` so footsteps stop when the player is stationary. Explicit pause, skip, failure, retry and scene-exit calls remain the scene controller's responsibility. Announcement subtitle timing should follow the actual `duration` fields, and subtitles remain visible while muted.

The classroom loop contains a 20-second original marketing lecture and light board texture. Its voice matches the four professor lines. It is intentionally quiet behind action sounds; it ducks further during any spoken event. Crowd ambience is a muffled procedural texture without uncaptioned intelligible words.

## Rebuilding and validation

The reproducible source is `scripts/create_audio.py` with seed 7025. Install `numpy`, `ffmpeg` with libvorbis, and `espeakng-loader==0.2.4`, then run:

```sh
python scripts/create_audio.py
```

eSpeak NG is only a build dependency. Its library and language data are not shipped to the browser. The source references are not downloaded by this script. It synthesizes the complete offline pack; English uses the `en` voice, Mandarin `cmn`, and Cantonese `yue`, with no attempt to imitate a particular announcer. Interactions, ambient textures and pentatonic pixel music are original procedural synthesis.

Each source master is a separate `public/assets/audio/masters/synth_<key>.wav`, mono 48 kHz / 16-bit PCM. Runtime files are separate `<key>.ogg` Vorbis exports at 48 kHz. The `synth_` master prefix and manifest `origin` preserve the distinction from any future source recording. Loops last 8–20 seconds, with softened boundaries; individual tones and effects have short attack/release fades. All masters have a peak below 0.8 full scale.

Validation decodes every runtime Ogg, checks all masters' sample rate/bit depth/channel count and non-silence, checks loop lengths, checks peak limits, and typechecks the manager. These are file and code checks; no claim of human listening or native-language review is made.
