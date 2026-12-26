"""Cuts the voice of this film from the recorded track of reel 139 (same speaker, whole phrases only).
Run from motion-graphics/: python reels/207-hinglish-marker-board/cut_voice.py"""
import json, pathlib, subprocess, tempfile
import numpy as np, soundfile as sf
ID = "207-hinglish-marker-board"; SRC = "139-hinglish-isometric-city"
VO = pathlib.Path("studio/public/vo"); TEMPO = 1.05
START = {9: 35.90}  # the word times of the source are late here; measured on the wave
# first word, last word (index in the source words.json), pause after in seconds
P = [("Yeh hai aapka shehar.", 0, .16), ("Aur yeh, aapka ek hi post office.", 0, .30), ("Phir aapne cold email shuru kiya.", 2, .16),
     ("Poori list, ek hi din mein.", 3, .26), ("Jam.", 4, .30), ("Spam filter ne poora post office band kar diya.", 5, .36),
     ("Toh shehar mein naye chhote post office bane.", 7, .26), ("Har ek ka apna sending domain.", 8, .12), ("Roz thodi gaadiyan.", 8, .28),
     ("reply aa gaya!", 10, .26), ("Yeh shehar Mailinfra basata hai.", 11, .2), ("Free mein start karo.", 12, .10), ("Paise tab, jab kaam kare.", 12, .0)]
x, sr = sf.read(VO / SRC / "vo.wav"); W = json.load(open(VO / SRC / "words.json"))
h = 240; env = 20 * np.log10(np.sqrt(np.convolve(x ** 2, np.ones(h) / h, "same")) + 1e-6)
out, words, takes, t = [], [], [], 0.0
for n, (text, line, gap) in enumerate(P):
    toks = text.split(); idx = [i for i, w in enumerate(W) if w["line"] == line]
    k = next(i for i in idx if [W[i + j]["text"] for j in range(len(toks))] == toks)
    a, b = W[k]["start"], W[k + len(toks) - 1]["end"]
    prev = W[k - 1]["end"] if k else 0; nxt = W[k + len(toks)]["start"] if k + len(toks) < len(W) else len(x) / sr
    # the quietest point just outside the phrase
    def quiet(lo, hi):
        i, j = int(max(lo, 0) * sr), int(min(hi, len(x) / sr) * sr); return (i + int(np.argmin(env[i:j]))) / sr if j > i + 10 else max(lo, 0)
    a2 = quiet(max(prev - .02, a - .12), a + .02); b2 = quiet(b - .12, min(nxt + .02, b + .12))
    if n in START: a2 = START[n]
    seg = x[int(a2 * sr):int(b2 * sr)].copy(); f = int(.005 * sr); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    for j in range(len(toks)):
        w = W[k + j]; words.append(dict(text=w["text"], start=round((t + max(w["start"] - a2, 0)) / TEMPO, 3), end=round((t + min(w["end"], b2) - a2) / TEMPO, 3), line=n))
    takes.append(dict(line=n, source=SRC, source_start=round(a2, 3), start=round(t / TEMPO, 3), length=round(len(seg) / sr / TEMPO, 3), gap_after=gap))
    out += [seg, np.zeros(int(gap * sr))]; t += len(seg) / sr + gap
    print(f"{n} {text} src {a2:.2f}-{b2:.2f} edges {env[int(a2*sr)+50]:.0f} {env[min(int(b2*sr)-50,len(env)-1)]:.0f} dB  at {takes[-1]['start']}")
tmp = tempfile.mktemp(suffix=".wav"); sf.write(tmp, np.concatenate(out), sr, subtype="PCM_24"); d = VO / ID
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-af", f"rubberband=tempo={TEMPO}:formant=preserved:pitchq=quality", "-ar", "48000", "-c:a", "pcm_s16le", str(d / "vo.wav")], check=True)
json.dump(words, open(d / "words.json", "w"), indent=1, ensure_ascii=False); json.dump(takes, open(d / "takes.json", "w"), indent=1)
print("length", sf.info(d / "vo.wav").duration)
