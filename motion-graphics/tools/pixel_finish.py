"""Mix voice (speech level -20 dBFS before mastering) and pixel effects, master to -14 LUFS, deliver <name>.mp4 and <name>-drive.mp4, then run the picture checks."""
import argparse
import json
import pathlib
import re
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy.ndimage import gaussian_filter1d, maximum_filter1d, minimum_filter1d
from scipy.signal import butter, resample_poly, sosfilt

import pixel_sound

SR = 48000
TOOLS = pathlib.Path(__file__).resolve().parent
BT709 = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def run(cmd, **kw):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, **kw)
    if p.returncode:
        raise SystemExit(f"failed: {' '.join(map(str, cmd))}\n{p.stderr[-2500:]}")
    return p


def probe(path):
    return json.loads(run(["ffprobe", "-v", "error", "-count_packets", "-show_streams", "-show_format", "-of", "json", path]).stdout)


def db(x):
    return 20 * np.log10(np.maximum(x, 1e-6))


def rms(x, secs):
    """Centred moving RMS; stereo counts as the mean power of both channels."""
    power = (x.reshape(len(x), -1) ** 2).mean(1)
    n = int(secs * SR)
    c = np.cumsum(np.r_[np.zeros(n // 2 + 1), power, np.zeros(n - n // 2)])
    return np.sqrt(np.maximum(c[n:] - c[:-n], 0)[:len(x)] / n)


def load_voice(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = sosfilt(butter(2, 80, "hp", fs=SR, output="sos"), np.frombuffer(raw, np.float32).astype(float))
    level = db(rms(x, 0.02))
    spoken = np.percentile(level[level > -50], 60)
    cut = -np.maximum(level - (spoken - 3), 0) * (1 - 1 / 2.2)
    cut = gaussian_filter1d(minimum_filter1d(cut, int(0.012 * SR)), 0.02 * SR)
    x = x * 10 ** (cut / 20)
    level = rms(x, 0.02)
    return x * 0.1 / np.sqrt((level[db(level) > spoken - 15] ** 2).mean())


def sounding(voice, spans):
    """Word times often run on through a pause into the next word: keep only the parts where the voice is heard."""
    k = int(0.12 * SR)
    loud = (rms(voice, 0.03) > 10 ** (-34 / 20)).astype(np.uint8)
    loud = minimum_filter1d(maximum_filter1d(loud, k), k)
    out = []
    for w, a, b in spans:
        e = np.flatnonzero(np.diff(np.r_[0, loud[a:b], 0].astype(int)))
        out += [(w, a + i, a + j) for i, j in zip(e[::2], e[1::2]) if j - i > 0.05 * SR]
    return out


def duck(voice, fx, words, margin):
    """Gain for the effects: while the voice speaks they stay `margin` dB under its level; between words they are free."""
    v, f = rms(voice, 0.16), rms(fx, 0.05)
    talking = rms(voice, 0.03) > 10 ** (-34 / 20)
    talking = maximum_filter1d(talking.astype(np.uint8), int(0.07 * SR)) > 0
    for a, b in words:
        talking[a:b] = True
    allowed = np.maximum(db(v), -34) - margin
    want = np.where(talking, np.minimum(allowed - db(f), -3), 0.0)

    def smooth(g):
        return gaussian_filter1d(minimum_filter1d(g, int(0.05 * SR)), 0.013 * SR)

    gain = smooth(want)
    for _ in range(6):
        low = [(a, b, r) for a, b, r in ((a, b, ratio(voice, fx * 10 ** (gain / 20)[:, None], a, b)) for a, b in words) if r < margin - 1]
        if not low:
            break
        for a, b, r in low:
            want[a:b] -= margin - r
        gain = smooth(want)
    return np.maximum(gain, -60)


def ratio(voice, fx, a, b):
    """Voice over effects inside one word, dB. Effects are counted per ear as in rms()."""
    return db(np.sqrt((voice[a:b] ** 2).mean())) - db(np.sqrt((fx[a:b] ** 2).mean()))


def limit(x, ceiling_db, knee=2.5):
    """Look-ahead soft limiter on the 4x oversampled peak: short dips, no pumping after one huge hit."""
    peak = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)[:4 * len(x)].reshape(-1, 4).max(1)
    over = db(peak) - ceiling_db
    cut = np.where(over > knee, over, np.where(over > -knee, (over + knee) ** 2 / (4 * knee), 0))
    look = int(0.004 * SR)
    fast = gaussian_filter1d(maximum_filter1d(cut, 2 * look + 1), look / 3)
    slow = gaussian_filter1d(maximum_filter1d(cut * 0.35, int(0.05 * SR)), 0.03 * SR)
    return x * 10 ** (-np.maximum(fast, slow) / 20)[:, None]


def loudness(path):
    log = run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    s = log[log.rindex("Summary:"):]
    return tuple(float(re.search(k, s).group(1)) for k in (r"I:\s+(-?[\d.]+) LUFS", r"Peak:\s+(-?[\d.]+) dBFS", r"LRA:\s+(-?[\d.]+) LU"))


def master(mix, work, tag, kbps, target=-14.0, true_peak=-1.2):
    """Encode, measure the encoded file, correct gain and ceiling until both hold after AAC."""
    gain, ceiling, wav, out = 0.0, true_peak - 0.4, work / f"{tag}.wav", work / f"{tag}.m4a"
    for turn in range(10):
        sf.write(wav, limit(mix * 10 ** (gain / 20), ceiling).astype(np.float32), SR, subtype="FLOAT")
        run(["ffmpeg", "-y", "-v", "error", "-i", wav, "-c:a", "aac", "-b:a", f"{kbps}k", "-ar", SR, out])
        lufs, tp, lra = loudness(out)
        if abs(lufs - target) <= 0.2 and tp <= true_peak:
            break
        gain += target - lufs
        if tp > true_peak:
            ceiling -= tp - true_peak + 0.1
    return out, {"lufs": lufs, "true_peak": tp, "lra": lra, "turns": turn + 1, "ok": abs(lufs - target) <= 0.5 and tp <= true_peak}


def video(raw, out, kbps, number, log, args, extra=()):
    # Frames go to 1080x1920 without interpolation and are converted with the bt709 matrix they are tagged with.
    chain = f"fps=30,scale=1080:1920:flags=neighbor+accurate_rnd+full_chroma_int{args.matrix_in}:out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p"
    run(["ffmpeg", "-y", "-v", "error", "-threads", args.threads, "-i", raw, "-map", "0:v:0", "-vf", chain, "-c:v", "libx264", "-preset", args.preset,
         "-tune", "animation", "-x264-params", f"deblock=-1,-1:aq-mode=3:keyint=150:chroma-qp-offset=-2:threads={args.threads}", "-profile:v", "high", "-b:v", f"{kbps:.0f}k", *extra,
         "-pass", number, "-passlogfile", log, "-pix_fmt", "yuv420p", *BT709, "-an", *(["-f", "null", "/dev/null"] if number == 1 else [out])])


def mux(picture, sound, out):
    run(["ffmpeg", "-y", "-v", "error", "-i", picture, "-i", sound, "-map", "0:v:0", "-map", "1:a:0", "-c", "copy", *BT709, "-movflags", "+faststart", out])
    return out.stat().st_size


def facts(path):
    p = probe(path)
    v, a = (next(s for s in p["streams"] if s["codec_type"] == k) for k in ("video", "audio"))
    return {"size": f"{v['width']}x{v['height']}", "fps": v["r_frame_rate"], "frames": int(v["nb_read_packets"]), "pix_fmt": v["pix_fmt"], "profile": v.get("profile"),
            "color": [v.get(k) for k in ("color_space", "color_primaries", "color_transfer", "color_range")], "video_kbps": round(int(v.get("bit_rate", 0)) / 1000),
            "audio": f"{a['codec_name']} {a['sample_rate']} {a['channels']}ch {round(int(a.get('bit_rate', 0)) / 1000)}k", "seconds": round(float(p["format"]["duration"]), 3),
            "bytes": path.stat().st_size, "mb": round(path.stat().st_size / 1e6, 2), "faststart": moov_first(path)}


def moov_first(path):
    with open(path, "rb") as f:
        while head := f.read(8):
            size, kind = int.from_bytes(head[:4], "big"), head[4:]
            if kind in (b"moov", b"mdat"):
                return kind == b"moov"
            f.seek((int.from_bytes(f.read(8), "big") - 16) if size == 1 else size - 8, 1)
    return False


def checks(path, shots, outdir, work, frames):
    if not shots:
        shots = work / "shots.json"
        shots.write_text(json.dumps([{"id": "all", "from": 0, "to": frames, "what": "whole film"}]))
    link = work / f"flash_{path.name}"  # flashes.py prints the part of its argument after the first underscore
    link.unlink(missing_ok=True)
    link.symlink_to(path)
    jobs = {"qa": [sys.executable, TOOLS / "qa.py", path, "--shots", shots, "--out", outdir / "qa"], "flashes": [sys.executable, TOOLS / "flashes.py", link.name]}
    running = {k: subprocess.Popen([str(c) for c in cmd], cwd=work, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for k, cmd in jobs.items()}
    said = {k: p.communicate()[0].strip() for k, p in running.items()}
    return {k: {"exit": running[k].returncode, "out": said[k]} for k in jobs}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("raw", type=pathlib.Path)
    ap.add_argument("voice", type=pathlib.Path)
    ap.add_argument("voice_at", type=float)
    ap.add_argument("sound", type=pathlib.Path)
    ap.add_argument("outdir", type=pathlib.Path)
    ap.add_argument("name")
    ap.add_argument("--preset", default="slow")
    ap.add_argument("--threads", type=int, default=0)
    ap.add_argument("--fx", type=float, default=0.0, help="level of all effects before ducking, dB")
    ap.add_argument("--margin", type=float, default=9.5, help="voice over effects while speaking, dB")
    ap.add_argument("--mbps", type=float, default=6.0)
    ap.add_argument("--drive-mb", type=float, default=6.6)
    ap.add_argument("--shots", type=pathlib.Path, help="shot list for qa.py")
    ap.add_argument("--audio-only", action="store_true", help="stop after the master, writes <name>-mix.wav")
    args = ap.parse_args()
    args.raw, args.outdir = args.raw.resolve(), args.outdir.resolve()
    args.shots = args.shots and args.shots.resolve()
    work = args.outdir / f"{args.name}-work"
    work.mkdir(parents=True, exist_ok=True)

    src = probe(args.raw)
    v = next(s for s in src["streams"] if s["codec_type"] == "video")
    rate = v["avg_frame_rate"].split("/")
    seconds = int(v["nb_read_packets"]) * int(rate[1]) / int(rate[0])
    yuv = v["pix_fmt"].startswith("yuv")
    args.matrix_in = f":in_color_matrix={'bt709' if v.get('color_space') == 'bt709' else 'bt601'}" if yuv else ""

    n = int(round(seconds * SR))
    plan = json.loads(args.sound.read_text())
    fx = pixel_sound.render(plan["events"], seconds, plan.get("beds", [])).astype(float) * 10 ** (args.fx / 20)
    fx = np.pad(fx, ((0, max(0, n - len(fx))), (0, 0)))[:n]
    speech, voice, at = load_voice(args.voice), np.zeros(n), int(round(args.voice_at * SR))
    lost = max(0, at + len(speech) - n) / SR
    speech = speech[max(0, -at):]
    at = max(0, at)
    voice[at:at + len(speech)] = speech[:n - at]

    listing, spans = args.voice.parent / "words.json", []
    if listing.exists():
        spans = [(w["text"], max(0, int((w["start"] + args.voice_at) * SR)), min(n, int((w["end"] + args.voice_at) * SR))) for w in json.loads(listing.read_text())]
        spans = [s for s in spans if s[2] - s[1] > 0.03 * SR]
    fx = limit(fx, -4)  # one huge hit is caught here, 16 dB over the voice level, before it reaches the master limiter
    spans = sounding(voice, spans)
    gain = duck(voice, fx, [s[1:] for s in spans], args.margin)
    under = fx * 10 ** (gain / 20)[:, None]
    mix = voice[:, None] + under
    fade = int(0.01 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]

    report = {"name": args.name, "seconds": round(seconds, 3)}
    if lost > 0:
        report["voice_cut_off_seconds"] = round(lost, 3)
    if spans:
        r = [(ratio(voice, under, a, b), t, round(a / SR, 2)) for t, a, b in spans]
        lone = [x[0] for x in r]
        report["voice_over_effects_db"] = {"words": len(r), "min": round(min(lone), 1), "median": round(float(np.median(lone)), 1), "under_8": [f"{t} @{s}: {x:.1f}" for x, t, s in r if x < 8]}
        free = np.ones(n, bool)
        for _, a, b in spans:
            free[a:b] = False
        report["loudest_effect_between_words_over_voice_db"] = round(float((db(rms(under, 0.05)) + 20)[free].max()), 1)
    report["effects_held_down_by_voice"] = [f"{e['name']} @{e['t']}: {g:.0f} dB" for e in plan["events"] if (i := int(e["t"] * SR)) < n and (g := gain[max(0, i):i + int(0.08 * SR)].mean()) < -8]

    sound_main, report["master"] = master(mix, work, "main", 192)
    if args.audio_only:
        (work / "main.wav").replace(args.outdir / f"{args.name}-mix.wav")
        print(json.dumps(report, indent=1, ensure_ascii=False))
        return
    sound_drive, report["master_drive"] = master(mix, work, "drive", 96)

    main_file, drive_file = args.outdir / f"{args.name}.mp4", args.outdir / f"{args.name}-drive.mp4"
    peak = ["-maxrate", f"{2.5 * args.mbps:.1f}M", "-bufsize", f"{2.5 * args.mbps:.1f}M"]
    log, key = work / "x264", work / "pass1.json"
    stamp = json.dumps([str(args.raw), args.raw.stat().st_mtime_ns, args.raw.stat().st_size, args.preset, args.mbps, args.threads])
    if not (key.exists() and key.read_text() == stamp):
        video(args.raw, None, args.mbps * 1000, 1, log, args, peak)
        key.write_text(stamp)
    video(args.raw, work / "main.mp4", args.mbps * 1000, 2, log, args, peak)
    mux(work / "main.mp4", sound_main, main_file)

    cap = args.drive_mb * 1e6
    kbps = min(args.mbps * 1000, (cap * 0.985 - sound_drive.stat().st_size) * 8 / seconds / 1000)
    for attempt in range(1, 6):
        video(args.raw, work / "drive.mp4", kbps, 2, log, args, peak)
        size = mux(work / "drive.mp4", sound_drive, drive_file)
        if size <= cap:
            break
        kbps *= 0.98 * cap / size
    report["drive_encode"] = {"asked_kbps": round(kbps), "attempts": attempt, "ok": size <= cap}

    for path in (main_file, drive_file):
        lufs, tp, lra = loudness(path)
        report[path.name] = facts(path) | {"lufs": lufs, "true_peak": tp, "lra": lra}
    done = checks(main_file, args.shots, args.outdir, work, report[main_file.name]["frames"])
    report["flashes"] = done["flashes"]["out"]
    report["qa_exit"], report["qa_report"] = done["qa"]["exit"], str(args.outdir / "qa" / "report.md")
    good = [report["master"]["ok"], report["master_drive"]["ok"], size <= cap, done["qa"]["exit"] == 0, done["flashes"]["exit"] == 0,
            all(report[p.name]["true_peak"] <= -1.2 and abs(report[p.name]["lufs"] + 14) <= 0.5 for p in (main_file, drive_file))]
    report["ok"] = all(good)
    (args.outdir / f"{args.name}.json").write_text(json.dumps(report, indent=1, ensure_ascii=False))
    print(json.dumps(report, indent=1, ensure_ascii=False))
    print(done["qa"]["out"])
    raise SystemExit(0 if report["ok"] else 1)


if __name__ == "__main__":
    main()
