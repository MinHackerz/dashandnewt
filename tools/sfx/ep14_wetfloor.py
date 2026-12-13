"""SFX + score for ep14 "Wet Floor" — original, seeded, numpy/scipy (the skill's sound kit).

Cue times come from tools/sfx/ep14_times.json (node tools/sfx/ep14-times.mjs, from the episode's timeline.ts).
  mall-amb      big room tone: soft crowd murmur, a far fountain, air handling
  mop-squeak    a wet mop dragged on tile
  sign-clack    the plastic A-frame sign set down
  sparkle       a bright twinkle on the cupcake
  wet-slide     a body sliding on a wet floor (a long, hissy squeegee)
  glass-smash   a pane breaking: crack + tinkling shards
  escalator     motor hum and step clatter
  cloth-rip     the veil torn off
  rail-zip      rubber handrail whine, rising
  spit-water    the fish statue spits in his face
  door-spin     a revolving door whirring round (slowing)
  death-tick    the tally clicks over: a mechanical counter + a bell
  score-wetfloor  a sneaky pizzicato chase that speeds up incident by incident; drops out at the manhole
Usage: .venv/bin/python -I tools/sfx/ep14_wetfloor.py public/sfx
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "kit3d"))
import numpy as np
from dsp import SR, ns, rng, lp, hp, bp, colored, smooth_noise, fades, pan, place, make_ir, convolve_st, norm_to, write_wav, st, modal
import instruments as I

OUT = sys.argv[1]
T = json.load(open(os.path.join(HERE, "ep14_times.json")))
DUR = T["DURATION"]
R = rng(1414)
ROOM = make_ir(0.5, 1414, early=[(0.013, 0.3, -0.3), (0.031, 0.2, 0.4)])
HALL = make_ir(1.6, 1415, early=[(0.03, 0.3, -0.4), (0.06, 0.25, 0.4)])


def save(name, x, lufs=-18.0, wet=0.12, ir=ROOM):
    x = np.asarray(x, float)
    x = np.concatenate([x, np.zeros(ns(0.3))])
    y = st(x) + wet * convolve_st(x, ir)
    y = norm_to(fades(y, 0.002, 0.03), lufs)
    peak = np.max(np.abs(y))
    if peak > 0.89:
        y *= 0.89 / peak
    write_wav(os.path.join(OUT, f"{name}.wav"), y, 24)


def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1.0, t / max(a, 1e-4)) * np.exp(-t / d)


def tvec(n):
    return np.arange(n) / SR


# mall ambience: murmur (band noise with slow swells), air, a far water trickle
n = ns(12.0)
t = tvec(n)
murmur = bp(colored(n, R, -1.0), 250, 1600) * (0.6 + 0.4 * smooth_noise(n, R, 0.7))
air = lp(colored(n, R, -0.5), 500) * 0.5
trickle = bp(colored(n, R, 0.0), 2500, 7000) * (0.15 + 0.1 * smooth_noise(n, R, 3.0))
amb = murmur + air + trickle
amb[: ns(0.5)] *= np.linspace(0, 1, ns(0.5))
amb[-ns(0.5):] *= np.linspace(1, 0, ns(0.5))
save("mall-amb", amb, -30, wet=0.4, ir=HALL)

# mop squeak: rubbery chirp with a wet swish
n = ns(0.45)
t = tvec(n)
f = 900 + 500 * np.sin(np.pi * t / 0.45)
sq = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.03, 0.2) * 0.5
swish = bp(colored(n, R, 0.0), 1200, 6000) * env(n, 0.05, 0.15)
save("mop-squeak", sq + swish, -24)

# plastic sign: two hollow clacks
n = ns(0.5)
clack = np.zeros(n)
for at, g in ((0.0, 1.0), (0.09, 0.6)):
    k = ns(at)
    m = ns(0.2)
    hit = modal(0.2, [(620, 1.0, 0.04), (1430, 0.6, 0.025), (2650, 0.4, 0.015)], R) + hp(colored(m, R, 0.0), 2000) * env(m, 0.0005, 0.006)
    clack[k:k + m] += hit[:m] * g
save("sign-clack", clack, -17)

# sparkle: a quick run of high glock notes
n = ns(1.2)
sp = np.zeros(n)
for k, mid in enumerate((88, 91, 95, 100)):
    g = I.glock(I.m2f(mid), 0.6, R, 0.6)
    a = ns(0.06 * k)
    sp[a:a + len(g)] += g[: n - a]
save("sparkle", sp, -22, wet=0.3)

# wet slide: a long hiss with a squeegee shimmer, fading as he slows
n = ns(3.0)
t = tvec(n)
hiss = bp(colored(n, R, -0.3), 700, 5000) * np.exp(-t / 1.6)
shim = np.sin(2 * np.pi * (300 + 80 * smooth_noise(n, R, 4.0)) * t) * 0.15 * np.exp(-t / 1.0)
save("wet-slide", hiss + shim, -21)

# glass smash: crack, then a shower of little tinks
n = ns(1.6)
t = tvec(n)
gl = hp(colored(n, R, 0.4), 1500) * np.exp(-t / 0.03) * 2.5
for _ in range(60):
    a = int(R.uniform(0.01, 1.1) * SR)
    fr = R.uniform(2500, 7500)
    m = ns(0.12)
    tk = np.sin(2 * np.pi * fr * tvec(m)) * np.exp(-tvec(m) / 0.025) * R.uniform(0.1, 0.5) * np.exp(-a / SR / 0.6)
    gl[a:a + m] += tk[: n - a]
save("glass-smash", gl, -14, wet=0.2)

# escalator: motor hum + rhythmic step clatter
n = ns(3.5)
t = tvec(n)
hum = (np.sin(2 * np.pi * 60 * t) * 0.5 + np.sin(2 * np.pi * 120 * t) * 0.3) * 0.5
clat = np.zeros(n)
for a in np.arange(0, 3.5, 0.28):
    k = ns(a)
    m = ns(0.05)
    clat[k:k + m] += bp(colored(m, R, 0.0), 800, 3000) * env(m, 0.001, 0.01) * 0.6
save("escalator", hum + clat + lp(colored(n, R, -1), 300) * 0.3, -26)

# cloth rip: noisy tearing bursts
n = ns(0.5)
rip = np.zeros(n)
for k in range(28):
    a = ns(0.012 * k + R.uniform(0, 0.004))
    m = ns(0.01)
    rip[a:a + m] += bp(colored(m, R, 0.2), 1500, 6000) * R.uniform(0.5, 1.0)
rip *= np.linspace(1.0, 0.4, n)
save("cloth-rip", rip, -18)

# rubber rail: a rising squeaky whine with friction noise
n = ns(1.5)
t = tvec(n)
f = 380 + 420 * t / 1.5
zip_ = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35 * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * t)) + bp(colored(n, R, 0.0), 1500, 5000) * 0.5
save("rail-zip", zip_ * np.minimum(1, t / 0.1), -19)

# spit: a wet "ptoo" then a slap of water
n = ns(0.7)
t = tvec(n)
ptoo = bp(colored(n, R, 0.0), 400, 2500) * env(n, 0.005, 0.05)
spl = bp(colored(n, R, -0.2), 600, 6000) * np.exp(-np.maximum(t - 0.2, 0) / 0.12) * (t > 0.2)
save("spit-water", ptoo + spl, -18)

# revolving door: periodic whoosh of the wings, slowing down
n = ns(3.0)
t = tvec(n)
rate = 7.0 * np.exp(-t / 2.0) + 1.0
ph = np.cumsum(rate) / SR
door = bp(colored(n, R, -0.5), 300, 2500) * (0.3 + 0.7 * np.abs(np.sin(np.pi * ph)) ** 4) + np.sin(2 * np.pi * 70 * t) * 0.1
save("door-spin", door, -20)

# death tally: a ratchet click and a small bell
n = ns(1.4)
dt = np.zeros(n)
for k in range(3):
    a = ns(0.04 * k)
    m = ns(0.03)
    dt[a:a + m] += hp(colored(m, R, 0.3), 2000) * env(m, 0.0005, 0.005)
bell = modal(1.2, [(1568, 1.0, 0.6), (3920, 0.4, 0.3), (6300, 0.2, 0.15)], R)
dt[ns(0.13): ns(0.13) + len(bell)] += bell[: n - ns(0.13)] * 0.6
save("death-tick", dt, -17, wet=0.25)

# ── score: a sneaky pizzicato chase. Each incident pushes the tempo up a notch; stab chords on the hits;
#    silence for the drop; a slow music-box lament for the ghost and the grave.
MIX = np.zeros((2, ns(DUR)))
F = I.m2f
ms = rng(1416)


def note(x, tm, p=0.0, g=1.0):
    if 0 <= tm < DUR:
        x = np.asarray(x, float) * g
        place(MIX, x if x.ndim == 2 else pan(x, p), tm)


H = T["HOOK"]
DROP = T["DROP"]
GH = T["GHOST"]
EPI = T["EPI"]
# tempo per section (beats per second rises with the chain)
SECTIONS = [
    (0.0, H["run"], 1.6),
    (H["run"], T["ESC_ON"], 2.6),
    (T["ESC_ON"], T["TOP"]["hop"], 2.0),
    (T["TOP"]["hop"], T["SOAK"]["out"], 3.0),
    (T["SOAK"]["out"], T["DOOR_IN"], 3.2),
    (T["DOOR_IN"], DROP - 0.1, 3.6),
]
BASS = [45, 45, 48, 47, 45, 45, 52, 51]  # A minor, sneaky chromatic turn
MEL = [69, 72, 71, 69, 76, 74, 72, 71]
i = 0
for t0, t1, bps in SECTIONS:
    step = 1.0 / bps
    tm = t0
    while tm < t1:
        note(I.pluck(F(BASS[i % 8]), 0.55, ms, 0.4, bright=0.5), tm, -0.25, 0.6)
        if i % 2 == 1:
            note(I.pluck(F(MEL[(i // 2) % 8]), 0.45, ms, 0.3, bright=0.8), tm, 0.25, 0.4)
        tm += step
        i += 1
# stabs on the big hits
for at in [T["LAND1"], T["HIT_T"][0], T["SPLASH"], T["DOOR_IN"], T["DOOR_OUT"] + 0.1]:
    note(I.brass(F(45), 0.35, 0.8, ms, kind="tuba"), at, -0.1, 0.5)
    note(I.cymbal(0.4, ms, 1.0), at, 0.2, 0.25)
# the read: a held, rising pad into the drop, then nothing
note(I.pad([F(57), F(60), F(63)], DROP - T["READ"], 0.35, ms, att=0.3, rel=0.05), T["READ"], 0.0, 0.5)
# the ghost: a slow music box in minor
for k, mid in enumerate((81, 79, 76, 72, 74, 69)):
    note(I.musicbox(F(mid), 0.5, ms, 1.8), GH["rise"] + 0.35 * k, 0.2, 0.5)
# the grave: a tiny lullaby that ends unresolved, then the sign clack lands on the last beat
for k, mid in enumerate((69, 72, 76, 74, 72, 71, 69, 68)):
    note(I.vibes(F(mid), 0.45, ms, 1.4), EPI["walk"] + 0.6 * k, -0.15, 0.5)
note(I.pad([F(57), F(60), F(64)], EPI["end"] - EPI["walk"], 0.3, ms, att=1.0, rel=1.0), EPI["walk"], 0.0, 0.35)

score = MIX + 0.12 * convolve_st(MIX, ROOM)
score = norm_to(fades(score, 0.01, 0.4), -26.0, mode="integrated")
pk = np.max(np.abs(score))
if pk > 0.89:
    score *= 0.89 / pk
write_wav(os.path.join(OUT, "score-wetfloor.wav"), score, 24)
print("ep14 sfx + score written")
