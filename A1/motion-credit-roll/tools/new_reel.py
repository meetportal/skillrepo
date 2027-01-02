import argparse
import json
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
def source_reel(number: str) -> tuple[pathlib.Path, str]:
    starter = ROOT / "studio" / "src" / "v4" / f"starter-{number}"
    if starter.is_dir():
        return starter, f"starter-{number}"
    folders = sorted((ROOT / "reels").glob(f"{number}-*"))
    if not folders:
        raise SystemExit(f"no reels/{number}-* folder")
    code = ROOT / "studio" / "src" / "v4" / f"reel{number}"
    if code.is_dir():
        return code, folders[0].name
    raise SystemExit(f"reel {number} has no code folder under studio/src/v4")


def main() -> None:
    parser = argparse.ArgumentParser(description="Start a new reel in the style of an existing one")
    parser.add_argument("--from", dest="src", required=True, help="starter or example to begin from: credit-roll, or the number of an example film")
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
    old_comp = re.search(r'single\("([A-Za-z0-9]+)"', (dest / "entry.ts").read_text()).group(1)
    for path in dest.rglob("*.ts*"):
        text = path.read_text()
        text = text.replace(src_id, args.id).replace(old_comp, args.comp)
        path.write_text(text)

    reel_dir.mkdir(parents=True)
    (dest / "script.json").unlink(missing_ok=True)
    (reel_dir / "script.json").write_text(json.dumps({"title": args.comp, "language": language, "voice": "", "script": "Write the script here."}, indent=1) + "\n")
    print(f"created studio/src/v4/reel{number} (from {args.src}, composition {args.comp}) and reels/{args.id}")
    print("next: lines, keys and acts into film.ts, run tools/credit_check.ts on it, then stills")


if __name__ == "__main__":
    main()
