import json
import pathlib

root = pathlib.Path(__file__).resolve().parent
words = json.loads((root / "../../studio/public/vo/07-hinglish-paper-zine/words.json").read_text())


def t(i):
    return round(words[i]["start"] * 30) + 6


def ev(n):
    return n - n % 2


cut = {"burn": ev(t(8) - 8), "infra": ev(t(15) - 8), "warm": ev(t(22) - 6), "auth": ev(t(27) - 8), "limit": ev(t(34) - 4), "final": ev(t(39))}
lead = 6
end = ev(t(43) + 6)
cues = []


def add(frame, name, db, length=None):
    cue = {"t": round(frame / 30, 3), "name": f"07-{name}", "db": db}
    if length:
        cue["len"] = length
    cues.append(cue)


add(0, "slap", -15)
add(0, "rustle", -22)
add(t(1), "slap", -17)
add(ev(t(3) - 2), "rustle", -22)
for i in range(0, 8, 2):
    add(ev(t(4) - 4 + i * 4), "slap", -21)
add(ev(t(5)), "scribble", -16)
add(ev(t(6)), "stamp", -13)
add(ev(t(6)), "slap", -16)
add(cut["burn"] - lead, "tear", -12)
add(cut["burn"], "slap", -16)
add(t(9) - 4, "fire", -10)
add(t(10), "fire", -13)
add(ev(t(11) - 2), "tear", -13)
add(t(12), "rustle", -21)
add(ev(t(13) - 6), "slap", -15)
add(cut["infra"] - lead, "sheet", -15)
add(cut["infra"] - 4, "stamp", -16)
for k in range(3):
    add(cut["infra"] + 4 + k * 4, "slap", -18)
add(cut["warm"] - lead, "tear", -12)
add(ev(t(23)) - 4, "slap", -19)
add(ev(t(24)), "rustle", -18)
add(cut["auth"] - lead, "stamp", -12)
for i in (27, 28, 29):
    add(ev(t(i)) - 2, "sheet", -22, 0.3)
s = ev(t(30))
for k in range(3):
    add(s + k * 6, "stamp", -13)
add(cut["limit"] - lead, "tear", -14)
add(ev(t(34)) - 2, "rustle", -20)
move = cut["limit"] + 6
add(move, "sheet", -20, 0.3)
add(move + 12, "slap", -16)
send = ev(t(37))
for k in range(0, 6, 2):
    add(send + k * 8, "rustle", -24)
add(cut["final"] - 2, "slap", -12)
add(cut["final"] - 2, "stamp", -16)
for i in (39, 40, 41, 42):
    add(ev(t(i)) - 2, "rustle", -20)
add(end - lead, "sheet", -16)
add(end, "slap", -18)
add(end + 30, "stamp", -11)
add(end + 30, "sting", -15)
add(end + 60, "stamp", -17)
cues.sort(key=lambda c: c["t"])
(root / "cues.json").write_text(json.dumps(cues, indent=1))
print(len(cues), "cues")
