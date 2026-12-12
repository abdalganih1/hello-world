"""Original, royalty-free soundtrack for the khuzama.cc launch video, locked to timeline.json.

Usage: python3 music.py <events.json> <out.wav>
Music: 120 bpm, D major, I-V-vi-IV (Dadd9 A Bm7 Gmaj7). Energy per section comes from timeline "energy":
0 = pad + felt-piano arpeggio, 1 = + soft kick/clap + bass, 2 = full groove (+ hats, 16th pluck), 3 = finale (+ choir, bells, big drums).
Risers before every scene impact, a real silence before the finale hit, and one SFX per on-screen event (timeline "sfx").
"""
import json, sys, wave
import numpy as np
from scipy.signal import fftconvolve, butter, lfilter

SR = 44100
cfg = json.load(open(sys.argv[1], encoding="utf-8"))
out = sys.argv[2]
total = cfg["total"]
beat = 60 / cfg["bpm"]; bar = 4 * beat
N = int((total + 0.1) * SR)
L = np.zeros(N); Rch = np.zeros(N)       # dry
RV = np.zeros(N)                         # reverb send (mono)
rng = np.random.default_rng(11)


def add(sig, t, g=1.0, pan=0.0, rev=0.15):
    i = int(t * SR)
    if i >= N or len(sig) == 0: return
    if i < 0: sig = sig[-i:]; i = 0
    j = min(N, i + len(sig)); s = sig[: j - i] * g
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:j] += s * l * 1.414; Rch[i:j] += s * r * 1.414; RV[i:j] += s * rev


def env(n, a=0.005, tau=None, rel=0.05):
    tt = np.arange(n) / SR; e = np.minimum(1, tt / max(a, 1e-4))
    if tau: e = e * np.exp(-tt / tau)
    if rel: e = e * np.clip((n / SR - tt) / rel, 0, 1)
    return e


def osc(f, dur, kind="sin", det=0.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    ph = 2 * np.pi * f * (1 + det) * tt
    if kind == "sin": return np.sin(ph)
    if kind == "tri": return 2 / np.pi * np.arcsin(np.sin(ph))
    if kind == "saw": return 2 * ((f * (1 + det) * tt) % 1) - 1
    return np.sin(ph)


def lp(x, fc, order=2):
    b, a = butter(order, min(0.99, fc / (SR / 2))); return lfilter(b, a, x)


def hp(x, fc, order=2):
    b, a = butter(order, max(0.001, fc / (SR / 2)), btype="high"); return lfilter(b, a, x)


def noise(n): return rng.standard_normal(n)
def mixs(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out
def midi(m): return 440 * 2 ** ((m - 69) / 12)


def energy(t):
    e = cfg["energy"]; v = e[0][1]
    for a, b in e:
        if t >= a: v = b
    return v


# ------------------------------------------------------------------ instruments
def pad(notes, dur, bright=0.0):
    n = int(dur * SR); s = np.zeros(n)
    for m in notes:
        for d in (-0.004, 0.0, 0.0045):
            s += osc(midi(m), dur, "saw", d) * 0.33
    s = lp(s, 900 + 2200 * bright)
    return s * env(n, 0.6, None, 0.6) / len(notes)


def piano(m, dur=1.2, vel=1.0):
    n = int(dur * SR); f = midi(m); tt = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * tt) + 0.45 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt / 0.3) + 0.2 * np.sin(2 * np.pi * 3.01 * f * tt) * np.exp(-tt / 0.15))
    return s * env(n, 0.004, 0.55, 0.2) * vel


def pluck(m, dur=0.25):
    n = int(dur * SR); s = osc(midi(m), dur, "saw") * 0.6 + osc(midi(m) * 2, dur, "sin") * 0.3
    return lp(s, 3200) * env(n, 0.002, 0.09, 0.03)


def bell(m, dur=2.0, vel=1.0):
    n = int(dur * SR); f = midi(m); tt = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt / d) for a, r, d in [(1, 1, 1.2), (0.5, 2.76, 0.5), (0.35, 5.4, 0.25), (0.25, 8.9, 0.12)])
    return s * env(n, 0.002, None, 0.3) * vel


def bass(m, dur):
    n = int(dur * SR); s = osc(midi(m), dur, "sin") + 0.35 * osc(midi(m) * 2, dur, "tri")
    return lp(s, 600) * env(n, 0.01, 0.6, 0.08)


def choir(notes, dur):
    n = int(dur * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for m in notes:
        for d in (-0.006, 0.0, 0.006):
            vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * tt + m)
            ph = 2 * np.pi * np.cumsum(np.full(n, midi(m) * (1 + d)) * vib) / SR
            s += np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    s = lp(s, 2400)
    return s * env(n, 0.5, None, 1.0) / (len(notes) * 3)


def kick(big=1.0):
    n = int(0.5 * SR); tt = np.arange(n) / SR
    f = 46 + 130 * np.exp(-tt / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / (0.18 * big)) * 1.0


def clap():
    n = int(0.28 * SR); s = hp(noise(n), 900) * env(n, 0.001, 0.07, 0.05)
    for d in (0.01, 0.022):
        k = int(d * SR); s[k:] += hp(noise(n - k), 900) * env(n - k, 0.001, 0.02, 0.01) * 0.6
    return s * 0.5


def hat(op_=False):
    n = int((0.22 if op_ else 0.05) * SR); return hp(noise(n), 7000) * env(n, 0.001, 0.08 if op_ else 0.015, 0.01) * 0.3


def tom(m=45):
    n = int(0.6 * SR); tt = np.arange(n) / SR; f = midi(m) * (1 + 0.6 * np.exp(-tt / 0.05))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.25)


# ------------------------------------------------------------------ sfx
def impact(big=1.0):
    n = int(2.5 * SR); tt = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(28 + 90 * np.exp(-tt / 0.07)) / SR) * np.exp(-tt / (0.7 * big))
    crash = hp(noise(n), 3000) * np.exp(-tt / 0.9) * 0.25
    body = lp(noise(n), 400) * np.exp(-tt / 0.2) * 0.5
    return (boom * 1.2 + crash + body) * big


def whoosh(dur=0.7, up=True):
    n = int(dur * SR); x = np.linspace(0, 1, n); s = noise(n)
    out = np.zeros(n); seg = 2048
    for k in range(0, n, seg):
        c = 400 + 4000 * (x[k] if up else 1 - x[k]) ** 1.5
        out[k:k + seg] = lp(s[k:k + seg], c)[: len(out[k:k + seg])]
    return out * np.sin(np.pi * x) ** 2 * 0.9


def riser(dur):
    n = int(dur * SR); x = np.linspace(0, 1, n)
    s = hp(noise(n), 500) * 0.4 * x ** 2.2
    f = 200 + 1600 * x ** 2.5; s += np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.18 * x ** 2
    return s


def chime(): return bell(rng.choice([86, 88, 90, 93, 95]), 1.2, 0.35)
def shimmer():
    s = np.zeros(int(2.4 * SR))
    for k, m in enumerate([86, 90, 93, 98, 102, 105]):
        b = bell(m, 1.6, 0.25); i = int(k * 0.06 * SR); s[i:i + len(b)] += b[: len(s) - i]
    return s
def sweep(): return mixs(hp(whoosh(1.0), 2500) * 0.6, shimmer()[: int(1.0 * SR)] * 0.3)
def pop():
    n = int(0.12 * SR); tt = np.arange(n) / SR; f = 500 + 900 * tt / 0.12
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.04, 0.02) * 0.7
def key():
    n = int(0.05 * SR); return hp(noise(n), 2000) * env(n, 0.0005, 0.008, 0.005) * 0.6 + osc(1800, 0.05) * env(n, 0.0005, 0.004, 0.005) * 0.2
def enter(): return mixs(key() * 1.4, kick(0.5)[: int(0.15 * SR)] * 0.4)
def tap():
    n = int(0.08 * SR); return osc(1300, 0.08) * env(n, 0.001, 0.012, 0.01) * 0.5 + lp(noise(n), 1500) * env(n, 0.001, 0.01, 0.01) * 0.4
def tick(): return mixs(bell(93, 0.4, 0.3), tap() * 0.5)
def ding(): return mixs(bell(90, 1.0, 0.45), np.pad(bell(97, 0.9, 0.3), (int(0.08 * SR), 0)))
def cash():
    s = bell(95, 0.6, 0.35); s2 = bell(100, 0.5, 0.3); i = int(0.07 * SR); s[i:i + len(s2)] += s2[: len(s) - i]; return s
def heart():
    n = int(1.6 * SR); tt = np.arange(n) / SR
    th = np.sin(2 * np.pi * np.cumsum(50 + 30 * np.exp(-tt / 0.04)) / SR) * np.exp(-tt / 0.12)
    th2 = np.roll(th, int(0.28 * SR)) * 0.7; th2[: int(0.28 * SR)] = 0
    return mixs(th * 0.9 + th2, pad([62, 66, 69, 73], 1.6, 0.3) * 0.5)
def send(): return mixs(whoosh(0.5, True) * 0.7, np.pad(pop(), (int(0.3 * SR), 0)))
def notif():
    s = bell(88, 1.0, 0.5); s2 = bell(93, 1.2, 0.5); i = int(0.14 * SR); out = np.zeros(int(1.4 * SR))
    out[: len(s)] += s; out[i:i + len(s2)] += s2[: len(out) - i]; return out
def count(): return mixs(tom(43) * 0.9, kick(0.8) * 0.6, bell(81, 0.6, 0.25))


SFX = {"chime": chime, "impact": impact, "shimmer": shimmer, "sweep": sweep, "whoosh": whoosh, "pop": pop, "key": key,
       "enter": enter, "tap": tap, "tick": tick, "ding": ding, "cash": cash, "heart": heart, "send": send, "notif": notif,
       "bell": lambda: mixs(bell(74, 3.0, 0.7), bell(81, 3.0, 0.45), bell(86, 3.0, 0.3)), "count": count}

# ------------------------------------------------------------------ arrangement
CH = [  # (bass root, pad voicing, arp notes)
    (38, [62, 66, 69, 76], [62, 66, 69, 74, 76, 74, 69, 66]),   # Dadd9
    (45, [61, 64, 69, 73], [61, 64, 69, 73, 76, 73, 69, 64]),   # A
    (47, [62, 66, 69, 71], [59, 62, 66, 71, 74, 71, 66, 62]),   # Bm7
    (43, [59, 62, 66, 67], [55, 59, 62, 66, 71, 66, 62, 59]),   # Gmaj7
]
sil = cfg["silence"]
nbars = int(np.ceil(total / bar))
for b in range(nbars):
    t0 = b * bar
    if t0 >= total - 0.5: break
    root, voic, arp = CH[b % 4]
    e = energy(t0 + 0.01)
    fin = t0 >= 76.0
    add(pad(voic, bar + 0.6, 0.15 + 0.25 * e), t0, 0.55 if e < 3 else 0.7, 0, 0.5)
    if e >= 3 or fin:
        add(choir([m + 12 for m in voic[:3]], bar + 0.8), t0, 0.5, 0, 0.6)
    # felt piano arpeggio (always; softer when the groove is in)
    for k, m in enumerate(arp):
        add(piano(m + 12, 1.0, 0.55 if e == 0 else 0.35), t0 + k * beat / 2, 0.22, (-0.4 if k % 2 else 0.4), 0.35)
    if e >= 1:
        for q in range(4):
            tq = t0 + q * beat
            add(bass(root, beat * 0.95), tq, 0.55, 0, 0.02)
            if q in (0, 2) or e >= 2: add(kick(1.2 if e >= 3 else 1.0), tq, 0.75 if e >= 2 else 0.55, 0, 0.03)
            if q in (1, 3): add(clap(), tq, 0.45 if e >= 2 else 0.3, 0.1, 0.25)
    if e >= 2:
        for s8 in range(8):
            add(hat(op_=(s8 % 4 == 2)), t0 + s8 * beat / 2 + beat / 4, 0.6, 0.3, 0.05)
        for s16 in range(16):
            add(pluck(arp[s16 % 8] + 12), t0 + s16 * beat / 4, 0.16, -0.25 if s16 % 2 else 0.25, 0.25)
    if e >= 3:
        add(bell(arp[0] + 24, 2.0, 0.5), t0, 0.35, 0.2, 0.6)
        add(bell(arp[2] + 24, 2.0, 0.4), t0 + bar / 2, 0.3, -0.2, 0.6)

# hook melody (felt bells) and finale melody
for i, (m, d) in enumerate([(74, 0), (76, 0.5), (78, 1.0), (81, 2.0), (78, 3.0), (76, 4.0), (74, 5.0), (73, 6.0)]):
    add(bell(m, 2.0, 0.5), 1.0 + d, 0.3, 0.15, 0.6)
for i, (m, d) in enumerate([(81, 0), (83, 0.5), (85, 1.0), (86, 1.5), (90, 2.0), (88, 3.0), (86, 3.5)]):
    add(bell(m, 2.0, 0.6), 76.0 + d, 0.35, 0.0, 0.6)

for a, z in cfg["risers"]:
    add(riser(z - a), a, 0.55, 0, 0.3)
    # snare/tom roll in the last bar of each riser
    k = 0; tt = max(a, z - 1.0)
    while tt < z - 0.02:
        add(clap(), tt, 0.25 + 0.4 * (tt - (z - 1.0)), 0, 0.2); tt += max(0.06, 0.25 - 0.19 * (tt - (z - 1.0))); k += 1
for t, amp in cfg["impacts"]:
    add(impact(min(1.4, 0.6 + amp * 0.6)), t, 0.75 * amp, 0, 0.35)

for e in cfg["sfx"]:
    s = SFX[e["type"]]()
    add(s, e["t"], e.get("g", 1.0), float(np.sin(e["t"] * 3.1)) * 0.35, 0.25)

# ------------------------------------------------------------------ master
ir_n = int(2.2 * SR); tt = np.arange(ir_n) / SR
irL = noise(ir_n) * np.exp(-tt / 0.55); irR = noise(ir_n) * np.exp(-tt / 0.55)
irL = lp(irL, 5000); irR = lp(irR, 5000)
wetL = fftconvolve(RV, irL)[:N] * 0.022; wetR = fftconvolve(RV, irR)[:N] * 0.022
mixL = L + wetL; mixR = Rch + wetR
mix = np.stack([mixL, mixR], 1)
# silence before the finale hit (hard gap, short fades)
for a, z in sil:
    i, j = int(a * SR), int(z * SR); f = int(0.02 * SR)
    mix[i - f:i] *= np.linspace(1, 0, f)[:, None]; mix[i:j] = 0
# gentle compression (RMS follower) + soft clip
rms = np.sqrt(np.maximum(lp(np.mean(mix ** 2, 1), 8), 0) + 1e-9)
gain = np.minimum(1, (0.22 / rms) ** 0.35)
mix *= gain[:, None]
mix = np.tanh(mix * 1.15)
mix *= 0.89 / np.max(np.abs(mix))
fi = int(0.05 * SR); mix[:fi] *= np.linspace(0, 1, fi)[:, None]
fo = int(1.6 * SR); end = int(total * SR); mix[end - fo:end] *= np.linspace(1, 0, fo)[:, None]; mix[end:] = 0
pcm = (mix[: int(total * SR)] * 32767).astype(np.int16)
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f"wrote {out} ({total:.1f}s)")
