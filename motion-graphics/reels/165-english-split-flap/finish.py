"""Sound, loudness and the two copies: python finish.py <name>. Uses the shared encoder and meters of tools/flap_finish.py."""
import json
import pathlib
import subprocess
import sys

import hall
import story

sys.path.insert(0, str(hall.ROOT / "tools"))
import flap_finish as ff  # noqa: E402

name = sys.argv[1]
base = hall.OUT
subprocess.run([sys.executable, "sound.py"], check=True, cwd=pathlib.Path(__file__).parent)
print("mix", ff.loud(base / "mix.wav", base / "loud.wav"))
print("mix for the small copy", ff.loud(base / "mix.wav", base / "loud_small.wav", 0.66))
raw = base / "full/raw.mkv"
todo = [(hall.ROOT / "out/flap/final" / f"{name}.mp4", "loud.wav", 6000, "192k"), (hall.ROOT / "out/flap/drive" / f"{name}.mp4", "loud_small.wav", int(6.4 * 8000 / story.END - 104), "96k")]
for p, wav, rate, audio in todo:
    p.parent.mkdir(parents=True, exist_ok=True)
    ff.two_pass(raw, base / wav, p, rate, audio)
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames:format=duration,size", "-of", "json", str(p)], capture_output=True, text=True).stdout)
    print(p, f'{int(j["format"]["size"]) / 1e6:.2f} MB', j["format"]["duration"], "s", [tuple(s.values()) for s in j["streams"]], "LUFS, true peak", ff.export.loudness(p))
(base / "shots.json").write_text(json.dumps([{"id": s["name"], "what": s["name"], "from": s["f0"], "to": s["f1"]} for s in story.shots()]))
