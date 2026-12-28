"""One phone, one desk, the same day twice. Everything about the reel is here: the shots, the light, and what the phone receives.
Read by tools/phone_scene.py (Blender), tools/phone_comp.py (the finished picture) and, through events.json, by the screen in studio/src/v4/kits/phone-real.tsx."""
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from phone_cam import Shot, smooth  # noqa: E402

ID = HERE.name
VO_AT = 1.2
STICKY = ["start free|228|62|300", "_mailinfra.co|176|56|560", "only pay|128|64|770", "when it works|128|92|905"]  # the sticky note, for tools/hand_note.py
WORDS = json.loads((ROOT / f"studio/public/vo/{ID}/words.json").read_text())
w = lambda i: round((WORDS[i]["start"] + VO_AT) * 30)

OPEN, NINE, TEN, NOON, FIVE = 0, w(0) - 3, w(11) - 7, w(14) - 5, w(17) - 9
NORA, FLAG, REWIND, FIX = w(28) - 15, w(33) - 8, w(42) - 6, w(47) - 8
R1, R2, R3, PAID, SET, NOTE = w(61) - 6, w(62) - 5, w(63) - 6, w(67) - 6, w(71) - 5, w(77) - 5
END = w(85) + 80
SLEEP = w(20) - 6
BACK = (w(43) - 2, w(46) + 16)  # the day runs backwards between these

LIGHTS = {
    "nine": dict(sun=(6.4, 152, 27, (1.0, 0.80, 0.56)), room=(0.62, (0.90, 0.97, 1.10)), turn=205, glare=(2.6, (1.0, 0.94, 0.85))),
    "ten": dict(sun=(6.2, 134, 38, (1.0, 0.88, 0.70)), room=(0.70, (0.94, 0.98, 1.06)), turn=205, window=(0.25, 0.1), glare=(3.0, (0.95, 0.98, 1.0))),
    "noon": dict(sun=(0.9, 130, 58, (0.95, 0.97, 1.0)), room=(1.02, (0.88, 0.97, 1.12)), turn=205, glare=(3.4, (0.86, 0.94, 1.08))),
    "five": dict(sun=(0, 0, 40, (1, 1, 1)), room=(0.085, (0.50, 0.72, 1.25)), lamp=(34, (1.0, 0.56, 0.25)), turn=205, glare=(0.42, (0.45, 0.68, 1.2))),
    "three": dict(sun=(6.0, 62, 36, (1.0, 0.90, 0.74)), room=(0.66, (0.95, 0.98, 1.05)), turn=205, window=(-0.2, 0.2), glare=(3.0, (1.0, 0.98, 0.92))),
    "golden": dict(sun=(4.6, 28, 13, (1.0, 0.60, 0.30)), room=(0.30, (0.92, 0.94, 1.08)), turn=205, window=(0.2, 0.1), glare=(2.2, (1.0, 0.72, 0.48))),
}


def back_in_time(f):
    """The sun of the whole day, in reverse: dusk, the low evening sun, noon overhead, morning."""
    u = smooth((f - BACK[0]) / (BACK[1] - BACK[0]))
    hour = 17.2 - 8.2 * u
    day = max(0.0, min(1.0, (17.0 - hour) / 1.3))
    k = (hour - 9) / 8
    az, el = 152 - 124 * k, 27 + 34 * (1 - (2 * k - 0.94) ** 2) - 16 * k * k
    warm = min(1.0, abs(k - 0.42) * 1.9)
    mix = lambda a, b, t: tuple(p + (q - p) * t for p, q in zip(a, b))
    return dict(sun=(6.4 * day, az, max(6, el), mix((1.0, 0.95, 0.86), (1.0, 0.76, 0.50), warm)), room=(0.085 + 0.54 * day, mix((0.50, 0.72, 1.25), (0.90, 0.97, 1.10), day)), lamp=(34 * max(0, 1 - 2.2 * day), (1.0, 0.56, 0.25)), turn=205, glare=(0.42 + 2.2 * day, mix((0.45, 0.68, 1.2), (1.0, 0.95, 0.88), day)))


PLANT, GLASSES = ("potted_plant_04", -1.12, 1.95, 20), ("round_spectacles", -1.28, 0.98, 60, 10, 0.23)
CROISSANT, CABLE = ("croissant", -0.98, 0.86, 40), [(1.02, -2.7, 0.0165), (0.70, -1.75, 0.0165), (1.0, -1.05, 0.0165), (1.7, -0.75, 0.0165)]
morning = dict(mug=(0.86, 0.90, 35, 0.86), scans=[CROISSANT, PLANT], cable=CABLE)
later = dict(mug=(0.80, 0.98, 60, 0.52), scans=[GLASSES, PLANT], cable=CABLE)
evening = dict(mug=(0.84, -0.02, 20, 0.16), scans=[GLASSES, PLANT], cable=CABLE)
AT = (0, 0, 4)
SHOTS = [
    Shot("open", OPEN, NINE, "five", [(0, (0.16, -0.98, 2.16), (0.0, 0.17, 0), -4, 50), (NINE, (0.13, -0.92, 2.04), (0.0, 0.18, 0), -4, 50)], phone=AT, stage=evening, step=12, seed=3, focus=(0.5, 0.5)),
    Shot("nine", NINE, TEN, "nine", [(NINE, (0.30, -1.95, 4.35), (0.03, 0.22, 0), -5, 50), (NINE + 18, (0.29, -1.90, 4.25), (0.03, 0.22, 0), -5, 50), (w(6) - 2, (0.10, -1.10, 2.62), (0.0, -0.02, 0), -3, 50), (TEN, (0.09, -1.04, 2.50), (0.0, 0.0, 0), -3, 50)], phone=AT, stage=morning, step=12, seed=5),
    Shot("ten", TEN, NOON, "ten", [(TEN, (-0.38, -1.12, 2.50), (-0.01, 0.0, 0), 5, 50), (NOON, (-0.33, -1.06, 2.38), (-0.01, 0.02, 0), 5, 50)], phone=(0.02, 0.0, -3), stage=later, step=20, seed=8),
    Shot("noon", NOON, FIVE, "noon", [(NOON, (0.22, -1.02, 2.56), (0.0, 0.0, 0), -2, 50), (FIVE, (0.19, -0.94, 2.34), (0.0, 0.05, 0), -2, 50)], phone=(0.0, 0.0, 2), stage=later, step=20, seed=9),
    Shot("five", FIVE, NORA, "five", [(FIVE, (0.12, -1.00, 2.44), (0.0, 0.0, 0), -4, 50), (SLEEP + 14, (0.13, -1.03, 2.40), (0.0, 0.03, 0), -4, 50), (NORA, (0.22, -1.40, 1.92), (0.02, 0.04, 0), -6, 50)], phone=AT, stage=evening, step=20, seed=11),
    Shot("nora", NORA, FLAG, "five", [(NORA, (-0.30, -0.98, 1.74), (0.0, 0.10, 0), 5, 52), (FLAG, (-0.22, -0.90, 1.66), (0.0, 0.11, 0), 4, 52)], phone=AT, stage=evening, step=20, seed=13, focus=(0.5, 0.42)),
    Shot("flag", FLAG, REWIND, "five", [(FLAG, (0.16, -0.88, 1.98), (0.0, 0.08, 0), -3, 50), (w(38), (0.12, -0.76, 1.72), (0.0, 0.11, 0), -3, 50), (REWIND, (0.11, -0.72, 1.62), (0.0, 0.12, 0), -3, 50)], phone=AT, stage=evening, step=20, seed=17, focus=(0.5, 0.42)),
    Shot("rewind", REWIND, FIX, None, [(REWIND, (0.0, -1.18, 3.05), (0.0, 0.02, 0), 0, 50)], shake=0.0, phone=(0, 0, 0), stage=dict(mug=(0.93, 0.86, 35, 0.5), scans=[PLANT], cable=CABLE), step=2, seed=19, lights=back_in_time),
    Shot("fix", FIX, R1, "nine", [(FIX, (0.26, -1.18, 2.70), (0.0, 0.0, 0), -4, 50), (w(53), (0.12, -0.96, 2.22), (0.0, 0.05, 0), -3, 50), (R1, (0.06, -0.86, 2.06), (0.0, 0.06, 0), -3, 50)], phone=AT, stage=morning, step=20, seed=23),
    Shot("yes1", R1, R2, "ten", [(R1, (-0.34, -1.08, 2.44), (0.0, 0.0, 0), 5, 50), (R2, (-0.32, -1.05, 2.38), (0.0, 0.0, 0), 5, 50)], phone=(0.02, 0.0, -3), stage=later, step=18, seed=29),
    Shot("yes2", R2, R3, "noon", [(R2, (0.20, -1.00, 2.36), (0.0, 0.02, 0), -2, 50), (R3, (0.19, -0.98, 2.32), (0.0, 0.02, 0), -2, 50)], phone=(0.0, 0.0, 2), stage=later, step=18, seed=31),
    Shot("yes3", R3, PAID, "three", [(R3, (0.10, -0.94, 2.20), (0.0, 0.04, 0), -4, 50), (PAID, (0.08, -0.90, 2.10), (0.0, 0.05, 0), -4, 50)], phone=AT, stage=later, step=18, seed=37),
    Shot("paid", PAID, SET, "golden", [(PAID, (-0.28, -0.96, 1.86), (0.0, 0.08, 0), 4, 50), (SET, (-0.18, -0.86, 1.72), (0.0, 0.10, 0), 4, 50)], phone=AT, stage=evening, step=20, seed=41, focus=(0.5, 0.42)),
    Shot("set", SET, NOTE, "nine", [(SET, (0.34, -1.80, 3.70), (0.02, 0.12, 0), -5, 50), (NOTE, (0.30, -1.66, 3.40), (0.02, 0.12, 0), -5, 50)], phone=AT, stage={**morning, "note": (0.0, 0.40, 0.0965, 0), "art": f"{ID}/note.png"}, step=20, seed=43),
    Shot("note", NOTE, END, "nine", [(NOTE, (0.08, -0.90, 2.26), (0.0, 0.05, 0), -3, 50), (END - 30, (0.03, -0.76, 2.02), (0.0, 0.04, 0), -2, 50)], phone=AT, stage={**morning, "note": (0.0, 0.40, 0.0965, 0), "art": f"{ID}/note.png"}, step=30, seed=47, focus=(0.5, 0.48)),
]

# What the phone receives: at, app, title, body, time as the phone would print it. `at` before the shot means it was there already.
fail = lambda at, who, time: dict(at=at, app="mail", title="Delivery failed", body=f"Your email to {who} bounced", time=time)
standup = lambda at, time: dict(at=at, app="calendar", title="Standup", body="Starts soon, usual link", time=time)
mum = lambda at, time: dict(at=at, app="chat", title="Mum", body="call me when you're free x", time=time)
sent = lambda at, time, dom: dict(at=at, app="mail", title="The big campaign", body=f"Sending from sam@{dom}", time=time)
reply = lambda at, who, text, time: dict(at=at, app="mail", title=who, body=text, time=time)
mine = lambda at, body, time="now": dict(at=at, app="mailinfra", title="Mailinfra", body=body, time=time)
BAD, NEW = "willowrig.co", "trywillowrig.com"
A = -99
HOURS = ["5:14", "5:02", "4:41", "4:16", "3:52", "3:20", "2:47", "2:05", "1:31", "12:58", "12:08", "11:36", "11:02", "10:24", "9:51", "9:22", "9:07", "9:00"]
SCREEN = [
    dict(shot="open", clock="5:05", battery=0.24, wake=A, notes=[fail(A - 2, "Omar", "3m ago"), fail(A, "Grace", "2m ago"), fail(2, "Hannah", "now"), fail(12, "Leo", "now"), fail(22, "Arjun", "now")]),
    dict(shot="nine", clock="9:00", battery=0.96, wake=NINE + 12, notes=[standup(NINE + 12, "now"), sent(w(6) - 3, "now", BAD)]),
    dict(shot="ten", clock="10:24", battery=0.81, wake=A, notes=[sent(A - 3, "1h ago", BAD), mum(A, "12m ago"), reply(w(11) + 3, "Priya Nair", "Sure, sounds good", "now")]),
    dict(shot="noon", clock="12:08", battery=0.63, wake=w(15) - 5, notes=[reply(A - 2, "Priya Nair", "Sure, sounds good", "2h ago"), fail(w(15) - 5, "Daniel", "now")]),
    dict(shot="five", clock="5:05", battery=0.24, wake=A, sleep=SLEEP, notes=[fail(A - 3, "Hannah", "now"), fail(A - 1, "Leo", "now"), fail(A, "Arjun", "now"), dict(at=w(17) - 3, app="mail", title="Marked as spam", body="Maya Chen reported you", time="now")]),
    dict(shot="nora", clock="5:12", battery=0.22, wake=w(28) - 8, notes=[dict(at=A, app="mail", title="Marked as spam", body="Maya Chen reported you", time="7m ago"), dict(at=w(28) - 8, app="chat", title="Nora Lind (client)", body="hey, never got the invoice?", time="now"), dict(at=w(30) - 2, app="chat", title="Nora Lind (client)", body="oh wait. it's in my spam", time="now")]),
    dict(shot="flag", clock="5:14", battery=0.22, wake=A, notes=[dict(at=A, app="chat", title="Nora Lind (client)", body="oh wait. it's in my spam", time="1m ago"), dict(at=w(33) - 4, app="mail", title=f"{BAD} was flagged", body="Campaigns, invoices, team mail: all of it now goes to spam", time="now")]),
    dict(shot="rewind", clock="5:14", battery=0.22, wake=A, back=BACK, hours=HOURS, notes=[dict(at=A - 9, app="calendar", title="Standup", body="Starts soon, usual link", time="", gone=0.97), sent(A - 8, "", BAD) | dict(gone=0.93), reply(A - 7, "Priya Nair", "Sure, sounds good", "") | dict(gone=0.80), fail(A - 6, "Daniel", "") | dict(gone=0.62), fail(A - 5, "Leo", "") | dict(gone=0.45), dict(at=A - 4, app="mail", title="Marked as spam", body="Maya Chen reported you", time="", gone=0.30), dict(at=A - 3, app="chat", title="Nora Lind (client)", body="oh wait. it's in my spam", time="", gone=0.16)]),
    dict(shot="fix", clock="9:00", battery=0.96, wake=A, notes=[mine(w(51) - 4, "Your new domains are ready: trywillowrig.com and two more"), mine(w(53) - 2, "Warm-up finished, inboxes ready"), mine(w(56) - 2, "Sending now, at a safe pace")]),
    dict(shot="yes1", clock="10:24", battery=0.81, wake=A, notes=[sent(A - 3, "1h ago", NEW), mum(A, "12m ago"), reply(w(61) - 2, "Daniel Okafor", "Yes, send me the details", "now")]),
    dict(shot="yes2", clock="12:08", battery=0.63, wake=A, notes=[reply(A - 2, "Daniel Okafor", "Yes, send me the details", "2h ago"), reply(w(62) - 2, "Arjun Mehta", "Interested, tell me more", "now")]),
    dict(shot="yes3", clock="3:40", battery=0.42, wake=A, notes=[reply(A - 3, "Daniel Okafor", "Yes, send me the details", "5h ago"), reply(A - 2, "Arjun Mehta", "Interested, tell me more", "3h ago"), reply(w(63) - 1, "Maya Chen", "Can we talk Thursday?", "now")]),
    dict(shot="paid", clock="5:12", battery=0.22, wake=A, notes=[reply(A, "Maya Chen", "Can we talk Thursday?", "1h ago"), dict(at=w(67) + 1, app="chat", title="Nora Lind (client)", body="got the invoice, all good!", time="now"), dict(at=w(70) - 3, app="bank", title="Payment received", body="Nora Lind paid your invoice", time="now")]),
    dict(shot="set", clock="9:00", battery=0.96, wake=None, notes=[]),
    dict(shot="note", clock="9:00", battery=0.96, wake=None, notes=[]),
]
for s, shot in zip(SCREEN, SHOTS):
    assert s["shot"] == shot.name
    s["from"], s["to"] = shot.first, shot.last

# frames where the phone buzzes on the wood, and how hard
BUZZ = [(n["at"], 1.0 if n["title"] in ("Delivery failed", "Marked as spam") or "flagged" in n["title"] else 0.7) for s in SCREEN for n in s["notes"] if n["at"] >= max(0, s["from"])]
# spoken words shown as captions: first word, last word, last frame
CAPTIONS = [(0, 3, w(4) - 4), (4, 6, w(7) - 1), (7, 10, TEN), (11, 12, w(13) - 3), (13, 13, NOON), (14, 14, w(15) - 4), (15, 16, FIVE), (17, 19, SLEEP), (20, 23, w(24) - 1), (24, 27, NORA), (28, 29, w(30) - 3), (30, 32, FLAG), (33, 37, w(38) - 1), (38, 41, REWIND), (42, 42, w(43) - 3), (43, 46, FIX), (47, 52, w(53) - 2), (53, 55, w(56) - 1), (56, 60, R1), (61, 61, R2), (62, 62, R3), (63, 66, PAID), (67, 69, w(70) - 3), (70, 70, SET), (71, 76, NOTE)]

# exposure of the room, brightness of the screen against it, how much the camera reacts to the screen, sensor noise
DAY = dict(exposure=1.12, screen=1.0, noise=0.0042)
DUSK = dict(exposure=2.3, screen=0.95, react=0.9, noise=0.0085, contrast=0.12)
LOOKS = {k: DAY for k in ("nine", "ten", "noon", "fix", "yes1", "yes2", "yes3", "set", "note")} | {k: DUSK for k in ("open", "five", "nora", "flag")} | dict(rewind=dict(exposure=1.25, screen=1.0, noise=0.005), paid=dict(exposure=1.35, screen=1.0, react=0.2, noise=0.0055))
CAPTION_Y = {s.name: 1400 for s in SHOTS} | dict(nora=1450, rewind=325)  # clear of the cards, whose number changes


REAL = (ROOT / "studio/public/sfx/r6-phone-buzz-1.wav").exists()  # cut from generated takes; without them the synthesised set
KIT = "r6-phone" if REAL else "16-phone"


def cues():
    """What a microphone on that desk would hear, written from the same events as the picture."""
    out = []
    add = lambda f, name, db, **k: out.append({"t": round(max(0, f) / 30, 3), "name": name, "db": db, **k})
    for i, (at, power) in enumerate(BUZZ):
        add(at, f"{KIT}-buzz-{i % (4 if REAL else 2) + 1}" if power == 1 else f"{KIT}-buzz-soft" + (f"-{i % 3 + 1}" if REAL else ""), (-6 if at < NINE else -10) if power == 1 else -18)
    add(SLEEP - 1, f"{KIT}-lock", -20)
    for i in range(9):  # the day rewound: every buzz of it, backwards, faster and faster, then slowing down
        u = (i + 0.5) / 9
        add(BACK[0] + (BACK[1] - BACK[0]) * (0.5 + 0.5 * (2 * u - 1) * abs(2 * u - 1) ** 0.4), f"{KIT}-back", -21 - 3 * abs(2 * u - 1), pitch=5 - 9 * abs(2 * u - 1))
    add(SET - 1, "r6-phone-note" if REAL else "13-slap", -12 if REAL else -19)
    return sorted(out, key=lambda c: c["t"])


if __name__ == "__main__":
    (HERE / "events.json").write_text(json.dumps({"end": END, "screen": SCREEN}, indent=1))
    what = {q["shot"]: ", ".join(n["title"] for n in q["notes"]) or "sticky note on the sleeping phone" for q in SCREEN}
    (HERE / "shots.json").write_text(json.dumps([{"id": s.name, "from": s.first, "to": s.last - 1, "what": what[s.name]} for s in SHOTS], indent=1))
    (HERE / "cues.json").write_text(json.dumps(cues(), indent=1))
    n = [len(s.plates()) for s in SHOTS]
    print(f"{END} frames, {END / 30:.1f} s, {sum(n) + len(SHOTS)} plates", dict(zip([s.name for s in SHOTS], zip([s.first for s in SHOTS], [s.last - s.first for s in SHOTS], n))))
    print("buzz", BUZZ)
