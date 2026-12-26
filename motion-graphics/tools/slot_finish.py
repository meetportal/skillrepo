"""Sound, loudness, two copies, contact sheets and checks of a slot machine film.

    python tools/slot_finish.py <id> <name> [--no-qa]
in:  out/slot/<id>/frames/%05d.png (preferred) or raw.mp4, and events.json
out: out/slot/<id>/final/: <name>.mp4 (about 6 Mbps), <name>-drive.mp4 (at most 6.6 MB), sheet-*.jpg, qa/, report.json"""
import argparse
import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys

import cv2
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import export  # noqa: E402
import slot_sound  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
W, H, FPS = 1080, 1920, 30
THREADS = os.environ.get("FFMPEG_THREADS", "2")
MOST = 6_600_000        # bytes of the small copy
SQUEEZE = 8.0           # dB the limiter may take off the peaks
COLOR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def run(cmd):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if p.returncode:
        raise SystemExit(f"{cmd[0]} failed:\n{p.stderr[-1500:]}")
    return p.stdout


def probe(f):
    j = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,profile,width,height,r_frame_rate,pix_fmt,nb_frames,duration,color_range,color_space,bit_rate:format=duration,size,bit_rate", "-of", "json", f]))
    return next(s for s in j["streams"] if s["codec_type"] == "video"), next((s for s in j["streams"] if s["codec_type"] == "audio"), None), j["format"]


def picture(base):
    """-> ffmpeg input, number of frames, pixel format, (w, h), colour range, what it is"""
    pics = sorted(p for p in (base / "frames").glob("*.png") if re.fullmatch(r"\d{5}", p.stem))
    if pics:
        nr = [int(p.stem) for p in pics]
        gaps = sorted(set(range(nr[0], nr[-1] + 1)) - set(nr))
        if gaps:
            raise SystemExit(f"{len(gaps)} frames are missing in {base / 'frames'}: {gaps[:12]}")
        V, *_ = probe(pics[0])
        return ["-framerate", FPS, "-start_number", nr[0], "-i", base / "frames/%05d.png"], len(pics), V["pix_fmt"], (V["width"], V["height"]), "pc", f"frames {nr[0]} to {nr[-1]}"
    raw = base / "raw.mp4"
    if not raw.exists():
        raise SystemExit(f"neither {base / 'frames'}/%05d.png nor {raw} is there")
    V, _, F = probe(raw)
    if V["r_frame_rate"] != f"{FPS}/1":
        raise SystemExit(f"{raw} runs at {V['r_frame_rate']}, it must be {FPS}")
    return ["-i", raw], int(V.get("nb_frames") or round(float(F["duration"]) * FPS)), V["pix_fmt"], (V["width"], V["height"]), V.get("color_range", "tv"), "raw.mp4"


def loud(src, dst, rate, secs):
    """AAC of exactly `secs`, about -14 LUFS, true peak at most -1 dBTP measured on the coded file, since AAC lifts the peaks again"""
    i0, tp0 = export.loudness(src)
    most = -1.5 + SQUEEZE - tp0
    gain, lim = min(-14 - i0, most), -1.6
    best = None
    for _ in range(12):
        run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af", f"volume={gain:.2f}dB,aresample=192000,alimiter=limit={10 ** (lim / 20):.4f}:attack=2:release=60:level=false:latency=1,aresample=48000,apad,atrim=0:{secs:.5f}",
             "-c:a", "aac", "-b:a", rate, "-ar", "48000", dst])
        i, tp = export.loudness(dst)
        if tp > -1.1:
            lim -= 0.6 * (tp + 1.1) + 0.1
        elif abs(i + 14) > 0.3 and gain < most - 0.05 and best != (i, tp):
            gain, best = min(most, gain - 14 - i), (i, tp)
        else:
            break
    return {"lufs": i, "true_peak": tp, "gain_db": round(gain, 1), "limit_db": round(lim, 1), "mix": [i0, tp0]}


def two_copies(src, frames, fmt, size, rng, out, normal, small, secs, audio):
    """one look through the film, two copies from the same notes"""
    log = out / ".x264"
    rgb = fmt.startswith(("rgb", "bgr", "gbr", "pal"))
    f = ["out_color_matrix=bt709:out_range=tv"] + ([] if rgb else [f"in_range={'pc' if rng == 'pc' else 'tv'}"]) + ([f"w={W}:h={H}:flags=lanczos"] if size != (W, H) else []) + (["sws_dither=ed"] if "48" in fmt or "64" in fmt else [])

    def args(kbps):
        return ["-vf", "scale=" + ":".join(f), "-frames:v", frames, "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-r", FPS, "-b:v", f"{kbps}k", "-maxrate", f"{kbps * 2}k",
                "-bufsize", f"{kbps * 4}k", "-g", "90", *COLOR, "-threads", THREADS, "-passlogfile", log]

    def second(kbps, a, dst):
        run(["ffmpeg", "-y", "-v", "error", *src, "-i", a, "-map", "0:v:0", "-map", "1:a:0", *args(kbps), "-pass", "2", "-c:a", "copy", "-movflags", "+faststart", dst])
    run(["ffmpeg", "-y", "-v", "error", *src, "-map", "0:v:0", *args(6000), "-pass", "1", "-an", "-f", "null", "-"])
    second(6000, audio[0], normal)
    kbps = min(6000, int(MOST * 0.975 * 8 / 1000 / secs - 100))
    for _ in range(4):
        second(kbps, audio[1], small)
        if small.stat().st_size <= MOST:
            break
        kbps = int(kbps * MOST / small.stat().st_size * 0.975)
    for p in out.glob(".x264*"):
        p.unlink()


def sheets(video, out, frames):
    """three frames a second, 24 to a sheet, each with its time"""
    for p in out.glob("sheet-*.jpg"):
        p.unlink()
    w, h, cols = 270, 480, 6
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-threads", THREADS, "-i", str(video), "-vf", rf"select=not(mod(n\,{FPS // 3})),scale={w}:{h}:flags=area", "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
    tiles, made, k = [], [], 0

    def write():
        t = tiles + [np.zeros((h, w, 3), np.uint8)] * (-len(tiles) % cols)
        f = out / f"sheet-{len(made) + 1:02d}.jpg"
        cv2.imwrite(str(f), np.vstack([np.hstack(t[a:a + cols]) for a in range(0, len(t), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 90])
        made.append(f)
        tiles.clear()
    while len(buf := p.stdout.read(w * h * 3)) == w * h * 3:
        im = np.frombuffer(buf, np.uint8).reshape(h, w, 3).copy()
        s = f"{k / 3:.2f} s  f{k * (FPS // 3)}"
        cv2.putText(im, s, (6, h - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 3, cv2.LINE_AA)
        cv2.putText(im, s, (6, h - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 255, 255), 1, cv2.LINE_AA)
        tiles.append(im)
        k += 1
        if len(tiles) == 24:
            write()
    if tiles:
        write()
    p.wait()
    return made


def judge(base, fin, video, frames):
    shots = base / "shots.json"                          # [{id, from, to, what}] in frames, if the engine wrote one
    ok = False
    if shots.exists():
        j = json.loads(shots.read_text())
        ok = isinstance(j, list) and bool(j) and all(isinstance(s, dict) and {"id", "from", "to"} <= set(s) for s in j)
        if not ok:
            print("!! shots.json is not a list of {id, from, to}: the film is judged as one shot")
    if not ok:
        shots = fin / "qa/one-shot.json"
        shots.parent.mkdir(exist_ok=True)
        shots.write_text(json.dumps([{"id": "film", "from": 0, "to": frames, "what": "all"}]))
    link = fin / "flash_film.mp4"                        # flashes.py wants a name with an underline in it
    link.unlink(missing_ok=True)
    link.symlink_to(video.resolve())
    env = {**os.environ, "FFMPEG_THREADS": THREADS}
    for cmd in (["qa.py", video, "--shots", shots, "--out", fin / "qa"], ["flashes.py", link]):
        p = subprocess.run([sys.executable, str(ROOT / "tools" / cmd[0]), *map(str, cmd[1:])], cwd=ROOT, capture_output=True, text=True, env=env)
        print(f"-- {cmd[0]}" + ("" if p.returncode == 0 else " did not work: " + p.stderr.strip()[-300:]))
        print("\n".join(q[:240] for q in re.sub(r"\n+", "\n", p.stdout).strip().splitlines()))
    link.unlink()


def main():
    ap = argparse.ArgumentParser(description="Finish a slot machine film")
    ap.add_argument("id")
    ap.add_argument("name")
    ap.add_argument("--no-qa", action="store_true", help="leave out qa.py and flashes.py")
    a = ap.parse_args()
    name = a.name.removesuffix(".mp4")
    base = ROOT / "out/slot" / a.id
    ev = base / "events.json"
    if not ev.exists():
        raise SystemExit(f"{ev} is missing")
    src, frames, fmt, size, rng, what = picture(base)
    secs = frames / FPS
    fin = base / "final"
    fin.mkdir(parents=True, exist_ok=True)
    print(f"picture: {what}, {frames} frames, {secs:.2f} s, {size[0]}x{size[1]} {fmt}" + ("" if size == (W, H) else f"  !! scaled to {W}x{H}"))
    asked = float(json.loads(ev.read_text())["duration"])
    if abs(asked - secs) > 0.5 / FPS:
        print(f"!! the picture is {secs:.2f} s long, events.json says {asked:.2f} s; the picture decides")
    snd = slot_sound.from_file(ev, base / "mix.wav")
    (base / "mix-report.json").write_text(json.dumps(snd, indent=1))
    v = snd["voice_over_fx_db"]
    print(f"sound: {snd['events']} events, {snd['lufs']} LUFS, {snd['true_peak_db']} dBTP" + (f"; voice over effects per word: least {v['least']} dB (at {v['at']} s), middle {v['median']}" if v else "; no voice"))
    print("  loudest: " + "; ".join(f"{q['kind']}{q.get('drum', '')} {q['t']:.2f} s {q['peak_db']}" for q in snd["loudest"]))
    for q in snd["notes"][:12]:
        print("  !!", q)
    tmp = [base / "loud.m4a", base / "loud-drive.m4a"]
    levels = [loud(base / "mix.wav", tmp[0], "192k", secs), loud(base / "mix.wav", tmp[1], "96k", secs)]
    normal, small = fin / f"{name}.mp4", fin / f"{name}-drive.mp4"
    two_copies(src, frames, fmt, size, rng, fin, normal, small, secs, tmp)
    facts = {"sound": snd, "master": levels, "files": []}
    for p in (normal, small):
        V, A, F = probe(p)
        i, tp = export.loudness(p)
        head = p.open("rb").read(1 << 20)
        fast = 0 <= head.find(b"moov") and (head.find(b"mdat") < 0 or head.find(b"moov") < head.find(b"mdat"))
        sha = hashlib.sha256(p.read_bytes()).hexdigest()
        n = int(F["size"])
        wrong = [w for w, x in (("loudness", abs(i + 14) > 0.7), ("true peak", tp > -1.0), ("size", p == small and n > MOST), ("pixels", V["pix_fmt"] != "yuv420p"), ("frame size", (V["width"], V["height"]) != (W, H)),
                                ("frames", int(V["nb_frames"]) != frames), ("faststart", not fast), ("bt709 tag", V.get("color_space") != "bt709")) if x]
        print(f"{p}: {n / 1e6:.2f} MB, {float(F['duration']):.2f} s, {V['nb_frames']} frames, {V['width']}x{V['height']}, {V['r_frame_rate']} fps, {V['codec_name']} {V['profile']} {V['pix_fmt']} {int(V['bit_rate']) // 1000}k, "
              f"{A['codec_name']} {int(A['bit_rate']) // 1000}k, {i:.1f} LUFS, {tp:.1f} dBTP" + (f"  !! not right: {', '.join(wrong)}" if wrong else ", all right"))
        facts["files"].append({"file": str(p), "bytes": n, "lufs": i, "true_peak": tp, "sha256": sha, "wrong": wrong, "video": V, "audio": A})
    print("sha256 drive copy:", facts["files"][1]["sha256"])
    made = sheets(normal, fin, frames)
    print(f"contact sheets: {len(made)}, {made[0]} ..." if made else "!! no contact sheets")
    if not a.no_qa:
        judge(base, fin, normal, frames)
    (fin / "report.json").write_text(json.dumps(facts, indent=1))


if __name__ == "__main__":
    main()
