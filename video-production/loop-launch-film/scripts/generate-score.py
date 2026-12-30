#!/usr/bin/env python3
"""Original score + UI sound design for the Loop launch film (v2).

Score: 112.5 BPM so one beat = 16 video frames and one bar = 64 frames at 30 fps.
Every edit in LoopLaunchFilm.tsx sits on this grid, so cuts land on the beat.

  bars  0-2   intro pad + pulse (logo)
  bars  3-5   build: half-time kick, bass, arp, riser into the first title
  bars  6-18  full groove under the product showcase, energy rising
  bars 19-21  lift (aptitude) with the lead an octave up
  bar  22     breakdown on the "Progress" card
  bars 23-26  rebuild, snare roll + riser, half-beat of air before the hit
  bar  27     57.6 s: resolve on a D-major chord + crash, ringing out naturally
              (exponential decay + reverb tail, no linear fade over a static logo)

Also writes the UI SFX used by mix-soundtrack.mjs:
  click.wav, type.wav, whoosh.wav, swish.wav, impact.wav, chime.wav, resolve.wav
All material is synthesized here; nothing is sampled.
"""

from __future__ import annotations

import math
import wave
from pathlib import Path

import numpy as np

SR = 48_000
DURATION = 66.0
BPM = 112.5
BEAT = 60.0 / BPM          # 0.5333 s = 16 frames
BAR = BEAT * 4             # 2.1333 s = 64 frames
HIT = 27 * BAR             # 57.6 s = frame 1728 (close card)
N = int(SR * DURATION)

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / "public" / "audio"
rng = np.random.default_rng(42)


# ---------------------------------------------------------------- helpers
def t_of(n: int) -> np.ndarray:
    return np.arange(n) / SR


def midi(note: float) -> float:
    return 440.0 * (2 ** ((note - 69.0) / 12.0))


def env(n: int, a: float, d: float, s: float, r: float) -> np.ndarray:
    a_n, d_n, r_n = max(1, int(a * SR)), max(1, int(d * SR)), max(1, int(r * SR))
    s_n = max(0, n - a_n - d_n - r_n)
    e = np.concatenate([
        np.linspace(0, 1, a_n, endpoint=False) ** 1.5,
        np.linspace(1, s, d_n, endpoint=False),
        np.full(s_n, s),
        np.linspace(s, 0, r_n) ** 1.6 * (s if s > 0 else 1) / (s if s > 0 else 1),
    ])
    return np.pad(e, (0, max(0, n - len(e))))[:n]


def soft_saw(freq: float, n: int, harmonics: int = 8, detune: float = 0.0) -> np.ndarray:
    t = t_of(n)
    f = freq * 2 ** (detune / 1200)
    out = np.zeros(n)
    phase0 = rng.uniform(0, 2 * math.pi)
    for k in range(1, harmonics + 1):
        if f * k > 14_000:
            break
        out += np.sin(2 * math.pi * f * k * t + phase0 * k) / k ** 1.15
    return out * 0.6


def highpass(x: np.ndarray, amount: int = 1) -> np.ndarray:
    for _ in range(amount):
        x = np.diff(x, prepend=x[0])
    return x


def lowpass_ma(x: np.ndarray, width: int) -> np.ndarray:
    if width <= 1:
        return x
    k = np.ones(width) / width
    return np.convolve(x, k, mode="same")


def fft_filter(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    mask = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(spec * mask, len(x))


def reverb_ir(seconds: float, decay: float, bright: float = 6000) -> np.ndarray:
    n = int(seconds * SR)
    t = t_of(n)
    l = rng.standard_normal(n) * np.exp(-t / decay)
    r = rng.standard_normal(n) * np.exp(-t / decay)
    l, r = fft_filter(l, 200, bright), fft_filter(r, 200, bright)
    ir = np.stack([l, r], 1)
    ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))[:, None]
    return ir / np.sqrt(np.sum(ir ** 2) / 2)


def convolve_stereo(x: np.ndarray, ir: np.ndarray) -> np.ndarray:
    n = len(x) + len(ir) - 1
    size = 1 << (n - 1).bit_length()
    out = np.zeros((len(x), 2))
    for ch in range(2):
        src = x[:, ch] if x.ndim == 2 else x
        y = np.fft.irfft(np.fft.rfft(src, size) * np.fft.rfft(ir[:, ch], size), size)
        out[:, ch] = y[: len(x)]
    return out


def place(buf: np.ndarray, start: float, w: np.ndarray, gain: float, pan: float = 0.0) -> None:
    i = int(round(start * SR))
    if i >= len(buf) or i + len(w) <= 0:
        return
    if i < 0:
        w, i = w[-i:], 0
    j = min(len(buf), i + len(w))
    lg = math.cos((pan + 1) * math.pi / 4) * math.sqrt(2)
    rg = math.sin((pan + 1) * math.pi / 4) * math.sqrt(2)
    if w.ndim == 2:
        buf[i:j, 0] += w[: j - i, 0] * gain
        buf[i:j, 1] += w[: j - i, 1] * gain
    else:
        buf[i:j, 0] += w[: j - i] * gain * lg
        buf[i:j, 1] += w[: j - i] * gain * rg


def write_wav(path: Path, x: np.ndarray, peak: float | None = None) -> None:
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    if peak is not None:
        m = np.max(np.abs(x)) or 1.0
        x = x / m * peak
    pcm = np.clip(x * 32767, -32767, 32767).astype(np.int16)
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"Wrote {path}")


# ---------------------------------------------------------------- instruments
def kick(n: int = int(0.42 * SR)) -> np.ndarray:
    t = t_of(n)
    f = 46 + 110 * np.exp(-t * 26)
    body = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5)
    click = highpass(rng.standard_normal(n), 1) * np.exp(-t * 260) * 0.25
    return np.tanh((body + click) * 1.6)


def snare(n: int = int(0.3 * SR)) -> np.ndarray:
    t = t_of(n)
    noise = fft_filter(rng.standard_normal(n), 900, 9000) * np.exp(-t * 17)
    tone = (np.sin(2 * math.pi * 190 * t) + 0.5 * np.sin(2 * math.pi * 330 * t)) * np.exp(-t * 30)
    return noise * 0.8 + tone * 0.45


def hat(n: int = int(0.09 * SR), open_: bool = False) -> np.ndarray:
    if open_:
        n = int(0.36 * SR)
    t = t_of(n)
    x = fft_filter(rng.standard_normal(n), 7000, 16000)
    return x * np.exp(-t * (14 if open_ else 60))


def crash(n: int = int(3.2 * SR)) -> np.ndarray:
    t = t_of(n)
    x = fft_filter(rng.standard_normal(n), 3500, 15000)
    return x * np.exp(-t * 1.25) * (1 - np.exp(-t * 400))


def bass(freq: float, n: int) -> np.ndarray:
    t = t_of(n)
    x = np.sin(2 * math.pi * freq * t) + 0.28 * np.sin(4 * math.pi * freq * t) + 0.08 * soft_saw(freq, n, 5)
    return np.tanh(x * 1.2) * env(n, 0.006, 0.12, 0.7, 0.06)


def pluck(freq: float, n: int) -> np.ndarray:
    t = t_of(n)
    out = np.zeros(n)
    for k in range(1, 9):
        out += np.sin(2 * math.pi * freq * k * t) / k * np.exp(-t * (5 + 2.6 * k))
    return out * np.minimum(1, t * 400)


def pad(freqs: list[float], n: int, attack: float = 0.5, release: float = 0.6) -> np.ndarray:
    out = np.zeros(n)
    for f in freqs:
        for d in (-7, 0, 6):
            out += soft_saw(f, n, 6, d)
    out = lowpass_ma(out, 6)
    return out / (len(freqs) * 3) * env(n, attack, 0.3, 0.85, release)


def bell(freq: float, n: int, decay: float = 2.4) -> np.ndarray:
    t = t_of(n)
    mod = 1.6 * np.exp(-t * 4) * np.sin(2 * math.pi * freq * 3.5 * t)
    x = np.sin(2 * math.pi * freq * t + mod) + 0.35 * np.sin(2 * math.pi * freq * 2.01 * t) * np.exp(-t * 3)
    return x * np.exp(-t * decay) * np.minimum(1, t * 600)


def lead(freq: float, n: int) -> np.ndarray:
    t = t_of(n)
    vib = 1 + 0.005 * np.sin(2 * math.pi * 5.2 * t) * np.minimum(1, t * 3)
    ph = 2 * math.pi * np.cumsum(freq * vib) / SR
    x = np.sin(ph) * 0.7 + np.sin(2 * ph) * 0.18 + np.sin(3 * ph) * 0.1
    return x * env(n, 0.025, 0.1, 0.75, 0.16)


def riser(n: int) -> np.ndarray:
    t = t_of(n)
    p = t / t[-1]
    noise = fft_filter(rng.standard_normal(n), 400, 7000) * (p ** 2.2)
    sweep = np.sin(2 * math.pi * np.cumsum(180 + 1400 * p ** 2) / SR) * (p ** 2.5) * 0.25
    return noise * 0.35 + sweep


# ---------------------------------------------------------------- score
CHORDS = [[62, 65, 69], [58, 62, 65], [65, 69, 72], [60, 64, 67]]  # Dm Bb F C
ROOTS = [38, 34, 41, 36]
MELODY = [
    [(69, 0, 1), (72, 1, 0.5), (74, 1.5, 1.5), (72, 3, 1)],
    [(70, 0, 1.5), (69, 1.5, 0.5), (65, 2, 2)],
    [(69, 0, 1), (72, 1, 1), (77, 2, 1.5), (76, 3.5, 0.5)],
    [(76, 0, 1.5), (74, 1.5, 0.5), (72, 2, 1), (67, 3, 1)],
]


def energy(bar: int) -> float:
    if bar < 3:
        return 0.35 + 0.1 * bar
    if bar < 6:
        return 0.6 + 0.07 * (bar - 3)
    if bar < 19:
        return 0.82 + 0.13 * (bar - 6) / 12
    if bar < 22:
        return 1.0
    if bar == 22:
        return 0.55
    return 0.7 + 0.08 * (bar - 23)


def score() -> np.ndarray:
    music = np.zeros((N, 2))
    wet = np.zeros((N, 2))  # reverb send
    kick_w, snare_w, hat_w, ohat_w = kick(), snare(), hat(), hat(open_=True)

    for bar in range(27):
        b0 = bar * BAR
        ci = bar % 4
        chord, root = CHORDS[ci], ROOTS[ci]
        e = energy(bar)

        # Pad (always) — sustained chord, slightly wider each section.
        p = pad([midi(x) for x in chord] + [midi(chord[0] - 12)], int(BAR * SR) + int(0.6 * SR), 0.35, 0.6)
        pad_gain = 0.10 if 3 <= bar != 22 else 0.17
        place(music, b0, p, pad_gain * (0.9 + 0.2 * e), -0.25)
        place(music, b0, p, pad_gain * (0.9 + 0.2 * e), 0.25)
        place(wet, b0, p, 0.08)

        drums_full = 6 <= bar < 22 or 23 <= bar <= 26
        for beat in range(4):
            t = b0 + beat * BEAT
            # side-chain style pump on pad/bass is implied by note placement; kick:
            if bar >= 3 and bar != 22:
                if drums_full or beat in (0, 2):
                    place(music, t, kick_w, 0.5 * e)
            if drums_full and beat in (1, 3) and not (bar == 26 and beat == 3):
                place(music, t, snare_w, 0.30 * e, 0.05)
                place(wet, t, snare_w, 0.14 * e)
            # hats
            if bar >= 4 and bar != 22:
                place(music, t + BEAT / 2, hat_w, 0.16 * e, 0.3)
                if bar >= 10 and bar < 22:
                    place(music, t + BEAT / 4, hat_w, 0.07 * e, -0.3)
                    place(music, t + 3 * BEAT / 4, hat_w, 0.07 * e, -0.3)
                if 19 <= bar < 22 and beat == 3:
                    place(music, t + BEAT / 2, ohat_w, 0.12, 0.35)
            # bass: 8th-note drive from bar 3
            if bar >= 3 and bar != 22:
                for half in range(2):
                    tt = t + half * BEAT / 2
                    if bar == 26 and beat == 3 and half == 1:
                        continue
                    note = root if (beat * 2 + half) % 8 != 6 else root + 12
                    place(music, tt, bass(midi(note), int(BEAT / 2 * 0.9 * SR)), 0.30 * e)
            elif bar < 3 and beat == 0:
                place(music, t, bass(midi(root), int(BAR * 0.9 * SR)), 0.16 * e)

        # Arp — 16ths from bar 2, the thing that makes it feel like "momentum".
        if bar >= 2:
            pattern = [0, 1, 2, 3, 2, 1, 0, 1]
            tones = chord + [chord[0] + 12]
            steps = 16 if bar >= 6 else 8
            for s in range(steps):
                if bar == 26 and s >= 14:
                    continue
                tt = b0 + s * (BAR / steps)
                note = tones[pattern[s % 8]] + 12
                w = pluck(midi(note), int(0.32 * SR))
                pan = -0.45 if s % 2 else 0.45
                g = 0.045 * (0.7 + 0.5 * e) * (1.0 if s % 4 == 0 else 0.75)
                place(music, tt, w, g, pan)
                place(wet, tt, w, g * 0.9)

        # Lead melody from bar 10, octave up for the lift.
        if 10 <= bar < 22:
            octave = 12 if bar >= 19 else 0
            for note, off, dur in MELODY[ci]:
                st = b0 + off * BEAT
                w = lead(midi(note + octave - 12), int(dur * BEAT * 0.95 * SR))
                place(music, st, w, 0.075, 0.1)
                place(wet, st, w, 0.08)

    # Snare roll building into the hit (bar 26), 8ths -> 16ths -> 32nds.
    roll_start = 26 * BAR
    sw = snare(int(0.16 * SR))
    t = roll_start
    k = 0
    while t < HIT - BEAT / 2:
        frac = (t - roll_start) / (BAR - BEAT / 2)
        place(music, t, sw, 0.08 + 0.22 * frac, 0.08)
        step = BEAT / 2 if frac < 0.35 else (BEAT / 4 if frac < 0.75 else BEAT / 8)
        t += step
        k += 1

    # Risers into the first drop and the final hit.
    r1 = riser(int(2 * BAR * SR))
    place(music, 6 * BAR - 2 * BAR, r1, 0.18)
    r2 = riser(int((2 * BAR - BEAT / 2) * SR))
    place(music, HIT - 2 * BAR, r2, 0.26)
    place(wet, HIT - 2 * BAR, r2, 0.12)

    # Accents on the first drop.
    cw = crash()
    place(music, 6 * BAR, cw, 0.16, -0.2)
    place(wet, 6 * BAR, cw, 0.1)
    place(music, 19 * BAR, cw, 0.12, 0.2)

    # ---- Final resolve: D major chord, everything lands together on frame 1728.
    tail = int((DURATION - HIT) * SR)
    td = t_of(tail)
    decay = np.exp(-td / 1.9)
    final = np.zeros((tail, 2))
    for note, g, pan in [(50, 0.22, -0.3), (54, 0.18, 0.3), (57, 0.18, -0.2), (62, 0.16, 0.2), (66, 0.12, -0.1)]:
        pw = pad([midi(note)], tail, 0.01, 0.01)[:, None] * np.array([[1 - pan, 1 + pan]])
        final += pw * g * 3 * decay[:, None]
    sub = np.sin(2 * math.pi * midi(26) * td) * np.exp(-td / 1.4) * 0.5
    final += sub[:, None]
    place(music, HIT, final, 1.0)
    place(wet, HIT, final, 0.25)
    place(music, HIT, kick_w, 0.9)
    place(music, HIT, cw, 0.24)
    place(wet, HIT, cw, 0.2)
    for i, note in enumerate([74, 78, 81, 86]):
        bw = bell(midi(note), int(3.5 * SR), 1.3)
        place(music, HIT + i * BEAT / 4, bw, 0.05, (-0.4, 0.4, -0.2, 0.2)[i])
        place(wet, HIT + i * BEAT / 4, bw, 0.07)

    # Intro swell so the very first frame isn't a hard start.
    fade_in = np.minimum(1.0, t_of(N) / 1.2)[:, None] ** 2
    music *= fade_in

    rev = convolve_stereo(wet, reverb_ir(2.8, 0.75))
    mix = music + rev * 0.35
    # Natural tail: tiny safety ramp only over the last 0.25 s (the chord has already decayed).
    end = int(0.25 * SR)
    mix[-end:] *= np.linspace(1, 0, end)[:, None]
    return mix


# ---------------------------------------------------------------- SFX
def sfx_click() -> np.ndarray:
    n = int(0.06 * SR)
    t = t_of(n)
    tick = fft_filter(rng.standard_normal(n), 2500, 12000) * np.exp(-t * 520)
    tone = np.sin(2 * math.pi * 3100 * t) * np.exp(-t * 260) * 0.4
    body = np.sin(2 * math.pi * 210 * t) * np.exp(-t * 110) * 0.5
    return tick + tone + body


def sfx_type(seconds: float = 2.2) -> np.ndarray:
    n = int(seconds * SR)
    out = np.zeros((n, 2))
    t = 0.02
    while t < seconds - 0.08:
        m = int(0.035 * SR)
        tt = t_of(m)
        f = rng.uniform(1800, 3200)
        key = fft_filter(rng.standard_normal(m), 1500, 9000) * np.exp(-tt * rng.uniform(380, 600))
        key += np.sin(2 * math.pi * f * tt) * np.exp(-tt * 400) * 0.25
        key += np.sin(2 * math.pi * rng.uniform(140, 220) * tt) * np.exp(-tt * 140) * 0.35
        place(out, t, key, rng.uniform(0.5, 1.0), rng.uniform(-0.3, 0.3))
        t += rng.uniform(0.06, 0.13) if rng.random() > 0.12 else rng.uniform(0.18, 0.26)
    out[: int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))[:, None]
    return out


def sfx_whoosh(seconds: float, f0: float, f1: float, peak_at: float) -> np.ndarray:
    n = int(seconds * SR)
    noise = rng.standard_normal(n)
    hop, size = 512, 2048
    out = np.zeros(n + size)
    win = np.hanning(size)
    freqs = np.fft.rfftfreq(size, 1 / SR)
    for i in range(0, n, hop):
        p = i / n
        fc = f0 * (f1 / f0) ** p
        seg = np.zeros(size)
        chunk = noise[i : i + size]
        seg[: len(chunk)] = chunk
        spec = np.fft.rfft(seg * win)
        band = np.exp(-0.5 * (np.log(np.maximum(freqs, 1) / fc) / 0.55) ** 2)
        out[i : i + size] += np.fft.irfft(spec * band, size) * win
    out = out[:n]
    t = t_of(n) / seconds
    shape = np.where(t < peak_at, (t / peak_at) ** 2.2, np.exp(-(t - peak_at) / (1 - peak_at) * 5))
    mono = out * shape
    pan = np.linspace(-0.6, 0.6, n)
    return np.stack([mono * (1 - pan), mono * (1 + pan)], 1)


def sfx_impact() -> np.ndarray:
    n = int(2.2 * SR)
    t = t_of(n)
    f = 38 + 70 * np.exp(-t * 9)
    sub = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
    thud = fft_filter(rng.standard_normal(n), 60, 900) * np.exp(-t * 14) * 0.6
    x = np.tanh((sub + thud) * 1.3)
    st = np.stack([x, x], 1)
    return st + convolve_stereo(st * 0.5, reverb_ir(2.0, 0.6, 3000)) * 0.25


def sfx_chime() -> np.ndarray:
    """'Accepted' — bright two-note rise (A5 -> D6) with a soft E6 sparkle."""
    n = int(2.4 * SR)
    out = np.zeros((n, 2))
    place(out, 0.0, bell(midi(81), n, 3.0), 0.55, -0.15)
    place(out, 0.09, bell(midi(86), n, 2.6), 0.6, 0.15)
    place(out, 0.18, bell(midi(88), n, 3.4), 0.22, 0.3)
    return out + convolve_stereo(out, reverb_ir(1.8, 0.45)) * 0.3


def sfx_resolve() -> np.ndarray:
    """Logo sting: warm D-major bell bloom."""
    n = int(4.0 * SR)
    out = np.zeros((n, 2))
    for i, (note, g) in enumerate([(62, 0.5), (69, 0.4), (74, 0.42), (78, 0.28)]):
        place(out, i * 0.05, bell(midi(note), n, 1.4), g, (-0.3, 0.3, -0.1, 0.2)[i])
    return out + convolve_stereo(out, reverb_ir(3.0, 0.9)) * 0.35


def main() -> None:
    mix = score()
    write_wav(AUDIO / "score.wav", mix, peak=0.8)
    write_wav(AUDIO / "click.wav", sfx_click(), peak=0.6)
    write_wav(AUDIO / "type.wav", sfx_type(), peak=0.45)
    write_wav(AUDIO / "whoosh.wav", sfx_whoosh(0.9, 300, 4200, 0.72), peak=0.6)
    write_wav(AUDIO / "swish.wav", sfx_whoosh(0.5, 800, 6000, 0.6), peak=0.5)
    write_wav(AUDIO / "impact.wav", sfx_impact(), peak=0.8)
    write_wav(AUDIO / "chime.wav", sfx_chime(), peak=0.6)
    write_wav(AUDIO / "resolve.wav", sfx_resolve(), peak=0.6)


if __name__ == "__main__":
    main()
