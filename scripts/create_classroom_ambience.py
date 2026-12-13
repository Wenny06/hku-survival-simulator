#!/usr/bin/env python3
"""Rebuild the voice-free classroom loop only. Requires numpy and ffmpeg.

All samples are procedural noise textures. No recordings, speech synthesizers,
voice models, dialogue, or existing audio assets are used as inputs.
Run this AFTER create_audio.py when rebuilding the complete legacy audio pack.
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import wave

import numpy as np


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/assets/audio"
MASTER = OUT / "masters/synth_amb_classroom.wav"
RUNTIME = OUT / "amb_classroom.ogg"
SR = 48_000
DURATION = 20
SEED = 702504
RNG = np.random.default_rng(SEED)
ORIGIN = (
    "original environmental synthesis · scripts/create_classroom_ambience.py "
    "· seed 702504 · ventilation, paper, pen, chair movement · no voices or speech"
)


def texture(seconds: float, low: float, high: float) -> np.ndarray:
    """Band-limited random noise with a periodic boundary and unit RMS."""
    count = round(seconds * SR)
    frequencies = np.fft.rfftfreq(count, 1 / SR)
    spectrum = RNG.normal(size=len(frequencies)) + 1j * RNG.normal(size=len(frequencies))
    shape = (1 - np.exp(-(frequencies / low) ** 4)) / (1 + (frequencies / high) ** 6)
    signal = np.fft.irfft(spectrum * shape, n=count)
    return signal / max(float(np.sqrt(np.mean(signal * signal))), 1e-9)


def event(seconds: float, low: float, high: float, level: float) -> np.ndarray:
    signal = texture(seconds, low, high)
    signal *= np.sin(np.linspace(0, np.pi, len(signal))) ** 2
    return level * signal


def place(signal: np.ndarray, sample: np.ndarray, start: float) -> None:
    offset = round(start * SR)
    signal[offset:offset + len(sample)] += sample


def build() -> None:
    if not shutil.which("ffmpeg"):
        raise RuntimeError("ffmpeg with libvorbis is required")
    # Read the manifest before touching files; modify exactly its existing loop.
    manifest_path = OUT / "manifest.json"
    entries = json.loads(manifest_path.read_text())
    matches = [entry for entry in entries if entry["key"] == "amb_classroom"]
    if len(matches) != 1:
        raise RuntimeError("Expected one existing amb_classroom manifest entry")

    # A continuous, unpitched AC bed. All frequencies fit the 20-second loop.
    signal = .013 * texture(DURATION, 35, 270)
    signal += .0028 * texture(DURATION, 460, 1600)

    # Sparse dry paper movements: broadband noise, no vocal resonances.
    for start, seconds, level in [(1.1, .39, .018), (6.4, .31, .021),
                                  (12.7, .46, .016), (18.1, .28, .018)]:
        place(signal, event(seconds, 850, 4800, level), start)

    # Soft writing at three desks, with irregular brief pen strokes.
    for start in [3.3, 9.5, 15.5]:
        for offset, seconds in [(0, .075), (.12, .048), (.24, .082), (.39, .055)]:
            place(signal, event(seconds, 1400, 3900, .009), start + offset)

    # Two low, short chair scrapes, with no squeak or voiced oscillator.
    for start in [4.8, 14.2]:
        place(signal, event(.34, 80, 580, .014), start)
        place(signal, event(.11, 600, 2200, .005), start + .09)

    peak = float(np.max(np.abs(signal)))
    if peak >= .3:
        raise RuntimeError(f"Classroom ambience unexpectedly loud: peak={peak}")
    MASTER.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(MASTER), "wb") as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(SR)
        output.writeframes(np.round(signal * 32767).astype("<i2").tobytes())
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(MASTER),
        "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact",
        "-c:a", "libvorbis", "-q:a", "3", "-ar", str(SR), str(RUNTIME),
    ], check=True)

    entry = matches[0]
    entry.update(url="/assets/audio/amb_classroom.ogg", kind="loop", origin=ORIGIN, duration=float(DURATION))
    entry.pop("subtitle", None)
    manifest_path.write_text(json.dumps(entries, ensure_ascii=False, indent=2) + "\n")
    rms = float(np.sqrt(np.mean(signal * signal)))
    print(f"Voice-free classroom: {DURATION}s, {SR}Hz, mono, PCM16 master; peak={peak:.6f}, RMS={rms:.6f}")
    for path in [MASTER, RUNTIME]:
        print(f"{path.relative_to(ROOT)} sha256={hashlib.sha256(path.read_bytes()).hexdigest()}")


if __name__ == "__main__":
    build()
