import json
import pathlib

root = pathlib.Path(__file__).resolve().parent
words = json.loads((root / "../../studio/public/vo/15-hinglish-exploded-view/words.json").read_text())


def t(i):
    return round(words[i]["start"] * 30) + 6


OPEN = t(3) - 4
GAP_AT = [t(10) - 2, t(14) - 2, t(18) - 2, t(22) - 2]
SPLIT_AT = [t(11), t(12)]
WARM_AT = t(16)
LOCK_AT = [t(19), t(20), t(21)]
DIAL_AT = t(28) - 2
BRAND_AT = t(30)
CLOSE_AT = t(37) - 6
STEP = 5
CLUNK_AT = CLOSE_AT + STEP * 4 + 8
SWEEP_AT = CLUNK_AT + 4
END_AT = t(40) + 16
OUT_LAST = END_AT - 10
cues = []


def add(frame, name, db):
    cues.append({"t": round(max(0, frame) / 30, 3), "name": f"15-{name}", "db": db})


add(0, "sweep", -20)
add(0, "hit", -17)
add(OPEN - 2, "click", -12)
add(OPEN, "whir", -18)
add(OPEN - 4, "whoosh", -17)
for g in GAP_AT:
    add(g - 4, "whoosh", -15)
    add(g, "whir-short", -21)
    add(g + 10, "click", -12)
    add(g + 10, "thunk", -19)
for s in SPLIT_AT:
    add(s, "click", -15)
add(WARM_AT, "sweep", -22)
for a in LOCK_AT:
    add(a, "tick", -14)
add(DIAL_AT, "whir-short", -18)
add(DIAL_AT + 10, "click", -15)
add(BRAND_AT, "hit", -16)
add(CLOSE_AT - 4, "whir", -18)
for k in range(4):
    add(CLOSE_AT + k * STEP + 6, "click", -13)
add(CLUNK_AT, "clunk", -9)
add(CLUNK_AT, "thunk", -8)
add(CLUNK_AT, "hit", -14)
add(SWEEP_AT, "sweep", -16)
add(OUT_LAST, "sting", -14)
add(OUT_LAST + 14, "click", -17)
add(OUT_LAST + 50, "hit", -15)
add(OUT_LAST + 50, "click", -15)
cues.sort(key=lambda c: c["t"])
(root / "cues.json").write_text(json.dumps(cues, indent=1))
shots = [
    {"id": "1_closed", "from": 0, "to": OPEN, "what": "closed unit"},
    {"id": "2_domains", "from": OPEN, "to": GAP_AT[1], "what": "domains"},
    {"id": "3_inboxes", "from": GAP_AT[1], "to": GAP_AT[2], "what": "inboxes"},
    {"id": "4_auth", "from": GAP_AT[2], "to": GAP_AT[3], "what": "auth rings"},
    {"id": "5_limit", "from": GAP_AT[3], "to": BRAND_AT, "what": "limiter"},
    {"id": "6_brand", "from": BRAND_AT, "to": CLOSE_AT, "what": "whole stack"},
    {"id": "7_close", "from": CLOSE_AT, "to": END_AT, "what": "reassembly"},
    {"id": "end", "from": END_AT, "to": END_AT + 96, "what": "end card"},
]
(root / "shots.json").write_text(json.dumps(shots, indent=1))
print(len(cues), "cues", END_AT + 96)
