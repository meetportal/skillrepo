import json
import pathlib

here = pathlib.Path(__file__).resolve().parent
w = json.loads((here.parents[1] / "studio/public/vo/09-hinglish-myth-or-fact/words.json").read_text())


def t(i: int) -> int:
    return round(w[i]["start"] * 30) + 6


def te(i: int) -> int:
    return round(w[i]["end"] * 30) + 6


Q1, Q2, Q3, FACT, END = t(3) - 8, t(15) - 4, t(23) - 12, t(28) - 4, t(40) - 6
cues = []


def c(frame: int, name: str, db: float) -> None:
    cues.append({"t": round(frame / 30, 3), "name": name, "db": db})


c(0, "09-thud", -15)
c(t(2) - 2, "09-thud", -16)
c(Q1 - 10, "swoosh", -22)
c(Q1 - 6, "09-flip", -18)
for k in range(3):
    c(t(6) + k * 8 + 10, "pop", -24)
for fr in range(te(8), t(9) - 4, 6):
    c(fr, "09-tick", -32)
c(t(9) - 4, "click", -18)
c(t(9), "09-thud", -11)
c(t(9), "09-sub", -10)
c(t(9) + 1, "09-buzzer", -19)
c(Q2 - 12, "09-flip", -18)
c(Q2 - 8, "swoosh", -21)
c(t(19), "impact", -21)
for fr in range(te(19), t(20) - 4, 6):
    c(fr, "09-tick", -32)
c(t(20), "09-thud", -11)
c(t(20), "09-sub", -10)
c(t(20) + 1, "09-buzzer", -19)
c(t(22), "riser", -26)
c(Q3 - 7, "whoosh", -19)
for i in (23, 24, 25):
    c(t(i), "click", -19)
for fr in range(te(26), t(27) - 4, 6):
    c(fr, "09-tick", -32)
c(t(27), "09-thud", -9)
c(t(27), "09-sub", -8)
c(t(27), "impact", -17)
c(t(27) + 1, "09-buzzer", -17)
for k in range(3):
    c(t(27) + 9 + k * 3, "click", -19)
c(FACT - 6, "swoosh", -20)
c(FACT + 2, "09-thud", -12)
c(FACT + 2, "09-sub", -10)
c(FACT + 3, "09-ding", -14)
c(t(29) - 6, "whoosh", -22)
for fr in (t(30) + 4, t(30) + 10, t(30) + 16, t(36) + 2):
    c(fr, "pop", -21)
c(END - 14, "swoosh", -21)
c(END - 8, "09-thud", -17)
c(END - 8 + 50, "09-ding", -20)
(here / "cues.json").write_text(json.dumps(cues, indent=1))
shots = [("1_title", 0, Q1), ("2_q1_card", Q1, Q2), ("3_q2_split", Q2, Q3), ("4_q3_fullbleed", Q3, FACT), ("5_fact", FACT, END), ("end", END, END + 132)]
(here / "shots.json").write_text(json.dumps([{"id": a, "from": b, "to": e, "what": a} for a, b, e in shots], indent=1))
print(len(cues), shots)
