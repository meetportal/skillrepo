"""Bed and sounds of reel 248 into its film.json. .venv/bin/python studio/src/v4/reel248/sounds.py
Key D: minor sixth and fourth while one office carries everything, major once the town has many."""
import json
import pathlib
p = pathlib.Path(__file__).resolve().parents[4] / "reels/248-hinglish-shape-posters/film.json"
film = json.loads(p.read_text())
s = []
a = lambda f, k, db, **q: s.append({"f": f, "s": k, "db": db, **q})
# the streets open, down to the one office, its door
a(8, "drag", -34, len=18); a(62, "air", -29, len=18); a(82, "tap", -23, note="D4")
# three leave by the door, one per word: the motif, D F# A
for f, n, pan in [(127, "D5", -.2), (150, "F#5", .2), (179, "A5", -.2)]:
    a(f, "pop", -26, note=n, pan=pan); a(f + 9, "pluck", -25, note=n, pan=pan)
a(218, "air", -30, len=16); a(226, "deep", -19, note="D2")
a(284, "air", -27, len=20)
for k in range(4): a(286 + 3 * k, "tick", -33 + k, note="D4", pan=[.5, -.5, .4, -.4][k])
# the queue closes, step by step away from the door, always a little louder
for d in range(0, 14): a(317 + round(d * 2.2), "tick" if d % 2 else "tap", -30 + d * .45, note="D4", pan=(-.3 if d % 2 else .3))
a(349, "thud", -14, note="D2", room=.02); a(349, "rim", -23, room=.02)
a(386, "air", -30, len=16)
# knock, knock
a(414, "tom", -19, note="A2"); a(440, "tom", -23, note="A2")
a(451, "air", -25, len=16); a(458, "tap", -22, note="D4")
late = [40, 27, 23, 36, 19, 0, 31, 46, 43, 49, 55, 52, 58]
scale = ["D4", "E4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5", "B5", "D6", "A5"]
for f, n in zip(sorted(late)[1:], scale): a(446 + f + 7, "pluck", -29, note=n, pan=.3 if f % 2 else -.3)
for k, n in enumerate(["D5", "F#5", "A5", "F#5", "D5"]): a(534 + 6 * k, "pop", -25, note=n, pan=[-.4, .3, .4, 0, -.3][k])
a(570, "air", -27, len=22); a(578, "thud", -26, note="D2")
a(612, "pop", -24, note="D4"); a(621, "deep", -25, note="D2")
a(666, "thud", -23, note="D2")
for f, n, pan in [(678, "A3", -.5), (682, "D4", .5), (688, "F#4", 0), (693, "A3", -.5), (698, "D4", .5), (702, "F#4", -.1)]: a(f, "tap", -25, note=n, pan=pan)
a(721, "tap", -30, note="A4"); a(741, "glass", -24, note="D5"); a(741, "pluck", -28, note="A5")
a(766, "pop", -30, note="D5", pan=.2); a(784, "tick", -33, note="D4", pan=.2); a(790, "pop", -31, note="F#5", pan=-.1)
a(822, "glass", -29, note="D5"); a(822, "pluck", -31, note="A4")
film["sounds"] = sorted(s, key=lambda q: q["f"])
film["bed"] = [
    {"from": 0, "to": 224, "chord": ["D2", "A2", "D3", "F#3"], "db": -37, "bright": .28},
    {"from": 206, "to": 347, "chord": ["Bb1", "F2", "D3"], "db": -36, "bright": .34, "fall": 3},
    {"from": 380, "to": 462, "chord": ["G1", "D2"], "db": -38, "bright": .22, "fall": 24},
    {"from": 446, "to": 590, "chord": ["G2", "D3", "A3", "B3"], "db": -37, "bright": .28},
    {"from": 566, "to": 686, "chord": ["B1", "F#2", "D3"], "db": -37, "bright": .26},
    {"from": 660, "to": 840, "chord": ["D2", "A2", "E3", "F#3"], "db": -36, "bright": .3},
]
p.write_text(json.dumps(film, indent=1) + "\n")
