"""Sound, loudness and the two copies of a chat-story: a normal one (about 6 Mbps) and a small one for Drive (at most 6.5 MB).
Needs out/chat/<id>/raw.mp4. Writes out/chat/final/<name>.mp4 and out/chat/drive/<name>.mp4, then measures both and runs the picture checks.
Try it: python tools/chat_finish.py <id> <name>"""
import argparse
import json
import pathlib
import re
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import chat_core as cc  # noqa: E402
import export  # noqa: E402

COLOR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]
SMALL_MB = 6.5


def run(cmd, need=True):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, cwd=cc.ROOT)
    if p.returncode and need:
        raise SystemExit(p.stderr[-1500:])
    return p


def loud(src, dst, limit):
    """to -14 LUFS with one straight gain; peaks are held below `limit`, because AAC lifts them again (at 96k more than at 192k)"""
    gain = -14.0 - float(export.measure(src)["input_i"])
    for _ in range(5):
        run(["ffmpeg", "-y", "-hide_banner", "-i", src, "-af", f"volume={gain:.2f}dB,aresample=192000,alimiter=limit={limit}:attack=2:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", dst])
        i, tp = export.loudness(dst)
        if abs(i + 14) < 0.2:
            break
        gain += -14 - i
    return i, tp


def two_pass(raw, wav, out, kbps, audio):
    log = out.parent / f".{out.stem}"
    v = ["-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p", "-b:v", f"{kbps}k", "-maxrate", f"{int(kbps * 2.2)}k", "-bufsize", f"{int(kbps * 4)}k", "-g", "90", *COLOR, "-passlogfile", log]
    run(["ffmpeg", "-y", "-v", "error", "-i", raw, *v, "-pass", "1", "-an", "-f", "null", "-"])
    run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-i", wav, "-map", "0:v", "-map", "1:a", *v, "-pass", "2", "-c:a", "aac", "-b:a", audio, "-ar", "48000", "-shortest", "-movflags", "+faststart", out])
    for f in out.parent.glob(f"{log.name}*.log*"):
        f.unlink()


def probe(p):
    return json.loads(run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames,bit_rate:format=duration,size", "-of", "json", p]).stdout)


def copy(raw, mix, out, kbps, audio, limit):
    """one finished copy; if AAC pushed a peak over -1 dB the sound is made again with more room"""
    wav = mix.with_name(f"loud_{audio}.wav")
    for _ in range(3):
        loud(mix, wav, limit)
        if out.exists():             # the picture is done, only the sound changes
            tmp = out.with_name(f".{out.stem}.tmp.mp4")
            run(["ffmpeg", "-y", "-v", "error", "-i", out, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", audio, "-ar", "48000", "-shortest", "-movflags", "+faststart", tmp])
            tmp.replace(out)
        else:
            two_pass(raw, wav, out, kbps, audio)
        i, tp = export.loudness(out)
        if tp <= -1.0:
            break
        limit *= 0.93
    return i, tp


def main():
    ap = argparse.ArgumentParser(description="Finish a chat-story film")
    ap.add_argument("id")
    ap.add_argument("name")
    ap.add_argument("--kbps", type=int, default=6000)
    ap.add_argument("--drive-mb", type=float, default=6.35, help="aim of the small copy")
    ap.add_argument("--keep-sound", action="store_true", help="use the mix.wav that is there")
    a = ap.parse_args()
    s = cc.load(a.id)
    base = cc.OUT / a.id
    raw = base / "raw.mp4"
    if not raw.exists():
        raise SystemExit(f"no picture yet: {raw}")
    d = float(probe(raw)["format"]["duration"])
    if abs(d - s["duration"]) > 0.1:
        print(f"!! raw.mp4 is {d:.2f} s, the film file says {s['duration']}")
    if not a.keep_sound:
        print(run([sys.executable, "tools/chat_sound.py", a.id]).stdout.strip())
    small_k = min(a.kbps, int(a.drive_mb * 8000 / d - 104))
    for folder, kbps, audio, limit in (("final", a.kbps, "192k", 0.74), ("drive", small_k, "96k", 0.68)):
        out = cc.OUT / folder / f"{a.name}.mp4"
        out.parent.mkdir(parents=True, exist_ok=True)
        for _ in range(3):
            out.unlink(missing_ok=True)
            i, tp = copy(raw, base / "mix.wav", out, kbps, audio, limit)
            mb = out.stat().st_size / 1e6
            if folder == "final" or mb <= SMALL_MB:
                break
            kbps = int(kbps * SMALL_MB / mb * 0.96)
        j = probe(out)
        print(out, f"{mb:.2f} MB", j["format"]["duration"], "s", [" ".join(f"{k}={v}" for k, v in q.items()) for q in j["streams"]], f"{i} LUFS {tp} dBTP")
        if tp > -1.0 or abs(i + 14) > 0.7:
            print("!! loudness out of range")
        if folder == "drive" and mb > SMALL_MB:
            print("!! the small copy is too big")
    shots = base / "shots.json"
    shots.write_text(json.dumps([{"id": str(q.get("id", f"{q['i']:02d}_{q['view']}")), "from": q["f0"], "to": q["f1"], "what": q.get("what", q["view"])} for q in s["shots"]]))
    fin = cc.OUT / "final" / f"{a.name}.mp4"
    q = run([sys.executable, "tools/qa.py", fin, "--shots", shots, "--out", base / "qa"], False)
    print(re.sub(r"\n+", "\n", q.stdout)[-2600:] or q.stderr[-800:])
    link = base / "flash_check_.mp4"     # flashes.py takes the film's name from between two underscores
    link.unlink(missing_ok=True)
    link.symlink_to(fin)
    q = run([sys.executable, "tools/flashes.py", link], False)
    link.unlink()
    print(q.stdout.strip() or q.stderr[-800:])


if __name__ == "__main__":
    main()
