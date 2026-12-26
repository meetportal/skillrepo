"""Cuts the voice of this film out of reel 152 (same speaker, whole sentences, new pauses)."""
import json, os, subprocess, tempfile, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = '152-hinglish-jigsaw-puzzle'
VO = os.path.join(ROOT, 'studio/public/vo')
# (first second, last second, pause after)
CUTS = [
 (0.03, 1.15, .30), (1.58, 2.96, .34),              # Inbox ki picture. Bas puzzle poora karna hai.
 (3.62, 6.14, .30), (6.72, 7.55, .26), (7.94, 8.56, .36),  # Log pehla piece ... Main domain se, poori list.
 (9.31, 10.15, .34), (10.89, 12.51, .46),            # Fit nahi hua. Aur poora puzzle bikhar gaya.
 (13.31, 15.11, .56), (15.90, 16.57, .34),           # Invoice wala piece bhi spam mein. Sahi tareeka?
 (17.20, 17.86, .24), (18.49, 19.77, .36),           # Pehla piece: alag sending domains.
 (20.35, 20.86, .24), (21.50, 22.94, .36),           # Doosra: roz thoda warm-up.
 (23.56, 24.04, .22), (24.42, 25.30, .44),           # Teesra: daily limit.
 (29.42, 30.32, .40), (30.81, 31.37, .60),           # Aakhri piece... reply!
 (32.06, 34.05, .40), (34.58, 35.51, .36),           # Yeh puzzle Mailinfra jodta hai. Free mein start karo.
 (36.10, 36.77, .22), (37.09, 37.98, 0)]             # Paise tab, jab kaam kare.
x, sr = sf.read(f'{VO}/{SRC}/vo.wav'); W = json.load(open(f'{VO}/{SRC}/words.json'))
out, words, takes, t = [], [], [], 0.0
PRE, POST, F = .03, .07, int(.005 * sr)
TEMPO = 1.06   # a touch brisker, pitch kept


def brisk(s):
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', s, sr, subtype='FLOAT')
        subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{d}/a.wav', '-af', f'atempo={TEMPO}', '-c:a', 'pcm_f32le', f'{d}/b.wav'], check=True)
        return sf.read(f'{d}/b.wav')[0]


for a, b, gap in CUTS:
    s = x[max(0, int((a - PRE) * sr)):int((b + POST) * sr)].copy(); s = brisk(s)
    s[:F] *= np.linspace(0, 1, F); s[-F:] *= np.linspace(1, 0, F)
    lead = (a - max(0, a - PRE)) / TEMPO
    for w in W:
        if a - .15 <= w['start'] + .05 < b:
            words.append({**w, 'start': round(t + lead + max(0, w['start'] - a) / TEMPO, 3), 'end': round(t + lead + (min(b, w['end']) - a) / TEMPO, 3)})
    takes.append({'source': SRC, 'from': a, 'to': b, 'start': round(t + lead, 3)})
    g = np.zeros(int(max(0, gap - PRE - POST) * sr)); out += [s, g]; t += (len(s) + len(g)) / sr
d = f'{VO}/{os.path.basename(HERE)}'; os.makedirs(d, exist_ok=True)
y = np.concatenate(out); sf.write(f'{d}/vo.wav', y, sr, subtype='PCM_16')
json.dump(words, open(f'{d}/words.json', 'w'), indent=1, ensure_ascii=False)
json.dump(takes, open(f'{d}/takes.json', 'w'), indent=1)
print(round(t, 2)); [print(i, w['text'], w['start'], w['end']) for i, w in enumerate(words)]
