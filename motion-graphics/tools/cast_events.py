"""Sound events of a film: play.py sounds(film) plus film.json "sounds" (times like everywhere) -> out/cast/<id>/events.json and shots.json"""
import json
import sys

import cast_core as cc

F = cc.Film(sys.argv[1]); E = list(F.play.sounds(F)) if F.play and hasattr(F.play, "sounds") else []
E += [dict(e, t=round(F.t(e["at"]), 3)) for e in F.d.get("sounds", [])]
for e in E: e.pop("at", None)
E = sorted((e for e in E if 0 <= e["t"] < F.duration), key=lambda e: e["t"])
(F.out / "events.json").write_text(json.dumps({"duration": F.duration, "vo_at": F.vo_at, "vo": F.d.get("voice") or F.id, "clear": F.d.get("clear", 9), "events": E}, indent=1))
(F.out / "shots.json").write_text(json.dumps([{"id": s["name"], "from": s["f0"], "to": s["f1"], "what": s.get("what", "")} for s in F.shots]))
print(len(E), "events")
