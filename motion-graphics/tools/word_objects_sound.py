#!/usr/bin/env python3
"""Designed sound for a word-objects film: every event gets one small dry sound, all in D, on 120 BPM.

  .venv/bin/python -I tools/word_objects_sound.py studio/src/v4/<reel>/film.json reels/<id>/cues.json out.wav

cues.json: {"cues": [{"card": "hi", "at": "press", "snd": "bell", "db": -8, "p": 0, "off": 0}], "bed": {...}}
  at = an event name of that card, or a frame inside it; off = frames; p = semitones; db = level; pan = -1..1
Everything is synthesised here, so there is no licence to clear.
"""
import json, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
import pyloudnorm

SR = 48000; rng = np.random.default_rng(230)
def t(d): return np.arange(int(d * SR)) / SR
def env(x, a, d): return np.minimum(1, x / a) * np.exp(-np.maximum(0, x - a) / d)
def band(x, lo, hi, o=2): return sosfilt(butter(o, [lo / (SR/2), min(hi, 23000) / (SR/2)], "band", output="sos"), x)
def low(x, f, o=2): return sosfilt(butter(o, f / (SR/2), "low", output="sos"), x)
def noise(n): return rng.normal(0, 1, n)
def modes(d, parts): x = t(d); return sum(a * np.sin(2*np.pi*f*x + i) * np.exp(-x / q) * np.minimum(1, x/.0008) for i, (f, a, q) in enumerate(parts))
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def nz(x): return x / (np.abs(x).max() + 1e-9)
def tail(x, d=.02):
    n = min(len(x), int(d*SR)); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); return x

def bell(p):   # a small shop-door bell, struck once, damped early
    f = hz(86 + p); k = modes(1.5, [(f, 1, .42), (f*2.003, .35, .25), (f*2.76, .42, .16), (f*5.4, .2, .05), (f*.5, .22, .3)])
    c = band(noise(int(.012*SR)), 1500, 7000) * np.exp(-t(.012)/.003) * .25; k[:len(c)] += c; return k
def button(p): x = t(.09); return modes(.09, [(420, .8, .012), (1150, .5, .006), (2600, .3, .003)]) + low(noise(len(x)), 900) * env(x, .001, .010) * .8
def key(p):
    r = rng.uniform(.93, 1.07); x = t(.10); return modes(.10, [(210*r, .7, .018), (690*r, .4, .009), (1900*r, .35, .005), (3400*r, .16, .003)]) + band(noise(len(x)), 1200, 6000) * env(x, .0006, .004) * .5
def tick(p): return modes(.06, [(hz(98+p), .7, .010), (hz(98+p)*2.4, .3, .004)])
def thud(p):   # felt mallet on a wooden table
    x = t(.42); f = hz(38 + p); return np.sin(2*np.pi*(f*x + .6*np.exp(-x/.02))) * env(x, .002, .11) + .35*np.sin(2*np.pi*f*2*x)*env(x, .002, .06) + low(noise(len(x)), 700) * env(x, .001, .012) * .35
def tap(p): x = t(.16); f = hz(62+p); return modes(.16, [(f, 1, .035), (f*2.8, .25, .012)]) + low(noise(len(x)), 1800)*env(x, .001, .005)*.3
def tok(p): f = hz(74+p); return modes(.22, [(f, 1, .045), (f*2.62, .4, .018), (f*4.9, .2, .007)])
def paper(p, d=.42):
    x = t(d); u = x/d; n = noise(len(x)); g = np.abs(low(noise(len(x)), 34)); g = g/g.max()
    return (band(n, 1400, 7800) * .7 + band(n, 350, 1100) * .3) * np.sin(np.pi*u)**.7 * (u*.6+.4) * (.55 + .45*g)
def flap(p): 
    a = modes(.5, [(318, 1, .05), (745, .7, .05), (1310, .55, .035), (2230, .35, .03), (3890, .2, .012)]); b = np.zeros_like(a); s = int(.058*SR); b[s:] = a[:-s]*.32; return a+b
def stamp(p): x = t(.3); return np.sin(2*np.pi*(70*x+.9*np.exp(-x/.015)))*env(x, .002, .07) + band(noise(len(x)), 300, 1700)*env(x, .002, .02)*.5
def lift(p): x = t(.10); return band(noise(len(x)), 900, 3600)*env(x, .012, .018)
def peel(p, d=1.02):   # sheet metal coming off a tin: a crackle that speeds up over two bent resonances
    x = t(d); u = x/d; n = noise(len(x)); out = np.zeros(len(x)); at = .0
    while at < d - .03:
        i = int(at*SR); g = modes(.03, [(rng.uniform(1300, 1700)*(1+.5*at/d), 1, .004), (rng.uniform(2900, 3700), .6, .003), (640, .5, .006)]); out[i:i+len(g)] += g*rng.uniform(.35, .9); at += rng.uniform(.010, .026)*(1.25 - .6*at/d)
    sw = np.sin(2*np.pi*np.cumsum(520 + 420*u + 30*np.sin(2*np.pi*9*x))/SR)*.10
    return (out*.75 + band(n, 1800, 6200)*.22 + sw) * np.minimum(1, x/.03) * np.minimum(1, (d-x)/.05)
def pop(p): x = t(.16); return modes(.16, [(560, 1, .02), (1480, .5, .012), (2700, .3, .006)]) + band(noise(len(x)), 1200, 9000)*env(x, .001, .022)*.5
def ring(p): return modes(1.1, [(hz(74+p), .7, .30), (hz(74+p)*2.76, .35, .14), (hz(74+p)*5.4, .15, .05)])
def slide(p, d=.4): x = t(d); f = hz(80)*2**((-7*(1-np.exp(-x/.12)))/12); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*np.minimum(1, x/d))**.6
def wood(p): return modes(.2, [(196*2**(p/12), 1, .04), (512, .6, .02), (1240, .3, .008)])
def strike(p):
    d = .75; x = t(d); n = noise(len(x)); s = band(n, 2300, 9000)*np.minimum(1, x/.02)*np.where(x < .15, 1, np.exp(-(x-.15)/.02))*(.6+.4*np.abs(np.sin(2*np.pi*31*x)))
    return s*.5 + low(n, 900)*np.exp(-((x-.21)/.07)**2)*1.5 + band(n, 300, 1600)*np.exp(-((x-.24)/.11)**2)*.5
def flame(p, d=1.0): x = t(d); g = .5+.5*low(noise(len(x)), 13)/.03; return low(noise(len(x)), 420)*np.clip(g, .1, 1.6)*np.minimum(1, x/.1)*np.minimum(1, (d-x)/.25)
def latch(p): a = modes(.2, [(830, 1, .012), (1720, .6, .008), (260, .8, .02)]); b = np.zeros_like(a); s = int(.05*SR); b[s:] = a[:-s]*.7; return a+b
def hinge(p, d=.75): x = t(d); u = x/d; f = 178*(1+.22*u+.02*np.sin(2*np.pi*5*x)); ph = np.cumsum(f)/SR; return band(np.sign(np.sin(2*np.pi*ph))*(np.abs(np.sin(2*np.pi*ph))>.93), 500, 2600)*np.sin(np.pi*u)**1.2
def air(p, d=.7): x = t(d); u = x/d; n = noise(len(x)); return (low(n, 1100)*.9*u + band(n, 1500, 5200)*.5*u**2)*u**1.4*np.minimum(1, (d-x)/.035)
def glow(p, d=1.1): x = t(d); return sum(np.sin(2*np.pi*hz(m+p)*x + i)/(1+i*.4) for i, m in enumerate((81, 86, 90)))*np.sin(np.pi*x/d)**1.5
def mallet(p): f = hz(74+p); return modes(.9, [(f, 1, .20), (f*4, .22, .05), (f*9.2, .06, .012)])
def chord(p, d=3.6): x = t(d); return sum(np.sin(2*np.pi*hz(m+p)*x*(1+dt) + i)*(.9 if m < 55 else .55) for i, m in enumerate((38, 50, 57, 64, 66, 73)) for dt in (-.0012, .0012))*np.minimum(1, x/.05)*np.exp(-x/1.7)
SOUNDS = {k: v for k, v in globals().items() if callable(v) and k in "bell button key tick thud tap tok paper flap stamp lift peel pop ring slide wood strike flame latch hinge air glow mallet chord".split()}

def main(film, cues, out):
    film, plan = json.load(open(film)), json.load(open(cues)); start, n = {}, 0
    for c in film["cards"]: start[c["id"]] = (n, c.get("on", {})); n += round(c["beats"]*15)
    N = int(n/30*SR); dry = np.zeros((N + 4*SR, 2)); bed = np.zeros_like(dry); report = []
    def put(buf, x, sec, db, pan=0):
        i = int(round(sec*SR)); g = 10**(db/20); th = (pan+1)*np.pi/4
        buf[i:i+len(x)] += (x[:len(buf)-i, None] * g) * np.array([np.cos(th), np.sin(th)])[None]*1.414*.7071
    for q in plan["cues"]:
        at, on = start[q["card"]]; f = on[q["at"]] if isinstance(q["at"], str) else q["at"]; fr = at + f + q.get("off", 0)
        kw = {"d": q["d"]} if "d" in q else {}
        put(dry, tail(nz(SOUNDS[q["snd"]](q.get("p", 0), **kw))), fr/30, q.get("db", -12), q.get("pan", 0)); report.append((fr, q["snd"]))
    # the bed: a felt pulse and one soft low note per bar, silent wherever the film holds its breath
    b = plan.get("bed", {})
    mute = [((start[m["card"]][0]+m["from"])/30, (start[m["card"]][0]+m["to"])/30) for m in b.get("mute", [])]
    quiet = lambda s: any(x - 1e-6 <= s < y for x, y in mute)
    beats = n // 15
    for i in range(beats*2 if b.get("beat", bool(b)) else 0):
        s = i*.25
        if quiet(s): continue
        k = i % 8
        if k in (0, 5): put(bed, tail(nz(thud(0 if k == 0 else 7))), s, b.get("db", -17) - (0 if k == 0 else 5))
        if k in (2, 6): put(bed, tail(nz(tap(12))), s, b.get("db", -17) - 7, .25)
        if k % 2 == 1: put(bed, tail(nz(tick(-12 + 2*(k == 3)))), s, b.get("db", -17) - 17, -.3)
    for c in b.get("notes", []):
        at = start[c["card"]][0]/30 + c.get("off", 0)/30; d = c["d"]; x = t(d); v = sum((np.sin(2*np.pi*hz(m)*x) + .25*np.sin(4*np.pi*hz(m)*x) + .08*np.sin(6*np.pi*hz(m)*x)) for m in c["m"])
        put(bed, nz(v)*np.minimum(1, x/.12)*np.minimum(1, (d-x)/.25)*(.55+.45*np.exp(-x/.6)), at, c.get("db", -22))
    mixd = dry + bed
    ir = noise(int(.16*SR))*np.exp(-t(.16)/.032); ir = band(ir, 250, 5200); ir /= np.sqrt((ir**2).sum())   # a small dry room
    wet = np.stack([fftconvolve(mixd[:, k], np.roll(ir, k*37))[:len(mixd)] for k in (0, 1)], 1); y = (mixd + .10*wet)[:N]
    y[-int(.25*SR):] *= np.linspace(1, 0, int(.25*SR))[:, None]
    y = sosfilt(butter(2, 28/(SR/2), "high", output="sos"), y, axis=0); meter = pyloudnorm.Meter(SR); target = plan.get("lufs", -14)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    from scipy.signal import resample_poly
    peak = lambda z: np.abs(resample_poly(z, 4, 1, axis=0)).max()
    g = 10**((target - meter.integrated_loudness(y))/20)
    for _ in range(6):     # gain into a look-ahead limiter, until loudness and peak both hold
        z = y*g; lim = 10**(-1.6/20); a = np.abs(z).max(1); need = np.minimum(1, lim/np.maximum(a, 1e-9)); w = int(.004*SR)
        z = z*uniform_filter1d(minimum_filter1d(need, 2*w), w)[:, None]; L = meter.integrated_loudness(z); g *= 10**((target-L)/20)
    z *= min(1, 10**(-1.2/20)/peak(z))
    wavfile.write(out, SR, (z*32767).astype(np.int16))
    print(f"{n/30:.2f} s  {meter.integrated_loudness(z):.1f} LUFS  true peak {20*np.log10(peak(z)):.1f} dB  {len(report)} cues; limiter works on {100*np.mean(need < .98):.1f}% of samples")
if __name__ == "__main__": main(*sys.argv[1:4])
