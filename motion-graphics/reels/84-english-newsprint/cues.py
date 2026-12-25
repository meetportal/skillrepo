import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
words = json.load(open(os.path.join(HERE, "../../studio/public/vo/84-english-newsprint/words.json")))
VO_AT = 0.2


def w(i):
    return round((VO_AT + words[i]["start"]) * 30)


def wend(i):
    return round((VO_AT + words[i]["end"]) * 30)


TURN_AT, TURN_DUR = w(27) - 14, 52
FIX = {"pan": w(51) - 4, "stamp": w(53) + 2, "one": w(60) + 2, "two": w(63) + 2, "three": w(68) + 1, "step2": w(61) - 6, "step3": w(64) - 6}
DROP, DROP_DUR = w(69) - 6, 24
PROBE = {"domain": w(36) - 12, "invoices": w(39) - 6, "lunch": w(44) - 4, "missing": w(47) - 6}
AD = w(76) - 2
DURATION = 1359

cues = []


def add(frame, name, db, pitch=None):
    c = {"t": round(max(0, frame) / 30, 3), "name": name, "db": db}
    if pitch:
        c["pitch"] = pitch
    cues.append(c)


add(0, "r6-room-1", -30)
add(2, "07-rustle", -30)
add(w(6) - 6, "06-slide", -32)
add(w(12) - 4, "06-slide", -33, -0.6)
add(w(15) - 8, "06-slide", -32, 0.4)
add(TURN_AT - 2, "07-rustle", -22)
add(TURN_AT + 12, "06-sheet", -22)
add(TURN_AT + 24, "07-sheet", -23, -0.5)
add(TURN_AT + TURN_DUR - 3, "07-slap", -25)
add(PROBE["invoices"], "06-slide", -32, -0.3)
add(PROBE["lunch"], "06-slide", -32, 0.5)
add(PROBE["missing"] + 18, "r6-thud-2", -28)
add(FIX["pan"], "07-sheet", -28, 0.6)
add(FIX["stamp"] - 8, "r6-whoosh-1", -30)
add(FIX["stamp"], "07-stamp", -17)
add(FIX["stamp"], "r6-thud-1", -24)
for k, (key, p) in enumerate([("one", 0), ("two", 0.5), ("three", -0.4)]):
    add(FIX[key] - 6, "r6-whoosh-3", -34)
    add(FIX[key], "06-stamp", -21, p or None)
add(DROP + 2, "r6-whoosh-2", -24)
add(DROP + 6, "07-rustle", -26, 0.4)
add(DROP + DROP_DUR, "07-slap", -18)
add(DROP + DROP_DUR, "08-land", -26)
add(w(73), "05-bloom", -27)
add(w(75), "05-bloom", -28, 1.0)
add(AD, "06-slide", -30)
add(w(83), "11-bell", -27)
add(w(84), "r6-pop-1", -30)
cues.sort(key=lambda c: c["t"])
json.dump(cues, open(os.path.join(HERE, "cues.json"), "w"), indent=1)

shots = [
    {"id": "hook", "from": 0, "to": w(6) - 6, "what": "The whole front page on the breakfast table in window light, coffee cup top right, napkin bottom right; masthead and headline read at once."},
    {"id": "headline", "from": w(6) - 6, "to": w(12) - 4, "what": "Push onto the letterpress headline LOCAL COMPANY SENDS A GREAT EMAIL and the deck Nobody sees it."},
    {"id": "photo", "from": w(12) - 4, "to": w(15) - 8, "what": "Halftone photo of the unopened envelope alone on a doormat."},
    {"id": "witness", "from": w(15) - 8, "to": TURN_AT, "what": "Pull quote from a witness, then the teaser box So what happened? Turn the page."},
    {"id": "turn", "from": TURN_AT, "to": TURN_AT + TURN_DUR, "what": "The front page lifts from the right edge, curls with shadow and lands on the left; the camera rides its edge onto page two."},
    {"id": "investigation", "from": TURN_AT + TURN_DUR, "to": PROBE["invoices"], "what": "Page two headline IT WENT OUT FROM THE MAIN DOMAIN and the engraved diagram of willowrig.co carrying cold email and invoices."},
    {"id": "spam", "from": PROBE["invoices"], "to": PROBE["missing"], "what": "Along the pipe to the SPAM bin, an invoice falling in."},
    {"id": "missing", "from": PROBE["missing"], "to": FIX["pan"], "what": "MISSING notice for the invoice."},
    {"id": "correction", "from": FIX["pan"], "to": DROP, "what": "Across the gutter to the corrections box on page three; CORRECTION stamped in red, then a red tick stamped on each fix: own domains, warmed up first, steady pace; Mailinfra named in the footer."},
    {"id": "tomorrow", "from": DROP, "to": AD, "what": "Tomorrow's edition drops onto the table; headline A REPLY., Hannah Cole's reply as the lead story, then Daniel Okafor in the second column."},
    {"id": "sponsor", "from": AD, "to": DURATION, "what": "Full width sponsor ad printed at hero size: Mailinfra, Start free, mailinfra.co, Pay once it works. Hold."},
]
json.dump(shots, open(os.path.join(HERE, "shots.json"), "w"), indent=1)
print(len(cues), "cues")
