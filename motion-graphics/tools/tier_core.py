"""The plan of a judging machine film: times, falls, doors, lamps, camera. Everything that moves is solved once into tables, so every frame is a lookup.
  python tools/tier_core.py <id>      prints the moments"""
import importlib.util
import json
import math
import pathlib
import sys

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
FPS, W, H = 30, 1080, 1920
HZ = 240
TIERS = "FDCBAS"
PITCH = 0.6
Z = {t: i * PITCH for i, t in enumerate(TIERS)}
SHAFT, MID = 0.26, 0.29
FLOOR = -0.32                                             # the hall floor in front of the machine
OPEN = 87.0                                               # degrees
BASE = {"key": 1, "fill": 1, "sky": 1, "hall": 1, **{t: 1 for t in TIERS}, "sign00": 1, "sign01": 1, "sign1": 0, "dial": 1, "red": 0, "gold": 0, "heat": 0, "bar1": 0, "bar2": 0, "bar3": 0, "bar4": 0}


def height(it):
    """how tall a thing stands. mailbox sizes are [width, depth, height], all others [width, height, depth]"""
    if "height" in it:
        return it["height"]
    if it["kind"] == "mailbox":
        return it.get("size", (0.56, 0.32, 0.42))[2]
    return it.get("size", {"envelope": (0, 0.36), "calendar": (0, 0.42), "letter": (0, 0.17), "crate": (0, 0.38)}.get(it["kind"], (0, 0.4)))[1]


class PlanError(SystemExit):
    pass


def smooth(u, how="inout"):
    u = np.clip(u, 0, 1)
    if how == "in":
        return u * u
    if how == "out":
        return 1 - (1 - u) ** 3
    if how == "linear":
        return u
    if how == "soft":                                    # gentle start and end, steady middle
        return u * u * u * (u * (6 * u - 15) + 10)
    return u * u * (3 - 2 * u)


def spring(t, freq=5.0, damp=0.22, secs=1.0):
    """1 at t 0, rings down to 0, exactly 0 after secs"""
    w = 2 * math.pi * freq
    return np.exp(-damp * w * t) * np.cos(w * math.sqrt(1 - damp ** 2) * t) * (1 - smooth(t / secs))


class Film:
    def __init__(self, rid, spec=None):
        self.id, self.dir, self.out = rid, ROOT / "reels" / rid, ROOT / "out/tier" / rid
        self.spec = spec or json.loads((self.dir / "film.json").read_text())
        s = self.spec
        self.vo = ROOT / "studio/public/vo" / s.get("voice", rid) / "vo.wav"
        wf = self.vo.with_name("words.json")
        self.words = json.loads(wf.read_text()) if wf.exists() else []
        self.vo_at = s.get("vo_at", 0.0)
        self.duration = round(self.when(s["duration"]) * FPS) / FPS
        self.frames = round(self.duration * FPS)
        self.n = int(self.duration * HZ) + HZ
        self.t = np.arange(self.n) / HZ
        self.events = []                                  # what can be heard
        self.x, self.seen = {}, {}                        # name -> (n, 7): x y z, rx ry rz in degrees, one free number
        self.items = s.get("items", {})
        self.where = {}
        self.papers = {}
        self._start()
        play = sorted(s.get("play", []), key=lambda e: self.first(e))
        for e in play:
            f = getattr(self, "do_" + e["do"], None)
            if f is None:
                raise PlanError(f"play: '{e['do']}' is not known; there is {' '.join(sorted(k[3:] for k in dir(self) if k.startswith('do_')))}")
            f(e)
        self.events.sort(key=lambda e: e["t"])
        self._lamps()
        self._shots()

    # ---------------------------------------------------------- times
    def when(self, x):
        if x is None or isinstance(x, (int, float)):
            return x
        p = x.get("plus", 0)
        if "word" in x or "line" in x:
            if "line" in x:
                w = [w for w in self.words if w["line"] == x["line"]]
                w = w[-1 if x.get("end") else 0]
            else:
                w = self.words[x["word"]]
            return w["end" if x.get("end") else "start"] + self.vo_at + p
        if "t" in x:
            return x["t"] + p
        raise PlanError(f"time {x}: seconds, or word, line, end, plus")

    def first(self, e):
        """events are solved in the order in which they begin"""
        t = [self.when(e[k]) for k in ("start", "at", "land") if k in e]
        if not t:
            raise PlanError(f"play: {e} has no time (at, start or land)")
        if "start" not in e and "land" in e:
            return t[-1] - e.get("secs", 0.8)
        return t[0]

    def i(self, t):
        return int(np.clip(round(t * HZ), 0, self.n - 1))

    def say(self, t, kind, **k):
        if -0.05 <= t < self.duration:
            self.events.append({"t": round(max(0, t), 4), "kind": kind, **k})

    # ---------------------------------------------------------- tables
    def add(self, name, pose, seen=True):
        self.x[name] = np.tile(np.array(list(pose) + [0.0] * (7 - len(pose)), float), (self.n, 1))
        self.seen[name] = np.full(self.n, seen)

    def write(self, name, a, values):
        """values from index a on, the last one stays"""
        v = np.atleast_2d(np.asarray(values, float))
        b = min(self.n, a + len(v))
        self.x[name][a:b] = v[: b - a]
        self.x[name][b:] = v[b - a - 1]

    def pose(self, name, t):
        k = np.clip(t * HZ, 0, self.n - 1.001)
        i = int(k)
        u = k - i
        return self.x[name][i] * (1 - u) + self.x[name][i + 1] * u

    def visible(self, name, t):
        return bool(self.seen[name][self.i(t)])

    def _start(self):
        for t in TIERS[1:]:
            for s, sx in (("l", -1), ("r", 1)):
                self.add(f"door.{t}.{s}", (SHAFT + sx * 0.473, 0, Z[t] - 0.010))
            self.add(f"bolt.{t}", (SHAFT, 0, Z[t] - 0.022))
        self.add("ram", (SHAFT, MID, 9.0), False)
        self.add("lift", (SHAFT, MID, 9.0), False)
        self.add("needle", (0, -0.016, 0, 0, -160, 0))     # points to the lower left: empty
        self.add("sign", (0, 0.10, Z["S"] + PITCH + 0.44))
        for sh in self.spec.get("shutters", []):
            self.add(f"shutter.{sh['tier']}", (0, -0.040, Z[sh["tier"]] + 0.004, 0, 0, 0, 1.0), False)
            self.add(f"shutterbar.{sh['tier']}", (0, -0.040, Z[sh["tier"]] + 0.012 + PITCH - 0.1), False)
        for n, it in self.items.items():
            self.add(n, (SHAFT, MID, 20.0, 0, 0, 0, 1.0), False)
            if it["kind"] == "mailbox":
                L, _, hh = it.get("size", (0.56, 0.32, 0.42))
                self.add(n + ".flag", (0, 0, 0, 0, 90 if it.get("flag_down") else 0, 0))
                self.add(n + ".door", (0, 0, 0, 0, -it.get("open", 27 if it.get("stuffed") else 0), 0))

    def door(self, t, side, t0, target, kind="swing", loud=0.6):
        """one leaf from where it is to `target` degrees (0 shut, 87 open)"""
        n = f"door.{t}.{side}"
        a, sg = self.i(t0), (1 if side == "l" else -1)
        now = abs(self.x[n][a, 4])
        T = self.t[a:] - t0
        if kind == "swing":
            fall = 0.16
            ang = np.where(T < fall, now + (target - now) * (T / fall) ** 2, target - 15 * np.abs(spring(T - fall, 3.4, 0.17, 0.9)) * np.minimum(1, (T - fall) / 0.05))
        else:                                             # driven shut
            secs = 0.26
            ang = np.where(T < secs, now + (target - now) * smooth(T / secs, "in"), target + 3.0 * np.abs(spring(T - secs, 7, 0.3, 0.4)) * np.minimum(1, (T - secs) / 0.03))
        v = self.x[n][a:].copy()
        v[:, 4] = sg * np.maximum(0, ang)
        self.write(n, a, v)

    def is_open(self, t, at):
        return abs(self.x[f"door.{t}.l"][self.i(at), 4]) > 40

    def open_door(self, t, at, near=0.5):
        if self.is_open(t, at + 0.2):
            return
        b = f"bolt.{t}"
        a = self.i(at - 0.05)
        v = self.x[b][a:].copy()
        v[:, 0] = SHAFT - 0.17 * smooth((self.t[a:] - at + 0.05) / 0.05)
        self.write(b, a, v)
        for s in "lr":
            self.door(t, s, at + (0.012 if s == "r" else 0), OPEN)
        self.say(at - 0.04, "latch", hard=0.6, near=near)
        self.say(at + 0.16, "door", hard=0.7, near=near, mass=0.6)

    def shut_door(self, t, at, near=0.5, loud=True):
        for s in "lr":
            self.door(t, s, at + (0.02 if s == "r" else 0), 0, "shut")
        b = f"bolt.{t}"
        a = self.i(at + 0.30)
        v = self.x[b][a:].copy()
        v[:, 0] = SHAFT - 0.17 * (1 - smooth((self.t[a:] - at - 0.30) / 0.09, "in"))
        self.write(b, a, v)
        self.say(at + 0.26, "shut", hard=0.5, near=near)
        if loud:
            self.say(at + 0.39, "bolt", hard=0.7, near=near)

    # ---------------------------------------------------------- what can happen
    def do_put(self, e):
        """a thing stands on a door (or at [x, y, z]) from `at` on"""
        a = self.i(self.when(e["at"]))
        t = e.get("tier")
        p = e.get("pos") or (SHAFT + e.get("dx", 0), MID + e.get("dy", 0), Z[t] + 0.002)
        r = e.get("rot") or (0, 0, e.get("turn", 0))
        self.x[e["item"]][a:] = [*p, *r, 1.0]
        self.seen[e["item"]][a:] = True
        self.where[e["item"]] = t

    def do_hide(self, e):
        for n in [e["item"]] if "item" in e else e["items"]:
            self.seen[n][self.i(self.when(e["at"])):] = False

    def do_open(self, e):
        for k, t in enumerate(e["tiers"]):
            self.open_door(t, self.when(e["at"]) + k * e.get("step", 0.1))

    def do_shut(self, e):
        for k, t in enumerate(e["tiers"]):
            self.shut_door(t, self.when(e["at"]) + k * e.get("step", 0.1))

    def do_set(self, e):
        """a cut in time: doors stand open or shut from `at` on, unseen and unheard"""
        a = self.i(self.when(e["at"]))
        for t in e.get("open", ""):
            for s, sg in (("l", 1), ("r", -1)):
                self.x[f"door.{t}.{s}"][a:, 4] = sg * OPEN
            self.x[f"bolt.{t}"][a:, 0] = SHAFT - 0.17
        for t in e.get("shut", ""):
            for s in "lr":
                self.x[f"door.{t}.{s}"][a:, 4] = 0
            self.x[f"bolt.{t}"][a:, 0] = SHAFT

    def do_tremble(self, e):
        """load on a door that still holds: leaves sag and shiver, the thing on it too"""
        t0, secs, k = self.when(e["at"]), e.get("secs", 0.6), e.get("amount", 1.0)
        a, b = self.i(t0), self.i(t0 + secs)
        T = (self.t[a:b] - t0) / secs
        q = k * (smooth(T, "in") if e.get("grow", True) else smooth(T / 0.12)) * (0.6 + 0.4 * np.sin(2 * math.pi * 7 * (self.t[a:b] - t0))) * (1 - smooth((T - 0.9) / 0.1))
        if "tier" in e:
            for s, sg in (("l", 1), ("r", -1)):
                self.x[f"door.{e['tier']}.{s}"][a:b, 4] += sg * 2.6 * q
        for n in e.get("items", []):
            self.x[n][a:b, 2] -= 0.018 * q
            self.x[n][a:b, 4] += 1.6 * q * np.sin(2 * math.pi * 5.3 * (self.t[a:b] - t0))
        self.say(t0, e.get("sound", "creak"), secs=secs, hard=0.5 * k, near=0.7)

    def do_drop(self, e):
        """falls from where it stands through every door down to `to`. land or start; g: 4 to 9 m/s2; spin degrees on the way; rest [x,y,z,rx,ry,rz] another place to end"""
        n, to, g = e["item"], e["to"], e.get("g", 6.0)
        rest = e.get("rest")
        zl = (rest[2] if rest else Z[to] + 0.002)
        k = self.i(self.when(e["start"]) if "start" in e else self.when(e["land"]) - 0.5)
        p0 = self.x[n][k].copy()
        h = p0[2] - zl
        if h <= 0:
            raise PlanError(f"drop: '{n}' is not above {to} at that moment")
        T = math.sqrt(2 * h / g)
        t0 = self.when(e["start"]) if "start" in e else self.when(e["land"]) - T
        a = self.i(t0)
        p0 = self.x[n][a].copy()
        t = self.t[a:] - t0
        tl = t0 + T
        u = np.minimum(t / T, 1)
        end = np.array(rest if rest else [p0[0] + e.get("dx", 0), p0[1], zl, 0, 0, p0[5] + e.get("turn", 0)], float)
        sp = np.array(e.get("spin", (0, 0, 0)), float)
        v = np.tile(p0, (len(t), 1))
        v[:, 2] = np.maximum(zl, p0[2] - 0.5 * g * np.minimum(t, T) ** 2)
        v[:, :2] = p0[:2] + (end[:2] - p0[:2]) * smooth(u)[:, None]
        v[:, 3:6] = p0[3:6] + (end[3:6] - p0[3:6]) * u[:, None] + sp * (np.sin(u * math.pi * 0.98) * (1 - u * 0.35))[:, None]
        after = t >= T
        s = np.maximum(t - T, 0)
        b = e.get("bounce", 0.045) * min(1, h / 1.8)
        d1 = 0.17
        hop = np.where(s < d1, 4 * b * (s / d1) * (1 - s / d1), 0) + np.where((s >= d1) & (s < d1 + 0.10), 4 * b * 0.22 * ((s - d1) / 0.10) * (1 - (s - d1) / 0.10), 0)
        v[after, 2] += hop[after]
        rock = e.get("rock", 5.0)
        v[after, 4] += rock * np.where(s < 0.5, np.sin(2 * math.pi * 4.2 * s) * np.exp(-6 * s) * (1 - smooth(s / 0.5)), 0)[after]
        if to != "F" and rest is None:                    # the door gives a little and carries it
            dip = np.where(s < 0.6, np.abs(spring(s, 6, 0.25, 0.6)) * np.minimum(1, s / 0.02), 0) * np.minimum(1, h / 1.2)
            v[after, 2] -= 0.016 * dip[after]
            for sd, sg in (("l", 1), ("r", -1)):
                q = self.x[f"door.{to}.{sd}"]
                q[a:, 4] += sg * 3.4 * dip * after
        self.write(n, a, v)
        near = e.get("near", 0.5)
        top = [x for x in TIERS[1:] if Z[x] < p0[2] + 0.05 and Z[x] > zl + 0.05]
        for x in top[::-1]:
            dt = math.sqrt(max(0, 2 * (p0[2] - Z[x] - 0.003) / g))
            self.open_door(x, t0 + dt - (0.10 if dt > 0.1 else 0.03), near)
            if e.get("close", True):
                self.shut_door(x, t0 + dt + e.get("back", 0.75), 0.2, False)
        kind = {"envelope": "land_paper", "letter": "land_paper", "mailbox": "land_metal"}.get(self.items[n]["kind"], "land_box")
        self.say(t0 + 0.1, "whoosh", secs=max(0.15, T - 0.12), hard=min(1, h / 3), near=near)
        self.say(tl, e.get("sound", kind), hard=min(1, 0.45 + h / 5), mass=e.get("mass", 0.5), near=0.8)
        self.where[n] = to

    def do_crush(self, e):
        """the ram comes down on a thing in the pit; `at` = steel meets steel"""
        n, t1 = e["item"], self.when(e["at"])
        tall = height(self.items[n])
        p = self.x[n][self.i(t1)].copy()
        top, k1, fall = p[2] + tall, e.get("share", 0.34), e.get("secs", 0.45)
        t0 = t1 - fall
        a = self.i(t0)
        t = self.t[a:] - t0
        squash = 0.10
        s = np.clip((t - fall) / squash, 0, 1)
        k = 1 - (1 - k1) * smooth(s, "out")
        k = np.where(t > fall + squash, k1 + 0.012 * np.abs(spring(t - fall - squash, 9, 0.25, 0.35)), k)
        z = np.where(t < fall, top + e.get("above", 1.5) * (1 - (t / fall) ** 1.7), p[2] + tall * k)
        up = self.when(e["up"]) if "up" in e else None
        if up is not None:
            z += e.get("lift", 1.6) * smooth((self.t[a:] - up) / e.get("up_secs", 1.0), "soft")
        v = np.zeros((len(t), 7))
        v[:, 0], v[:, 1], v[:, 2] = SHAFT, MID, z
        self.x["ram"][a:] = v
        self.seen["ram"][a:] = True
        self.x[n][a:, 6] = k
        self.say(t0, "ram", secs=fall, hard=0.8, near=0.8)
        self.say(t1, "crush", hard=1.0, mass=1.0, near=1.0)
        if up is not None:
            self.say(up, "lift", secs=e.get("up_secs", 1.0), hard=0.4, near=0.5)
        self.crushed = (n, t1)

    def do_burst(self, e):
        """letters fly out of a place, tumble, and stay lying in the pit and on the floor. n, words (some of them carry a word), pos, hero {text, land, rest}"""
        t0 = self.when(e["at"])
        r = np.random.default_rng(e.get("seed", 5))
        words = e.get("words", ["INVOICE", "", "", "INVOICE", "", ""])
        c = np.array(e.get("pos", (SHAFT, 0.10, 0.18)))
        pile = {}
        for i in range(e.get("n", 26)):
            n = f"paper{e.get('seed', 5)}.{i}"
            w = words[i % len(words)]
            size = [(0.24, 0.17, 0.006), (0.20, 0.145, 0.006)][i % 2]
            self.items = {**self.items, n: {"kind": "letter", "text": w, "ink": "red" if w == "INVOICE" else "ink", "size": size, "colour": ("white", "cream", "beige")[i % 3]}}
            self.add(n, (SHAFT, MID, 20, 0, 0, 0, 1), False)
            v = np.array([r.normal(0, 1.0), -abs(r.normal(1.15, 0.65)), r.uniform(0.9, 2.9)]) * e.get("power", 1.0)
            p = c + r.normal(size=3) * (0.20, 0.04, 0.05)
            rot = np.array([r.uniform(-40, 40), r.uniform(-60, 60), r.uniform(0, 360)])
            w3 = r.normal(size=3) * (420, 260, 300)
            end = np.array([90 * r.choice((-1, 1)) if r.random() < 0.96 else 78, 0, r.uniform(0, 360)])
            a = self.i(t0 + r.uniform(0, 0.05))
            out, dt = [], 1 / HZ
            down = False
            for _ in range(int(2.6 * HZ)):
                if not down:
                    v[2] -= 9.0 * dt
                    v *= 1 - np.array([1.5, 1.5, 1.2 + 0.7 * max(0, -v[2])]) * dt
                    q = p + v * dt
                    front = q[1] < -0.10
                    if not front:
                        q[0] = np.clip(q[0], -0.66, 0.66)
                        q[1] = min(q[1], 0.50)
                    elif p[1] >= -0.10:
                        v[1] = min(v[1], -0.3)
                    fl = FLOOR if front else 0.0
                    p = q
                    cell = (round(p[0] / 0.16), round(p[1] / 0.16))
                    rest = fl + 0.004 + 0.008 * pile.get(cell, 0)
                    left = max(0.0, p[2] - rest)
                    if left < 0.10:                       # turns flat on the last hand's breadth of air
                        rot += (np.round((rot - end) / 360) * 360 + end - rot) * min(1, 26 * dt)
                    else:
                        rot += w3 * dt
                    if p[2] <= rest:
                        down, p[2] = True, rest
                        pile[cell] = pile.get(cell, 0) + 1
                        s0 = rot.copy()
                        aim, td = np.round((rot - end) / 360) * 360 + end, 0.0
                        self.say(t0 + len(out) * dt, "paper", hard=0.3, x=float(np.clip(p[0], -1, 1)), near=0.6)
                else:
                    td += dt
                    v *= max(0, 1 - 11 * dt)
                    p[:2] += v[:2] * dt * (1 if td < 0.4 else 0)
                    rot = s0 + (aim - s0) * smooth(td / 0.12)
                out.append([*p, *rot, 1.0])
            self.write(n, a, out)
            self.seen[n][a:] = True
            self.papers[n] = a

    def do_flutter(self, e):
        """one sheet comes down slowly, rocking like a leaf, and lies at rest [x,y,z,rx,ry,rz]"""
        n, land, secs = e["item"], self.when(e["land"]), e.get("secs", 1.2)
        a = self.i(land - secs)
        t = np.minimum(1, (self.t[a:] - land + secs) / secs)
        rest = np.array([*e["rest"]], float)
        v = np.zeros((len(t), 7))
        v[:, :6] = rest
        sw = np.sin(t * math.pi * 3) * (1 - t) ** 0.7
        v[:, 0] += e.get("swing", 0.16) * sw
        v[:, 2] += e.get("height", 0.9) * (1 - t) - 0.03 * np.abs(sw)
        v[:, 3] += 26 * np.sin(t * math.pi * 3 + 1.2) * (1 - t) ** 0.6
        v[:, 4] += -34 * np.cos(t * math.pi * 3) * (1 - t) ** 0.8
        v[:, 6] = 1
        self.x[n][a:] = v
        self.seen[n][a:] = True
        self.say(land - secs, "flutter", secs=secs, hard=0.5, near=0.8)
        self.say(land, "paper", hard=0.6, near=0.9)

    def do_rise(self, e):
        """the lift carries things up the shaft and stops at a tier (or a height z). items {name: dx}; land = it stands; settle"""
        land = self.when(e["land"])
        secs = e.get("secs", 1.6)
        t0 = self.when(e["start"]) if "start" in e else land - secs
        secs = land - t0
        a = self.i(t0)
        t = self.t[a:] - t0
        z1 = Z[e["to"]] + 0.052 if "to" in e else e["z"]
        z0 = Z[e["from"]] + 0.052 if e.get("from") in Z else e.get("from", self.x["lift"][a, 2])
        u = smooth(t / secs, e.get("ease", "inout"))
        z = z0 + (z1 - z0) * u
        s = np.maximum(t - secs, 0)
        z += e.get("soft", 0.010) * np.where((s > 0) & (s < 0.5), np.sin(2 * math.pi * 4 * s) * np.exp(-7 * s) * (1 - smooth(s / 0.5)), 0)
        self.x["lift"][a:] = 0
        self.x["lift"][a:, 0], self.x["lift"][a:, 1], self.x["lift"][a:, 2] = SHAFT, MID, z
        self.seen["lift"][a:] = True
        for n, p in e.get("items", {}).items():
            p = p if isinstance(p, list) else [p, 0, 0]
            self.x[n][a:, 0], self.x[n][a:, 1], self.x[n][a:, 2] = SHAFT + p[0], MID + p[1], z + (0.042 if self.spec.get("machine", {}).get("tag") else 0.002)
            self.x[n][a:, 3:5] = 0
            self.x[n][a:, 5] = p[2] if len(p) > 2 else 0
            self.x[n][a:, 6] = 1
            self.seen[n][a:] = True
        if t0 >= 0:
            self.say(t0, "lift", secs=secs, hard=0.5, near=0.6)
        self.say(land, "settle", hard=0.6, near=0.8)

    def do_move(self, e):
        """a thing goes from where it is (or `pos`, `from_rot`) to `to` [x,y,z,rx,ry,rz], in an arc; spring at the end"""
        n, land, secs = e["item"], self.when(e["land"]), e.get("secs", 0.5)
        a = self.i(land - secs)
        t = (self.t[a:] - land + secs) / secs
        p0 = np.array([*e["pos"], *e.get("from_rot", (0, 0, 0))], float) if "pos" in e else self.x[n][a, :6].copy()
        p1 = np.array(e["to"] + [0] * (6 - len(e["to"])), float)
        u = smooth(t, e.get("ease", "inout"))
        v = np.ones((len(t), 7))
        v[:, :6] = p0 + (p1 - p0) * u[:, None]
        v[:, 2] += e.get("arc", 0.0) * np.where(t < 1, 4 * u * (1 - u), 0)
        s = np.maximum(self.t[a:] - land, 0)
        v[:, 4] += e.get("rock", 3) * np.where((s > 0) & (s < 0.6), np.sin(2 * math.pi * 3.6 * s) * np.exp(-6 * s) * (1 - smooth(s / 0.6)), 0)
        self.x[n][a:] = v
        self.seen[n][a:] = True
        if e.get("sound"):
            self.say(land, e["sound"], hard=0.6, near=0.8)

    def do_needle(self, e):
        """the load gauge: to 0 empty, 0.64 where red begins, 1 the end"""
        t0, secs = self.when(e["at"]), e.get("secs", 0.5)
        a = self.i(t0)
        now, to = self.x["needle"][a, 4], -160 + 220 * e["to"]
        t = self.t[a:] - t0
        k = now + (to - now) * smooth(t / secs, e.get("ease", "out"))
        s = np.maximum(t - secs * 0.8, 0)
        k += e.get("swing", 5) * np.where((s > 0) & (s < 1.2), np.sin(2 * math.pi * 3.1 * s) * np.exp(-4.5 * s) * (1 - smooth(s / 1.2)), 0)
        self.x["needle"][a:, 4] = k
        self.say(t0, "gauge", secs=secs, hard=min(1, abs(to - now) / 200 + 0.2), near=0.6)

    def do_flag(self, e):
        for j, n in enumerate(e["items"]):
            t0 = self.when(e["at"]) + j * e.get("step", 0.12)
            a = self.i(t0)
            to = 0 if e.get("up", True) else 90
            now = self.x[n + ".flag"][a, 4]
            t = self.t[a:] - t0
            self.x[n + ".flag"][a:, 4] = to + (now - to) * spring(t, 3.2, 0.32, 1.0)
            self.say(t0 + 0.05, "tick", hard=0.8, near=0.8, x=-0.3 + 0.3 * j)

    def do_lid(self, e):
        for j, n in enumerate(e["items"]):
            t0 = self.when(e["at"]) + j * e.get("step", 0.1)
            a = self.i(t0)
            now, to = self.x[n + ".door"][a, 4], -e["open"]
            self.x[n + ".door"][a:, 4] = to + (now - to) * spring(self.t[a:] - t0, 2.6, 0.45, 1.0)

    def do_shutter(self, e):
        t1, secs = self.when(e["land"]), e.get("secs", 0.34)
        a = self.i(t1 - secs)
        t = self.t[a:] - t1 + secs
        up = np.where(t < secs, 1 - (np.clip(t, 0, secs) / secs) ** 1.8, 0.055 * np.abs(np.sin(2 * math.pi * 4.6 * (t - secs))) * np.exp(-11 * (t - secs)) * (t - secs < 0.45))
        n = f"shutter.{e['tier']}"
        self.x[n][a:, 6] = up
        self.x["shutterbar." + e["tier"]][a:, 2] = Z[e["tier"]] + 0.022 + up * (PITCH - 0.10)
        self.seen[n][a:] = self.seen["shutterbar." + e["tier"]][a:] = True
        self.say(t1, "plate", hard=0.8, near=0.7, mass=0.7)

    def do_sign(self, e):
        t1, secs = self.when(e["land"]), e.get("secs", 0.8)
        a = self.i(t1 - secs)
        t = self.t[a:] - t1 + secs
        k = 180 * smooth(t / secs, "inout")
        s = np.maximum(t - secs, 0)
        k += 5 * np.where((s > 0) & (s < 0.8), np.sin(2 * math.pi * 2.6 * s) * np.exp(-5 * s) * (1 - smooth(s / 0.8)), 0)
        self.x["sign"][a:, 3] = k if e.get("to", 1) else 180 - k
        self.say(t1, "bolt", hard=0.8, near=0.5)
        self.say(t1 - secs, "gauge", secs=secs, hard=0.4, near=0.5)

    def do_sound(self, e):
        self.say(self.when(e["at"]), e["kind"], **{k: v for k, v in e.items() if k not in ("do", "at", "kind")})

    # ---------------------------------------------------------- lamps
    def _lamps(self):
        s = self.spec
        base = {**BASE, **s.get("lamps", {})}
        self.lamp = {k: np.full(self.n, float(v)) for k, v in base.items()}
        for e in sorted(s.get("light", []), key=lambda e: self.when(e["at"])):
            t0, secs, how = self.when(e["at"]), e.get("secs", 0), e.get("how", "fade")
            a = self.i(t0) if t0 > 0 else 0
            for g, v in e["set"].items():
                for k in (TIERS if g == "letters" else ["sign00", "sign01"] if g == "sign0" else ["heat", "bar1", "bar2", "bar3", "bar4"] if g == "heat" else [g]):
                    if k not in self.lamp:
                        self.lamp[k] = np.zeros(self.n)
                    L = self.lamp[k]
                    now, t = L[a], self.t[a:] - t0
                    if secs <= 0:
                        L[a:] = v
                    elif how == "flare":                  # up at once, then settles at v
                        pk = e.get("peak", 2.0) * max(v, 0.6)
                        L[a:] = np.where(t < 0.05, now + (pk - now) * t / 0.05, v + (pk - v) * np.exp(-np.maximum(t - 0.05, 0) / secs * 3) * (t < 3 * secs))
                    elif how == "start":                  # an old tube: two attempts, then it burns
                        u = t / secs
                        L[a:] = np.where(u < 0.12, now + (0.6 * v - now) * (u / 0.12), np.where(u < 0.42, v * 0.15, np.where(u < 1, v * (0.15 + 0.85 * smooth((u - 0.42) / 0.4)), v)))
                    else:
                        L[a:] = now + (v - now) * smooth(t / secs)

    def weights(self, t):
        return {k: float(v[self.i(t)]) for k, v in self.lamp.items()}

    # ---------------------------------------------------------- camera
    def _shots(self):
        s = self.spec
        self.views = s["views"]
        out = []
        for e in s["shots"]:
            if e["view"] not in self.views:
                raise PlanError(f"shots: no view '{e['view']}'")
            out.append({**e, "f0": max(0, round(self.when(e["from"]) * FPS)), "spec": self.views[e["view"]]})
        out[0]["f0"] = 0
        for a, b in zip(out, out[1:] + [{"f0": self.frames}]):
            a["f1"] = b["f0"]
            if a["f1"] <= a["f0"]:
                raise PlanError(f"shot '{a['view']}' at {a['f0'] / FPS:.2f} s has no length")
        self.shots = out

    def shot(self, f):
        return next(s for s in self.shots if s["f0"] <= f < s["f1"])

    def camera(self, s, f):
        """the view of a shot at frame f (may be a fraction). A `path` is a list of views; `ease`, and `times` (shares) when they are not even; follow: an item whose height is added"""
        v = s["spec"]
        if "path" not in v:
            return v
        p = v["path"]
        u = (f - s["f0"]) / max(1, s["f1"] - 1 - s["f0"])
        tm = v.get("times") or list(np.linspace(0, 1, len(p)))
        u = float(np.clip(u, 0, 1))
        keys = {}
        full = [{**{"across": 1.5, "az": 0, "el": 0, "lens": 40, "f": 4, "roll": 0, "focus_plus": 0.12}, **{k: w for k, w in v.items() if k not in ("path", "times", "ease", "follow")}, **q} for q in p]
        ease = v.get("ease", "inout")
        if len(p) == 2:
            q = smooth(u, ease)
            for k in full[0]:
                a, b = full[0][k], full[1][k]
                keys[k] = [x + (y - x) * q for x, y in zip(a, b)] if isinstance(a, (list, tuple)) else a + (b - a) * q
        else:
            from scipy.interpolate import PchipInterpolator
            q = smooth(u, ease)
            for k in full[0]:
                keys[k] = PchipInterpolator(tm, np.array([x[k] for x in full], float))(q).tolist()
        fo = v.get("follow")
        if fo:
            keys["at"] = list(keys["at"])
            t = f / FPS
            lag = fo.get("lag", 0.05)
            z = np.mean([self.pose(fo["item"], x)[2] for x in np.linspace(max(s["f0"] / FPS, t - 2 * lag), max(s["f0"] / FPS, t), 9)])
            keys["at"][-1] += z * fo.get("keep", 1.0)
        return {k: [float(x) for x in v] if isinstance(v, (list, tuple)) else float(v) for k, v in keys.items()}

    def moments(self):
        return "\n".join(f"  {e['t']:6.2f}  {e['kind']}" + (f"  {e['secs']:.2f} s" if "secs" in e else "") for e in self.events if e["kind"] != "paper")


def own(film, name):
    """reels/<id>/<name>.py when there is one"""
    p = film.dir / f"{name}.py"
    if not p.exists():
        return None
    sp = importlib.util.spec_from_file_location(f"own_{name}", p)
    m = importlib.util.module_from_spec(sp)
    sys.path.insert(0, str(film.dir))
    sp.loader.exec_module(m)
    return m


if __name__ == "__main__":
    f = Film(sys.argv[1])
    print(f"{f.duration:.2f} s, {f.frames} frames")
    for s in f.shots:
        print(f"  shot {s['f0'] / FPS:6.2f} to {s['f1'] / FPS:6.2f}  {s['view']}" + ("  traced" if s.get("trace") else ""))
    print(f.moments())
