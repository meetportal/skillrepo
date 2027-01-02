"""Start a new film from the starter or from an example.

.venv/bin/python tools/new_reel.py --from plain-list --id 20-english-bakery --comp Bakery
Makes studio/src/v4/reel<number>/ (film.ts, index.tsx, entry.ts) and reels/<id>/script.json."""
import argparse
import json
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
V4 = ROOT / "studio/src/v4"
p = argparse.ArgumentParser(description="Start a new film from the starter or from an example")
p.add_argument("--from", dest="src", required=True, help="plain-list (the starter, 18 s), plain-list-short (ten seconds), or the number of an example film")
p.add_argument("--id", required=True, help="number-language-slug, for example 20-english-bakery")
p.add_argument("--comp", required=True, help="name of the composition, letters and digits, for example Bakery")
a = p.parse_args()
m = re.fullmatch(r"(\d{2,3})-(english|hinglish)-[a-z0-9-]+", a.id)
if not m:
    raise SystemExit("id must look like 20-english-some-slug or 20-hinglish-some-slug")
if not re.fullmatch(r"[A-Z][A-Za-z0-9]+", a.comp):
    raise SystemExit("comp must be letters and digits only and begin with a capital, for example Bakery")
number, language = m[1], m[2]
code = V4 / (f"starter-{a.src}" if a.src.startswith("plain-list") else f"reel{a.src}")
if not code.is_dir():
    raise SystemExit(f"nothing to start from: {code.relative_to(ROOT)} is not there; use plain-list, plain-list-short or {', '.join(sorted(q.name[4:] for q in V4.glob('reel*')))}")
dest, reel = V4 / f"reel{number}", ROOT / "reels" / a.id
if dest.exists() or (reel / "film.json").exists():
    raise SystemExit(f"film {number} already exists")
shutil.copytree(code, dest)
(dest / "script.json").unlink(missing_ok=True)
old_id = re.search(r'id: "([^"]+)"', (dest / "film.ts").read_text())[1]
old_comp = re.search(r'single\("([A-Za-z0-9]+)"', (dest / "entry.ts").read_text())[1]
for path in dest.rglob("*.ts*"):
    path.write_text(path.read_text().replace(old_id, a.id).replace(old_comp, a.comp))
reel.mkdir(parents=True, exist_ok=True)
(reel / "script.json").write_text(json.dumps({"title": a.comp, "language": language, "script": "The words of the film, at most 45."}, indent=1) + "\n")
print(f"made {dest.relative_to(ROOT)} and {reel.relative_to(ROOT)}")
print(f"next: texts, reads, acts and frames into film.ts, then from studio/: bun ../tools/stays_check.ts src/v4/reel{number}/film.ts")
