"""One picture of many stills or of a film: tools/sheet.py <folder of stills | film.mp4> <out.jpg> [--fps 6] [--from 0] [--to 7] [--w 216] [--cols 8]"""
import argparse, pathlib, subprocess
import numpy as np
from PIL import Image
p = argparse.ArgumentParser(); p.add_argument("src", type=pathlib.Path); p.add_argument("out", type=pathlib.Path)
p.add_argument("--fps", type=float, default=2); p.add_argument("--from", dest="a", type=float, default=0); p.add_argument("--to", type=float); p.add_argument("--w", type=int, default=216); p.add_argument("--cols", type=int, default=8)
a = p.parse_args(); h = a.w * 16 // 9 // 2 * 2
if a.src.is_dir():
    pics = [Image.open(f).convert("RGB").resize((a.w, h), Image.LANCZOS) for f in sorted([*a.src.glob("f*.jpg"), *a.src.glob("f*.png")])]
else:
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-ss", str(a.a), *(["-t", str(a.to - a.a)] if a.to else []), "-i", str(a.src), "-vf", f"fps={a.fps},scale={a.w}:{h}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], check=True, capture_output=True).stdout
    pics = [Image.fromarray(q) for q in np.frombuffer(raw, np.uint8).reshape(-1, h, a.w, 3)]
rows = -(-len(pics) // a.cols); sheet = Image.new("RGB", (a.cols * (a.w + 6), rows * (h + 6)), "#808080")
for i, q in enumerate(pics):
    sheet.paste(q, (i % a.cols * (a.w + 6) + 3, i // a.cols * (h + 6) + 3))
sheet.save(a.out, quality=88); print(a.out, len(pics), "pictures")
