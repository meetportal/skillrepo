"""Cuts the voice of film B from recorded Brian lines. Run from motion-graphics/."""
import json, numpy as np, soundfile as sf
ID = '221-english-gps-reroute'
C, G = '137-english-choose-path', '71-english-gps-reroute'
# source, line, pause before (s); optional end word count to keep whole sentences only
CUT = [(C, 1, .0, None), (C, 2, .45, None), (C, 3, .45, None), (C, 4, .45, None),
       (C, 6, .95, None), (C, 8, 1.8, 8), (C, 10, .5, None), (G, 12, .45, None), (G, 13, .22, None)]
out, words, takes, t, sr = [], [], [], 0.0, 48000
for n, (src, line, gap, keep) in enumerate(CUT):
    x, sr = sf.read(f'studio/public/vo/{src}/vo.wav')
    allw = json.load(open(f'studio/public/vo/{src}/words.json'))
    ws = [w for w in allw if w['line'] == line]
    nxt = [w for w in allw if w['start'] > ws[-1]['start']]
    if keep: nxt = ws[keep:] ; ws = ws[:keep]
    a = max(0, ws[0]['start'] - .06); b = min(ws[-1]['end'] + .2, nxt[0]['start'] - .02 if nxt else 1e9, len(x) / sr)
    s = x[int(a * sr):int(b * sr)].copy()
    env = np.convolve(np.abs(s), np.ones(480) / 480, 'same'); on = np.nonzero(env > .004)[0]
    br = np.nonzero(np.diff(on) > .3 * sr)[0]
    if len(br) and on[-1] - on[br[-1] + 1] < .12 * sr: on = on[:br[-1] + 1]  # a lone tick after the line
    i0, i1 = max(0, on[0] - int(.04 * sr)), min(len(s), on[-1] + int(.12 * sr)); s = s[i0:i1]; a += i0 / sr
    f = int(.005 * sr); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    out.append(np.zeros(int(gap * sr))); t += int(gap * sr) / sr
    takes.append(dict(line=n, source=src, source_line=line, source_start=round(a, 3), start=round(t, 3), length=round(len(s) / sr, 3)))
    for w in ws:
        words.append(dict(text=w['text'], start=round(max(0, w['start'] - a + t), 3), end=round(min(w['end'] - a, len(s) / sr) + t, 3), line=n))
    out.append(s); t += len(s) / sr
d = f'studio/public/vo/{ID}'
sf.write(f'{d}/vo.wav', np.concatenate(out), sr, 'PCM_16')
json.dump(words, open(f'{d}/words.json', 'w'), indent=1); json.dump(takes, open(f'{d}/takes.json', 'w'), indent=1)
print('length', round(t, 2))
for i, w in enumerate(words): print(i, w['line'], w['text'], w['start'], w['end'])
