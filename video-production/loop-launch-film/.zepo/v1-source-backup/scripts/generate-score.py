#!/usr/bin/env python3
"""Original instrumental bed for the Loop launch film.

Driving minor-key march with a folk-anthem pulse. The melody is original
and does not use the Bella Ciao song or its tune.
"""

from __future__ import annotations

import math
import wave
from pathlib import Path

import numpy as np

SR = 48_000
DURATION = 66.0
BPM = 112.0
BEAT = 60.0 / BPM
N = int(SR * DURATION)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "score.wav"


def env_adsr(n: int, attack: float, decay: float, sustain: float, release: float) -> np.ndarray:
    a = max(1, int(attack * SR))
    d = max(1, int(decay * SR))
    r = max(1, int(release * SR))
    s_len = max(0, n - a - d - r)
    parts = [
        np.linspace(0.0, 1.0, a, endpoint=False),
        np.linspace(1.0, sustain, d, endpoint=False),
        np.full(s_len, sustain),
        np.linspace(sustain, 0.0, r),
    ]
    env = np.concatenate(parts)
    if len(env) < n:
        env = np.pad(env, (0, n - len(env)))
    return env[:n]


def osc(freq: float, n: int, kind: str = "sine", detune: float = 0.0) -> np.ndarray:
    t = np.arange(n) / SR
    f = freq * (2 ** (detune / 1200.0))
    phase = 2 * math.pi * f * t
    if kind == "sine":
        return np.sin(phase)
    if kind == "tri":
        return 2 * np.abs(2 * ((f * t) % 1) - 1) - 1
    if kind == "saw":
        return 2 * ((f * t) % 1) - 1
    if kind == "square":
        return np.sign(np.sin(phase) + 1e-9)
    raise ValueError(kind)


def midi(note: float) -> float:
    return 440.0 * (2 ** ((note - 69.0) / 12.0))


def place(buf: np.ndarray, start: float, wave_: np.ndarray, gain: float) -> None:
    i = int(start * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(wave_))
    buf[i:j] += wave_[: j - i] * gain


def kick(n: int) -> np.ndarray:
    t = np.arange(n) / SR
    freq = 92 * np.exp(-t * 18) + 38
    phase = 2 * math.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t * 8.5)
    click = np.sin(2 * math.pi * 1800 * t) * np.exp(-t * 70) * 0.18
    return body + click


def snare(n: int) -> np.ndarray:
    t = np.arange(n) / SR
    noise = np.random.default_rng(7).standard_normal(n)
    tone = np.sin(2 * math.pi * 186 * t) * np.exp(-t * 16)
    return (noise * 0.22 + tone * 0.35) * np.exp(-t * 14)


def hat(n: int) -> np.ndarray:
    t = np.arange(n) / SR
    noise = np.random.default_rng(11).standard_normal(n)
    return noise * np.exp(-t * 48) * 0.12


def accordion(freq: float, n: int) -> np.ndarray:
    reed = (
        osc(freq, n, "saw", -7) * 0.42
        + osc(freq, n, "saw", 8) * 0.38
        + osc(freq * 2, n, "tri", 0) * 0.12
    )
    trem = 0.82 + 0.18 * np.sin(2 * math.pi * 5.4 * np.arange(n) / SR)
    return reed * trem * env_adsr(n, 0.03, 0.08, 0.72, 0.12)


def bass_note(freq: float, n: int) -> np.ndarray:
    body = osc(freq, n, "sine") * 0.72 + osc(freq, n, "tri") * 0.18
    return body * env_adsr(n, 0.008, 0.06, 0.55, 0.1)


def lead(freq: float, n: int) -> np.ndarray:
    vibrato = 1 + 0.006 * np.sin(2 * math.pi * 5.1 * np.arange(n) / SR)
    t = np.arange(n) / SR
    phase = 2 * math.pi * np.cumsum(freq * vibrato) / SR
    tone = np.sin(phase) * 0.62 + np.sin(2 * phase) * 0.16 + osc(freq, n, "tri") * 0.12
    return tone * env_adsr(n, 0.02, 0.08, 0.68, 0.14)


def section_gain(t: float) -> float:
    if t < 2.0:
        return 0.18 + 0.22 * (t / 2.0)
    if t < 6.0:
        return 0.42 + 0.18 * ((t - 2.0) / 4.0)
    if t < 13.0:
        return 0.72
    if t < 47.0:
        return 0.92
    if t < 57.5:
        return 0.74
    if t < 63.0:
        return 0.88
    return max(0.0, 0.88 * (1 - (t - 63.0) / 3.0))


def main() -> None:
    left = np.zeros(N, dtype=np.float64)
    right = np.zeros(N, dtype=np.float64)

    # Original progression in D minor. Not the Ciao cycle.
    chords = [
        [50, 53, 57],  # Dm
        [48, 52, 55],  # C
        [46, 50, 53],  # Bb
        [45, 49, 52],  # A
        [50, 53, 57],
        [53, 57, 60],  # F
        [55, 58, 62],  # Gm
        [45, 49, 52],
    ]
    bassline = [38, 36, 34, 33, 38, 41, 43, 33]
    # Original rising march motif, eight bars, distinct from Bella Ciao.
    melody = [
        [(62, 0.0, 0.5), (65, 0.5, 0.5), (69, 1.0, 1.0), (67, 2.0, 0.5), (65, 2.5, 1.5)],
        [(64, 0.0, 1.0), (67, 1.0, 0.5), (64, 1.5, 0.5), (60, 2.0, 2.0)],
        [(62, 0.0, 0.75), (65, 0.75, 0.75), (70, 1.5, 1.0), (69, 2.5, 1.5)],
        [(61, 0.0, 0.5), (64, 0.5, 0.5), (69, 1.0, 1.5), (67, 2.5, 1.5)],
        [(69, 0.0, 0.5), (67, 0.5, 0.5), (65, 1.0, 1.0), (62, 2.0, 2.0)],
        [(65, 0.0, 1.0), (69, 1.0, 1.0), (72, 2.0, 1.0), (69, 3.0, 1.0)],
        [(67, 0.0, 0.5), (70, 0.5, 0.5), (74, 1.0, 1.5), (70, 2.5, 1.5)],
        [(69, 0.0, 1.0), (67, 1.0, 0.5), (64, 1.5, 0.5), (62, 2.0, 2.0)],
    ]

    bars = int(math.ceil(DURATION / (BEAT * 4)))
    kick_w = kick(int(0.28 * SR))
    snare_w = snare(int(0.22 * SR))
    hat_w = hat(int(0.08 * SR))

    drone_n = N
    drone = (
        osc(midi(38), drone_n, "sine") * 0.11
        + osc(midi(45), drone_n, "sine") * 0.05
        + osc(midi(50), drone_n, "tri") * 0.025
    )
    fade = np.ones(N)
    fade[: int(1.6 * SR)] = np.linspace(0, 1, int(1.6 * SR))
    fade[-int(3.2 * SR) :] = np.linspace(1, 0, int(3.2 * SR))
    left += drone * fade * 0.9
    right += drone * fade * 0.85

    for bar in range(bars):
        bar_t = bar * BEAT * 4
        if bar_t >= DURATION:
            break
        chord = chords[bar % len(chords)]
        bass = bassline[bar % len(bassline)]
        phrase = melody[bar % len(melody)]
        energy = 0.35 if bar_t < 6 else 1.0

        for beat_i in range(4):
            t = bar_t + beat_i * BEAT
            if t >= DURATION:
                continue
            g = section_gain(t) * energy
            place(left, t, kick_w, 0.55 * g)
            place(right, t, kick_w, 0.55 * g)
            if beat_i in (1, 3) and bar_t >= 6:
                place(left, t, snare_w, 0.28 * g)
                place(right, t, snare_w, 0.32 * g)
            place(left, t + BEAT * 0.5, hat_w, 0.55 * g)
            place(right, t + BEAT * 0.5, hat_w, 0.7 * g)

            bn = int(BEAT * 0.86 * SR)
            bass_w = bass_note(midi(bass if beat_i % 2 == 0 else bass + 7), bn)
            place(left, t, bass_w, 0.34 * g)
            place(right, t, bass_w, 0.30 * g)

            if bar_t >= 3.5:
                cn = int(BEAT * 0.42 * SR)
                for note in chord:
                    acc = accordion(midi(note + 12), cn)
                    place(left, t + BEAT * 0.5, acc, 0.055 * g)
                    place(right, t + BEAT * 0.5, acc, 0.07 * g)

        if bar_t >= 6:
            for note, offset, dur in phrase:
                start = bar_t + offset * BEAT
                if start >= DURATION:
                    continue
                ln = int(dur * BEAT * 0.92 * SR)
                g = section_gain(start)
                voice = lead(midi(note), ln)
                place(left, start, voice, 0.16 * g)
                place(right, start, voice, 0.18 * g)

    # Soft stereo widen and gentle high roll-off via simple averaging delay.
    delay = int(0.012 * SR)
    delayed = np.concatenate([np.zeros(delay), left[:-delay]])
    right = right * 0.92 + delayed * 0.08

    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo)) or 1.0
    stereo = stereo / peak * 0.78
    pcm = np.clip(stereo * 32767, -32767, 32767).astype(np.int16)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    main()
