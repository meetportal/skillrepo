"""Cuts the recorded voice of reel 73 to this film. Whole sentences, real recorded words only.
Segments are (source start, source end, silence after); every cut sits inside a measured pause."""
import json, os, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); VO = os.path.join(H, '../../studio/public/vo')
SRC = os.path.join(VO, '73-hinglish-warmup-calendar'); OUT = os.path.join(VO, '181-hinglish-tower-stack')
x, sr = sf.read(os.path.join(SRC, 'vo.wav'))
W = json.load(open(os.path.join(SRC, 'words.json')))
SEG = [  # source line, start, end, silence after
 (0,  0.000,  1.36, 0.00),   # Gym ke pehle din...
 (0,  1.500,  3.24, 0.24),   # sabse bhaari weight uthaoge?
 (1,  3.690,  4.32, 0.28),   # Nahi na.
 (2,  4.795,  6.12, 0.00),   # Toh naye inbox se,
 (2,  6.260,  7.14, 0.00),   # pehle hi din,
 (2,  7.300,  8.82, 0.26),   # poori list ko email kyun?
 (3,  9.725, 10.95, 0.95),   # Seedha spam.
 (4, 11.615, 12.72, 0.00),   # Warm-up matlab,
 (4, 12.880, 13.80, 0.00),   # thoda aaj.
 (4, 14.080, 15.50, 0.30),   # Thoda zyada kal.
 (6, 17.990, 20.24, 0.42),   # cold email ke domains alag rakho.
 (8, 23.435, 27.33, 0.42),   # Kuch hafte baad... wahi email. Seedha inbox mein.
 (9, 28.410, 30.92, 0.26),   # Mailinfra yeh warm-up khud chalata hai.
 (10, 31.390, 32.38, 0.00),  # Free mein start karo.
 (10, 32.680, 34.95, 1.10),  # Paise tab, jab kaam kare.
]
def quiet_ends():
    h = int(sr*.01); d = np.array([20*np.log10(np.sqrt((x[i:i+h]**2).mean()+1e-12)) for i in range(0, len(x)-h, h)])
    q = d < -42; r = []; i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j] == q[i]: j += 1
        if q[i] and j-i >= 6: r.append((i/100, j/100))
        i = j
    return r
Q = quiet_ends()
out, words, takes, t, ln, last = [], [], [], 0.0, -1, None
for (line, a, b, gap) in SEG:
    s = x[int(a*sr):int(b*sr)].copy(); n = int(.008*sr); s[:n] *= np.linspace(0, 1, n); m = int(.03*sr); s[-m:] *= np.linspace(1, 0, m)
    if line != last:
        ln += 1; last = line
        takes.append(dict(line=ln, source='73-hinglish-warmup-calendar', source_line=line, start=round(t, 3), length=0, gap_after=0))
    for k in [k for k, w in enumerate(W) if w['line'] == line and a-.08 <= w['start'] < b-.05]:
        st, en = W[k]['start'], W[k]['end']
        for (qa, qb) in Q:                       # a word starts where the pause really ends, and ends where the next begins
            if qb-qa >= .2 and qa-.02 <= st <= qb+.02 or 0 < st-qb < .2 and qb-qa >= .4 and not (k and qa <= W[k-1]['start'] < st): st = qb
            if qb-qa >= .2 and st+.05 < qa < en: en = qa
        words.append(dict(text=W[k]['text'], start=round(t+max(st, a)-a, 3), end=round(t+min(en, b)-a, 3), line=ln))
    out += [s, np.zeros(int(gap*sr))]
    t += len(s)/sr + int(gap*sr)/sr
    takes[-1]['length'] = round(t-int(gap*sr)/sr-takes[-1]['start'], 3); takes[-1]['gap_after'] = gap
for p, q in zip(words, words[1:]): p['end'] = min(p['end'], q['start'])
y = np.concatenate(out); os.makedirs(OUT, exist_ok=True)
sf.write(os.path.join(OUT, 'vo.wav'), y, sr, subtype='PCM_16')
json.dump(words, open(os.path.join(OUT, 'words.json'), 'w'), indent=1); json.dump(takes, open(os.path.join(OUT, 'takes.json'), 'w'), indent=1)
print(round(len(y)/sr, 3))
for i, w in enumerate(words): print(i, w['line'], w['text'], w['start'], w['end'])
