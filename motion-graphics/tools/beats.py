import argparse
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
FPS = 30
VO_LEAD = 6


def main() -> None:
    parser = argparse.ArgumentParser(description="Turn reels/<id>/beats.json into shots.json and cues.json using the voice word timings")
    parser.add_argument("reel", help="reel id, for example 16-english-retro-collage")
    args = parser.parse_args()

    reel_dir = ROOT / "reels" / args.reel
    beats = json.loads((reel_dir / "beats.json").read_text())
    words = json.loads((ROOT / "studio" / "public" / "vo" / args.reel / "words.json").read_text())

    def frame(entry: dict) -> int:
        if "frame" in entry:
            return int(entry["frame"])
        word = words[entry["word"]]
        return round(word["start"] * FPS) + VO_LEAD + int(entry.get("offset", 0))

    marks = [(s["id"], frame(s)) for s in beats["shots"]]
    end = marks[-1][1] + int(beats.get("end_len", 132))
    shots = [{"id": sid, "from": start, "to": marks[i + 1][1] if i + 1 < len(marks) else end, "what": sid} for i, (sid, start) in enumerate(marks)]
    shots[0]["from"] = 0
    (reel_dir / "shots.json").write_text(json.dumps(shots, indent=1) + "\n")

    sfx_dir = ROOT / "studio" / "public" / "sfx"
    cues = []
    for c in beats["cues"]:
        if not (sfx_dir / f"{c['name']}.wav").exists():
            raise SystemExit(f"no studio/public/sfx/{c['name']}.wav")
        cues.append({"t": round(max(frame(c), 0) / FPS, 3), "name": c["name"], "db": c.get("db", -24)})
    cues.sort(key=lambda c: c["t"])
    (reel_dir / "cues.json").write_text(json.dumps(cues, indent=1) + "\n")
    print(f"{len(shots)} shots, {len(cues)} cues, {end} frames ({end / FPS:.1f} s)")


if __name__ == "__main__":
    main()
