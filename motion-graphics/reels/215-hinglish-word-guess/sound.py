"""Sound bed made from the events of film.py with the bodies of tools/word_sound.py, stone instead of brass. Writes out/b/mix.wav."""
import os, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../../tools'))
import word_sound as ws, film as F
SR = 48000; w = F.w; q = np.random.default_rng(6); E = []
def e(t, k, db, pan=0, p=1.): E.append((t, k, db, pan, p))
def stone(p=1, big=1): return ws.modes(.55*big, [(92*p, 1, .2*big), (231*p, .7, .12*big), (560*p, .5, .07), (1340*p, .35, .045), (2700*p, .16, .03)], 1.0, .02, (300, 6000))
def rumble(d): t = np.arange(int(d*SR))/SR; n = sosfilt(butter(2, (38, 260), 'band', fs=SR, output='sos'), q.standard_normal(len(t))); return n*np.minimum(1, t/.03)*np.exp(-2.6*t/d)
def wind(d): t = np.arange(int(d*SR))/SR; n = sosfilt(butter(2, (180, 900), 'band', fs=SR, output='sos'), q.standard_normal(len(t))); return n*np.sin(np.pi*t/d)**2
def flame(p=1): return ws.sweep(.22, (300*p, 2600*p), .25, .3)
def slide(d): t = np.arange(int(d*SR))/SR; n = sosfilt(butter(2, (250, 2400), 'band', fs=SR, output='sos'), q.standard_normal(len(t))); return n*(.55+.45*np.sin(2*np.pi*11*t)**2)*np.minimum(1, t/.05)
for n, a in F.LAND.items():
    if a: e(a, 'stone', -15, F.home(n)[0]/6, 1.35); e(a-.22, 'whoosh', -29, F.home(n)[0]/6)
for i, a in enumerate(F.RAM): e(a, 'stone', -12 if i < 4 else -17, (i-2)*.18, .78+.05*i); e(a-.2, 'whoosh', -24, (i-2)*.18, .8); e(a+.03, 'clack', -21, .2)
for x in np.arange(F.SHOT['strain'], F.BURST-.1, .19): e(x+q.uniform(0, .1), 'creak', -31+6*(x > F.SHOT['burst']), q.uniform(-.5, .5), q.uniform(.7, 1.3))
for i, a in enumerate(F.FLIPB): e(a, 'turn', -23, (i-2)*.18); e(a+.26, 'near' if i == 1 else 'no', -14 if i != 1 else -17, (i-2)*.18)
e(F.BURST-.02, 'boom', -12.5); e(F.BURST, 'rumble', -30); e(w(26)+.3, 'rumble', -14)
z = F._z['hits']; last = -1
for t, f in z:
    a = F.BURST+t/F.RATE
    if a-last > .035 and a < F.SHOT['rise']: e(a, 'stone' if f > 6000 else 'clack', (-36 if a < w(26)+.32 else -26)+min(7, np.log2(f/2500)*2), q.uniform(-.6, .6), q.uniform(.7, 1.4)); last = a
e(F.SHOT['slide'], 'slide', -23); a = w(31)+.02; e(a, 'stone', -8.5, 0, .7); e(a, 'no', -12); e(a+.26, 'stone', -18, .1, 1); e(a+.42, 'clack', -22, .1)
e(F.SHOT['rise']-.1, 'wind', -29)
e(F.SPLIT, 'stone', -14, 0, .9); e(F.SPLIT, 'grind', -23)
def yes(t, k): e(t-.3, 'turn', -23); e(t, 'yes', -20, 0, 2**(k/12)); e(t+.02, 'bolt', -21)
yes(F.LG+.24, 0); yes(F.RG+.28, 4); yes(F.YG+.32, 7)
for i, a in enumerate(F.FIRE): e(a, 'flame', -25, (i-6)*.09, .9+.02*i)
e(F.BAR, 'bolt', -12, .2, .7); e(F.BAR+.01, 'stone', -17, .2, 1.5); e(F.BAR+.13, 'clack', -24, .1); e(F.BAR+.25, 'clack', -27, 0)
e(F.E_AT, 'stone', -13, -.1, 1.1); e(F.P_AT, 'stone', -9, 0, .95); e(F.P_AT+.02, 'swell', -21)
for i, n in enumerate((0, 4, 7, 12, 16)): e(F.P_AT+.14+.07*i, 'yes', -21, (i-2)*.2, 2**(n/12))
for i in range(15): e(F.REV0+.35+i*.066+q.uniform(-.02, .02), 'clack' if i % 3 else 'stone', -25, q.uniform(-.5, .5), 1.2)
e(F.REV0, 'wind', -26); e(F.LINT+.0, 'sign', -21); e(F.LIN2, 'sign', -23, 0, 1.15)
for r, o in enumerate(F.OFF):
    for c in range(5 if r < 2 else 1): e(o+.035*c, 'turn', -28, (c-2)*.2)
    e(o+.3, 'stone', -17, 0, 1.2+.1*r)
e(F.OFF[2]+.32, 'yes', -23, 0, 1.0); e(F.OFF[2]+.42, 'yes', -24, .2, 1.5)
K = dict(stone=stone, boom=lambda p=1: stone(.42, 2.2), rumble=lambda p=1: rumble(2.4), wind=lambda p=1: wind(2.2), flame=flame, slide=lambda p=1: slide(1.0), grind=lambda p=1: slide(.5), whoosh=lambda p=1: ws.sweep(.3, (200*p, 1800*p), .8), creak=lambda p=1: ws.modes(.16, [(310*p, .5, .1), (472*p, .5, .08), (1210*p, .2, .04)], .5, .05, (300, 2500)))
n = int(F.DUR*SR); fx = np.zeros((n+3*SR, 2))
for t, k, db, pan, p in sorted(E):
    y = K[k](p) if k in K else ws.kind(k, p); y = y/np.abs(y).max()*10**(db/20); a = max(0, int(t*SR)); g = np.array([np.cos((pan+1)*np.pi/4), np.sin((pan+1)*np.pi/4)])*1.41
    if a < len(fx): fx[a:a+len(y)] += (y[:, None]*g)[:len(fx)-a]
t = np.arange(int(1.6*SR))/SR; ir = q.standard_normal((len(t), 2))*np.exp(-6.9*t/1.35)[:, None]; ir = sosfilt(butter(1, (220, 4200), 'band', fs=SR, output='sos'), ir, axis=0); ir[:int(.03*SR)] = 0; ir /= np.sqrt((ir**2).sum(0))
fx = fx+.36*np.stack([fftconvolve(fx[:, c], ir[:, c])[:len(fx)] for c in (0, 1)], 1)
air = sosfilt(butter(2, (90, 1400), 'band', fs=SR, output='sos'), q.standard_normal((len(fx), 2)), axis=0); air /= air.std(); tt = np.arange(len(fx))/SR; fx += air*(10**(-52/20)*(1+.4*np.sin(tt*.9)))[:, None]
# morning birds, far away, once the sun is back
for i in range(9):
    a = [13.6, 14.5, 15.7, 19.4, 20.6, 23.9, 25.2, 26.7, 28.2][i]; f0 = q.uniform(2600, 3900)
    for j in range(q.integers(2, 5)): d = .07; u = np.arange(int(d*SR))/SR; y = np.sin(2*np.pi*(f0*u+q.uniform(-1, 1)*4000*u*u))*np.sin(np.pi*u/d)**2*10**(-38/20); s = int((a+j*.11)*SR); pn = q.uniform(.2, .8); fx[s:s+len(y)] += (y[:, None]*[1-pn, pn])[:len(fx)-s]
fx = fx[:n]; vo = np.zeros(n); v, sr = sf.read(f'{HERE}/../../studio/public/vo/{os.path.basename(HERE)}/vo.wav'); assert sr == SR
v = sosfilt(butter(2, 75, 'high', fs=SR, output='sos'), v); v = v/np.sqrt((v[np.abs(v) > .02]**2).mean())*10**(-17/20); a = int(F.V0*SR); m = min(len(v), n-a); vo[a:a+m] = v[:m]
env = np.sqrt(np.maximum(0, sosfilt(butter(1, 9, fs=SR, output='sos'), vo**2))); fx *= (1-.66*np.clip(env/.06, 0, 1))[:, None]; lim = 10**(-8/20); fx = np.tanh(fx/lim)*lim; k = int(.1*SR); fx[-k:] *= np.linspace(1, 0, k)[:, None]
o = f'{HERE}/../../out/b'; sf.write(f'{o}/mix.wav', fx+vo[:, None], SR, subtype='PCM_24'); sf.write(f'{o}/fx.wav', fx, SR, subtype='PCM_24')
r = []
for x in F.WD:
    a, b = int((x['start']+F.V0)*SR), int((x['end']+F.V0)*SR); d = lambda s: 10*np.log10((s[a:b]**2).mean()+1e-12); r.append((round(d(vo)-d(fx.mean(1)), 1), x['text']))
r.sort(); print(len(E), 'sounds; voice over effects, worst words:', r[:8], 'middle', r[len(r)//2][0])
