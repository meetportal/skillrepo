import argparse
import json
import pathlib


def main() -> None:
    parser = argparse.ArgumentParser(description="Write placeholder word timings for a script so a starter can be previewed before it is voiced")
    parser.add_argument("script", help="script.json with a script field")
    parser.add_argument("--out", required=True, help="words.json to write")
    args = parser.parse_args()
    text = json.loads(pathlib.Path(args.script).read_text())["script"]
    words = []
    clock = 0.0
    for raw in text.split():
        shown = raw.split("=")[0]
        dur = 0.12 + 0.055 * len(shown)
        words.append({"text": shown, "start": round(clock, 2), "end": round(clock + dur, 2)})
        clock += dur + 0.08 + (0.35 if shown[-1] in ".?!:" else 0)
    pathlib.Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    pathlib.Path(args.out).write_text(json.dumps(words, ensure_ascii=False, indent=1) + "\n")
    for i, w in enumerate(words):
        print(i, w["text"])


if __name__ == "__main__":
    main()
