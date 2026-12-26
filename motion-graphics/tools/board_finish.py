"""Finish a marker-board film: sound, loudness, a normal copy (about 6 Mbps) and a small one (at most 6.4 MB), checks, contact sheet.
Reads out/board/<id>/raw.mp4, writes out/board/final/<name>.mp4 and out/board/drive/<name>.mp4, report in out/board/<id>/finish.txt."""
import argparse
import json
import pathlib
import re
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
import export  # noqa: E402

COLOR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def run(cmd):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, cwd=ROOT)
    if p.returncode:
        raise SystemExit((p.stderr or p.stdout)[-1500:])
    return p.stdout


def loud(src, dst, limit):
    """to about -14 LUFS with the peaks held below `limit`, because AAC lifts them again (at 96k more than at 192k)"""
    gain = -14.0 - float(export.measure(src)["input_i"])
    for _ in range(4):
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


def tame(src, wav, out, limit, audio):
    """AAC can throw one sharp hit over the limit: then only the sound is made again, held a little lower; the picture is copied"""
    for _ in range(5):
        if export.loudness(out)[1] <= -1.1:
            return
        limit *= 0.86
        loud(src, wav, limit)
        t = out.with_name(f".{out.stem}-t.mp4")
        run(["ffmpeg", "-y", "-v", "error", "-i", out, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", audio, "-ar", "48000", "-shortest", "-movflags", "+faststart", t])
        t.replace(out)


def main():
    ap = argparse.ArgumentParser(description="Finish a marker-board film")
    ap.add_argument("id")
    ap.add_argument("name")
    ap.add_argument("--sound", default="board_sound.py", help="another sound script in tools/, called with the id, writing mix.wav")
    ap.add_argument("--drive-mb", type=float, default=6.4)
    a = ap.parse_args()
    base = ROOT / "out/board" / a.id
    raw = base / "raw.mp4"
    if not raw.exists():
        raise SystemExit(f"{raw} is missing: render the film first")
    lines = []

    def say(*x):
        lines.append(" ".join(str(q) for q in x))
        print(lines[-1], flush=True)

    say("sound", run([sys.executable, f"tools/{a.sound}", a.id]).strip())
    say("mix", loud(base / "mix.wav", base / "loud.wav", 0.74), "small copy", loud(base / "mix.wav", base / "loud_small.wav", 0.66))
    fin, small = ROOT / "out/board/final", ROOT / "out/board/drive"
    fin.mkdir(exist_ok=True, parents=True)
    small.mkdir(exist_ok=True, parents=True)
    d = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", raw]))
    two_pass(raw, base / "loud.wav", fin / f"{a.name}.mp4", 6000, "192k")
    two_pass(raw, base / "loud_small.wav", small / f"{a.name}.mp4", min(6000, int(a.drive_mb * 8000 / d - 110)), "96k")
    tame(base / "mix.wav", base / "loud.wav", fin / f"{a.name}.mp4", 0.74, "192k")
    tame(base / "mix.wav", base / "loud_small.wav", small / f"{a.name}.mp4", 0.66, "96k")
    ok = 24 <= d < 30
    if not ok:
        say(f"!! length {d:.2f} s")
    for p, most in ((fin / f"{a.name}.mp4", 1e9), (small / f"{a.name}.mp4", 6.6e6)):
        i, tp = export.loudness(p)
        j = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames:format=duration,size", "-of", "json", p]))
        v = next(s for s in j["streams"] if "width" in s)
        size = int(j["format"]["size"])
        say(p.relative_to(ROOT), f"{size / 1e6:.2f} MB", j["format"]["duration"], "s", [tuple(s.values()) for s in j["streams"]], f"{i} LUFS {tp} dBTP")
        for bad, why in ((tp > -1.0 or abs(i + 14) > 0.7, "loudness out of range"), (size > most, "too big"), ((v["width"], v["height"], v["r_frame_rate"], v["pix_fmt"]) != (1080, 1920, "30/1", "yuv420p"), "wrong picture format"), (len(j["streams"]) < 2, "no sound")):
            if bad:
                ok = False
                say("  !!", why)
    film = fin / f"{a.name}.mp4"
    run(["ffmpeg", "-y", "-v", "error", "-i", film, "-vf", "fps=3,scale=216:-1:flags=area,tile=12x8:padding=6:margin=6", "-frames:v", "1", "-q:v", "3", base / "sheet.jpg"])
    say("contact sheet", (base / "sheet.jpg").relative_to(ROOT))
    shots = base / "shots.json"
    if not shots.exists():
        shots = ROOT / "reels" / a.id / "shots.json"
    jobs = [subprocess.Popen([sys.executable, "tools/flashes.py", str(film)], cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)]
    if shots.exists():
        jobs.append(subprocess.Popen([sys.executable, "tools/qa.py", str(film), "--shots", str(shots), "--out", str(base / "qa")], cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True))
    else:
        say("no shots.json, qa.py left out")
    for p in jobs:
        say(re.sub(r"\n+", "\n", p.communicate()[0])[-2600:])
    say("all measured limits kept" if ok else "!! see the marks above")
    (base / "finish.txt").write_text("\n".join(lines))


if __name__ == "__main__":
    main()
