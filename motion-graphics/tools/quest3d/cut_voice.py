"""Cut a voice track from whole phrases of a recorded one. cuts.json: source, tail, phrases [{from,to,gap,line}]."""
import json, sys, pathlib
import numpy as np, soundfile as sf
rid = sys.argv[1]; vo = pathlib.Path('studio/public/vo')
spec = json.load(open(f'reels/{rid}/cuts.json'))
x, sr = sf.read(vo / spec['source'] / 'vo.wav'); x = x if x.ndim == 1 else x.mean(1)
src = json.load(open(vo / spec['source'] / 'words.json'))
h = int(sr * .005); r = np.sqrt(np.convolve(x**2, np.ones(h * 2) / (h * 2), 'same'))
out = np.zeros(int(sr * 60)); t = spec['lead']; words = []; takes = []
for p in spec['phrases']:
    a, b = p['from'], p['to']; s = x[int(a * sr):int(b * sr)].copy(); f = int(.005 * sr)
    s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    i = int(t * sr); out[i:i + len(s)] += s
    for w in src:
        if a - .15 <= w['start'] < b - .03:
            # the recorded ends run into the pauses: find the voiced end
            e = min(w['end'], b); k = r[int(w['start'] * sr):int(e * sr)]
            on = np.flatnonzero(k > .006); e = w['start'] + (on[-1] / sr if len(on) else .1)
            words.append(dict(text=w['text'], start=round(max(t, t + w['start'] - a), 3), end=round(t + e - a, 3), line=p['line']))
    takes.append(dict(line=p['line'], source=spec['source'], cut=[a, b], start=round(t, 3), length=round(b - a, 3), gap_after=p['gap']))
    t += b - a + p['gap']
n = int(round((t + spec['tail']) * 30)); out = out[:int(n / 30 * sr)]
d = vo / rid; d.mkdir(exist_ok=True)
sf.write(d / 'vo.wav', out, sr, subtype='PCM_16')
json.dump(words, open(d / 'words.json', 'w'), indent=1); json.dump(takes, open(d / 'takes.json', 'w'), indent=1)
print('frames', n, n / 30); [print(w['line'], w['text'], round(w['start'] * 30), round(w['end'] * 30)) for w in words]
