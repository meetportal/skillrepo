"""Film A: a cue-sport final at night. The ball is the email; its back shows who sent it. World in tools/cast_arena.py, the match in play.py."""
import math

from PIL import Image, ImageDraw

import cast_arena as arena
import cast_people as people
import cast_places as cp

RED, GREEN, BLUE, INK = (235, 26, 20), (18, 200, 96), (30, 96, 235), (6, 10, 24)


# ---------------------------------------------------------------- pictures on the LED walls
def band(word, bg, ink, second=None, gap=2.45):
    """12 m x 0.95 m: the word every `gap` metres with one in the middle"""
    W, H = 6144, 486; im = Image.new("RGBA", (W, H), (*bg, 255)); m = W / 12
    t = cp.write(word, 470, ink) if word else cp.envelope(420, ink, bg); k = min(H * .80 / t.height, 2.05 * m / t.width); t = t.resize((int(t.width * min(k, 2.05 * m / t.width)), int(H * .80)), Image.LANCZOS)
    e = cp.envelope(230, ink, bg)
    n = 3
    for i in range(-n, n + 1): cp.paste_safe(im, t if (i % 2 == 0 or second is None) else e, W / 2 + i * gap * m, H / 2)
    return im


def ring(word, bg, ink, once=False):
    W, H = 5600, 632; im = Image.new("RGBA", (W, H), (*bg, 255)); e = cp.envelope(300, ink, bg); t = cp.write(word, 420, ink) if word else e
    for i in ((-2, 0, 2) if once else range(-2, 3)): cp.paste_safe(im, t if (i == 0 or not once) and i % 2 == 0 else e, W / 2 + i * 1150, H / 2)
    return im


def big(lines, bg, ink, icon=None, sizes=None, accent=None, gap=80):
    W, H = 1620, 1260; im = Image.new("RGBA", (W, H), (*bg, 255)); d = ImageDraw.Draw(im)
    if accent: d.rectangle((0, 0, W, 34), fill=(*accent, 255)); d.rectangle((0, H - 34, W, H), fill=(*accent, 255))
    ts = []
    for i, l in enumerate(lines):
        t = cp.write(l, 700, ink if not isinstance(ink, list) else ink[i]); h = (sizes or [430, 430, 300])[i]; w = min(W - 130, t.width * h / t.height); ts.append(t.resize((int(w), int(h)), Image.LANCZOS))
    if icon: ts.insert(0, icon)
    tot = sum(t.height for t in ts) + gap * (len(ts) - 1); y = (H - tot) / 2
    for t in ts: im.alpha_composite(t, (int((W - t.width) / 2), int(y))); y += t.height + gap
    return im


def reply_icon(w, ink, bg):
    im = cp.envelope(w, ink, bg); s = Image.new("RGBA", (int(w * 1.0), int(w * .68)), (0, 0, 0, 0)); s.alpha_composite(im); return s


# ---------------------------------------------------------------- the set
def build(F):
    S = cp.Set(); arena.hall(S); arena.table(S)
    W = (245, 244, 238); NAVY = (4, 14, 44)  # noqa: N806
    pics = {"black": Image.new("RGBA", (16, 16), (0, 0, 0, 255)),
            "quiet": band("QUIET", (4, 22, 84), W), "spam": band("SPAM", (190, 8, 6), W), "inbox": band("INBOX", (2, 120, 50), W), "replay": band("REPLAY", NAVY, W), "again": band(None, NAVY, W),
            "reply": band("REPLY", (2, 120, 50), W), "free": band(None, (2, 120, 50), W),
            "r_quiet": ring(None, (4, 22, 84), W), "r_spam": ring(None, (190, 8, 6), W), "r_inbox": ring(None, (2, 120, 50), W), "r_replay": ring(None, NAVY, W), "r_brand": ring("MAILINFRA.CO", (2, 120, 50), W, True), "plain": Image.new("RGBA", (64, 64), (4, 22, 84, 255)),
            "b_live": big(["COLD", "EMAIL"], NAVY, W, sizes=[430, 430], accent=(30, 96, 235)), "b_spam": big(["SPAM"], (190, 8, 6), W, sizes=[760]), "b_replay": big(["REPLAY"], NAVY, W, sizes=[560], accent=(255, 214, 30)),
            "b_inbox": big(["INBOX"], (2, 120, 50), W, sizes=[700]), "b_reply": big(["REPLY"], (2, 120, 50), W, icon=cp.envelope(620, W, (2, 120, 50), (255, 206, 40)), sizes=[440]),
            "b_free": big(["START", "FREE"], (2, 120, 50), W, sizes=[500, 500]), "b_url": big(["MAILINFRA", ".CO"], W, [NAVY, (2, 130, 56)], sizes=[430, 430]), "b_pay": big(["PAY", "ONCE IT", "WORKS"], (2, 120, 50), [W, W, (255, 214, 60)], sizes=[325, 325, 385], gap=62)}
    red, grn, off = [2.2, .05, .03], [.08, 1.9, .5], [.02, .02, .03]
    base = {"bad": [1.5, .06, .03], "good": [.06, 1.2, .4], "plain": .5}
    S.states_from({
        "calm": {"lamps": base, "screens": {"band": "quiet", "ring": "r_quiet", "big": "b_live"}},
        "open": {"lamps": base, "screens": {"band": "plain", "ring": "r_quiet", "big": "b_live"}},
        "tense": {"lamps": dict(base, key=.62, crowd=[.5, .35, .35], crowdl=[.5, .35, .35], good=[.02, .25, .1], bad=red), "screens": {"band": "quiet", "ring": "r_quiet", "big": "b_live"}},
        "fear": {"lamps": dict(base, key=1.0, crowd=[5.0, 3.7, 2.5], crowdl=[1.2, .8, .7], good=[.02, .25, .1], bad=red), "screens": {"band": "plain", "ring": "r_quiet", "big": "b_live"}},
        "spam": {"lamps": dict(base, key=[.40, .26, .24], rim=[1.8, .12, .06], crowd=[1.3, .10, .06], crowdl=[1.3, .10, .06], beam=.5, flood=[1.2, .1, .05], bad=[1.5, .04, .02], good=[.01, .05, .02]), "screens": {"band": "spam", "ring": "r_spam", "big": "b_spam"}},
        "replay": {"lamps": dict(base, key=.8, crowd=.6, crowdl=.6), "screens": {"band": "replay", "ring": "r_replay", "big": "b_replay"}},
        "warm": {"lamps": dict(base, key=[1.12, 1.02, .9], rim=[1.1, .9, .7], crowd=[.95, .85, .7], crowdl=[.95, .85, .7], good=[.06, 1.1, .36], bad=[.12, .01, .01]), "screens": {"band": "again", "ring": "r_quiet", "big": "b_live"}},
        "inbox": {"lamps": dict(base, key=1.15, rim=[.4, 1.7, .8], crowd=[.7, 1.9, 1.0], crowdl=[.7, 1.9, 1.0], beam=2.4, flood=2, good=[.08, 1.7, .55], bad=[.1, .01, .01]), "screens": {"band": "free", "ring": "r_inbox", "big": "b_inbox"}},
        "reply": {"lamps": dict(base, key=1.15, rim=[.9, 1.4, .9], crowd=[1.5, 1.8, 1.2], crowdl=[1.5, 1.8, 1.2], beam=2.4, flood=2, good=[.08, 1.6, .5], bad=off), "screens": {"band": "reply", "ring": "r_inbox", "big": "b_reply"}},
        "free": {"lamps": dict(base, key=1.1, rim=[.9, 1.2, .9], crowd=[1.6, 1.5, 1.1], crowdl=[1.6, 1.5, 1.1], beam=2.2, flood=2, good=[.08, 1.6, .5], bad=off), "screens": {"band": "free", "ring": "r_brand", "big": "b_free"}},
        "url": {"lamps": dict(base, key=1.1, rim=[.9, 1.2, .9], crowd=[1.6, 1.5, 1.1], crowdl=[1.6, 1.5, 1.1], beam=2.2, flood=2, good=[.08, 1.6, .5], bad=off), "screens": {"band": "free", "ring": "r_brand", "big": "b_url"}},
        "pay": {"lamps": dict(base, key=1.1, rim=[.9, 1.2, .9], crowd=[1.6, 1.5, 1.1], crowdl=[1.6, 1.5, 1.1], beam=2.2, flood=2, good=[.08, 1.6, .5], bad=off), "screens": {"band": "free", "ring": "r_brand", "big": "b_pay"}},
    }, pics)
    o = person(S); S.groups["player"] = [o]
    for f in S.fans: f["sits"] = f["at"][1] > 3 and f["at"][2] < -.2 and f["u"] < .75      # the front rows hide their faces and stay down
    w = S.obj["winner"] = S.person.to_blender(S.person.pose(cheer=1)); S.groups["winner"] = [w]; S.groups["party"] = S.groups["fans_far"] + [w]; return S


def person(S):
    p = S.person = people.Person("player", outfit="toigo_suit_with_dinner_jacket", hair="short04", skin="middleage_african_male", tall=.5)
    v = p.pose(STOOP); o = S.obj["player"] = p.to_blender(v); o.rotation_euler = (0, 0, math.pi + .318); o.location = (0.37, -1.735, arena.FLOOR - min(q[:, 2].min() for q in v)); return o


STOOP = dict(spine=(72, 0, 0), head=(-84, 0, 0), tilt=24, handL=("abs", (0.25, 0.05, 8.2)), handR=("abs", (-0.45, 1.25, -1.5)), hand=("abs", (0, 0, 0)), elbow=(1, .4, 0), elbowL=(.4, -1, 0), elbowR=(.5, 1.0, -.7), curl=55)


def animate(S, F, s, t):
    """what moves in Blender: the people"""
    w, k = S.obj["winner"], .5 + .5 * math.sin(t * 7.5); v = S.person.pose(cheer=k + .02, cheer2=1.02 - k); S.person.update(w, v)
    w.location = (*s.get("winner", (.62, -2.05)), arena.FLOOR + .826 + .05 * abs(math.sin(t * 3.75 + .6))); w.rotation_euler = (0, 0, math.pi + .1 * math.sin(t * 2.2))
    S.mood(t, s.get("crowd", "hush"), F.t(s["mood_at"]) if "mood_at" in s else -9, set(o.name for o in S.groups[s["smooth"]]) if "smooth" in s else ())


def textures():
    """pictures for the live tracer"""
    return {"bad": arena.ball_picture("email", ("MAIN", "DOMAIN"), (232, 30, 18)), "good": arena.ball_picture("email", ("NEW", "DOMAIN"), (0, 178, 86)), "invoice": arena.ball_picture("invoice")}, {"cue": (arena.cue_picture(), 1.47, .0063, .0147), "cue_good": (arena.cue_picture(band=(6, 70, 40), turned=True), 1.47, .0063, .0147)}
