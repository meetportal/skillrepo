import json
import pathlib

root = pathlib.Path(__file__).resolve().parent
words = json.loads((root / "../../studio/public/vo/14-english-versus-split/words.json").read_text())


def t(i):
    return round(words[i]["start"] * 30) + 6


HARD = t(13) - 4
GOOD = t(27) - 4
FINAL = t(44) - 6
SPAM_AT = t(26)
INBOX_AT = t(47)
IRIS_AT = t(47) + 24
END_AT = IRIS_AT + 12
cues = []


def add(frame, name, db):
    cues.append({"t": round(max(0, frame) / 30, 3), "name": f"14-{name}", "db": db})


add(0, "whoosh", -14)
add(0, "hit", -14)
for k in (2, 6, 9):
    add(t(k) - 6, "whoosh", -15)
    add(t(k) + 3, "hit", -18)
add(HARD - 5, "whoosh", -13)
add(HARD + 9, "hit", -15)
for first, last in ((16, 17), (18, 19), (20, 21), (22, 23)):
    add(t(first) - 3, "tick", -24)
    add(t(last) + 4, "buzz", -17)
add(t(24), "whoosh", -22)
add(SPAM_AT - 14, "suck", -14)
add(SPAM_AT, "fail", -9)
add(SPAM_AT, "sub", -6)
add(SPAM_AT, "hit", -12)
add(GOOD - 5, "whoosh", -13)
add(GOOD + 10, "hit", -15)
add(t(28) - 1, "tick", -18)
for first, last in ((31, 32), (33, 34), (35, 39), (40, 42)):
    add(t(first) - 3, "tick", -24)
    add(t(last) + 4, "chime", -18)
for i in (35, 36, 38):
    add(t(i), "tick", -19)
add(FINAL - 4, "whoosh", -11)
add(FINAL + 12, "hit", -13)
add(t(44) + 4, "whoosh", -22)
add(INBOX_AT - 14, "suck", -14)
add(INBOX_AT, "chime", -11)
add(INBOX_AT, "hit", -12)
add(INBOX_AT, "sub", -7)
add(END_AT - 12, "sting", -14)
add(END_AT - 5 + 14, "tick", -18)
add(END_AT - 5 + 44, "hit", -15)
add(END_AT - 5 + 44, "tick", -16)
cues.sort(key=lambda c: c["t"])
(root / "cues.json").write_text(json.dumps(cues, indent=1))
shots = [
    {"id": "1_split", "from": 0, "to": HARD, "what": "split intro"},
    {"id": "2_hard", "from": HARD, "to": GOOD, "what": "hard way rows and spam"},
    {"id": "3_good", "from": GOOD, "to": FINAL, "what": "mail infra way rows"},
    {"id": "4_inbox", "from": FINAL, "to": END_AT, "what": "full sweep and inbox"},
    {"id": "end", "from": END_AT, "to": END_AT + 100, "what": "end card"},
]
(root / "shots.json").write_text(json.dumps(shots, indent=1))
print(len(cues), "cues", END_AT + 100, "frames")
