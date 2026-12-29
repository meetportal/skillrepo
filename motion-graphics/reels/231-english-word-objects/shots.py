#!/usr/bin/env python3
"""Shot list for tools/qa.py, from the storyboard table. python shots.py <out.json>"""
import json, re, sys
from pathlib import Path
rows = re.findall(r"^\| (\d+) to (\d+) \| .*? \| (.*?) \|", (Path(__file__).parent / "storyboard.md").read_text(), re.M)
Path(sys.argv[1]).write_text(json.dumps([{"id": f"c{i + 1}", "from": int(a), "to": int(b), "what": w} for i, (a, b, w) in enumerate(rows)]))
