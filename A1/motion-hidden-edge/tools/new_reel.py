"""Start a new film from the starter or from an example film.

.venv/bin/python tools/new_reel.py --from hidden-edge --id 20-english-some-slug --comp SomeName      (--from 316 begins with an example film)"""
import argparse
import json
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
V4 = ROOT / "studio/src/v4"

p = argparse.ArgumentParser()
p.add_argument("--from", dest="src", required=True, help="hidden-edge for the starter, or the number of an example film")
p.add_argument("--id", required=True, help="for example 20-english-fresh-bread")
p.add_argument("--comp", required=True, help="name of the Remotion composition, for example FreshBread")
a = p.parse_args()

m = re.fullmatch(r"(\d{2,3})-(english|hinglish)-[a-z0-9-]+", a.id)
if not m:
    raise SystemExit("id must look like 20-english-some-slug or 20-hinglish-some-slug")
if not re.fullmatch(r"[A-Z][A-Za-z0-9]*", a.comp):
    raise SystemExit("comp must begin with a capital and hold only letters and digits")
code = V4 / f"starter-{a.src}"
old = f"starter-{a.src}"
if not code.is_dir():
    code = V4 / f"reel{a.src}"
    found = sorted((ROOT / "reels").glob(f"{a.src}-*"))
    if not code.is_dir() or not found:
        raise SystemExit(f"nothing called {a.src}; use hidden-edge or the number of a film in reels/")
    old = found[0].name
dest, reel = V4 / f"reel{m[1]}", ROOT / "reels" / a.id
if dest.exists() or (reel / "script.json").exists():
    raise SystemExit(f"film {m[1]} exists already")
shutil.copytree(code, dest)
(dest / "script.json").unlink(missing_ok=True)
was = re.search(r'single\("([A-Za-z0-9]+)"', (dest / "entry.ts").read_text())[1]
for f in dest.glob("*.ts*"):
    f.write_text(f.read_text().replace(old, a.id).replace(was, a.comp))
reel.mkdir(parents=True, exist_ok=True)
(reel / "script.json").write_text(json.dumps({"title": a.comp, "language": m[2], "voice_name": "", "script": ""}, indent=1) + "\n")
print(f"made studio/src/v4/{dest.name} (composition {a.comp}) and reels/{a.id}")
print("next: write edges, words and frames into film.ts, run tools/edge_check.ts on it, then stills; see SKILL.md")
