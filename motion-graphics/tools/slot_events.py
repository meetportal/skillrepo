"""Everything that makes a noise in the picture, as a list for slot_sound.py: drums, stops, levers, tokens, lamps, parts that lock."""
import json

import numpy as np

import slot_core as sc


def events(spec):
    ev = []
    for e in sc.Drums(spec).events():                            # drums that were already running when the film starts
        if e.get("end", e["t"]) <= 0.05:
            continue
        if e["t"] < 0:
            e["t"], e["speed"] = 0.0, [q for q in e["speed"] if q[0] >= 0]
        ev.append(e)
    for m in spec.get("moves", []):
        t = sc.when(spec, m["at"])
        for p in (m["part"] if isinstance(m["part"], list) else [m["part"]])[:1]:
            if p.endswith("lever") and "rx" in m["to"] and m["to"]["rx"] > 20:
                ev.append({"kind": "lever", "t": t, "dur": m.get("secs", 0.3) + 0.5})
            if p.endswith("needle") and m.get("secs", 0):
                ev.append({"kind": "gauge", "t": t, "dur": m["secs"]})
    for c in spec.get("coins", []):
        z = np.load(sc.OUT / spec["id"] / "coins" / f"{c['name']}.npz")
        t0, off = sc.when(spec, c["at"]), c.get("roll", 0)
        shot = sc.shot_at(spec, t0 + 0.01)
        for t, _, v, x, h in z["contacts"].tolist():
            tt = t0 + t - off
            if t < off or tt > shot["t1"] + 0.6:
                continue
            if c["kind"] == "slots":
                ev.append({"kind": "slotcoin", "t": tt, "pan": x})
            else:
                ev.append({"kind": "coin", "t": tt, "speed": min(v / 5, 1.0), "on": "floor" if h < 0.06 else "metal", "pan": max(-1, min(1, x * 1.6))})
    for e in spec.get("sounds", []):
        e = dict(e)
        e["t"] = sc.when(spec, e.pop("at"))
        if "until" in e:
            e["end"] = sc.when(spec, e.pop("until"))
        ev.append(e)
    return sorted([e for e in ev if e["t"] < spec["duration"]], key=lambda e: e["t"])


def write(rid, film="film.json"):
    spec = sc.load(rid, film)
    ev = events(spec)
    d = {"duration": spec["duration"], "vo": str(sc.ROOT / "studio/public/vo" / spec.get("vo", rid) / "vo.wav"), "vo_at": spec["vo_at"], "events": ev,
         "room": spec.get("room_tone", {"kind": "parlour", "rain": 0.5}), "hush": [[sc.when(spec, a), sc.when(spec, b)] for a, b in spec.get("hush", [])]}
    p = sc.OUT / rid / "events.json"
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(d))
    print(f"{len(ev)} sound events in {p}")
