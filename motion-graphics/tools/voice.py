import argparse
import base64
import concurrent.futures
import json
import os
import pathlib
import statistics
import subprocess
import time
import urllib.error
import urllib.request

WORKERS = int(os.environ.get("VOICE_WORKERS", 5))
API = "https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128"
RATE = 48000


def load_key(root: pathlib.Path) -> str:
    if os.environ.get("ELEVENLABS_API_KEY"):
        return os.environ["ELEVENLABS_API_KEY"]
    for line in (root / ".env").read_text().splitlines():
        if line.startswith("ELEVENLABS_API_KEY="):
            return line.split("=", 1)[1].strip()
    raise SystemExit("ELEVENLABS_API_KEY missing from environment and .env")


def tokens_of(text: str) -> list[dict]:
    out = []
    for raw in text.split():
        shown, _, said = raw.partition("=")
        out.append({"text": shown, "say": (said or shown).replace("_", " ")})
    return out


def spoken(text: str) -> str:
    return " ".join(t["say"] for t in tokens_of(text))


def request(key: str, script: dict, text: str, prev: str, nxt: str, seed: int) -> dict:
    body = {"text": text, "model_id": script.get("model_id", "eleven_v4"), "voice_settings": script.get("voice_settings", {}), "seed": seed}
    if script.get("tag"):  # an audio tag of eleven_v3, for example "[Indian accent]": spoken by nobody, so it is cut from the alignment below
        body["text"] = f"{script['tag']} {text}"
    if body["model_id"].startswith("eleven_v3"):  # takes no context
        prev = nxt = ""
    if prev:
        body["previous_text"] = prev
    if nxt:
        body["next_text"] = nxt
    if script.get("language_code"):
        body["language_code"] = script["language_code"]
    req = urllib.request.Request(API.format(voice=script["voice_id"]), data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"})
    for wait in (2, 5, 10, 0):
        try:
            with urllib.request.urlopen(req, timeout=180) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            if error.code == 429 and wait:
                time.sleep(wait)
                continue
            raise SystemExit(f"{error.code} {error.read().decode()[:400]}") from error


def generate(args, root: pathlib.Path) -> None:
    script = json.loads(args.script.read_text())
    key = load_key(root)
    lines = script["lines"]
    takes = args.takes or script.get("takes", 3)
    args.out.mkdir(parents=True, exist_ok=True)
    jobs = [(i, k) for i in range(len(lines)) for k in range(1, takes + 1) if not (args.out / f"line{i:02d}_take{k}.json").exists()]

    def run(job: tuple[int, int]) -> None:
        i, k = job
        text = spoken(lines[i]["text"])
        prev = " ".join(spoken(l["text"]) for l in lines[max(0, i - 2):i])
        nxt = spoken(lines[i + 1]["text"]) if i + 1 < len(lines) else ""
        result = request(key, script, text, prev, nxt, 1000 + 17 * i + k)
        lead = len(script["tag"]) + 1 if script.get("tag") else 0
        if lead and "".join(result["alignment"]["characters"]).startswith(script["tag"]):
            result["alignment"] = {key: value[lead:] for key, value in result["alignment"].items()}
        (args.out / f"line{i:02d}_take{k}.mp3").write_bytes(base64.b64decode(result["audio_base64"]))
        (args.out / f"line{i:02d}_take{k}.json").write_text(json.dumps({"text": text, "alignment": result["alignment"]}))

    with concurrent.futures.ThreadPoolExecutor(WORKERS) as pool:
        list(pool.map(run, jobs))
    print(f"generated {len(jobs)} takes")


def edges(mp3: pathlib.Path) -> tuple[float, float]:
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(mp3), "-af", "silencedetect=n=-48dB:d=0.04", "-f", "null", "-"], capture_output=True, text=True).stderr
    total = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)], capture_output=True, text=True).stdout)
    starts = [float(x.split("silence_start: ")[1].split()[0]) for x in log.splitlines() if "silence_start" in x]
    ends = [float(x.split("silence_end: ")[1].split()[0]) for x in log.splitlines() if "silence_end" in x]
    head = ends[0] if starts and starts[0] <= 0.01 and ends else 0.0
    tail = starts[-1] if starts and (len(ends) < len(starts) or ends[-1] >= total - 0.01) else total
    return max(0.0, head - 0.06), min(total, tail + 0.12)


def pick(folder: pathlib.Path, i: int, chosen: int | None) -> int:
    if chosen:
        return chosen
    takes = sorted(folder.glob(f"line{i:02d}_take*.mp3"))
    lengths = {int(p.stem.split("take")[1]): (lambda e: e[1] - e[0])(edges(p)) for p in takes}
    median = statistics.median(lengths.values())
    return min(lengths, key=lambda k: abs(lengths[k] - median))


def build(args) -> None:
    script = json.loads(args.script.read_text())
    folder = args.out
    pieces, words, cursor, report = [], [], 0.0, []
    for i, line in enumerate(script["lines"]):
        take = pick(folder, i, line.get("take"))
        mp3 = folder / f"line{i:02d}_take{take}.mp3"
        a, b = edges(mp3)
        alignment = json.loads((folder / f"line{i:02d}_take{take}.json").read_text())["alignment"]
        starts, ends = alignment["character_start_times_seconds"], alignment["character_end_times_seconds"]
        pace = line.get("tempo", 1.0)  # above 1 is faster; the pitch stays
        waits = {int(n): s for n, s in line.get("waits", {}).items()}  # {"4": 0.5}: half a second of silence before the fifth word
        pos, begin = 0, a
        for n, token in enumerate(tokens_of(line["text"])):
            j = pos + len(token["say"])
            if n in waits:
                middle = (ends[pos - 2] + starts[pos]) / 2
                pieces.append((mp3, begin, middle, pace, waits[n]))
                begin, cursor = middle, cursor + waits[n]
            words.append({"text": token["text"], "start": round(cursor + (starts[pos] - a) / pace, 3), "end": round(cursor + (ends[j - 1] - a) / pace, 3), "line": i})
            pos = j + 1
        gap = line.get("gap_after", 0.22)
        pieces.append((mp3, begin, b, pace, gap))
        report.append({"line": i, "take": take, "start": round(cursor, 3), "length": round((b - a) / pace + sum(waits.values()), 3), "gap_after": gap})
        cursor += (b - a) / pace + gap
    inputs, chains = [], []
    for k, (mp3, a, b, pace, gap) in enumerate(pieces):
        inputs += ["-i", str(mp3)]
        speed = f"atempo={pace}," if pace != 1 else ""
        chains.append(f"[{k}:a]aresample={RATE},aformat=channel_layouts=mono,atrim={a}:{b},asetpts=N/SR/TB,{speed}afade=t=in:d=0.015,afade=t=out:st={(b - a) / pace - 0.03}:d=0.03,apad=pad_dur={gap}[p{k}]")
    concat = "".join(f"[p{k}]" for k in range(len(pieces))) + f"concat=n={len(pieces)}:v=0:a=1[out]"
    subprocess.run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(chains + [concat]), "-map", "[out]", "-c:a", "pcm_s24le", str(folder / "vo.wav")], check=True)
    (folder / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1))
    (folder / "takes.json").write_text(json.dumps(report, indent=1))
    print(f"{len(words)} words, {cursor:.2f} s -> {folder}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Voice a reel line by line with takes, then assemble the chosen takes with hand-set gaps")
    parser.add_argument("command", choices=["gen", "build", "all"])
    parser.add_argument("script", type=pathlib.Path, help="reels/<id>/script.json with a lines array")
    parser.add_argument("--out", type=pathlib.Path, required=True, help="studio/public/vo/<id>")
    parser.add_argument("--takes", type=int, default=0)
    args = parser.parse_args()
    root = pathlib.Path(__file__).resolve().parent.parent
    if args.command in ("gen", "all"):
        generate(args, root)
    if args.command in ("build", "all"):
        build(args)


if __name__ == "__main__":
    main()
