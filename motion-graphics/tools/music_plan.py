import argparse
import json
import math
import pathlib

NEG = ["vocals", "lyrics", "choir", "epic", "cinematic trailer", "orchestral", "ukulele", "whistling", "corporate piano", "busy lead melody"]
KEEP = ["silence", "ending", "stop", "fade out"]
MOODS = {
    "hook": ("[Hook] {sparse catchy motif, tension, leaves space}", ["catchy hook", "sparse"], []),
    "problem": ("[Problem] {light groove under a voiceover, slightly uneasy}", ["under voiceover", "sparse", "soft kick"], ["big drums"]),
    "turn": ("[Turn] {drums stop, just a filtered pad holding one chord}", ["ambient", "filtered pad", "suspended"], ["drums", "kick"]),
    "fix": ("[Fix] {confident steady groove enters, warm, moving forward}", ["under voiceover", "steady groove", "warm bass"], ["big drums"]),
    "payoff": ("[Payoff] {full groove returns on the downbeat, bright, satisfied, keeps going}", ["full groove", "uplifting"], KEEP),
    "tag": ("[Tag] {the same groove continues without a break, then one clean stab on the final beat}", ["full groove", "uplifting"], ["silence", "fade out"]),
}


def main() -> None:
    parser = argparse.ArgumentParser(description="Write reels/<id>/music.json with sections cut to the voice")
    parser.add_argument("reel")
    parser.add_argument("--style", required=True, help="comma separated styles, key and instruments")
    parser.add_argument("--sections", required=True, help="line where each section starts, like problem=2,turn=5,fix=6,payoff=11")
    parser.add_argument("--vo-at", type=float, default=0.2)
    parser.add_argument("--hold", type=float, default=2.6)
    args = parser.parse_args()
    takes = json.loads(pathlib.Path(f"studio/public/vo/{args.reel}/takes.json").read_text())
    end = takes[-1]["start"] + takes[-1]["length"] + args.vo_at + args.hold
    total = math.ceil(end * 2) * 500
    marks = [("hook", 0)]
    for part in args.sections.split(","):
        name, line = part.split("=")
        beat = round((takes[int(line)]["start"] + args.vo_at) * 2) * 500
        marks.append((name, max(beat, marks[-1][1] + 3000)))
    marks.append(("tag", max(total - 3000, marks[-1][1] + 3000)))
    total = max(total, marks[-1][1] + 3000)
    styles = ["120 BPM", *[s.strip() for s in args.style.split(",")]]
    chunks = []
    for (name, at), (_, nxt) in zip(marks, marks[1:] + [("end", total)]):
        text, plus, minus = MOODS[name]
        chunks.append({"text": text, "duration_ms": nxt - at, "positive_styles": styles + plus, "negative_styles": NEG + minus, "context_adherence": "high"})
    path = pathlib.Path(f"reels/{args.reel}/music.json")
    path.write_text(json.dumps({"model_id": "music_v2_5", "composition_plan": {"chunks": chunks}}, indent=1))
    print(args.reel, total / 1000, [(n, a / 1000) for n, a in marks])


if __name__ == "__main__":
    main()
