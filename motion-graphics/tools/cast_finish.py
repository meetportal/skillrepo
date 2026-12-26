"""From frames and mix to the two files that are handed over, and everything needed to judge them.

    python tools/cast_finish.py <reel id> <NAME> --frames <folder of 000000.png/.jpg ... | raw.mp4> [--mix wav] [--shots shots.json] [--threads 1]
    python tools/cast_finish.py <reel id> <NAME> --check          only look again at files already made

Writes to out/cast/<id>/final/:
    NAME.mp4         1080x1920, 30 fps, x264 two passes about 6 Mbps, AAC 192k
    NAME_drive.mp4   same picture size, at most 6.6 MB, AAC 96k
    sheet_01.jpg ... three frames a second, 270 px wide, frame time under each
    qa/, report.txt  tools/qa.py, tools/flashes.py, brightness jumps, ffprobe, loudness
Sound: out/cast/<id>/mix.wav from tools/cast_sound.py unless --mix. Shots for qa.py: [{"id", "from", "to", "what"}] in frames; without
them hard cuts are found in the picture. One core unless --threads says more: about 10 minutes for 28 s of film on one core, checks included."""
import argparse
import json
import pathlib
import subprocess
import sys

import cv2
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from cast_sound import ROOT, loudness  # noqa: E402

W, H, FPS = 1080, 1920, 30
MOST = 6_600_000           # bytes of the drive copy
KBPS = 6000
TAGS = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]
lines = []


def say(*a):
    s = " ".join(map(str, a))
    print(s, flush=True)
    lines.append(s)


def run(cmd):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if p.returncode:
        raise SystemExit(f"{' '.join(map(str, cmd[:12]))} ...\n{p.stderr[-1500:]}")
    return p.stdout


def probe(f):
    j = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,profile,width,height,r_frame_rate,pix_fmt,nb_frames,duration,color_range,color_space,color_primaries,color_transfer,bit_rate,sample_rate,channels:format=duration,size,bit_rate", "-of", "json", f]))
    return next((s for s in j["streams"] if s["codec_type"] == "video"), None), next((s for s in j["streams"] if s["codec_type"] == "audio"), None), j["format"]


def source(path):
    """-> (ffmpeg input arguments, filter, seconds). Refuses gaps, wrong sizes and wrong speeds"""
    if path.is_dir():
        files = sorted(p for p in path.iterdir() if p.suffix.lower() in (".png", ".jpg", ".jpeg") and p.stem.isdigit())
        if not files:
            raise SystemExit(f"{path}: no 000000.png or .jpg in there")
        if len({(p.suffix, len(p.stem)) for p in files}) > 1:
            raise SystemExit(f"{path}: mixed kinds of names or files")
        num = [int(p.stem) for p in files]
        gone = sorted(set(range(num[0], num[-1] + 1)) - set(num))
        if gone:
            raise SystemExit(f"{path}: {len(gone)} frame(s) missing: {gone[:12]}")
        odd = [p.name for p in files if p.stat().st_size < 1000]
        if odd:
            raise SystemExit(f"{path}: empty or broken: {odd[:12]}")
        im = cv2.imread(str(files[0]))
        size, secs = (im.shape[1], im.shape[0]), len(files) / FPS
        args = ["-framerate", FPS, "-start_number", num[0], "-i", path / f"%0{len(files[0].stem)}d{files[0].suffix}"]
        vf = "scale=in_color_matrix=bt601:in_range=pc:" if files[0].suffix.lower() != ".png" else "scale="
        vf += "out_color_matrix=bt709:out_range=tv"
    else:
        v, _, f = probe(path)
        if v["r_frame_rate"] != f"{FPS}/1":
            raise SystemExit(f"{path} runs at {v['r_frame_rate']}, it must be {FPS}")
        size, secs = (v["width"], v["height"]), int(v.get("nb_frames") or round(float(f["duration"]) * FPS)) / FPS
        rgb = v["pix_fmt"].startswith(("rgb", "bgr", "gbr"))
        args, vf = ["-i", path], "scale=out_color_matrix=bt709:out_range=tv" if rgb else f"scale=in_range={'pc' if v.get('color_range') == 'pc' else 'tv'}:out_range=tv"
    if size != (W, H):
        raise SystemExit(f"{path}: frames are {size[0]}x{size[1]}, must be {W}x{H} (never scaled up here)")
    return args, vf + ":flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709", secs


def coded_sound(src, dst, rate, secs):
    """AAC as long as the picture. Coding lifts the peaks again, so the coded file is measured and the limiter set lower until it fits"""
    lim, gain = -1.3, 0.0
    for _ in range(8):
        run(["ffmpeg", "-y", "-v", "error", "-threads", "1", "-i", src, "-af", f"volume={gain:.2f}dB,aresample=192000,alimiter=limit={10 ** (lim / 20):.5f}:attack=3:release=70:level=false:latency=1,aresample=48000,apad,atrim=0:{secs:.5f}",
             "-c:a", "aac", "-b:a", rate, "-ar", "48000", dst])
        i, tp, _ = loudness(dst)
        if tp > -1.0:
            lim -= tp + 1.0 + 0.15
        elif abs(i + 14) > 0.3 and abs(gain) < 3:
            gain += -14 - i
        else:
            break


def encode(args, vf, secs, wav, normal, small, threads):
    tmp = normal.parent
    log, a, b = tmp / "x264", tmp / "sound.m4a", tmp / "sound_drive.m4a"
    coded_sound(wav, a, "192k", secs)
    coded_sound(wav, b, "96k", secs)

    def x264(k):
        return ["-vf", vf, "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-level", "4.2", "-r", FPS, "-b:v", f"{k}k", "-maxrate", f"{k * 2}k", "-bufsize", f"{k * 4}k",
                "-g", 90, *TAGS, "-threads", threads, "-passlogfile", log]

    def second(k, sound, dst):
        run(["ffmpeg", "-y", "-v", "error", "-threads", threads, *args, "-i", sound, "-map", "0:v:0", "-map", "1:a:0", *x264(k), "-pass", 2, "-c:a", "copy", "-movflags", "+faststart", dst])
    run(["ffmpeg", "-y", "-v", "error", "-threads", threads, *args, "-map", "0:v:0", *x264(KBPS), "-pass", 1, "-an", "-f", "null", "-"])
    second(KBPS, a, normal)
    k = min(KBPS, int((MOST * 0.985 - b.stat().st_size - 40_000) * 8 / 1000 / secs))
    for _ in range(4):
        second(k, b, small)
        size = small.stat().st_size
        if size <= MOST:
            break
        k = int(k * MOST / size * 0.98)
    for f in (*tmp.glob("x264*"), a, b):
        f.unlink()


def small_frames(video, w, h, every=1):
    vf = (f"select=not(mod(n\\,{every}))," if every > 1 else "") + f"scale={w}:{h}:flags=area"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-threads", "1", "-i", str(video), "-vf", vf, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
    while len(b := p.stdout.read(w * h * 3)) == w * h * 3:
        yield np.frombuffer(b, np.uint8).reshape(h, w, 3)
    p.wait()


def light(video):
    """-> (hard cuts, seconds with more than two strong changes of brightness)"""
    g = np.array([cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in small_frames(video, 54, 96)], float)
    d = np.r_[0, np.abs(np.diff(g, axis=0)).mean((1, 2))]
    cuts = [i for i in range(1, len(d)) if d[i] > 9 and d[i] > 3.5 * np.median(np.r_[d[max(0, i - 6):i], d[i + 1:i + 7], 0.8])]
    cuts = [c for n, c in enumerate(cuts) if n == 0 or c - cuts[n - 1] > 3]
    m, jumps, last, way = g.mean((1, 2)), [], 0, 0
    for i in range(1, len(m)):                           # a swing of a tenth of full light, counted once each time it turns
        lo, hi = m[last:i + 1].min(), m[last:i + 1].max()
        if hi - lo > 25:
            up = 1 if m[i] > m[last] else -1
            if up != way or i - last > 5:
                jumps.append(i)
            last, way = i, up
        elif i - last > 5:
            last = i - 5
    bad = [round(j / FPS, 2) for n, j in enumerate(jumps) if n + 2 < len(jumps) and jumps[n + 2] - j < FPS]
    return cuts, bad


def sheets(video, out, cols=6, rows=3, w=270):
    for f in out.glob("sheet_*.jpg"):
        f.unlink()
    h, tiles, pages = w * H // W, [], []
    for n, f in enumerate(small_frames(video, w, h, FPS // 3)):
        t = np.full((h + 30, w + 6, 3), 18, np.uint8)
        t[:h, 3:w + 3] = f
        i = n * (FPS // 3)
        cv2.putText(t, f"{i / FPS:05.2f} s   #{i}", (8, h + 21), cv2.FONT_HERSHEY_SIMPLEX, 0.52, (235, 235, 235), 1, cv2.LINE_AA)
        tiles.append(t)
    for p in range(0, len(tiles), cols * rows):
        page = tiles[p:p + cols * rows]
        page += [np.full_like(tiles[0], 18)] * (-len(page) % cols)
        f = out / f"sheet_{p // (cols * rows) + 1:02d}.jpg"
        cv2.imwrite(str(f), np.vstack([np.hstack(page[r:r + cols]) for r in range(0, len(page), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 88])
        pages.append(f)
    return pages


def judge(normal, small, shots, threads):
    out = normal.parent
    for p in (normal, small):
        v, s, f = probe(p)
        i, tp, lra = loudness(p)
        size, secs, sv = int(f["size"]), float(f["duration"]), float(v["duration"])
        wrong = [w for w, x in (("loudness", abs(i + 14) > 0.7), ("true peak", tp > -1.0), ("over 6.6 MB", p == small and size > MOST), ("not 24 to 29 s", not 24 <= sv <= 29), ("size", (v["width"], v["height"]) != (W, H)),
                                ("fps", v["r_frame_rate"] != f"{FPS}/1"), ("pixels", v["pix_fmt"] != "yuv420p"), ("colour tags", {v.get(k) for k in ("color_space", "color_primaries", "color_transfer")} != {"bt709"}),
                                ("sound and picture differ in length", abs(secs - sv) > 0.05), ("not faststart", b"moov" not in p.open("rb").read(200_000))) if x]
        say(f"{p}\n   {size / 1e6:.2f} MB, {sv:.2f} s, {v['nb_frames']} frames, {v['width']}x{v['height']} {v['r_frame_rate']} fps, {v['codec_name']} {v['profile']} {v['pix_fmt']} {int(v['bit_rate']) / 1e6:.2f} Mbps, {v.get('color_space')} {v.get('color_range')}, "
            f"{s['codec_name']} {int(s['bit_rate']) // 1000}k {s['sample_rate']} Hz {s['channels']} ch\n   {i:.1f} LUFS, {tp:.1f} dBTP, LRA {lra:.1f}   " + ("!! NOT RIGHT: " + ", ".join(wrong) if wrong else "all right"))
    cuts, strobe = light(normal)
    say(f"hard cuts at frames {cuts}")
    say(f"!! more than two strong brightness changes within a second, from {strobe} s" if strobe else "brightness: never more than two strong changes in a second")
    if not shots:
        n = int(probe(normal)[0]["nb_frames"])
        e = [0, *cuts, n]
        shots = out / "shots_found.json"
        shots.write_text(json.dumps([{"id": f"{i:02d}", "from": a, "to": b, "what": ""} for i, (a, b) in enumerate(zip(e, e[1:]))]))
    link = out / f"flash_{normal.name}"                  # flashes.py wants a name with an underline
    link.unlink(missing_ok=True)
    link.symlink_to(normal.resolve())
    for tool, *a in (("qa.py", normal, "--shots", shots, "--out", out / "qa"), ("flashes.py", link)):
        p = subprocess.run([sys.executable, str(ROOT / "tools" / tool), *map(str, a)], cwd=ROOT, capture_output=True, text=True, env={**__import__("os").environ, "FFMPEG_THREADS": str(threads)})
        say(f"---- {tool}" + (f" failed: {p.stderr.strip()[-400:]}" if p.returncode else ""))
        say("\n".join(z for z in p.stdout.splitlines() if z.strip())[-5000:])
    link.unlink()
    say("sheets:", *[str(p) for p in sheets(normal, out)])
    (out / "report.txt").write_text("\n".join(lines) + "\n")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("id")
    ap.add_argument("name")
    ap.add_argument("--frames", type=pathlib.Path)
    ap.add_argument("--mix", type=pathlib.Path)
    ap.add_argument("--shots", type=pathlib.Path)
    ap.add_argument("--threads", type=int, default=1)
    ap.add_argument("--check", action="store_true")
    o = ap.parse_args()
    base = ROOT / "out/cast" / o.id
    out, name = base / "final", o.name.removesuffix(".mp4")
    out.mkdir(parents=True, exist_ok=True)
    normal, small = out / f"{name}.mp4", out / f"{name}_drive.mp4"
    if not o.check:
        if not o.frames or not o.frames.exists():
            raise SystemExit("--frames: a folder of numbered frames or a raw video")
        wav = o.mix or base / "mix.wav"
        if not wav.exists():
            raise SystemExit(f"{wav} is missing: run tools/cast_sound.py {o.id} first, or give --mix")
        args, vf, secs = source(o.frames.resolve())
        long = float(probe(wav)[2]["duration"])
        if abs(long - secs) > 0.05:
            say(f"!! the mix is {long:.2f} s, the picture {secs:.2f} s: the sound is cut or filled to fit")
        encode(args, vf, secs, wav, normal, small, o.threads)
    shots = o.shots or (base / "shots.json" if (base / "shots.json").exists() else None)
    judge(normal, small, shots.resolve() if shots else None, o.threads)


if __name__ == "__main__":
    main()
