import argparse
import json
import os
import pathlib
import re
import subprocess

TARGET_I = -14.0
TARGET_TP = float(os.environ.get("EXPORT_TP", "-1.5"))
TARGET_LRA = 11.0


THREADS = os.environ.get("FFMPEG_THREADS", "0")


def run(cmd: list[str]) -> str:
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stderr


def measure(src: pathlib.Path) -> dict:
    log = run([
        "ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-vn",
        "-af", f"loudnorm=I={TARGET_I}:TP={TARGET_TP}:LRA={TARGET_LRA}:print_format=json", "-f", "null", "-",
    ])
    return json.loads(log[log.rindex("{"): log.rindex("}") + 1])


def encode(src: pathlib.Path, audio: pathlib.Path, dst: pathlib.Path, m: dict) -> None:
    norm = (
        f"loudnorm=I={TARGET_I}:TP={TARGET_TP}:LRA={TARGET_LRA}:linear=true"
        f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
        f":measured_thresh={m['input_thresh']}:offset={m['target_offset']},"
        f"alimiter=limit={10 ** ((TARGET_TP - 0.3) / 20):.4f}:level=false,aresample=48000"
    )
    run([
        "ffmpeg", "-y", "-hide_banner", "-threads", THREADS, "-i", str(src), "-i", str(audio), "-map", "0:v:0", "-map", "1:a:0", "-af", norm,
        "-c:v", "libx264", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-crf", "10", "-preset", "slow", "-tune", "grain", "-x264-params", "aq-mode=3:aq-strength=0.9:deblock=-1,-1",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest", "-movflags", "+faststart", "-threads", THREADS, "-filter_threads", THREADS, str(dst),
    ])


def loudness(dst: pathlib.Path) -> tuple[float, float]:
    log = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(dst), "-af", "ebur128=peak=true", "-f", "null", "-"])
    summary = log[log.rindex("Summary:"):]
    i = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summary).group(1))
    tp = float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", summary).group(1))
    return i, tp


def stamp(seconds: float) -> str:
    ms = round(seconds * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"


def srt(words: list[dict], offset: float, max_words: int) -> str:
    groups, current = [], []
    for w in words:
        current.append(w)
        if len(current) >= max_words or re.search(r"[.,?!:।]$", w["text"]):
            groups.append(current)
            current = []
    if current:
        groups.append(current)
    blocks = []
    for n, g in enumerate(groups, 1):
        start = g[0]["start"] + offset
        end = (groups[n][0]["start"] + offset - 0.02) if n < len(groups) else g[-1]["end"] + offset + 0.4
        text = " ".join(w["text"] for w in g)
        blocks.append(f"{n}\n{stamp(start)} --> {stamp(end)}\n{text}\n")
    return "\n".join(blocks)


def main() -> None:
    parser = argparse.ArgumentParser(description="Deliver a rendered reel: loudness, spec encode, cover and SRT")
    parser.add_argument("raw", type=pathlib.Path)
    parser.add_argument("--audio", type=pathlib.Path, help="mixed wav from tools/mix.py; defaults to the raw file's own audio")
    parser.add_argument("--words", type=pathlib.Path, required=True)
    parser.add_argument("--out", type=pathlib.Path, required=True, help="output mp4 path; cover and srt sit beside it")
    parser.add_argument("--cover-at", type=float, default=3.0)
    parser.add_argument("--vo-offset", type=float, default=0.2)
    args = parser.parse_args()
    args.out.parent.mkdir(parents=True, exist_ok=True)
    audio = args.audio or args.raw
    encode(args.raw, audio, args.out, measure(audio))
    i, tp = loudness(args.out)
    run(["ffmpeg", "-y", "-hide_banner", "-ss", str(args.cover_at), "-i", str(args.out), "-frames:v", "1", "-q:v", "2",
         str(args.out.with_name(args.out.stem + "_cover.jpg"))])
    words = json.loads(args.words.read_text())
    args.out.with_suffix(".srt").write_text(srt(words, args.vo_offset, 4))
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,profile,width,height,r_frame_rate,sample_rate:format=duration",
         "-of", "json", str(args.out)], check=True, capture_output=True, text=True).stdout
    report = {"file": args.out.name, "integrated_lufs": i, "true_peak_dbtp": tp, "probe": json.loads(probe)}
    args.out.with_suffix(".json").write_text(json.dumps(report, indent=1))
    print(json.dumps({"file": args.out.name, "lufs": i, "true_peak": tp}))


if __name__ == "__main__":
    main()
