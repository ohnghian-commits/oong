"""Original soundtrack and sound effects, synthesised from scratch with numpy."""
import sys, wave
import numpy as np
SR = 44100; TOTAL = 82; rng = np.random.default_rng(7)
L = np.zeros(SR * TOTAL + SR * 3); R = L.copy()
def add(x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0 or i >= len(L): return
    x = x[: len(L) - i] * g; L[i:i+len(x)] += x * np.sqrt((1 - pan) / 2 + 1e-9) * 1.2; R[i:i+len(x)] += x * np.sqrt((1 + pan) / 2 + 1e-9) * 1.2
T = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def fade(x, a=.003, r=.01):
    n, m = int(a * SR), int(r * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def sweep(f): return 2 * np.pi * np.cumsum(f) / SR
def filt(x, fn):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * fn(f), len(x))
bp = lambda c, w: (lambda f: np.exp(-((f - c) / w) ** 2)); lp = lambda c: (lambda f: 1 / (1 + (f / c) ** 4)); hp = lambda c: (lambda f: 1 - 1 / (1 + (f / c) ** 4))
noise = lambda d: rng.standard_normal(int(d * SR))
# --- instruments ---
memo = {}
def pluck(m, d=.9):
    if (m, d) not in memo:
        N = int(SR / hz(m)); b = np.convolve(rng.uniform(-1, 1, N), np.ones(4) / 4, 'same'); out = []
        for _ in range(int(d * SR) // N + 1): out.append(b); b = .496 * (b + np.roll(b, 1)) + .002 * np.roll(b, 2)
        memo[m, d] = fade(np.concatenate(out)[: int(d * SR)], .002, .1)
    return memo[m, d]
def glock(m, d=1.1): t = T(d); f = hz(m); return fade(np.sin(2*np.pi*f*t) * np.exp(-4*t) + .35*np.sin(2*np.pi*f*2.76*t) * np.exp(-9*t) + .12*np.sin(2*np.pi*f*5.4*t) * np.exp(-20*t))
def bass(m, d=.42): t = T(d); f = hz(m); return fade((np.sin(2*np.pi*f*t) + .35*np.sin(4*np.pi*f*t) + .12*np.sin(6*np.pi*f*t)) * np.exp(-4*t), .005, .05)
def whistle(m, d): t = T(d); return fade(np.sin(sweep(hz(m) * (1 + .006*np.sin(2*np.pi*5.5*t)) * (1 - .04*np.exp(-t*40)))) + .05*filt(noise(d), bp(hz(m), 200))[:len(t)], .03, .06)
def kick(): t = T(.22); return np.sin(sweep(50 + 90*np.exp(-t*35))) * np.exp(-14*t)
def clap(): t = T(.18); return filt(noise(.18), bp(1700, 900)) * (np.exp(-28*t) + .6*np.exp(-60*np.abs(t - .018)))
def shaker(): t = T(.07); return filt(noise(.07), hp(6000)) * np.sin(np.pi*t/.07) ** 2
CH = {'C': (48, [60, 64, 67, 72]), 'Am': (45, [57, 64, 69, 72]), 'F': (41, [57, 60, 65, 69]), 'G': (43, [55, 62, 67, 71]), 'Dm': (50, [57, 62, 65, 69]), 'Em': (40, [55, 59, 64, 71])}
# (beat, length, scale note) over 8 bars of 4 beats
TUNE = [(0,.5,76),(.5,.5,79),(1,1,84),(2,.5,81),(2.5,.5,79),(3,1,76),(4,.5,77),(4.5,.5,81),(5,1,84),(6,.5,81),(6.5,.5,77),(7,1,74),(8,.5,76),(8.5,.5,79),(9,.5,84),(9.5,.5,86),(10,1,88),(11,1,84),(12,.5,86),(12.5,.5,84),(13,.5,83),(13.5,.5,81),(14,2,79),
        (16,.5,84),(16.5,.5,84),(17,1,79),(18,.5,81),(18.5,.5,81),(19,1,76),(20,.5,77),(20.5,.5,79),(21,.5,81),(21.5,.5,84),(22,2,86),(24,.5,88),(24.5,.5,86),(25,.5,84),(25.5,.5,81),(26,.5,79),(26.5,.5,81),(27,1,84),(28,.5,83),(28.5,.5,86),(29,1,83),(30,2,84)]
PROG = ['C', 'F', 'C', 'G', 'Am', 'F', 'C', 'G']
def music(t0, t1, key=0, full=1.0, lead='glock', g=1.0, start=0):
    B = .5; n = int(round((t1 - t0) / B))
    for b in range(n):
        q = b + start; t = t0 + b * B; root, ch = CH[PROG[(q // 4) % 8]]
        if q % 2 == 0: add(bass(root + key + (7 if q % 4 == 2 else 0)), t, .3 * g)
        for s, off in ((0, .25), (1, 0)) if q % 2 else ((0, .25),):
            for i, m in enumerate(ch): add(pluck(m + key, .5), t + off + i * .008 * (1 if s else -1), .17 * g, -.35)
        add(shaker(), t + .25, .12 * g, .4); add(shaker(), t, .06 * g, .4)
        if full > .5: (add(kick(), t, .42 * g) if q % 2 == 0 else add(clap(), t, .2 * g, .1))
        for bb, ln, m in TUNE:
            if int(bb) == q % 32:
                tt = t + (bb % 1) * B
                if lead == 'whistle': add(whistle(m + key, ln * B * .95), tt, .075 * g, .2)
                add(glock(m + key + (0 if lead == 'glock' else 12)), tt, (.17 if lead == 'glock' else .05) * g, .3)
def sting(t, key=0):
    for i, m in enumerate([72, 76, 79, 84]): add(glock(m + key), t + i * .07, .2, .1); add(pluck(m - 12 + key), t + i * .07, .2, -.2)
    add(kick(), t + .28, .4)
# --- voices: glottal pulses through child-like formants ---
def voice(f, d, form, breath=.05, env=None):
    n = len(f); ph = np.cumsum(f) / SR; src = sum(np.sin(2*np.pi*k*ph) / k ** 1.1 for k in range(1, 16)) + breath * rng.standard_normal(n)
    shape = lambda q: sum(a * np.exp(-((q - c) / w) ** 2) for c, w, a in form) + .02; x = filt(src, shape); return fade(x / (np.abs(x).max() + 1e-9) * (1 if env is None else env), .006, .02)
AH = [(950, 260, 1), (1650, 260, .7), (3300, 500, .3)]; EH = [(700, 200, 1), (2300, 350, .7), (3500, 500, .3)]; OH = [(560, 170, 1), (1050, 220, .6), (3100, 500, .15)]; EE = [(420, 120, 1), (2900, 420, .6), (3700, 500, .3)]
# Real child laughter: "Toddler laughing (2 Years old)" by datari, CC0, https://freesound.org/s/660407/
import os
def _load():
    with wave.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'giggle.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768
    x = filt(x, hp(230)); n = int(.25 * SR); e = np.sqrt(np.convolve(x ** 2, np.hanning(n) / np.hanning(n).sum(), 'same'))
    return x / (e + .02) ** .7 * np.clip((e - .0015) / .004, 0, 1)   # even out loud and quiet phrases, mute room noise
GIG = _load()
PHRASE = {'bright': (.18, 1.75), 'long': (.18, 3.2), 'burst': (4.14, 6.95), 'roll': (4.9, 6.95), 'big': (11.14, 14.45), 'short': (13.14, 14.45), 'squeal': (19.14, 22.3), 'chuckle': (19.95, 21.9)}
def laugh(t, phrase, g=.3, pan=0, pitch=1.0):
    a, b = PHRASE[phrase]; x = GIG[int(a*SR):int(b*SR)]; x = x / np.percentile(np.abs(x), 99.5)
    if pitch != 1: x = np.interp(np.arange(0, len(x) - 1, pitch), np.arange(len(x)), x)
    add(fade(np.clip(x, -1.3, 1.3), .01, .12), t, g, pan)
def say(t, pts, d, form, g=.2, pan=0, breath=.05, vib=0): u = T(d); f = np.interp(u / d, np.linspace(0, 1, len(pts)), pts) * (1 + vib*np.sin(2*np.pi*6*u)); add(voice(f, d, form, breath, np.minimum(1, np.minimum(u / .05, (d - u) / .1))), t, g, pan)
def yip(t, f=620, g=.2, pan=.4): say(t, [f*.8, f*1.3, f*.7], .13, AH, g, pan, .2)
def mew(t, g=.17, pan=.4): say(t, [620, 900, 880, 560], .42, EE, g, pan, .03, .01)
# --- effects ---
def boing(t, f=180, g=.3, d=.6, pan=0): u = T(d); add(fade(np.sin(sweep(f * (1 + .9*u/d) * (1 + .22*np.sin(2*np.pi*(16 - 8*u/d)*u)))) * np.exp(-4*u)), t, g, pan)
def popfx(t, g=.9): u = T(.5); add(noise(.5) * np.exp(-u*45), t, .5*g); add(np.sin(sweep(70 + 400*np.exp(-u*50))) * np.exp(-u*16), t, g*.8); add(filt(noise(1.2), hp(5000)) * np.exp(-T(1.2)*4), t + .03, .08*g)
def squeak(t, f=700, g=.14): u = T(.34); add(fade(filt(np.sign(np.sin(sweep(f + 500*u/.34 + 25*np.sin(2*np.pi*45*u)))), bp(f*1.6, 900)) * np.sin(np.pi*u/.34)), t, g); add(filt(noise(.3), bp(900, 600)) * np.hanning(int(.3*SR)), t - .05, .28)
def slide(t, d, a, b, g=.1): u = T(d); add(fade(np.sin(sweep(a * (b/a) ** (u/d) * (1 + .008*np.sin(2*np.pi*7*u)))), .03, .05), t, g)
def splat(t): u = T(.5); add(filt(noise(.5), lp(1400)) * np.exp(-u*12), t, .9); add(np.sin(sweep(160*np.exp(-u*9) + 45)) * np.exp(-u*12), t, .7); [add(filt(noise(.06), bp(900 + 300*i, 400)) * np.hanning(int(.06*SR)), t + .12 + i*.07, .4) for i in range(4)]
def splash(t): u = T(2.2); add(filt(noise(2.2), bp(1500, 1800)) * (np.exp(-u*3.2)) * np.minimum(1, u*60), t, .75); add(np.sin(sweep(130*np.exp(-u*5) + 40)) * np.exp(-u*7), t, .8); [drip(t + .5 + i*.13 + rng.uniform(0, .08), .1) for i in range(12)]
def drip(t, g=.12, f=None): f = f or rng.uniform(500, 1400); u = T(.09); add(fade(np.sin(sweep(f * (1 + 1.1*u/.09))) * np.exp(-u*30)), t, g, rng.uniform(-.6, .6))
def whoosh(t, d=.5, g=.35): n = int(d*SR); x = noise(d); u = np.linspace(0, 1, n); add(filt(x, bp(900, 800)) * np.sin(np.pi*u) ** 2 + filt(x, bp(2800, 1200)) * np.sin(np.pi*u) ** 4 * .6, t, g)
def quack(t): [say(t + d, [330, 300, 250], .17, [(1000, 250, 1), (1900, 300, .9)], .32, .3, .3) for d in (0, .2)]
def tick(t, f=2100, g=.16): u = T(.05); add(np.sin(2*np.pi*f*u) * np.exp(-u*90), t, g)
def wood(t, g=.35): u = T(.12); add(np.sin(2*np.pi*520*u) * np.exp(-u*45) + .5*np.sin(2*np.pi*1310*u) * np.exp(-u*70), t, g)

# ===== title 0-5 =====
music(.5, 4.5, 0, 1, g=1); [boing(.3 + .25*i, 200 + 60*i, .25) for i in range(3)]; laugh(1.7, 'roll', .3); popfx(1.0, .25)
for s, k in ((5, 2), (20, 5), (35, 0), (50, 3), (65, 2)): whoosh(s - .5); sting(s + .0, k); whoosh(s + .85, .5, .25)
# ===== balloon 5 =====
o = 5; music(o+1, o+5.5, 2, 1, g=.75)
for i in range(4): squeak(o+2+i, 560 + 130*i); boing(o+2.05+i, 130 + 40*i, .16); i > 1 and say(o+2.25+i, [430, 560], .25, OH, .11, -.4)
yip(o+5.5); say(o+5.7, [420, 470, 520], .7, OH, .12, -.4)
for i in range(7): u = T(.12); add(filt(np.sign(np.sin(sweep(260 + 60*i + 90*np.sin(u*50)))), bp(800, 400)) * np.hanning(len(u)), o+6.1+i*.33, .1)
slide(o+6.2, 2.25, 1500, 620, .045); popfx(o+8.5, 1.15); u = T(1.4); add(np.sin(2*np.pi*3800*u) * np.exp(-u*3), o+8.6, .018)
for b in (9.8, 10.15): tick(o+b); tick(o+b+.03, 1700)
slide(o+8.9, 1.6, 900, 1300, .02); boing(o+10.55, 420, .12, .3); laugh(o+11, 'big', .46, -.2); [yip(o+x) for x in (11.9, 12.25, 12.9, 13.2, 13.9)]; music(o+11, o+14.5, 2, 1, g=.58, start=16)
# ===== garden 20 =====
o = 20; music(o+1, o+7, 5, .3, 'whistle', g=.8)
for i in range(60): u = T(.05); i * .11 < 6.3 and add(filt(noise(.05), bp(3000, 1500)) * np.hanning(len(u)), o+1+i*.11, .035)
for i in range(6): c = 2600 + 300*(i % 3); f = T(.16); add(np.sin(sweep(c + 700*np.sin(2*np.pi*14*f))) * np.hanning(len(f)), o+1.4+i*1.07, .03, .6 - .2*i)
for x in (4.5, 7.5): add(glock(91), o+x, .16); add(glock(96), o+x+.06, .12)
laugh(o+5.1, 'short', .34, -.2); say(o+8.3, [520, 640], .45, AH, .17, .3, .25); say(o+9.1, [540, 820], .7, AH, .21, .3, .25)
u = T(.5); add(filt(noise(.5), bp(3200, 2200)) * np.exp(-u*9), o+10, 1.1, .2); say(o+10.02, [900, 620, 380], .36, OH, .36, .2, .4); add(kick(), o+10, .6); whoosh(o+10.05, .9, .4)
for i in range(11): add(glock(76 + [0, 3, 5, 7, 10][i % 5] + 12*(i // 5)), o+10.3+i*.035, .07)
for b in (10.8, 11.1): tick(o+b); tick(o+b+.03, 1700)
laugh(o+11.6, 'long', .46, -.2); laugh(o+12.5, 'roll', .15, .5, 1.18); add(glock(93), o+13.4, .14); music(o+11.5, o+14.5, 5, 1, g=.58, start=16)
# ===== kitchen 35 =====
o = 35; music(o+1, o+4.5, 0, .3, g=.75)
for x in (3, 4): wood(o+x); boing(o+x+.03, 300, .1, .35)
mew(o+1.5); mew(o+4.7, .12); slide(o+4.8, 1.0, 300, 720, .05); wood(o+6, .6); boing(o+6, 150, .5, .9); slide(o+6.1, .9, 500, 1900, .09); slide(o+7.0, .98, 1900, 380, .1); say(o+6.35, [430, 600, 640, 560], 1.2, OH, .13, -.3)
splat(o+8)
for b in (8.7, 9.3, 9.65): tick(o+b); tick(o+b+.03, 1700)
slide(o+9.4, .58, 1500, 700, .05); u = T(.12); add(filt(noise(.12), lp(1200)) * np.exp(-u*40), o+10, .6); mew(o+10.15, .16); slide(o+10.4, .58, 1900, 1000, .05); add(glock(96), o+11, .3); add(glock(100), o+11.07, .2)
laugh(o+11.5, 'squeal', .46, -.2); [mew(o+x, .11) for x in (12.1, 12.9, 13.7)]; music(o+11.5, o+14.5, 0, 1, g=.58, start=16)
# ===== bath 50 =====
o = 50; music(o+1, o+3.5, 3, .3, 'whistle', g=.75); [drip(o+1+i*.31, .07) for i in range(16)]
u = T(.6); add(filt(noise(.6), bp(1200, 700)) * (u/.6) ** 2, o+1.5, .35)
for i in range(26): drip(o+2.3+i*.125, .1, 260 + 30*(i % 7))
say(o+4.1, [380, 360, 480], .5, EH, .1, .4); slide(o+5.2, .75, 220, 420, .05); boing(o+6, 140, .35); whoosh(o+6, .9, .35); laugh(o+6.05, 'bright', .3, -.3, .84); slide(o+6.5, .5, 1400, 420, .06); splash(o+7); whoosh(o+7.1, .7, .35)
slide(o+7.15, .9, 500, 1500, .05); slide(o+8.05, .93, 1500, 600, .05); quack(o+9); boing(o+9, 380, .14, .35)
for b in (7.95, 8.5, 10.0): tick(o+b); tick(o+b+.03, 1700)
laugh(o+10.6, 'burst', .46, .2); laugh(o+13.3, 'bright', .42, .2); laugh(o+11.3, 'chuckle', .17, -.5, .84); quack(o+13); music(o+11, o+14.5, 3, 1, g=.58, start=16)
# ===== party 65 =====
o = 65; music(o+1, o+15, 2, 1, g=1.05); music(o+1, o+15, 2, 0, 'whistle', g=.35)
for x in (1, 4, 8, 12): popfx(o+x, .4)
for x in range(2, 12, 2): yip(o+x+.5, g=.12); x % 4 == 0 and mew(o+x+1, .1)
laugh(o+3.5, 'bright', .3); laugh(o+7.5, 'short', .3); [boing(o+8.2+i*.3, 220 + 50*i, .16, .5) for i in range(5)]
for i, p in enumerate((0, 4, 7)): say(o+12.5, [430*2**(p/12), 470*2**(p/12), 400*2**(p/12)], .32, AH, .11, (i-1)*.5); say(o+13, [520*2**(p/12), 560*2**(p/12), 380*2**(p/12)], .55, AH, .11, (i-1)*.5)
laugh(o+14.1, 'chuckle', .36); whoosh(o+15.9); sting(o+16.1, 2); add(glock(98), o+16.45, .2)
# --- small room reverb, soft limiter, write ---
def rev(x, s):
    n = int(.9*SR); r = np.random.default_rng(s).standard_normal(n) * np.exp(-T(.9)[:n]*7); r[:int(.012*SR)] = 0; r = filt(r, lp(5000)); N = 1 << int(np.ceil(np.log2(len(x) + n))); return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(r, N), N)[: len(x)]
L, R = L + .022 * rev(L, 1), R + .022 * rev(R, 2); S = np.stack([L, R], 1)[: SR * TOTAL]; S = np.tanh(S * 1.25); S *= .78 / np.abs(S).max(); S[-int(.4*SR):] *= np.linspace(1, 0, int(.4*SR))[:, None]
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((S * 32767).astype('<i2').tobytes())
