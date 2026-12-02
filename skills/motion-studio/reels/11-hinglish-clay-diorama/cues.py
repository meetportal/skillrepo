import json
import pathlib

here = pathlib.Path(__file__).resolve().parent
w = json.loads((here.parents[1] / "studio/public/vo/11-hinglish-clay-diorama/words.json").read_text())


def t(i: int) -> int:
    return round(w[i]["start"] * 30) + 6


ROOM, CRACK, ROOMS, WARM, AUTH, LIMIT, WIDE = t(7) - 6, t(17) - 3, t(21) - 8, t(27) - 8, t(32) - 10, t(37) - 6, t(43) - 8
END = t(47) - 14
cues = []


def c(frame: int, name: str, db: float) -> None:
    cues.append({"t": round(max(0, frame) / 30, 3), "name": name, "db": db})


for k, fr in enumerate([2, 30, 58, 80, 102, 120, 136, 150, 160, 172]):
    c(fr, "11-plop", -21 if k % 2 == 0 else -23)
cues.append({"word": 18, "frames": -2, "name": "11-crack", "db": -10})
cues.append({"word": 18, "frames": 14, "name": "11-thud", "db": -8})
cues.append({"word": 18, "frames": 15, "name": "11-squish", "db": -16})
c(ROOMS - 2, "11-whoosh", -17)
c(ROOMS + 4, "11-squish", -13)
c(t(21) - 1, "11-pop", -14)
c(t(23) - 2, "11-pop", -15)
c(t(24) + 1, "11-pop", -14)
c(WARM + 2, "11-whoosh", -20)
for fr in (t(28) - 4, t(29) - 6, t(29) + 4):
    c(fr, "11-bell", -23)
c(AUTH - 9, "11-squish", -12)
for k, i in enumerate((32, 33, 34)):
    cues.append({"word": i, "frames": -1, "name": f"11-lock{k + 1}", "db": -12})
cues.append({"word": 38, "frames": -6, "name": "11-whoosh", "db": -21})
for k in range(5):
    c(t(38) + 18 + k * 20, "11-plop", -25)
c(WIDE + 2, "11-whoosh", -20)
c(END - 14, "11-whoosh", -21)
c(END - 9, "11-squish", -17)
c(END + 30, "11-sting", -11)
(here / "cues.json").write_text(json.dumps(cues, indent=1))
shots = [("1_hook", 0, ROOM), ("2_room", ROOM, CRACK), ("3_crack", CRACK, ROOMS), ("4_rooms", ROOMS, WARM), ("5_warm", WARM, AUTH), ("6_auth", AUTH, LIMIT), ("7_limit", LIMIT, WIDE), ("8_wide", WIDE, END), ("end", END, END + 135)]
(here / "shots.json").write_text(json.dumps([{"id": a, "from": b, "to": e, "what": a} for a, b, e in shots], indent=1))
print(len(cues), shots)
