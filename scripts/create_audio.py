#!/usr/bin/env python3
"""Build the game's original, offline audio pack (no network access at runtime).

Requires Python/numpy/ffmpeg. For three-language speech install
`python -m pip install espeakng-loader==0.2.4` or add an existing installation
to PYTHONPATH. Audio is game synthesis, never an official MTR recording.
Run from anywhere: python scripts/create_audio.py
"""
from __future__ import annotations

import ctypes as C
import json
import math
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/assets/audio"
MASTERS = OUT / "masters"
SR = 48_000
RNG = np.random.default_rng(7025)
MANIFEST: list[dict] = []


def tone(freq: float, duration: float, gain: float = .3, shape: str = "sine") -> np.ndarray:
    t = np.arange(round(duration * SR)) / SR
    a = np.sin(2 * np.pi * freq * t)
    if shape == "triangle":
        a = 2 / np.pi * np.arcsin(a)
    elif shape == "pixel":
        a = (a + .20 * np.sin(2 * np.pi * freq * 3 * t)
             + .07 * np.sin(2 * np.pi * freq * 5 * t)) / 1.27
    # A short attack/release keeps each tone rounded and quiet.
    ramp = min(round(.012 * SR), len(a) // 3)
    if ramp:
        a[:ramp] *= np.linspace(0, 1, ramp)
        a[-ramp:] *= np.linspace(1, 0, ramp)
    return a * gain


def sweep(start: float, end: float, duration: float, gain: float = .35) -> np.ndarray:
    t = np.arange(round(duration * SR)) / SR
    a = np.sin(2 * np.pi * (start * t + (end - start) * t * t / (2 * duration)))
    a *= np.sin(np.pi * np.minimum(1, t / duration)) ** .5
    return gain * a


def noise(duration: float, cutoff: float = 1800, lowcut: float = 35) -> np.ndarray:
    """Periodic colored noise; deterministic seed, low energy above cutoff."""
    n = round(duration * SR)
    f = np.fft.rfftfreq(n, 1 / SR)
    spectrum = RNG.standard_normal(len(f)) + 1j * RNG.standard_normal(len(f))
    shape = 1 / (1 + (f / cutoff) ** 3) * (1 - np.exp(-(f / lowcut) ** 2))
    a = np.fft.irfft(spectrum * shape, n=n)
    return a / max(.00001, np.max(np.abs(a)))


def place(dst: np.ndarray, src: np.ndarray, start: float, gain: float = 1) -> None:
    i = round(start * SR)
    if i >= len(dst):
        return
    n = min(len(src), len(dst) - i)
    if n > 0:
        dst[i:i + n] += src[:n] * gain


def blank(seconds: float) -> np.ndarray:
    return np.zeros(round(seconds * SR), dtype=np.float64)


def fade(a: np.ndarray, seconds: float = .035) -> np.ndarray:
    a = a.copy()
    n = min(round(seconds * SR), len(a) // 2)
    if n:
        a[:n] *= np.linspace(0, 1, n)
        a[-n:] *= np.linspace(1, 0, n)
    return a


def export(key: str, a: np.ndarray, kind: str, origin: str, subtitle: dict | None = None) -> None:
    a = fade(a)
    peak = np.max(np.abs(a)) if len(a) else 0
    if peak > .78:
        a *= .78 / peak
    master = MASTERS / f"synth_{key}.wav"
    with wave.open(str(master), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(np.round(np.clip(a, -1, 1) * 32767).astype("<i2").tobytes())
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(master),
        "-c:a", "libvorbis", "-q:a", "3", "-ar", str(SR), str(OUT / f"{key}.ogg")
    ], check=True)
    item = {"key": key, "url": f"/assets/audio/{key}.ogg", "kind": kind,
            "origin": origin, "duration": round(len(a) / SR, 3)}
    if subtitle:
        item["subtitle"] = subtitle
    MANIFEST.append(item)


class Speech:
    """Local eSpeak NG callback synthesis. Actual language voices, no impersonation."""
    def __init__(self) -> None:
        try:
            import espeakng_loader
        except ImportError as exc:
            raise RuntimeError("Install espeakng-loader==0.2.4 to rebuild the voice pack") from exc
        self.lib = C.CDLL(espeakng_loader.get_library_path())
        self.lib.espeak_Initialize.argtypes = [C.c_int, C.c_int, C.c_char_p, C.c_int]
        self.lib.espeak_Initialize.restype = C.c_int
        self.sr = self.lib.espeak_Initialize(2, 0, espeakng_loader.get_data_path().encode(), 0)
        if self.sr <= 0:
            raise RuntimeError("eSpeak NG could not initialize")
        self.buffers: list[np.ndarray] = []
        callback_type = C.CFUNCTYPE(C.c_int, C.POINTER(C.c_short), C.c_int, C.c_void_p)

        @callback_type
        def callback(ptr, count, _events):
            if ptr and count:
                self.buffers.append(np.ctypeslib.as_array(ptr, shape=(count,)).copy())
            return 0

        self.callback = callback
        self.lib.espeak_SetSynthCallback(self.callback)
        self.lib.espeak_SetVoiceByName.argtypes = [C.c_char_p]
        self.lib.espeak_SetParameter.argtypes = [C.c_int, C.c_int, C.c_int]
        self.lib.espeak_Synth.argtypes = [C.c_void_p, C.c_size_t, C.c_uint, C.c_int,
                                         C.c_uint, C.c_uint, C.c_void_p, C.c_void_p]

    def say(self, text: str, language: str = "en", pitch: int = 45, rate: int = 168) -> np.ndarray:
        self.buffers.clear()
        if self.lib.espeak_SetVoiceByName(language.encode()) != 0:
            raise RuntimeError(f"Missing eSpeak NG language voice: {language}")
        for parameter, value in [(1, rate), (2, 85), (3, pitch), (4, 48)]:
            self.lib.espeak_SetParameter(parameter, value, 0)
        text_bytes = text.encode("utf-8")
        if self.lib.espeak_Synth(text_bytes, len(text_bytes) + 1, 0, 1, 0, 1 | 0x1000, None, None):
            raise RuntimeError(f"Speech synthesis failed: {language}")
        self.lib.espeak_Synchronize()
        if not self.buffers:
            raise RuntimeError("Speech synthesizer returned no samples")
        a = np.concatenate(self.buffers).astype(np.float64) / 32768
        active = np.flatnonzero(np.abs(a) > .003)
        if not len(active):
            raise RuntimeError("Speech synthesizer returned silence")
        a = a[max(0, active[0] - round(.045 * self.sr)):
              min(len(a), active[-1] + round(.13 * self.sr))]
        a = np.interp(np.arange(round(len(a) * SR / self.sr)) * self.sr / SR,
                      np.arange(len(a)), a)
        rms = math.sqrt(float(np.mean(a * a)))
        a *= min(.13 / max(rms, .0001), .76 / max(np.max(np.abs(a)), .0001))
        return fade(a, .012)

    def close(self) -> None:
        self.lib.espeak_Terminate()


def build() -> None:
    if not shutil.which("ffmpeg"):
        raise RuntimeError("ffmpeg with libvorbis is required")
    OUT.mkdir(parents=True, exist_ok=True)
    MASTERS.mkdir(parents=True, exist_ok=True)
    speech = Speech()
    synthesized = "original game synthesis · scripts/create_audio.py · not an MTR recording"
    spoken = "game-synthesized speech · eSpeak NG via espeakng-loader 0.2.4 · not an official announcement"

    # Gentle alarm: repeated rounded notes, no loud continuous high-frequency tone.
    a = blank(8)
    for start in np.arange(.12, 8, 1.6):
        for j, freq in enumerate([659.25, 783.99, 659.25]):
            place(a, tone(freq, .15, .32, "pixel"), start + j * .22)
    export("amb_alarm", a, "loop", synthesized)

    # Muffled crowd-shaped textures and ventilation; no uncaptioned intelligible speech.
    a = .17 * noise(16, 720)
    t = np.arange(len(a)) / SR
    a *= .65 + .2 * np.sin(2 * np.pi * t / 8) + .1 * np.sin(2 * np.pi * t / 3.2)
    for i in range(18):
        n = noise(.35, 950) * np.sin(np.linspace(0, np.pi, round(.35 * SR))) ** 2
        place(a, n * .045, .4 + i * .83)
    export("amb_metro", a, "loop", synthesized)

    a = .17 * noise(12, 520)
    t = np.arange(len(a)) / SR
    a += .025 * np.sin(2 * np.pi * 80 * t) + .012 * np.sin(2 * np.pi * 160 * t)
    for start in np.arange(.18, 12, .75):
        place(a, tone(93, .07, .11) + .04 * noise(.07, 650), start)
        place(a, tone(112, .055, .07), start + .16)
    export("amb_train", a, "loop", synthesized)

    foot = fade((.23 * noise(.105, 470) + tone(105, .105, .17)) *
                np.exp(-np.arange(round(.105 * SR)) / (.031 * SR)), .008)
    a = blank(8)
    for i, start in enumerate(np.arange(.08, 8, .4)):
        place(a, foot, start, 1 if i % 2 else .8)
    export("amb_steps", a, "loop", synthesized)

    a = .12 * noise(12, 470)
    t = np.arange(len(a)) / SR
    a += .022 * np.sin(2 * np.pi * 60 * t) + .012 * np.sin(2 * np.pi * 120 * t)
    for start in np.arange(.1, 12, .5):
        place(a, tone(240, .04, .033), start)
    export("amb_escalator", a, "loop", synthesized)

    lecture_en = ("A strong brand starts with a clear customer need. Think about the audience, "
                  "the value you offer, and the promise you can keep. Good marketing connects "
                  "the right message with the right people.")
    lecture_zh = "強大的品牌始於清晰的顧客需要。想想目標受眾、你提供的價值，以及你能履行的承諾。好的營銷將合適的訊息傳達給合適的人。"
    lecture = speech.say(lecture_en, pitch=39, rate=167)
    a = .013 * noise(20, 700)
    place(a, lecture, .18, .58)
    for start in [5.2, 9.8, 15.9, 18.8]:
        place(a, fade(noise(.22, 1600) * .025, .05), start)
    export("amb_classroom", a, "loop", spoken + " · original marketing lecture and board texture",
           {"en": lecture_en, "zh": lecture_zh})

    # C major / A minor pentatonic pixel score, eight bars at 120 BPM.
    a = blank(16)
    roots = [130.8128, 174.6141, 110, 195.9977, 130.8128, 174.6141, 110, 195.9977]
    melody = [523.2511, 659.2551, 783.9909, 659.2551, 587.3295, 659.2551, 880, 783.9909,
              659.2551, 523.2511, 440, 523.2511, 587.3295, 659.2551, 783.9909, 587.3295]
    for bar, root in enumerate(roots):
        for beat in range(4):
            place(a, tone(root if beat % 2 == 0 else root * 1.5, .32, .12, "triangle"), bar * 2 + beat * .5)
        for offset in range(2):
            place(a, tone(melody[(bar * 2 + offset) % len(melody)], .42, .065, "pixel"), bar * 2 + offset)
        place(a, tone(root * 2, 1.65, .028), bar * 2)
        place(a, tone(root * 2.5, 1.65, .02), bar * 2)
    export("bgm", a, "loop", synthesized)

    sfx: dict[str, np.ndarray] = {}
    sfx["sfx_ui"] = tone(659.25, .075, .24, "pixel")
    sfx["sfx_press"] = np.concatenate([tone(440, .055, .20, "pixel"), tone(659.25, .075, .22, "pixel")])
    sfx["sfx_dodge"] = sweep(280, 720, .18, .25)
    sfx["sfx_gate"] = np.concatenate([tone(880, .08, .30), blank(.05), tone(1174.66, .11, .27)])
    # A game-designed door indication, deliberately not described as an official chime.
    sfx["sfx_door"] = np.concatenate([tone(783.99, .12, .27), blank(.12), tone(659.25, .15, .25)])
    sfx["sfx_jump"] = sweep(240, 760, .24, .25)
    sfx["sfx_stumble"] = sweep(180, 65, .32, .28) + fade(noise(.32, 650) * .12)
    sfx["sfx_bonus"] = np.concatenate([tone(f, .105, .25, "pixel") for f in [523.25, 659.25, 783.99, 1046.5]])
    sfx["sfx_scan"] = np.concatenate([tone(987.77, .065, .23), blank(.045), tone(1318.51, .10, .23)])
    a = blank(.7)
    for st in [.02, .17, .32, .49]:
        place(a, fade(noise(.12, 1600) * .13, .02), st)
    sfx["sfx_write"] = a
    a = blank(.68)
    for st in [.01, .22, .42]:
        place(a, sweep(330, 600, .14, .13) + noise(.14, 850) * .045, st)
    sfx["sfx_water"] = a
    sfx["sfx_page"] = fade(noise(.35, 2300) * .20, .11)
    a = blank(.5)
    for st in [.01, .11, .18, .31, .40]:
        place(a, fade(noise(.04, 1200) * .22, .005) + tone(310, .04, .05), st)
    sfx["sfx_keyboard"] = a
    sfx["sfx_mic"] = np.concatenate([fade(noise(.04, 850) * .12), tone(440, .14, .13)])
    sfx["sfx_success"] = np.concatenate([tone(f, .16, .27, "pixel") for f in [523.25, 659.25, 783.99, 1046.5]])
    sfx["sfx_fail"] = np.concatenate([tone(f, .2, .22, "triangle") for f in [392, 329.63, 261.63]])
    sfx["sfx_correct"] = np.concatenate([tone(659.25, .11, .25), tone(987.77, .20, .25)])
    sfx["sfx_wrong"] = np.concatenate([tone(293.66, .14, .22), tone(220, .20, .22)])
    for key, a in sfx.items():
        export(key, a, "sfx", synthesized)

    dialogues = [
        ("prof_question", "Can anyone answer this question?", "有人可以回答這個問題嗎？", 39),
        ("prof_call", "You there!", "那邊的同學！", 39),
        ("prof_followup", "Anyone else?", "還有其他人嗎？", 39),
        ("prof_last", "One last question before we finish.", "下課前最後一個問題。", 39),
        ("student_homework", "Wait! Did you submit the assignment?", "等等！你交了功課嗎？", 62),
        ("player_reply", "After class!", "下課再說！", 52),
        ("student_betrayal", "They know this one!", "這題他們會！", 62),
        ("student_thanks", "Thanks for your help!", "謝謝你的幫忙！", 62),
        ("door_open", "Come in.", "請進。", 62),
    ]
    for key, en, zh, pitch in dialogues:
        export(key, speech.say(en, pitch=pitch), "voice", spoken, {"en": en, "zh": zh})

    announcements = [
        ("close", "Please stand back from the train doors.", "请不要靠近车门。", "請勿靠近車門。"),
        ("next_admiralty", "Next station, Admiralty.", "下一站，金钟。", "下一站，金鐘。"),
        ("next_hku", "Next station, H K U.", "下一站，香港大学。", "下一站，香港大學。"),
    ]
    for prefix, en, zh, yue in announcements:
        for lang, text, voice in [("yue", yue, "yue"), ("zh", zh, "cmn"), ("en", en, "en")]:
            display_en = "Next station, HKU." if prefix == "next_hku" else en
            export(f"{prefix}_{lang}", speech.say(text, voice, pitch=50, rate=177), "voice",
                   spoken + f" · language={lang}", {"en": display_en, "zh": text if lang != "en" else zh})
    speech.close()
    (OUT / "manifest.json").write_text(json.dumps(MANIFEST, ensure_ascii=False, indent=2) + "\n")
    print(f"Built {len(MANIFEST)} runtime clips and {len(MANIFEST)} 48 kHz / 16-bit WAV masters")
    print("All are original synthesis / game-synthesized speech; no source-video audio is represented as obtained.")


if __name__ == "__main__":
    build()
