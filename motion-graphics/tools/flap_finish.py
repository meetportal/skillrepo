"""Sound, loudness and the two copies of a split-flap film: a normal one (about 6 Mbps) and a small one (at most 6.6 MB)."""
import argparse
import json
import pathlib
import re
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import flap_core as fc  # noqa: E402
import export  # noqa: E402

COLOR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def run(cmd):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if p.returncode:
        raise SystemExit(p.stderr[-1500:])
    return p.stderr


def loud(src, dst):
    """two pass, linear, to about -14 LUFS with the peaks held at about -2.5, because AAC at 96k lifts them again"""
    m = export.measure(src)
    gain = -14.0 - float(m["input_i"])
    for _ in range(3):
        run(["ffmpeg", "-y", "-hide_banner", "-i", src, "-af", f"volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.74:attack=2:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", dst])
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


def hold_peak(out, wav, audio):
    """AAC can lift a peak by two decibels: when a finished copy is over -1.1, limit lower and swap only its sound"""
    lim = 0.74
    for _ in range(5):
        i, tp = export.loudness(out)
        if tp <= -1.1:
            break
        lim *= 10 ** (-(tp + 1.35) / 20)
        t, f = out.with_suffix(".limited.wav"), out.with_suffix(".swap.mp4")
        run(["ffmpeg", "-y", "-v", "error", "-i", wav, "-af", f"aresample=192000,alimiter=limit={lim:.4f}:attack=2:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", t])
        run(["ffmpeg", "-y", "-v", "error", "-i", out, "-i", t, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", audio, "-ar", "48000", "-shortest", "-movflags", "+faststart", f])
        f.replace(out)
        t.unlink()


def main():
    ap = argparse.ArgumentParser(description="Finish a split-flap film")
    ap.add_argument("id")
    ap.add_argument("name")
    ap.add_argument("--peaks", action="store_true", help="only check and repair the peaks of the two finished copies")
    ap.add_argument("--drive-mb", type=float, default=6.4)
    a = ap.parse_args()
    spec = fc.load_spec(a.id)
    base = fc.ROOT / "out/flap" / a.id
    if not a.peaks:
        print(run_py("flap_sound.py", a.id))
        print("mix", loud(base / "mix.wav", base / "loud.wav"))
    fin, small = fc.ROOT / "out/flap/final", fc.ROOT / "out/flap/drive"
    fin.mkdir(exist_ok=True, parents=True)
    small.mkdir(exist_ok=True, parents=True)
    d = float(spec["duration"])
    if not a.peaks:
        two_pass(base / "raw.mp4", base / "loud.wav", fin / f"{a.name}.mp4", 6000, "192k")
        two_pass(base / "raw.mp4", base / "loud.wav", small / f"{a.name}.mp4", min(6000, int(a.drive_mb * 8000 / d - 104)), "96k")
    hold_peak(fin / f"{a.name}.mp4", base / "loud.wav", "192k")
    hold_peak(small / f"{a.name}.mp4", base / "loud.wav", "96k")
    for p in (fin / f"{a.name}.mp4", small / f"{a.name}.mp4"):
        i, tp = export.loudness(p)
        pr = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames:format=duration,size", "-of", "json", str(p)], capture_output=True, text=True).stdout
        j = json.loads(pr)
        print(p, f'{int(j["format"]["size"]) / 1e6:.2f} MB', j["format"]["duration"], "s", [tuple(s.values()) for s in j["streams"]], f"{i} LUFS {tp} dBTP")
        if tp > -1.0 or abs(i + 14) > 0.7:
            print("  !! loudness out of range")
    q = subprocess.run([sys.executable, "tools/qa.py", str(fin / f"{a.name}.mp4"), "--shots", f"reels/{a.id}/shots.json", "--out", str(base / "qa")], cwd=fc.ROOT, capture_output=True, text=True)
    print(re.sub(r"\n+", "\n", q.stdout)[-2600:] or q.stderr[-800:])
    print(subprocess.run([sys.executable, "tools/flashes.py", str(fin / f"{a.name}.mp4")], cwd=fc.ROOT, capture_output=True, text=True).stdout)


def run_py(tool, *args):
    p = subprocess.run([sys.executable, f"tools/{tool}", *args], cwd=fc.ROOT, capture_output=True, text=True)
    if p.returncode:
        raise SystemExit(p.stderr[-1500:])
    return p.stdout.strip()


if __name__ == "__main__":
    main()
