"""Sound, loudness, master and small copy of a stitched film: python tools/stitch/finish.py <reel> <name> [--master-mb 98] [--small-mb 6.4] [--frames dir]"""
import argparse
import json
import pathlib
import re
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
import core  # noqa: E402
import export  # noqa: E402

COLOR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]
TO709 = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"


def run(cmd, **k):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, **k)
    if p.returncode:
        raise SystemExit(p.stderr[-1800:])
    return p


def loud(src, dst, limit):
    """to about -14 LUFS, peaks held below `limit` because AAC lifts them again"""
    gain = -14.0 - float(export.measure(src)["input_i"])
    for _ in range(4):
        run(["ffmpeg", "-y", "-hide_banner", "-i", src, "-af", f"volume={gain:.2f}dB,aresample=192000,alimiter=limit={limit}:attack=2:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", dst])
        i, tp = export.loudness(dst)
        if abs(i + 14) < .2:
            break
        gain += -14 - i
    return i, tp


def two_pass(frames, wav, out, kbps, audio, look, preset, seconds):
    log = out.parent / f".{out.stem}"
    src = ["-framerate", "30", "-start_number", "0", "-i", frames / "%05d.png"]
    v = ["-vf", f"{look}{TO709}", "-c:v", "libx264", "-preset", preset, "-profile:v", "high", "-b:v", f"{kbps}k", "-maxrate", f"{int(kbps * 1.7)}k", "-bufsize", f"{int(kbps * 2.5)}k", "-g", "60", *COLOR, "-passlogfile", log]
    run(["ffmpeg", "-y", "-v", "error", *src, *v, "-pass", "1", "-an", "-f", "null", "-"])
    run(["ffmpeg", "-y", "-v", "error", *src, "-i", wav, "-map", "0:v", "-map", "1:a", *v, "-pass", "2", "-c:a", "aac", "-b:a", audio, "-ar", "48000", "-t", f"{seconds}", "-movflags", "+faststart", out])
    for f in out.parent.glob(f".{out.stem}*"):
        f.unlink()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("name")
    ap.add_argument("--master-mb", type=float, default=97.5)
    ap.add_argument("--small-mb", type=float, default=6.35)
    ap.add_argument("--frames", type=pathlib.Path)
    ap.add_argument("--only", choices=["master", "small"])
    a = ap.parse_args()
    film = core.Film(a.id)
    frames = a.frames or film.out / "frames"
    gone = [f for f in range(film.frames) if not (frames / f"{f:05d}.png").exists()]
    if gone:
        raise SystemExit(f"{len(gone)} frames are missing, the first is {gone[0]}")
    print(run([sys.executable, HERE / "sound.py", a.id]).stdout)
    d = film.frames / core.FPS
    jobs = {
        "master": (core.ROOT / "out/stitch/final", a.master_mb, 320, .80, "slow", "unsharp=5:5:0.35:5:5:0,noise=c0s=4:c0f=t,"),       # a little sensor noise keeps smooth cloth from banding
        "small": (core.ROOT / "out/stitch/drive", a.small_mb, 96, .70, "slow", "unsharp=5:5:0.25:5:5:0,"),
    }
    for k, (folder, mb, akb, limit, preset, look) in jobs.items():
        if a.only and k != a.only:
            continue
        folder.mkdir(parents=True, exist_ok=True)
        wav, out = film.out / f"loud_{k}.wav", folder / f"{a.name}.mp4"
        loud(film.out / "mix.wav", wav, limit)
        kbps = int(mb * 8000 / d - akb - 12)
        two_pass(frames, wav, out, kbps, f"{akb}k", look, preset, d)
        i, tp = export.loudness(out)
        j = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,nb_frames,bit_rate:format=duration,size", "-of", "json", out]).stdout)
        size = int(j["format"]["size"])
        print(k, out, f"{size / 1e6:.2f} MB", j["format"]["duration"], "s", [tuple(s.values()) for s in j["streams"]], f"{i} LUFS {tp} dBTP")
        if tp > -1 or abs(i + 14) > .6 or (k == "master" and size >= 1e8) or (k == "small" and size > 6.6e6):
            print("  !! size or loudness out of range")
    shots = film.out / "shots.json"
    shots.write_text(json.dumps([{"id": f"{i}-{x['set']}", "from": x["f0"], "to": x["f1"], "what": x.get("what", "")} for i, x in enumerate(film.shots)]))
    out = (core.ROOT / "out/stitch/final") / f"{a.name}.mp4"
    if out.exists():
        q = subprocess.run([sys.executable, "tools/qa.py", str(out), "--shots", str(shots), "--out", str(film.out / "qa")], cwd=core.ROOT, capture_output=True, text=True)
        print(re.sub(r"\n+", "\n", q.stdout)[-2400:] or q.stderr[-800:])
        link = film.out / "film_check_.mp4"                            # flashes.py reads a name from between underscores
        link.unlink(missing_ok=True)
        link.symlink_to(out)
        print(subprocess.run([sys.executable, "tools/flashes.py", str(link)], cwd=core.ROOT, capture_output=True, text=True).stdout)


if __name__ == "__main__":
    main()
