#!/usr/bin/env python3
"""Cut the voice of reel 231 from recorded tracks. Whole sentences or clean phrases of one speaker.
Run from motion-graphics/ with numpy and soundfile. Writes vo.wav (one second = 30 frames) and words.json."""
import json, subprocess, numpy as np, soundfile as sf
from pathlib import Path
ID, FPS, END, TEMPO = "231-english-word-objects", 30, 840, 1.07
A, B = "123-english-swiss-grid", "222-english-lock-screen"
# id, source, in, out (seconds), first frame in the film
CLIPS = [
    ("advice", A, 0.00, 2.70, 3), ("shorter", A, 3.18, 3.86, 89), ("friendlier", A, 4.07, 4.92, 122),
    ("joke", A, 5.18, 6.06, 158), ("fine", A, 6.89, 7.60, 191), ("arrive", A, 8.01, 10.55, 218),
    ("posters", A, 11.11, 13.88, 299), ("from", A, 14.82, 16.08, 381), ("main", A, 16.60, 17.97, 425),
    ("quiet", A, 19.52, 20.50, 472), ("warm", A, 22.02, 23.90, 509), ("write", A, 26.39, 28.08, 574),
    ("brand", A, 30.48, 32.05, 637), ("start", B, 35.21, 37.94, 685), ("pay", B, 38.07, 39.67, 765)]
out, words, sr = np.zeros(int(END / FPS * 48000)), [], 48000
for name, src, a, b, at in CLIPS:
    d = Path("studio/public/vo") / src
    x, rate = sf.read(d / "vo.wav"); assert rate == sr
    x = x[int(a * sr):int(b * sr)]
    sf.write("/tmp/clip.wav", x, sr, subtype="FLOAT")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/clip.wav", "-af", f"rubberband=tempo={TEMPO}:formant=preserved", "-c:a", "pcm_f32le", "/tmp/clip2.wav"], check=True)
    x, _ = sf.read("/tmp/clip2.wav")
    n = int(sr * .005); x[:n] *= np.linspace(0, 1, n); m = int(sr * .03); x[-m:] *= np.linspace(1, 0, m)
    i = int(at / FPS * sr); out[i:i + len(x)] += x
    for w in json.loads((d / "words.json").read_text()):
        if a - .05 <= w["start"] and w["end"] <= b + .8 and w["start"] < b:
            s, e = (w["start"] - a) / TEMPO, (min(w["end"], b) - a) / TEMPO
            words.append({"text": w["text"], "start": round(at / FPS + max(s, 0), 3), "end": round(at / FPS + e, 3), "line": name, "frame": round(at + max(s, 0) * FPS)})
    print(f"{name:11s} {at:4d} to {at + len(x) / sr * FPS:5.0f}", " ".join(f"{w['text']}@{w['frame']}" for w in words if w["line"] == name))
dst = Path("studio/public/vo") / ID; dst.mkdir(parents=True, exist_ok=True)
sf.write(dst / "vo.wav", out, sr, subtype="PCM_16")
(dst / "words.json").write_text(json.dumps(words, indent=1))
