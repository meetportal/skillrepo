import json
import pathlib

here = pathlib.Path(__file__).resolve().parent
w = json.loads((here.parents[1] / "studio/public/vo/13-hinglish-marker-board/words.json").read_text())


def t(i: int) -> int:
    return round(w[i]["start"] * 30) + 6


ERASE = 208
PAN_B2 = 366
PAN_C = 538
END = t(41) - 10
FLIP = END - 14
cues = []


def c(frame: int, name: str, db: float) -> None:
    cues.append({"t": round(max(0, frame) / 30, 3), "name": name, "db": db})


c(0, "13-cap", -19)
c(3, "13-marker-short", -36)
c(t(5) - 1, "pop", -26)
c(t(7), "swoosh", -30)
c(t(7) + 14, "swoosh", -31)
c(t(9) - 1, "pop", -24)
c(t(10) - 1, "13-marker", -30)
c(t(10) - 1, "impact", -19)
c(t(10) + 4, "13-slap", -21)
c(ERASE, "13-eraser", -22)
c(ERASE + 10, "13-eraser", -24)
c(t(11) - 3, "13-marker", -33)
for i in (13, 14, 15):
    c(t(i) - 2, "13-marker-short", -35)
c(t(17) - 4, "13-marker-short", -35)
c(t(19) - 2, "13-marker-short", -33)
c(PAN_B2, "whoosh", -25)
c(t(20) + 1, "13-slap", -17)
c(t(21) - 1, "13-slap", -17)
c(t(22) - 1, "13-slap", -17)
c(t(23) - 1, "13-marker-short", -33)
c(t(25) - 1, "13-marker-short", -35)
c(t(26) - 4, "13-marker-short", -35)
c(t(28) - 1, "13-marker", -33)
c(t(29) + 1, "13-marker-short", -31)
c(PAN_C, "whoosh", -24)
c(PAN_C + 10, "13-marker", -33)
c(t(33) - 1, "13-marker", -30)
c(t(33) - 1, "impact", -25)
c(t(35) - 1, "13-marker-short", -34)
c(t(37), "13-slap", -13)
c(t(38) - 1, "13-marker-short", -34)
c(t(39) - 1, "13-marker-short", -33)
c(t(40) + 6, "13-marker", -32)
c(FLIP, "13-flip", -15)
c(FLIP + 3, "impact", -23)
c(FLIP + 47, "ding", -18)
(here / "cues.json").write_text(json.dumps(cues, indent=1))
shots = [("1_hook", 0, t(5) - 2), ("2_wrong_way", t(5) - 2, ERASE), ("3_right_way", ERASE, PAN_B2), ("4_rules", PAN_B2, PAN_C), ("5_brand", PAN_C, t(37) - 6), ("6_payoff", t(37) - 6, FLIP), ("end", FLIP, END + 96)]
(here / "shots.json").write_text(json.dumps([{"id": a, "from": b, "to": e, "what": a} for a, b, e in shots], indent=1))
print(len(cues), shots)
