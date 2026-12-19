import json
import pathlib

root = pathlib.Path(__file__).resolve().parent
words = json.loads((root / "../../studio/public/vo/05-hinglish-chat-story/words.json").read_text())


def t(i):
    return round(words[i]["start"] * 30) + 6


SEND = 3
VOICE = 10
TR1 = t(0) - 1
DIAG = t(6) - 5
BURN = t(15) + 10
TR3 = t(16) - 4
CHECK = t(22) - 8
CHIP_AT = [t(17), t(19), t(20), t(21)]
CHIP_OUT = CHECK - 13
ROW_AT = [t(25), t(29), t(33), t(40)]
TR5 = t(44) - 4
REPLY_TYPE = t(44) - 20
END_AT = t(47) - 2
REPLY = END_AT - 28
BLOOM = REPLY + 12
CARD = BLOOM + 8
cues = []


def add(frame, name, db):
    cues.append({"t": round(max(0, frame) / 30, 3), "name": name, "db": db})


add(SEND, "05-send", -14)
add(SEND, "impact", -26)
for f in (SEND, VOICE, TR1, DIAG, TR3, TR5):
    add(f, "05-pop", -20)
add(BURN, "05-thud", -10)
add(BURN, "05-sub", -8)
for f in CHIP_AT:
    add(f, "05-chip", -16)
add(CHIP_OUT, "swoosh", -20)
add(CHECK, "05-pop", -18)
add(CHECK, "impact", -20)
for f in ROW_AT:
    add(f, "05-tick", -14)
add(ROW_AT[3] + 2, "05-sub", -14)
add(REPLY_TYPE, "05-type", -22)
add(REPLY, "05-send", -13)
add(BLOOM, "05-bloom", -17)
add(CARD, "impact", -16)
add(CARD + 14, "05-sting", -14)
add(CARD + 44, "05-pop", -16)
add(CARD + 44, "impact", -20)
cues.sort(key=lambda c: c["t"])
(root / "cues.json").write_text(json.dumps(cues, indent=1))
shots = [
    {"id": "1_send", "from": 0, "to": DIAG, "what": "hook"},
    {"id": "2_one_domain", "from": DIAG, "to": TR3, "what": "diagram and burn"},
    {"id": "3_missing", "from": TR3, "to": CHECK, "what": "chips"},
    {"id": "4_checklist", "from": CHECK, "to": REPLY_TYPE, "what": "checklist"},
    {"id": "5_reply", "from": REPLY_TYPE, "to": CARD, "what": "reply and bloom"},
    {"id": "end", "from": CARD, "to": END_AT + 112, "what": "end card"},
]
(root / "shots.json").write_text(json.dumps(shots, indent=1))
print(len(cues), "cues", END_AT + 112)
