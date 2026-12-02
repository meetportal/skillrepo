import json
import pathlib

here = pathlib.Path(__file__).resolve().parent
w = json.loads((here.parents[1] / "studio/public/vo/12-english-swiss-grid/words.json").read_text())


def t(i: int) -> int:
    return round(w[i]["start"] * 30) + 6


DOMAINS, INBOXES, AUTH, LIMITS, BRAND, RESULT = t(6) - 11, t(15) - 2, t(20) - 11, t(27) - 8, t(33) - 9, t(41) - 3
END = t(45) - 12
cues = []


def c(frame: int, name: str, db: float) -> None:
    cues.append({"t": round(max(0, frame) / 30, 3), "name": name, "db": db})


c(0, "12-thump", -14)
c(0, "12-snap", -20)
for i in (0, 1, 2):
    c(t(i) - 1, "12-click", -24)
c(t(5) - 1, "12-thump", -16)
for k in range(5):
    c(t(5) + 3 + k * 3, "12-click", -26)
c(t(5) + 12, "12-snap", -22)
for start in (DOMAINS, AUTH, LIMITS, BRAND):
    c(start, "12-wipe", -21)
    c(start + 9, "12-thump", -15)
c(t(7) - 1, "12-click", -23)
c(t(9), "12-snap", -18)
for k in range(3):
    c(t(14) - 2 + k * 3, "12-click", -24)
c(INBOXES, "12-thump", -13)
c(INBOXES, "12-snap", -19)
c(t(16) - 1, "12-click", -23)
for k in range(6):
    c(t(19) + k * 2, "12-click", -27)
for i in (20, 21, 23):
    c(t(i) - 1, "12-thump", -18)
    c(t(i) + 6, "12-click", -22)
for k in range(4):
    c(t(23) + 10 + k * 4, "12-click", -27)
for k in range(4):
    c(t(26) + k * 4, "12-click", -24)
c(t(29), "12-click", -22)
for k in range(6):
    c(t(31) + k * 3, "12-click", -26)
c(t(33) - 3, "12-sub", -8)
c(t(34) - 1, "12-thump", -17)
for k in range(4):
    c(t(37) + k * 3, "12-click", -23)
c(RESULT, "12-thump", -13)
c(RESULT, "12-snap", -19)
c(t(41) - 2, "12-sub", -9)
c(t(43) - 1, "12-click", -22)
c(END - 19, "12-wipe", -20)
c(END - 7, "12-thump", -16)
c(END - 7 + 40, "ding", -18)
(here / "cues.json").write_text(json.dumps(cues, indent=1))
shots = [("1_system", 0, DOMAINS), ("2_domains", DOMAINS, INBOXES), ("3_inboxes", INBOXES, AUTH), ("4_auth", AUTH, LIMITS), ("5_limits", LIMITS, BRAND), ("6_brand", BRAND, RESULT), ("7_result", RESULT, END), ("end", END, END + 96)]
(here / "shots.json").write_text(json.dumps([{"id": a, "from": b, "to": e, "what": a} for a, b, e in shots], indent=1))
print(len(cues), shots)
