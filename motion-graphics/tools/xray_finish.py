"""Sound, loudness and the two copies of an x-ray film: a normal one (about 6 Mbps) and a small one (at most 6.6 MB)."""
import argparse
import json
import pathlib
import re
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import export  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent

COLOR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def run(cmd):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if p.returncode:
        raise SystemExit(p.stderr[-1500:])
    return p.stderr


def loud(src, dst, limit=0.74):
    """two pass, linear, to about -14 LUFS with the peaks held below `limit`, because AAC lifts them again (at 96k more than at 192k)"""
    m = export.measure(src)
    gain = -14.0 - float(m["input_i"])
    for _ in range(3):
        run(["ffmpeg", "-y", "-hide_banner", "-i", src, "-af", f"volume={gain:.2f}dB,aresample=192000,alimiter=limit={limit}:attack=2:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", dst])
        i, tp = export.loudness(dst)
        if abs(i + 14) < 0.25:
            break
        gain += -14 - i
    return i, tp


def two_pass(raw, wav, out, kbps, audio):
    log = out.parent / f".{out.stem}"
    v = ["-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p", "-b:v", f"{kbps}k", "-maxrate", f"{int(kbps * 2.2)}k", "-bufsize", f"{int(kbps * 4)}k", "-g", "90", *COLOR, "-passlogfile", log]
    run(["ffmpeg", "-y", "-v", "error", "-i", raw, *v, "-pass", "1", "-an", "-f", "null", "-"])
    run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-i", wav, "-map", "0:v", "-map", "1:a", *v, "-pass", "2", "-c:a", "aac", "-b:a", audio, "-ar", "48000", "-shortest", "-movflags", "+faststart", out])
    for f in out.parent.glob(f".{out.stem}*"):
        f.unlink()


def sheet(film, out, secs):
    """contact sheets at 3 frames per second, 30 pictures each, small enough to look at"""
    out.mkdir(parents=True, exist_ok=True)
    for f in out.glob("sheet*.jpg"):
        f.unlink()
    run(["ffmpeg", "-y", "-v", "error", "-i", film, "-vf", "fps=3:round=down,scale=216:384:flags=area,tile=10x3:padding=6:color=0x202020", "-q:v", "3", out / "sheet%d.jpg"])
    print("contact sheets", *sorted(str(p) for p in out.glob("sheet*.jpg")))


def main():
    ap = argparse.ArgumentParser(description="Finish an x-ray film")
    ap.add_argument("id")
    ap.add_argument("name")
    ap.add_argument("--drive-mb", type=float, default=6.25)
    a = ap.parse_args()
    base = ROOT / "out/xray" / a.id
    raw = base / "raw.mp4"
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(raw)], capture_output=True, text=True, check=True).stdout)
    print(run_py("xray_sound.py", a.id))
    print("mix", loud(base / "mix.wav", base / "loud.wav"))
    print("mix for the small copy", loud(base / "mix.wav", base / "loud_small.wav", 0.66))
    fin, small = ROOT / "out/xray/final", ROOT / "out/xray/drive"
    fin.mkdir(exist_ok=True, parents=True)
    small.mkdir(exist_ok=True, parents=True)
    two_pass(raw, base / "loud.wav", fin / f"{a.name}.mp4", 6000, "192k")
    two_pass(raw, base / "loud_small.wav", small / f"{a.name}.mp4", min(6000, int(a.drive_mb * 8000 / d - 104)), "96k")
    for p in (fin / f"{a.name}.mp4", small / f"{a.name}.mp4"):
        i, tp = export.loudness(p)
        pr = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames:format=duration,size", "-of", "json", str(p)], capture_output=True, text=True).stdout
        j = json.loads(pr)
        print(p, f'{int(j["format"]["size"]) / 1e6:.2f} MB', j["format"]["duration"], "s", [tuple(s.values()) for s in j["streams"]], f"{i} LUFS {tp} dBTP")
        if tp > -1.0 or abs(i + 14) > 0.7:
            print("  !! loudness out of range")
    sheet(fin / f"{a.name}.mp4", base / "sheet", d)
    sj = next((p for p in (ROOT / "reels" / a.id / "shots.json", base / "shots.json") if p.exists()), None)
    if not sj:                                           # no list of shots: judge the film as one
        sj = base / "shots.json"
        sj.write_text(json.dumps([{"id": "film", "from": 0, "to": round(d * 30) - 1, "what": "film"}]))
    q = subprocess.run([sys.executable, "tools/qa.py", str(fin / f"{a.name}.mp4"), "--shots", str(sj), "--out", str(base / "qa")], cwd=ROOT, capture_output=True, text=True)
    print(re.sub(r"\n+", "\n", q.stdout)[-2600:] or q.stderr[-800:])
    probe = base / f"film_{a.id}_.mp4"                                   # flashes.py wants an underscore in the name
    probe.unlink(missing_ok=True)
    probe.symlink_to((fin / f"{a.name}.mp4").resolve())
    print(subprocess.run([sys.executable, "tools/flashes.py", str(probe)], cwd=ROOT, capture_output=True, text=True).stdout)


def run_py(tool, *args):
    p = subprocess.run([sys.executable, f"tools/{tool}", *args], cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        raise SystemExit(p.stderr[-1500:])
    return p.stdout.strip()


if __name__ == "__main__":
    main()
