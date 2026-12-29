import argparse
import json
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
VOICES = {
    "english": {"voice_id": "nPczCjzI2devNBz1zQrb", "voice_name": "Brian (ElevenLabs premade)", "language_code": "en", "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.3, "speed": 1.0}},
    "hinglish": {"voice_id": "hpp4J3VqNfWAUOO0d1Us", "voice_name": "Bella (ElevenLabs premade)", "language_code": "hi", "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35, "speed": 1.0}},
}


def source_reel(number: str) -> tuple[pathlib.Path, str]:
    starter = ROOT / "studio" / "src" / "v4" / f"starter-{number}"
    if starter.is_dir():
        return starter, f"starter-{number}"
    folders = sorted((ROOT / "reels").glob(f"{number}-*"))
    if not folders:
        raise SystemExit(f"no reels/{number}-* folder")
    for version in ("v4", "v3", "v2"):
        code = ROOT / "studio" / "src" / version / f"reel{number}"
        if code.is_dir():
            return code, folders[0].name
    raise SystemExit(f"reel {number} has no code folder under studio/src/v2, v3 or v4")


def main() -> None:
    parser = argparse.ArgumentParser(description="Start a new reel in the style of an existing one")
    parser.add_argument("--from", dest="src", required=True, help="reference reel number, for example 16, or a starter name: bento-grid, clay-stopmotion, comic-page, evidence-board, fable-book, gps-reroute, gradient-flow, infinite-zoom, instruction-manual, launch-film, living-type, lock-screen, marble-jar, metro-map, neon-sign, newsprint, one-shape, pixel-quest, pocket-pet, receipt-printer, recipe, red-pen, search-bar, shadow-puppets, shell-game, slot-machine, sorting-line, split-flap, sports-broadcast, stained-glass, stock-ticker, tier-list, time-freeze, tower-stack, type-tunnel, vital-signs, warmup-calendar, weather-map, word-guess, xray-scanner")
    parser.add_argument("--id", required=True, help="new reel id, for example 20-english-warmup-collage")
    parser.add_argument("--comp", required=True, help="Remotion composition id, for example WarmupCollage")
    args = parser.parse_args()

    match = re.fullmatch(r"(\d{2,3})-(english|hinglish)-[a-z0-9-]+", args.id)
    if not match:
        raise SystemExit("id must look like 20-english-some-slug or 20-hinglish-some-slug")
    number, language = match.group(1), match.group(2)
    code, src_id = source_reel(args.src)
    dest = ROOT / "studio" / "src" / "v4" / f"reel{number}"
    reel_dir = ROOT / "reels" / args.id
    if dest.exists() or reel_dir.exists():
        raise SystemExit(f"reel {number} already exists")

    shutil.copytree(code, dest)
    version = code.parent.name
    if version != "v4":
        for path in dest.rglob("*.ts*"):
            text = re.sub(r'from "\.\./(?!\.\.)([^"]+)"', rf'from "../../{version}/\1"', path.read_text())
            path.write_text(text)
        comp = re.findall(r"export const ([A-Za-z0-9]+): React\.FC", (dest / "index.tsx").read_text())[-1]
        (dest / "entry.ts").write_text(f'import {{ registerRoot }} from "remotion";\nimport {{ single }} from "../single";\nimport {{ {comp} }} from ".";\nimport {{ DURATION }} from "./timing";\n\nregisterRoot(single("{comp}", {comp} as never, DURATION));\n')
    old_comp = re.search(r'single\("([A-Za-z0-9]+)"', (dest / "entry.ts").read_text()).group(1)
    for path in dest.rglob("*.ts*"):
        text = path.read_text()
        text = text.replace(src_id, args.id).replace(old_comp, args.comp)
        path.write_text(text)

    reel_dir.mkdir(parents=True)
    script_src = code / "script.json" if src_id.startswith("starter-") else ROOT / "reels" / src_id / "script.json"
    script = json.loads(script_src.read_text())
    (dest / "script.json").unlink(missing_ok=True)
    script.update(VOICES[language] if script.get("language") != language else {})
    script.update({"title": f"{args.comp} ({language})", "language": language, "script": "Write the script here, at most 50 words."})
    (reel_dir / "script.json").write_text(json.dumps(script, ensure_ascii=False, indent=1) + "\n")
    film = code / "film.json"
    if film.exists():      # type films: one film.json instead of beats, no template for the end
        (dest / "film.json").unlink(missing_ok=True)
        (reel_dir / "film.json").write_text(film.read_text())
        for path in dest.rglob("*.ts*"):
            path.write_text(re.sub(r"\bStarter\b", "Film", path.read_text()))
        skill = src_id.replace("starter-", "motion-")
        print(f"created studio/src/v4/reel{number} (from {src_id}, composition {args.comp}) and reels/{args.id}")
        print(f"next, as in skills/{skill}/SKILL.md: set the number of frames in studio/src/v4/reel{number}/entry.ts and in reels/{args.id}/film.json, throw away the scenes you do not need, "
              "write grounds, spoken, bed and sounds into film.json. script.json is only needed if a voice is recorded")
        return
    beats = {
        "end_len": 132,
        "shots": [{"id": "1_hook", "word": 0, "offset": -6}, {"id": "end", "word": -1, "offset": -6}],
        "cues": [{"word": 0, "offset": -2, "name": "pop", "db": -24}],
    }
    (reel_dir / "beats.json").write_text(json.dumps(beats, indent=1) + "\n")
    print(f"created studio/src/v4/reel{number} (from reel {args.src}, composition {args.comp}) and reels/{args.id}")
    needs = sorted({m for path in dest.rglob("*.ts*") for m in re.findall(rf"public/vo/{re.escape(args.id)}/([a-z_]+\.json)", path.read_text())} - {"words.json"})
    if "bars.json" in needs:
        print(f"this style also reads bars.json: after voicing run .venv/bin/python tools/vo_bars.py {args.id}")
    for extra in needs:
        if extra != "bars.json":
            print(f"this style also reads {extra} from studio/public/vo/{args.id}; see the reference reel for how it was made")
    print("next: write the script, voice it, rewrite the beats in timing.ts and index.tsx, fill beats.json, then run tools/beats.py and tools/build.sh")


if __name__ == "__main__":
    main()
