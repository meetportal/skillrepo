"""Sound, loudness and the two copies of a block tower film: a normal one (about 6 Mbps) and a small one (at most 6.6 MB)."""
import json
import os
import pathlib
import re
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import export  # noqa: E402
import tower_core as tc  # noqa: E402
import tower_sound  # noqa: E402

FINAL = tc.ROOT / "out/v4/final"
COLOR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]
THREADS = os.environ.get("FFMPEG_THREADS", "0")
MOST = 6_600_000        # bytes of the small copy
SQUEEZE = 8.0           # dB the limiter may take off the peaks; more would flatten the knocks


def run(cmd):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if p.returncode:
        raise SystemExit(p.stderr[-1500:])
    return p.stderr


def probe(f):
    p = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,profile,width,height,r_frame_rate,pix_fmt,nb_frames,duration,color_range,color_space,bit_rate:format=duration,size,bit_rate",
                        "-of", "json", str(f)], capture_output=True, text=True)
    if p.returncode:
        raise SystemExit(f"{f}: {p.stderr[-300:]}")
    j = json.loads(p.stdout)
    return next(s for s in j["streams"] if s["codec_type"] == "video"), next((s for s in j["streams"] if s["codec_type"] == "audio"), None), j["format"]


def loud(src, dst, rate, secs):
    """AAC of exactly `secs`, about -14 LUFS, true peak at most -1 dBTP measured on the coded file, since AAC lifts the peaks again -> note"""
    i0, tp0 = export.loudness(src)
    most = -1.5 + SQUEEZE - tp0
    gain, limit = min(-14 - i0, most), -1.6
    for _ in range(12):
        run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af", f"volume={gain:.2f}dB,aresample=192000,alimiter=limit={10 ** (limit / 20):.4f}:attack=2:release=60:level=false:latency=1,aresample=48000,apad,atrim=0:{secs:.5f}",
             "-c:a", "aac", "-b:a", rate, "-ar", "48000", dst])
        i, tp = export.loudness(dst)
        if tp > -1.0:
            limit -= 0.6 * (tp + 1.0) + 0.1
        elif abs(i + 14) > 0.3 and gain < most - 0.05:
            gain = min(most, gain - 14 - i)
        else:
            break
    return f"{i:.1f} LUFS, {tp:.1f} dBTP (mix was {i0:.1f} / {tp0:.1f}, gain {gain:+.1f} dB)" + (
        f"; held at that: louder would cost the knocks more than {SQUEEZE:.0f} dB of their peaks" if i < -14.7 else "")


def picture(raw, V, out, normal, small, secs, audio):
    """one look through the film, two copies from the same notes"""
    log = out / "x264"
    rgb = V["pix_fmt"].startswith(("rgb", "bgr", "gbr"))
    vf = ["-vf", "scale=out_color_matrix=bt709:out_range=tv"] if rgb else ["-vf", "scale=in_range=pc:out_range=tv"] if V.get("color_range") == "pc" else []

    def args(kbps):
        return [*vf, "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-r", "30", "-b:v", f"{kbps}k", "-maxrate", f"{kbps * 2}k", "-bufsize", f"{kbps * 4}k",
                "-g", "90", *COLOR, "-threads", THREADS, "-passlogfile", log]

    def second(kbps, wav, dst):
        run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-i", wav, "-map", "0:v:0", "-map", "1:a:0", *args(kbps), "-pass", "2", "-c:a", "copy", "-movflags", "+faststart", dst])
    run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-map", "0:v:0", *args(6000), "-pass", "1", "-an", "-f", "null", "-"])
    second(6000, audio[0], normal)
    kbps = min(6000, int(MOST * 0.975 * 8 / 1000 / secs - 100))
    for _ in range(4):
        second(kbps, audio[1], small)
        size = small.stat().st_size
        if size <= MOST:
            break
        kbps = int(kbps * MOST / size * 0.975)
    for f in out.glob("x264*"):
        f.unlink()


def finish(film, name, final=FINAL):
    raw = film.out / "raw.mp4"
    if not raw.exists():
        raise SystemExit(f"{raw} is missing: the frames are not put together yet")
    V, _, F = probe(raw)
    secs = float(V.get("duration") or F["duration"])
    if (V["width"], V["height"]) != (tc.W, tc.H) or V["r_frame_rate"] != "30/1":
        raise SystemExit(f"{raw} is {V['width']}x{V['height']} at {V['r_frame_rate']}, it must be {tc.W}x{tc.H} at 30")
    if abs(secs - film.duration) > 1.5 / tc.FPS:
        print(f"!! the picture is {secs:.2f} s long, the plan says {film.duration:.2f} s")
    final.mkdir(parents=True, exist_ok=True)
    normal, small = final / f"{name}.mp4", final / f"{name}_small.mp4"
    wav = tower_sound.build(film)
    a, b = film.out / "loud.m4a", film.out / "loud_small.m4a"
    print("sound, normal copy:", loud(wav, a, "192k", secs))
    print("sound, small copy: ", loud(wav, b, "96k", secs))
    picture(raw, V, film.out, normal, small, secs, (a, b))
    if film.words and film.vo.exists():
        normal.with_suffix(".srt").write_text(export.srt(film.words, film.vo_at, 4))
    for p in (normal, small):
        v, s, f = probe(p)
        i, tp = export.loudness(p)
        size = int(f["size"])
        wrong = [w for w, x in (("loudness", abs(i + 14) > 0.7), ("true peak", tp > -1.0), ("size", p == small and size > MOST), ("pixels", v["pix_fmt"] != "yuv420p"), ("bt709 tag", v.get("color_space") != "bt709")) if x]
        print(f"{p}: {size / 1e6:.2f} MB, {int(f['bit_rate']) / 1e6:.2f} Mbps, {float(f['duration']):.2f} s, {v['nb_frames']} frames, {v['width']}x{v['height']}, {v['r_frame_rate']} fps, {v['codec_name']} {v['profile']} {v['pix_fmt']}, "
              f"{s['codec_name']} {int(s['bit_rate']) // 1000}k, {i:.1f} LUFS, {tp:.1f} dBTP" + (f"  !! not right: {', '.join(wrong)}" if wrong else ""))
    judge(film, normal)
    return normal, small


def judge(film, video):
    shots = film.out / "shots.json"
    shots.write_text(json.dumps([{"id": f"{i:02d}-{s['view']}", "from": s["f0"], "to": s["f1"], "what": s["view"]} for i, s in enumerate(film.shots)]))
    link = film.out / f"flash_{video.name}"              # flashes.py wants a name with an underline in it
    link.unlink(missing_ok=True)
    link.symlink_to(video.resolve())
    for cmd in (["qa.py", video, "--shots", shots, "--out", film.out / "qa"], ["flashes.py", link]):
        p = subprocess.run([sys.executable, str(tc.ROOT / "tools" / cmd[0]), *map(str, cmd[1:])], cwd=tc.ROOT, capture_output=True, text=True)
        print(f"-- {cmd[0]}" + ("" if p.returncode == 0 else " did not work: " + p.stderr.strip()[-300:]))
        print(re.sub(r"\n+", "\n", p.stdout).strip()[-2600:])
    link.unlink()


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("python tools/tower_finish.py <id> <file name>")
    finish(tc.Film(sys.argv[1]), sys.argv[2].removesuffix(".mp4"))
