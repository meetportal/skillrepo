"""Every sound comes from an event of film.py. Synthesised here, a few hits from studio/public/sfx. Voice on top, about -14 LUFS."""
import sys, pathlib, math, random, subprocess, json, re
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import film as F
R = pathlib.Path(__file__).resolve().parents[2]; SR = 48000; D = F.N / 30; n = int(D * SR); rng = np.random.default_rng(1); fx = np.zeros((n + SR * 4, 2))
def flt(x, kind, f, o=2): return sosfilt(butter(o, np.array(f) / (SR / 2), kind, output="sos"), x)
def noise(s): return rng.normal(0, 1, int(s * SR))
def add(x, t, db, pan=0., fade=.004):
    x = np.asarray(x, float).copy(); k = int(fade * SR); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); x = x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20); i = max(0, int(t * SR)); x = x[:len(fx) - i]; a = (pan + 1) * math.pi / 4; fx[i:i + len(x), 0] += x * math.cos(a) * 1.2; fx[i:i + len(x), 1] += x * math.sin(a) * 1.2
def env(s, a, d): t = np.arange(int(s * SR)) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def sfx(name, t, db, pan=0., semi=0, cut=None):
    x, sr = sf.read(R / f"studio/public/sfx/{name}.wav"); x = x.mean(1) if x.ndim > 1 else x
    if sr != SR: x = resample_poly(x, SR, sr)
    if semi: k = 2 ** (semi / 12); x = np.interp(np.arange(0, len(x), k), np.arange(len(x)), x)
    add(x[:int(cut * SR)] if cut else x, t, db, pan, .01)
def thud(t, db, f=62, s=.7): u = np.arange(int(s * SR)) / SR; add(np.sin(2 * np.pi * (f * u + f * .9 * .05 * (1 - np.exp(-u / .05)))) * np.exp(-u / (s * .28)) + .5 * flt(noise(s), "low", 420) * np.exp(-u / .06), t, db)
def metal(t, db, base=210, s=1.3, pan=0):
    u = np.arange(int(s * SR)) / SR; add(sum(np.sin(2 * np.pi * base * r * u + r) * np.exp(-u / (s * .34 / r ** .6)) / (1 + .3 * i) for i, r in enumerate((1, 1.52, 2.31, 3.07, 4.4, 5.83, 7.9))) + .4 * flt(noise(s), "high", 2500) * np.exp(-u / .03), t, db, pan)
def creak(t, s, db, f=240, pan=0):
    u = np.arange(int(s * SR)) / SR; rate = 26 + 34 * u / s + 6 * np.sin(u * 7); ph = np.cumsum(rate) / SR; pulse = (np.diff(np.floor(ph), prepend=0) > 0) * rng.uniform(.5, 1, len(u)); r = np.arange(int(.05 * SR)) / SR; ir = sum(np.sin(2 * np.pi * f * k * r) * np.exp(-r / .009) / k for k in (1, 2.3, 3.9)); add(fftconvolve(pulse, ir)[:len(u)] * np.sin(np.pi * u / s) ** .6, t, db, pan)
def paper(t, db, s=.12, pan=0, f=(1800, 9000)): add(flt(noise(s), "band", f) * env(s, .006, s * .32) * (1 + .7 * np.sin(np.arange(int(s * SR)) / SR * 2 * np.pi * rng.uniform(28, 60))), t, db, pan)
def wind(t0, t1, db, f0, f1, shape=2.):
    s = t1 - t0; x = noise(s); k = 24; out = np.zeros(len(x)); seg = len(x) // k + 1
    for i in range(k): f = f0 * (f1 / f0) ** (i / k); y = flt(x, "band", (f * .6, f * 1.7)); w = np.clip(1 - np.abs(np.arange(len(x)) / seg - i - .5), 0, 1); out += y * w
    add(out * np.linspace(.03, 1, len(x)) ** shape, t0, db, fade=.02)
def motor(t0, t1, zfun, db):
    u = np.arange(int((t1 - t0) * SR)) / SR; z = np.array([zfun(t0 + q) for q in np.arange(0, t1 - t0 + .05, .02)]); v = np.interp(u, np.arange(len(z) - 1) * .02, np.abs(np.diff(z)) / .02); f = 46 + 9 * v; p = 2 * np.pi * np.cumsum(f) / SR; add((np.sin(p) + .5 * np.sin(2.01 * p) + .3 * np.sin(5.03 * p) + .12 * flt(noise(t1 - t0), "band", (500, 1800))[:len(u)]) * np.clip(v / 4, .05, 1), t0, db, fade=.12)
def tone(t, f, db, s=1.6, pan=0): u = np.arange(int(s * SR)) / SR; add((np.sin(2 * np.pi * f * u) + .35 * np.sin(2 * np.pi * f * 2.76 * u) * np.exp(-u / .12) + .16 * np.sin(2 * np.pi * f * 5.4 * u) * np.exp(-u / .05)) * np.exp(-u / (s * .27)), t, db, pan)
def relay(t, db=-19, pan=0): sfx("15-click", t, db, pan, -4); add(np.sin(2 * np.pi * 100 * np.arange(int(.18 * SR)) / SR) * env(.18, .004, .05), t, db - 6, pan)
def slats(t, db=-19):
    for i in range(24): x = -.7 + 1.4 * i / 23; paper(t + i * .016 + .02, db - 5, .05, x, (900, 4200)); add(flt(noise(.03), "band", (1200, 5200)) * env(.03, .001, .006), t + .40 + i * .016, db + rng.uniform(-2, 1), x)
    thud(t + .80, db + 3, 95, .3)
def build():
    # the room: cellar hum at first, open air at the end
    u = np.arange(n) / SR; day = np.interp(u, [0, F.T_DIAL2 - .5, F.T_TOP, F.T_FALL, F.T_CRASH, F.T_WARM, F.T_ROOF, D], [.1, .15, .8, .8, 0, .15, 1, 1]); a = flt(noise(D)[:n], "low", 180); b = flt(noise(D)[:n], "band", (500, 3200)) * (1 + .5 * np.sin(u * 1.1) * np.sin(u * .37)); hush = np.interp(u, [0, F.T_CRASH - .02, F.T_CRASH, F.T_INV + 1.2, F.T_DARK, F.T_DARK + .5, D], [1, 1, .6, .25, .25, 1, 1])
    for c in (0, 1): fx[:n, c] += (a / a.std() * .010 * (1.2 - day) + np.roll(b, c * 700) / b.std() * .0052 * day) * hush
    creak(.05, 1.1, -21, 230, -.2); creak(1.5, 1.15, -17, 280, .2)
    for k in range(12): paper(-.42 + k * .21 + .12, -23, .22, (-.6, .6)[k % 2]) if -.3 + k * .21 > 0 else None
    sfx("12-snap", F.T_SNAP1 - .04, -10); wind(F.T_SNAP1, F.T_SNAP1 + .3, -20, 500, 2400); metal(F.T_SNAP1 + .3, -15, 420, .6)
    def slam(t, db, big):
        thud(t, db, 52 if big else 60, 1.1 if big else .8); metal(t + .005, db - 7, 150 if big else 190, 1.8 if big else 1.1); sfx("08-land", t, db - 6)
        for k in range(40 if big else 34): paper(t + .03 + rng.exponential(.22), db - 17 + rng.uniform(-4, 2), rng.uniform(.05, .16), rng.uniform(-.8, .8))
    slam(F.T_SPAM, -7.5, False); q = np.arange(int(1.0 * SR)) / SR; add(np.sign(np.sin(2 * np.pi * 100 * q)) * np.exp(-q / .4) * .5 + .3 * np.sin(2 * np.pi * 200 * q), F.T_SPAM + .1, -30)
    motor(F.T_RIDE, F.T_TOP + .1, F.ride_z, -20); last = None
    for f in range(F.SHOT["ride"][0], F.SHOT["almost"][1]):
        k = int((F.ride_z(f / 30) + .6) // 3)
        if last is not None and k != last: sfx("15-clunk", f / 30, -21, 0, -3 + k)
        last = k
    for k in range(9): add(flt(noise(.02), "band", (2500, 7000)) * env(.02, .001, .004), F.T_DIAL2 + .45 + k * .055, -29)
    tone(F.T_TOP, 1318, -19); thud(F.T_TOP, -17, 80, .4); creak(F.T_TOP + .35, .7, -20, 200)
    for k, d in enumerate((.10, .22, .33, .43, .52, .60)): sfx("12-snap", F.T_FRAY + d, -19 + k * .8, (-.3, .3)[k % 2], k * .8)
    creak(F.T_FRAY, .85, -17, 330); sfx("12-snap", F.T_FALL - .06, -13, 0, -4); wind(F.T_FALL, F.T_CRASH, -12, 260, 2600, 1.5); last = None
    for i in range(int((F.T_CRASH - F.T_FALL) * 200)):
        t = F.T_FALL + i / 200; k = int((F.fall_z(t) + 1) // 3)
        if last is not None and k != last: wind(t - .05, t + .05, -17, 300, 900, .6); metal(t, -24, 300 + 40 * k, .25)
        last = k
    slam(F.T_CRASH, -9, True); t1 = F.W(30) + .05
    for q, d in enumerate([0, -.45, -.25, .28, .5, .75]): sfx("06-sheet" if q else "07-slap", t1 + d - .02, -19 if q else -14, (-.1, -.5, .5, .4, -.5, .2)[q])
    for i in range(3): p = (i - 1) * .5; motor(F.T_DARK + .1 + i * .19, F.T_DARK + 1.0 + i * .19, lambda t, i=i: F.three_z(i, t), -27); thud(F.T_DARK + .93 + i * .19, -17, 120 + 25 * i, .25); tone(F.T_DARK + .95 + i * .19, (392, 494, 587)[i], -23, 1.2, p)
    relay(F.W(38) - .02, -15); motor(F.T_WARM, F.T_ROOF, F.warm_z, -27); done = set()
    for f in range(F.SHOT["warm"][0], F.SHOT["roof"][0] + 14):
        z = F.warm_z(f / 30) + 1.6
        for k in range(6):
            if k not in done and z > 3 * k + .7: done.add(k); (relay(f / 30, -18, -.4), tone(f / 30, 392 * 2 ** ((0, 2, 4, 7, 9, 12)[k] / 12), -22, 1.6, -.2)) if f > F.SHOT["warm"][0] else None
    for k in range(26): paper(F.T_ROOF + .45 + k * .045, -23, .14, rng.uniform(-.7, .7))
    for t1 in (F.W(48), F.W(58) + .2):      # the mail that leaves during the offer
        for k in range(26):
            if t1 + k * .115 < D - .5: paper(t1 + k * .115 + .05, -28, .13, -.3 + .04 * k)
    wind(F.T_REPLY - .25, F.T_REPLY + .08, -20, 500, 2600, 1.4); sfx("13-slap", F.T_REPLY + .05, -15); [tone(F.T_REPLY + .06 + i * .05, f, -18, 2.0, p) for i, (f, p) in enumerate(((784, -.3), (988, .3), (1175, 0)))]
    slats(F.W(47) - .16); slats(F.W(54) - .22); slats(F.W(58) - .34); [tone(t, f, -21, 2.2) for t, f in ((F.W(47) + .66, 587), (F.W(54) + .6, 659), (F.W(58) + .5, 784))]; tone(F.W(62, 1) - .1, 1175, -20, 2.2, .2)
def main(out):
    build(); vo, sr = sf.read(R / "studio/public/vo/211-hinglish-tier-list/vo.wav"); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]; vo = flt(vo, "high", 75); vo *= .5 / np.sqrt((vo[np.abs(vo) > .02] ** 2).mean()) * .36
    room = fx[:n].copy(); ir = rng.normal(0, 1, (int(.9 * SR), 2)) * np.exp(-np.arange(int(.9 * SR)) / (.2 * SR))[:, None]; wet = np.stack([fftconvolve(flt(room[:, c], "high", 180), ir[:, c])[:n] for c in (0, 1)], 1); room += wet / (np.sqrt((ir ** 2).sum(0))) * .22
    e = np.sqrt(np.maximum(1e-12, fftconvolve(vo ** 2, np.ones(int(.12 * SR)) / (.12 * SR), "same"))); duck = 1 - .62 * np.clip(e / .08, 0, 1); room *= duck[:, None]; mix = room + vo[:, None]
    fo = np.ones(n); fo[-int(.35 * SR):] = np.linspace(1, 0, int(.35 * SR)); mix *= fo[:, None]; tmp = pathlib.Path(out).with_suffix(".raw.wav"); sf.write(tmp, mix * .8, SR, subtype="FLOAT")
    # loudness: measured gain, then a soft limiter with four times oversampling
    lufs = lambda p: re.findall(r"I:\s+(-?[\d.]+) LUFS|Peak:\s+(-?[\d.]+) dBFS", subprocess.run(["ffmpeg", "-hide_banner", "-i", str(p), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr)
    g = 0.
    for _ in range(4):
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(tmp), "-af", f"volume={g}dB,aresample=192000,alimiter=limit=0.84:attack=2:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", str(out)], check=True); m = lufs(out); I = float([q[0] for q in m if q[0]][-1]); g += -14 - I
    pk = [q[1] for q in m if q[1]][-1]; on = e > .03; r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    print(f"LUFS {I} peak {pk} dBTP, length {n / SR:.3f}; voice over effects while it speaks {r(vo[on]) - r(room[on].mean(1)):.1f} dB"); W = F.WD; low = []
    for w in W: a, b = int(w["start"] * SR), int(w["end"] * SR); q = r(vo[a:b]) - r(room[a:b].mean(1)); low += [(w["text"], round(q, 1))] if q < 7 else []
    print("words under 7 dB clear:", low)
main(sys.argv[1])
