import argparse
import json
import math
import os
import pathlib
import subprocess
import urllib.error
import urllib.request


def load_key(root: pathlib.Path) -> str:
    if os.environ.get("ELEVENLABS_API_KEY"):
        return os.environ["ELEVENLABS_API_KEY"]
    for line in (root / ".env").read_text().splitlines():
        if line.startswith("ELEVENLABS_API_KEY="):
            return line.split("=", 1)[1].strip()
    raise SystemExit("ELEVENLABS_API_KEY missing from environment and .env")


def fill_tail(path: pathlib.Path, bar: float = 2.0) -> None:
    probe = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]
    total = float(subprocess.run(probe, capture_output=True, text=True).stdout)
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "silencedetect=n=-32dB:d=0.4", "-f", "null", "-"], capture_output=True, text=True).stderr
    starts = [float(x.split("silence_start: ")[1].split()[0]) for x in log.splitlines() if "silence_start" in x]
    ends = [float(x.split("silence_end: ")[1].split()[0]) for x in log.splitlines() if "silence_end" in x]
    open_tail = starts and (len(ends) < len(starts) or ends[-1] >= total - 0.05)
    if not open_tail or total - starts[-1] < 0.8:
        return
    gap = total - starts[-1]
    span = math.ceil((gap + 0.5) / bar) * bar
    cut = round(total - span + 0.03, 3)
    src = round(total - 2 * span, 3)
    graph = f"[0:a]asplit=2[x][y];[x]atrim=0:{cut},asetpts=N/SR/TB[a];[y]atrim={src}:{cut},asetpts=N/SR/TB[b];[a][b]acrossfade=d=0.03:c1=tri:c2=tri,atrim=0:{total}[o]"
    tmp = path.with_suffix(".fill.mp3")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(path), "-filter_complex", graph, "-map", "[o]", "-c:a", "libmp3lame", "-b:a", "192k", str(tmp)], check=True)
    tmp.replace(path)
    print(f"filled the last {span:.0f} s of {path.name}, the bed went quiet {gap:.1f} s early")


def report_levels(path: pathlib.Path, body: dict) -> None:
    at, levels = 0.0, []
    for chunk in body.get("composition_plan", {}).get("chunks", []):
        length = chunk["duration_ms"] / 1000
        log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-ss", str(at), "-t", str(length), "-i", str(path), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
        levels.append((chunk["text"].split("]")[0].strip("["), float(log.split("mean_volume: ")[1].split()[0])))
        at += length
    print(path.name, " ".join(f"{name} {level}" for name, level in levels))
    level = dict(levels)
    if {"Fix", "Payoff"} <= level.keys() and level["Payoff"] < max(level.values()) - 4:
        print(f"weak payoff in {path.name}: generate another variant")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate instrumental beds from a reel's music.json (a composition plan or a prompt), several variants")
    parser.add_argument("plan", type=pathlib.Path, help="reels/<id>/music.json")
    parser.add_argument("--out", type=pathlib.Path, required=True, help="folder for bed_<n>.mp3")
    parser.add_argument("--variants", type=int, default=2)
    args = parser.parse_args()
    root = pathlib.Path(__file__).resolve().parent.parent
    key = load_key(root)
    body = json.loads(args.plan.read_text())
    body.setdefault("model_id", "music_v2_5")
    args.out.mkdir(parents=True, exist_ok=True)
    for n in range(1, args.variants + 1):
        dst = args.out / f"bed_{n}.mp3"
        if dst.exists():
            continue
        req = urllib.request.Request("https://api.elevenlabs.io/v1/music", data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=600) as response:
                dst.write_bytes(response.read())
        except urllib.error.HTTPError as error:
            raise SystemExit(f"{error.code} {error.read().decode()[:400]}") from error
        fill_tail(dst)
        report_levels(dst, body)


if __name__ == "__main__":
    main()
