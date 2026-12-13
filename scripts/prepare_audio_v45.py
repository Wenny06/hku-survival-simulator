#!/usr/bin/env python3
"""Rebuild the V4.5 local audio pack without a network dependency.

Requires Python 3, numpy, scipy, ffmpeg and ffprobe. Run from any directory:
    python scripts/prepare_audio_v45.py

The three broadcasts are source recordings, never synthesized voices. Original
recordings are copied into this pack's sources/ directory; upload originals are
never overwritten. All other sounds are original, deterministic nonverbal DSP.
The script only writes public/assets/v45/audio/.
"""
from __future__ import annotations

import argparse
import hashlib
import html
import json
import math
import shutil
import subprocess
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/assets/v45/audio"
MASTERS = OUT / "masters"
SOURCES = OUT / "sources"
EVIDENCE = OUT / "evidence"
SR = 48_000
RNG = np.random.default_rng(702545)
MANIFEST: list[dict] = []
LEDGER: list[dict] = []
ORIGINAL = "original nonverbal game composition and sound design · scripts/prepare_audio_v45.py · deterministic seed 702545 · no speech"
SOUNDCLOUD = "https://soundcloud.com/mtrsound/mtr2014-18-mtr"


def run(args: list[str], **kwargs) -> subprocess.CompletedProcess:
    return subprocess.run(args, check=True, text=True, capture_output=True, **kwargs)


def probe(path: Path) -> dict:
    data = json.loads(run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)]).stdout)
    return {"duration": float(data["format"]["duration"]),
            "sample_rate": int(data["streams"][0]["sample_rate"]),
            "channels": int(data["streams"][0]["channels"]),
            "bytes": path.stat().st_size,
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}


def decoded_seconds(path: Path) -> float:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return len(raw) / 4 / SR


def blank(seconds: float) -> np.ndarray:
    return np.zeros((round(seconds * SR), 2), dtype=np.float64)


def env(a: np.ndarray, attack=.008, release=.04) -> np.ndarray:
    a = a.copy()
    i = min(round(attack * SR), len(a) // 2)
    j = min(round(release * SR), len(a) // 2)
    if i:
        a[:i] *= np.sin(np.linspace(0, math.pi / 2, i)) ** 2
    if j:
        a[-j:] *= np.cos(np.linspace(0, math.pi / 2, j)) ** 2
    return a


def note(midi: float, seconds: float, gain=.1, color="pluck") -> np.ndarray:
    t = np.arange(round(seconds * SR)) / SR
    f = 440 * 2 ** ((midi - 69) / 12)
    if color == "bell":
        a = (np.sin(2 * np.pi * f * t) * np.exp(-t * 5)
             + .32 * np.sin(2 * np.pi * f * 2.756 * t) * np.exp(-t * 9)
             + .12 * np.sin(2 * np.pi * f * 5.41 * t) * np.exp(-t * 14))
    elif color == "bass":
        a = (np.sin(2 * np.pi * f * t) + .22 * np.sin(2 * np.pi * f * 2 * t)
             + .06 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 3)
    elif color == "pad":
        a = (.54 * np.sin(2 * np.pi * f * t) + .22 * np.sin(2 * np.pi * f * 1.0025 * t)
             + .13 * np.sin(2 * np.pi * f * 2 * t)) * np.sin(np.pi * t / seconds) ** .6
    elif color == "glass":
        a = np.sin(2 * np.pi * f * t + .65 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 8)) * np.exp(-t * 4)
    elif color == "wood":
        a = (np.sin(2 * np.pi * f * t) + .33 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 17)
    else:
        a = (np.sin(2 * np.pi * f * t) + .22 * np.sin(2 * np.pi * f * 2 * t)
             + .08 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 8)
    return env(a * gain, min(.008, seconds / 10), min(.035, seconds / 4))


def noise(seconds: float, lo=60., hi=4000., gain=.1) -> np.ndarray:
    a = RNG.standard_normal(round(seconds * SR))
    a = sosfilt(butter(3, [lo, hi], btype="bandpass", fs=SR, output="sos"), a)
    a /= max(.001, np.max(np.abs(a)))
    return env(a * gain, .003, min(.04, seconds / 3))


def sweep(f1: float, f2: float, seconds: float, gain=.1) -> np.ndarray:
    t = np.arange(round(seconds * SR)) / SR
    phase = 2 * np.pi * f1 * seconds / math.log(f2 / f1) * ((f2 / f1) ** (t / seconds) - 1)
    return env(np.sin(phase) * gain * np.sin(np.pi * t / seconds) ** .5, .008, .025)


def put(dst: np.ndarray, src: np.ndarray, at: float, gain=1., pan=0., wrap=False) -> None:
    if src.ndim == 1:
        angle = (max(-1., min(1., pan)) + 1) * np.pi / 4
        src = src[:, None] * np.array([np.cos(angle), np.sin(angle)])[None, :]
    idx = round(at * SR)
    if wrap:
        for offset in range(0, len(src), len(dst)):
            chunk = src[offset:offset + len(dst)] * gain
            indices = (idx + offset + np.arange(len(chunk))) % len(dst)
            np.add.at(dst, indices, chunk)
    else:
        if idx < 0 or idx >= len(dst):
            return
        count = min(len(src), len(dst) - idx)
        dst[idx:idx + count] += src[:count] * gain


def space(a: np.ndarray, wet=.16, loop=False) -> np.ndarray:
    out = a.copy()
    for delay, level in [(.071, .45), (.137, .27), (.223, .16)]:
        shift = round(delay * SR)
        if loop:
            out += np.roll(a[:, ::-1], shift, axis=0) * wet * level
        else:
            out[shift:] += a[:-shift, ::-1] * wet * level
    return out


def kick(seconds=.23, gain=.19) -> np.ndarray:
    t = np.arange(round(seconds * SR)) / SR
    phase = 2 * np.pi * (43 * t + 47 * .028 * (1 - np.exp(-t / .028)))
    return env(np.sin(phase) * np.exp(-t * 22) * gain, .003, .04)


def snare(gain=.06) -> np.ndarray:
    t = np.arange(round(.13 * SR)) / SR
    return noise(.13, 800, 7000, gain) * np.exp(-t * 24) + note(50, .13, gain * .25, "wood")


def hat(gain=.025, seconds=.055) -> np.ndarray:
    t = np.arange(round(seconds * SR)) / SR
    return noise(seconds, 5000, 11000, gain) * np.exp(-t * 45)


def write_wav(path: Path, a: np.ndarray) -> None:
    if a.ndim == 1:
        a = a[:, None]
    with wave.open(str(path), "wb") as w:
        w.setnchannels(a.shape[1])
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(np.round(np.clip(a, -.9999, .9999) * 32767).astype("<i2").tobytes())


def read_wav(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").reshape(-1, w.getnchannels()).astype(float) / 32768


def export(key: str, a: np.ndarray, kind="sfx", design="", bpm=None) -> None:
    a = space(a, .16 if kind == "loop" else .12, kind == "loop")
    # Full musical bars and circular tails retain beat alignment at the loop seam.
    # An eight-millisecond taper removes clicks without a perceptible pause.
    ramp = min(round(.008 * SR), len(a) // 3)
    a[:ramp] *= np.linspace(0, 1, ramp)[:, None]
    a[-ramp:] *= np.linspace(1, 0, ramp)[:, None]
    peak = float(np.max(np.abs(a)))
    ceiling = .35 if kind == "loop" else .48
    if peak > ceiling:
        a *= ceiling / peak
    a = np.tanh(a * 1.04) / 1.04
    master = MASTERS / (key + ".wav")
    write_wav(master, a)
    encode(key, master, kind, ORIGINAL, {"design": design, "bpm": bpm} if bpm else {"design": design})


def encode(key: str, master: Path, kind: str, origin: str, metadata: dict | None = None) -> None:
    for suffix, codec in [("mp3", ["-c:a", "libmp3lame", "-b:a", "128k"]),
                          ("ogg", ["-c:a", "libvorbis", "-q:a", "4"])]:
        run(["ffmpeg", "-v", "error", "-y", "-i", str(master), *codec, "-map_metadata", "-1", str(OUT / (key + "." + suffix))])
    a = read_wav(master)
    duration = len(a) / SR
    mp3_info = probe(OUT / (key + ".mp3"))
    ogg_info = probe(OUT / (key + ".ogg"))
    mp3_info["decoded_duration"] = decoded_seconds(OUT / (key + ".mp3"))
    ogg_info["decoded_duration"] = decoded_seconds(OUT / (key + ".ogg"))
    item = {"key": key, "url": "/assets/v45/audio/" + key + ".mp3", "oggUrl": "/assets/v45/audio/" + key + ".ogg",
            "masterUrl": "/assets/v45/audio/masters/" + key + ".wav", "kind": kind,
            "origin": origin, "duration": round(mp3_info["decoded_duration"], 6),
            "masterDuration": round(duration, 6), "oggDuration": round(ogg_info["decoded_duration"], 6)}
    if metadata:
        item.update(metadata)
    MANIFEST.append(item)
    LEDGER.append({"key": key, "kind": kind, "duration_seconds": item["duration"], "master_duration_seconds": round(duration, 6),
                   "peak_dbfs": round(20 * math.log10(max(1e-10, np.max(np.abs(a)))), 2),
                   "rms_dbfs": round(20 * math.log10(max(1e-10, np.sqrt(np.mean(a ** 2)))), 2),
                   "master": probe(master), "mp3": mp3_info, "ogg": ogg_info})


def runner() -> None:
    bpm = 132
    beat = 60 / bpm
    a = blank(32 * beat)
    chords = [(40, [64, 67, 71, 74]), (43, [62, 67, 71, 74]), (38, [62, 66, 69, 74]), (45, [64, 69, 71, 73])] * 2
    motif = [0, 2, 1, 3, 2, 1, 3, 1]
    for bar, (root, chord) in enumerate(chords):
        start = bar * 4 * beat
        for k, offset in enumerate([0, .75, 1.5, 2.5, 3.25]):
            put(a, note(root + (12 if k == 3 else 0), beat * .65, .105, "bass"), start + offset * beat, wrap=True)
        for k in range(8):
            index = motif[(k + (2 if bar >= 4 else 0)) % 8]
            pitch = chord[index] + (12 if bar in [3, 7] and k > 4 else 0)
            put(a, note(pitch, .28, .043 if k % 2 else .057, "pluck"), start + k * .5 * beat,
                pan=.35 * (-1 if k % 2 else 1), wrap=True)
        for p in chord[:3]:
            put(a, note(p - 12, 3.9 * beat, .012, "pad"), start, pan=(p % 3 - 1) * .4, wrap=True)
        for k in [0, 1.5, 2, 3.5]:
            put(a, kick(gain=.13 if k % 1 else .18), start + k * beat, wrap=True)
        for k in [1, 3]:
            put(a, snare(.075), start + k * beat, pan=-.1, wrap=True)
        for k in range(8):
            put(a, hat(.022 if k % 2 else .014), start + k * .5 * beat, pan=.45, wrap=True)
    export("bgm_runner_fast", a, "loop", "132 BPM / E dorian: eight-bar plucked melody, warm bass, soft syncopated drums, stereo delay", bpm)


def boss() -> None:
    bpm = 152
    beat = 60 / bpm
    a = blank(32 * beat)
    roots = [35, 35, 31, 33, 35, 38, 31, 33]
    for bar, root in enumerate(roots):
        start = bar * 4 * beat
        for k in range(8):
            pitch = root + ([0, 12, 0, 7, 0, 12, 3, 7][k])
            put(a, note(pitch, beat * .42, .095 if k % 2 else .12, "bass"), start + k * .5 * beat, wrap=True)
            put(a, hat(.018 if k % 2 else .011), start + k * .5 * beat, pan=.5, wrap=True)
        for k in [0, 1.75, 2.5, 3.5]:
            put(a, kick(.21, .16), start + k * beat, wrap=True)
        for k in [1, 3]:
            put(a, snare(.064), start + k * beat, pan=-.2, wrap=True)
        for k, p in enumerate([root + 36, root + 43, root + 39, root + (49 if bar % 2 else 46)]):
            put(a, note(p, .45, .04, "glass"), start + (k + .25) * beat, pan=.55 * (-1 if k % 2 else 1), wrap=True)
        for p in [root + 12, root + 19, root + 26]:
            put(a, note(p, 3.8 * beat, .014, "pad"), start, pan=-.35, wrap=True)
    export("bgm_boss_tense", a, "loop", "152 BPM / B minor: eight-bar pulsing bass, suspended glass notes, restrained drums; no human speech", bpm)


def ambience() -> None:
    beat = 60 / 132
    a = blank(16 * beat)
    for i in range(32):
        at = i * beat * .5
        foot = noise(.09, 110, 1400, .032) * np.exp(-np.arange(round(.09 * SR)) / SR * 28)
        put(a, foot, at, gain=.9 + .12 * math.sin(i * 1.7), pan=.28 * (-1 if i % 2 else 1), wrap=True)
        put(a, note(35 + i % 3, .085, .018, "wood"), at, pan=.18 * (-1 if i % 2 else 1), wrap=True)
    export("amb_steps_light", a, "loop", "Quiet alternating shoe taps and cloth texture, 4.4 steps/second, aligned to the 132 BPM runner", 132)
    a = blank(4.)
    for i in range(16):
        put(a, note(83 if i % 2 else 88, .21, .085, "bell"), i * .25, pan=.22 * (-1 if i % 2 else 1), wrap=True)
        put(a, noise(.035, 1700, 6000, .016), i * .25 + .015, wrap=True)
    export("amb_alarm_grip", a, "loop", "Quick alternating physical twin-bell alarm with quiet mechanical ticks; 240 strikes/minute", 240)


def chime(key: str, pitches: list[int], spacing=.11, seconds=.8, color="bell", gain=.15, design="") -> None:
    a = blank(seconds)
    for i, p in enumerate(pitches):
        put(a, note(p, min(.5, seconds - i * spacing), gain * (.94 ** i), color), i * spacing, pan=(i % 3 - 1) * .26)
    export(key, a, design=design)


def effects() -> None:
    a = blank(.11)
    put(a, note(79, .085, .12, "wood"), 0)
    put(a, noise(.028, 900, 6500, .06), .002)
    export("sfx_input", a, design="Tactile soft button click with a tiny pitched glint")
    chime("sfx_event_alert", [76, 70], .15, .65, gain=.17, design="Two-note amber event bell")
    chime("sfx_event_success", [76, 80, 83], .095, .64, gain=.16, design="Three-note green event confirmation")
    a = blank(.19)
    put(a, noise(.11, 100, 1800, .18), .01)
    put(a, note(40, .13, .15, "wood"), 0)
    export("sfx_stair_step", a, design="Rounded stair shoe impact and quiet sole scuff")
    a = blank(.3)
    put(a, noise(.18, 700, 6200, .13) * np.sin(np.linspace(0, np.pi, round(.18 * SR))), 0, pan=-.3)
    put(a, noise(.045, 1000, 8000, .1), .16, pan=.3)
    put(a, note(74, .1, .06, "wood"), .18)
    export("sfx_stair_sort", a, design="Paper card slide, short snap and wooden placement tap")
    chime("sfx_stair_math", [79, 86], .09, .33, color="wood", gain=.2, design="Bright calculated two-note xylophone answer")
    a = blank(.34)
    for i, p in enumerate([79, 83, 90]):
        put(a, note(p, .11, .09, "glass"), i * .065, pan=.4 * (-1 if i % 2 else 1))
    put(a, noise(.04, 3500, 10000, .03), .16)
    export("sfx_stair_ip", a, design="Small original electronic character-token sparkle")
    a = blank(.95)
    put(a, noise(.74, 80, 1900, .07) * np.sin(np.linspace(0, np.pi, round(.74 * SR))) ** 1.5, .03)
    put(a, note(45, .75, .055, "pad"), .12)
    export("sfx_sleep", a, design="Soft fabric settling and a warm low cushion tone; no voice")
    for key, centers, lo, hi, label in [
        ("sfx_eat_burger", [0., .085, .16], 300, 4200, "Soft bread bite, paper crinkle and rounded crunch"),
        ("sfx_eat_fries", [0., .055, .13, .185], 1700, 8500, "Four tiny crisp fried-potato crunch grains")]:
        a = blank(.39)
        for i, at in enumerate(centers):
            sec = .09 if "burger" in key else .045
            put(a, noise(sec, lo, hi, .16 * (.85 ** i)), at, pan=(i % 3 - 1) * .2)
        if "burger" in key:
            put(a, note(43, .12, .07, "wood"), .01)
        export(key, a, design=label)
    a = blank(.66)
    put(a, noise(.43, 500, 4500, .055) * np.sin(np.linspace(0, np.pi, round(.43 * SR))), .02)
    for i, at in enumerate([.04, .11, .18, .26, .36, .46]):
        put(a, sweep(370 + 47 * i, 620 + 61 * i, .065, .045), at, pan=(i % 3 - 1) * .35)
    put(a, note(86, .18, .07, "glass"), .45)
    export("sfx_eat_cola", a, design="Carbonated liquid fizz, six rising bubbles and a glass glint")
    chime("sfx_charge_quarter", [83, 88], .065, .32, color="glass", gain=.14, design="Short progress-charge two-note sparkle")
    chime("sfx_charge_full", [76, 80, 83, 88], .07, .85, color="glass", gain=.16, design="Full-charge ascending major arpeggio with a longer clear tail")
    a = blank(.86)
    put(a, noise(.5, 500, 7500, .075) * np.sin(np.linspace(0, np.pi, round(.5 * SR))), .02)
    for p in [72, 79, 83]:
        put(a, note(p, .78, .1, "glass"), .035, pan=(p % 3 - 1) * .4)
    export("sfx_skill_shield", a, design="Protective glass chord and a gentle shimmering envelope")
    a = blank(.4)
    put(a, sweep(1450, 190, .25, .2), 0, pan=-.2)
    put(a, sweep(260, 740, .18, .045), .055, pan=.4)
    put(a, noise(.08, 900, 8000, .05), .015)
    export("sfx_skill_laser", a, design="Layered descending sci-fi zap with a soft rising reflection")
    a = blank(.82)
    put(a, sweep(590, 95, .66, .18), 0)
    put(a, noise(.52, 80, 1700, .045), .13)
    export("sfx_skill_slow", a, design="Low descending time-stretch-like sweep, created without speech")
    a = blank(.64)
    put(a, kick(.34, .28), 0)
    put(a, noise(.18, 600, 5000, .07), .025)
    for p in [71, 78]:
        put(a, note(p, .42, .075, "glass"), .045, pan=.4 * (-1 if p % 2 else 1))
    export("sfx_skill_pulse", a, design="Rounded radial bass pulse with a crystalline rim")
    for key, pitches, spacing, seconds, color, label in [
        ("alarm", [72, 76, 79], .14, 1.1, "wood", "Alarm cleared: gentle morning major marimba"),
        ("metro", [76, 79, 84], .18, 1.25, "bell", "Metro cleared: original clean station-style cadence"),
        ("runner", [76, 79, 83, 88], .095, 1.05, "pluck", "Runner cleared: fast rising finish-line arpeggio"),
        ("classroom", [74, 78, 81], .16, 1.25, "glass", "Classroom cleared: quiet complete-answer chime"),
        ("boss", [71, 74, 78, 83], .13, 1.6, "bell", "Boss cleared: longer harmonic release in B major")]:
        chime("sfx_clear_" + key, pitches, spacing, seconds, color, .16, label)
    for key, pitches, spacing, seconds, color, label in [
        ("alarm", [76, 70, 64], .13, .9, "bell", "Alarm failure: descending muted bell"),
        ("metro", [57, 52], .18, 1., "wood", "Metro failure: low mechanical wooden cadence"),
        ("runner", [74, 69, 64], .10, .8, "pluck", "Runner failure: short falling plucked motif"),
        ("classroom", [67, 62], .2, 1.05, "glass", "Classroom failure: two subdued answer tones; no voice"),
        ("boss", [59, 54, 47], .16, 1.3, "bass", "Boss failure: dark descending low synth cadence; no voice")]:
        chime("sfx_fail_" + key, pitches, spacing, seconds, color, .2, label)
    a = blank(.38)
    put(a, kick(.23, .28), .005)
    put(a, noise(.17, 90, 2000, .2), .012)
    put(a, noise(.07, 600, 5000, .07), .065, pan=.25)
    export("sfx_metro_bump", a, design="Soft padded collision thud and clothing scrape")


def waveform(key: str, master: Path, cues: list[dict]) -> dict:
    a = read_wav(master).mean(axis=1)
    hop = round(.01 * SR)
    rms = np.array([math.sqrt(float(np.mean(a[i:i + hop] ** 2))) for i in range(0, len(a), hop)])
    db = 20 * np.log10(np.maximum(1e-9, rms))
    with (EVIDENCE / (key + "-rms.csv")).open("w") as f:
        f.write("start_seconds,end_seconds,rms_dbfs\n")
        for i, value in enumerate(db):
            f.write(f"{i * .01:.2f},{min((i + 1) * .01, len(a) / SR):.3f},{value:.2f}\n")
    # This is an energy plot, not a speech-recognition confidence chart.
    duration = len(a) / SR
    width, height, left, top = 1200, 260, 55, 50
    scale = (width - left - 20) / duration
    y = 122
    points = " ".join(f"{left + i * .01 * scale:.1f},{y - min(1., v / .36) * 59:.1f}" for i, v in enumerate(rms))
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">',
             '<rect width="1200" height="260" fill="#101a2a"/>',
             f'<text x="20" y="27" fill="#edf3ff" font-family="sans-serif" font-size="17">{html.escape(key)} — 10 ms RMS energy / {duration:.3f} seconds</text>',
             f'<path d="M{left} {y} H1180" stroke="#43516a"/>',
             f'<polyline points="{points}" fill="none" stroke="#79d9d2" stroke-width="1.1"/>']
    tick = 5 if duration > 30 else 2
    for t in range(0, int(duration) + 1, tick):
        x = left + t * scale
        parts.append(f'<path d="M{x:.1f} 47 V135" stroke="#26354b"/><text x="{x:.1f}" y="151" fill="#bdc9dd" font-family="sans-serif" font-size="11">{t}s</text>')
    for i, cue in enumerate(cues):
        x = left + cue["start"] * scale
        w = max(1., (cue["end"] - cue["start"]) * scale)
        row = 172 + (i % 3) * 23
        parts.append(f'<rect x="{x:.1f}" y="{row}" width="{w:.1f}" height="17" rx="3" fill="#345984"/><text x="{x + 3:.1f}" y="{row + 12}" fill="#eaf4ff" font-family="sans-serif" font-size="10">{i + 1}</text>')
    parts.append('</svg>')
    (EVIDENCE / (key + "-waveform.svg")).write_text("\n".join(parts))
    active = np.flatnonzero(db > -42)
    return {"rms_frame_seconds": .01, "energy_threshold_dbfs": -42,
            "first_energy_above_threshold_seconds": round(float(active[0] * .01), 3) if len(active) else None,
            "last_energy_above_threshold_seconds": round(float(min((active[-1] + 1) * .01, duration)), 3) if len(active) else None,
            "plot": key + "-waveform.svg", "rms_csv": key + "-rms.csv"}


def voices(source_dir: Path) -> None:
    cue_data = json.loads((EVIDENCE / "voice-cues.json").read_text())
    preferred = SOURCES / "voice_close_soundcloud.mp3"
    sources = [
        ("voice_close_recorded", preferred if preferred.exists() else source_dir / "关门.mp3", "关门.mp3"),
        ("voice_arrival_admiralty", source_dir / "金钟.mp3", "金钟.mp3"),
        ("voice_arrival_hku", source_dir / "香港大学.mp3", "香港大学.mp3"),
    ]
    for key, candidate, upload_name in sources:
        stored = preferred if key == "voice_close_recorded" and preferred.exists() else SOURCES / (key + "-original.mp3")
        if not stored.exists():
            if not candidate.exists():
                raise FileNotFoundError(f"Missing {candidate}; supply --source-dir containing the original uploads")
            shutil.copyfile(candidate, stored)
        source = probe(stored)
        source["decoded_duration"] = decoded_seconds(stored)
        mono = "aformat=channel_layouts=mono:sample_rates=48000,"
        stats = run(["ffmpeg", "-hide_banner", "-i", str(stored), "-af", mono + "loudnorm=I=-18:TP=-2:LRA=11:print_format=json", "-f", "null", "-"]).stderr
        measured = json.loads(stats[stats.rfind("{"):stats.rfind("}") + 1])
        filt = (mono + "loudnorm=I=-18:TP=-2:LRA=11:linear=true:"
                f"measured_I={measured['input_i']}:measured_LRA={measured['input_lra']}:"
                f"measured_TP={measured['input_tp']}:measured_thresh={measured['input_thresh']}:"
                f"offset={measured['target_offset']},"
                f"afade=t=in:d=0.008,afade=t=out:st={max(0.,source['decoded_duration']-.008):.6f}:d=0.008")
        master = MASTERS / (key + ".wav")
        run(["ffmpeg", "-v", "error", "-y", "-i", str(stored), "-af", filt,
             "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", "-map_metadata", "-1", str(master)])
        metadata = cue_data[key]
        origin = ("user-selected SoundCloud source recording · MTR Sound · " + SOUNDCLOUD
                  if stored == preferred else "user-supplied source recording · " + upload_name)
        encode(key, master, "voice", origin, {"subtitle": metadata["subtitle"], "cues": metadata["cues"],
                                               "cueVerification": metadata["verification"], "trimStart": 0, "trimEnd": 0,
                                               "speed": 1, "languageOrder": metadata["languageOrder"]})
        LEDGER[-1].update({"source": source, "source_name": upload_name if stored != preferred else "voice_close_soundcloud.mp3",
                           "source_url": SOUNDCLOUD if stored == preferred else None,
                           "source_trim_seconds": [0, 0], "playback_speed": 1,
                           "normalization": {"target_integrated_lufs": -18, "true_peak_ceiling_dbtp": -2,
                                             "method": "ffmpeg loudnorm two-pass linear=true, 8 ms edge fades", "input_measured": measured},
                           "timing_evidence": waveform(key, master, metadata["cues"]),
                           "verification": metadata["verification"]})


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, default=ROOT.parents[1] / "upload")
    parser.add_argument("--only", choices=["all", "voices", "synthesis"], default="all")
    args = parser.parse_args()
    for folder in [OUT, MASTERS, SOURCES, EVIDENCE]:
        folder.mkdir(parents=True, exist_ok=True)
    if args.only in ["all", "synthesis"]:
        runner()
        boss()
        ambience()
        effects()
    if args.only in ["all", "voices"]:
        voices(args.source_dir)
    # Partial rebuilds retain entries in the other group.
    for path, fresh, field in [(OUT / "manifest.json", MANIFEST, "key"), (OUT / "asset-ledger.json", LEDGER, "key")]:
        old = json.loads(path.read_text()) if path.exists() and args.only != "all" else []
        keys = {v[field] for v in fresh}
        values = [v for v in old if v[field] not in keys] + fresh
        path.write_text(json.dumps(values, ensure_ascii=False, indent=2) + "\n")
    print(f"Built {len(MANIFEST)} assets in {OUT}")
    for item in MANIFEST:
        print(f"{item['key']}: {item['duration']:.6f}s ({item['kind']})")


if __name__ == "__main__":
    main()
