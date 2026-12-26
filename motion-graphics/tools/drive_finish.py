"""Join the frames, make the sound, set the loudness and write two copies of a drive film.
drive_finish.py <id> <name>            all of it
drive_finish.py <id> --animatic        small quick preview with sound from whatever frames or stills exist"""
import argparse
import json
import pathlib
import re
import subprocess
import sys

import cv2
import soundfile as sf

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import drive_core as dc  # noqa: E402
import drive_sound  # noqa: E402
import export  # noqa: E402

COLOR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def run(cmd):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if p.returncode:
        raise SystemExit(p.stderr[-1500:])
    return p.stderr


def sound(f, out):
    s = json.loads(json.dumps(f.spec.get("sound", {})))
    d = {"duration": f.duration, "vo_at": f.vo_at, "clear_db": s.get("clear_db", 8), "events": [], "beds": []}
    for e in s.get("events", []):
        e["t"] = round(f.time(e["t"]), 3)
        d["events"].append(e)
    for b in s.get("beds", []):
        for k in ("keys", "speed", "cut", "pan"):
            if k in b:
                b[k] = [[round(f.time(x[0]), 3), x[1]] for x in b[k]]
        d["beds"].append(b)
    (out.parent / "sound.json").write_text(json.dumps(d, indent=1))
    vo = dc.ROOT / "studio/public/vo" / f.id / "vo.wav"
    return drive_sound.render(d, vo if vo.exists() else None, f.words or None, out)


def loud(src, dst, limit=.74):
    m = export.measure(src)
    gain = -14.0 - float(m["input_i"])
    for _ in range(3):
        run(["ffmpeg", "-y", "-hide_banner", "-i", src, "-af", f"volume={gain:.2f}dB,aresample=192000,alimiter=limit={limit}:attack=2:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", dst])
        i, tp = export.loudness(dst)
        if abs(i + 14) < .25:
            break
        gain += -14 - i
    return i, tp


def two_pass(frames, wav, out, kbps, audio):
    log = out.parent / f".{out.stem}"
    src = ["-framerate", "30", "-i", frames / "%05d.jpg"]
    v = ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-b:v", f"{kbps}k", "-maxrate", f"{int(kbps * 2.2)}k", "-bufsize", f"{int(kbps * 4)}k", "-g", "90", *COLOR, "-passlogfile", log]
    run(["ffmpeg", "-y", "-v", "error", *src, *v, "-pass", "1", "-an", "-f", "null", "-"])
    run(["ffmpeg", "-y", "-v", "error", *src, "-i", wav, "-map", "0:v", "-map", "1:a", *v, "-pass", "2", "-c:a", "aac", "-b:a", audio, "-ar", "48000", "-shortest", "-movflags", "+faststart", out])
    for x in out.parent.glob(f".{out.stem}*"):
        x.unlink()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("name", nargs="?")
    ap.add_argument("--animatic", action="store_true")
    ap.add_argument("--drive-mb", type=float, default=6.3)
    a = ap.parse_args()
    f = dc.Film(a.id)
    base = dc.ROOT / "out/drive" / a.id
    base.mkdir(parents=True, exist_ok=True)
    n = round(f.duration * dc.FPS)
    rep = sound(f, base / "mix.wav")
    print(json.dumps(rep, indent=1, default=str)[:3000] if isinstance(rep, dict) else rep)
    if a.animatic:
        have = {int(p.stem): p for d in ("stills", "frames") for p in (base / d).glob("[0-9]*.jpg") if p.stem.isdigit()}
        ks = sorted(have)
        if not ks:
            raise SystemExit("no stills yet: tools/drive.sh still <id> 0,15,30 ...")
        w = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "540x960", "-r", "30", "-i", "-", "-i", str(base / "mix.wav"), "-c:v", "libx264", "-crf", "24", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", str(base / "animatic.mp4")], stdin=subprocess.PIPE)
        for i in range(n):
            s = f.shot_at(i)
            c = [k for k in ks if s["f0"] <= k < s["f1"]] or ks
            w.stdin.write(cv2.resize(cv2.imread(str(have[min(c, key=lambda k: abs(k - i))])), (540, 960), interpolation=cv2.INTER_AREA).tobytes())
        w.stdin.close()
        w.wait()
        print(base / "animatic.mp4")
        return
    miss = [i for i in range(n) if not (base / "frames" / f"{i:05d}.jpg").exists()]
    if miss:
        raise SystemExit(f"{len(miss)} frames missing, first {miss[:10]}")
    x, sr = sf.read(base / "mix.wav")
    print("loud", loud(base / "mix.wav", base / "loud.wav"), "small copy", loud(base / "mix.wav", base / "loud_small.wav", .66))
    fin, small = dc.ROOT / "out/drive/final", dc.ROOT / "out/drive/small"
    fin.mkdir(exist_ok=True)
    small.mkdir(exist_ok=True)
    two_pass(base / "frames", base / "loud.wav", fin / f"{a.name}.mp4", 6000, "192k")
    two_pass(base / "frames", base / "loud_small.wav", small / f"{a.name}.mp4", min(6000, int(a.drive_mb * 8000 / f.duration - 104)), "96k")
    shots = [{"name": s["name"], "from": s["f0"], "to": s["f1"], "start": s["f0"] / 30, "end": s["f1"] / 30} for s in f.shots]
    (f.dir / "shots.json").write_text(json.dumps({"cuts": [s["f0"] for s in f.shots[1:]], "shots": shots}, indent=1))
    for p in (fin / f"{a.name}.mp4", small / f"{a.name}.mp4"):
        i, tp = export.loudness(p)
        j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames:format=duration,size", "-of", "json", str(p)], capture_output=True, text=True).stdout)
        print(p, f'{int(j["format"]["size"]) / 1e6:.2f} MB', j["format"]["duration"], "s", [tuple(s.values()) for s in j["streams"]], f"{i} LUFS {tp} dBTP")
        if tp > -1.0 or abs(i + 14) > .7:
            print("  !! loudness out of range")
    q = subprocess.run([sys.executable, "tools/qa.py", str(fin / f"{a.name}.mp4"), "--out", str(base / "qa")], cwd=dc.ROOT, capture_output=True, text=True)
    print(re.sub(r"\n+", "\n", q.stdout)[-1800:] or q.stderr[-600:])
    print(subprocess.run([sys.executable, "tools/flashes.py", str(fin / f"{a.name}.mp4")], cwd=dc.ROOT, capture_output=True, text=True).stdout)


if __name__ == "__main__":
    main()
