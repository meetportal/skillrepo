"""Join the developed parts, add the sound, write both copies: finish.py <quality> <name>"""
import json
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path[:0] = [str(ROOT / "tools"), str(HERE)]
import export  # noqa: E402
import flap_finish as ff  # noqa: E402
import plan  # noqa: E402

q, name = sys.argv[1:3]
base = ROOT / "out/flap/166-hinglish-split-flap"
parts = sorted((base / f"parts_{q}").glob("*.mp4"), key=lambda p: int(p.stem))
(base / f"parts_{q}/list.txt").write_text("".join(f"file '{p}'\n" for p in parts))
raw = base / f"raw_{q}.mp4"
ff.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", base / f"parts_{q}/list.txt", "-c", "copy", raw])
print("mix", ff.loud(base / "mix.wav", base / "loud.wav"), ff.loud(base / "mix.wav", base / "loud_small.wav", 0.66))
d = plan.N / 30
for folder, wav, kbps, audio in (("final", "loud.wav", 5700, "192k"), ("drive", "loud_small.wav", int(6.4 * 8000 / d - 104), "96k")):
    o = ROOT / "out/flap" / folder
    o.mkdir(parents=True, exist_ok=True)
    p = o / f"{name}.mp4"
    ff.two_pass(raw, base / wav, p, kbps, audio)
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames,bit_rate:format=duration,size", "-of", "json", str(p)], capture_output=True, text=True).stdout)
    print(p, f'{int(j["format"]["size"]) / 1e6:.2f} MB', j["format"]["duration"], [tuple(s.values()) for s in j["streams"]], export.loudness(p))
