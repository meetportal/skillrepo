"""Sound, loudness and both copies, with the shared steps of tools/flap_finish.py. python finish.py <raw.mp4> <name>"""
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

raw, name = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2]
W = ROOT / "out/flap/164-hinglish-split-flap"
(HERE / "shots.json").write_text(json.dumps([{"id": f"{i}-{s['name']}", "from": s["f0"], "to": s["f1"], "what": s["name"]} for i, s in enumerate(plan.SHOTS)], indent=1))
print(subprocess.run([sys.executable, str(HERE / "sound.py")], capture_output=True, text=True).stdout)
print("mix", ff.loud(W / "mix.wav", W / "loud.wav"))
print("small mix", ff.loud(W / "mix.wav", W / "loud_small.wav", .66))
fin, small = ROOT / f"out/flap/final/{name}.mp4", ROOT / f"out/flap/drive/{name}.mp4"
for p in (fin, small):
    p.parent.mkdir(parents=True, exist_ok=True)
ff.two_pass(raw, W / "loud.wav", fin, 5600, "192k")
ff.two_pass(raw, W / "loud_small.wav", small, int(6.35 * 8000 / plan.DUR - 104), "96k")
for p in (fin, small):
    print(p, f"{p.stat().st_size / 1e6:.2f} MB", export.loudness(p))
    print(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames:format=duration", "-of", "compact", str(p)], capture_output=True, text=True).stdout)
