"""The letter machine: tiles that fall into their slots, turn over to show the verdict, get bolted or drop out. One Board is one row of
slots (or several rows); put as many boards into a film as you like."""
import math

import numpy as np

import word_core as wc
from word_core import R, T

ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ.!?"
VERDICT = {"no": (0.50, 0.018, 0.014), "near": (0.80, 0.30, 0.018), "yes": (0.012, 0.27, 0.085), "blank": (0.74, 0.66, 0.50)}
LAMP = {"no": (1.0, 0.045, 0.02), "near": (1.0, 0.42, 0.04), "yes": (0.10, 1.0, 0.28)}


def judge(word, answer):
    """honest verdict per letter, repeated letters counted properly"""
    out = ["yes" if a == b else "no" for a, b in zip(word, answer)]; rest = [b for a, b in zip(word, answer) if a != b]
    for i, a in enumerate(word):
        if out[i] == "no" and a in rest:
            out[i] = "near"; rest.remove(a)
    return out


def materials(S, front=(0.72, 0.62, 0.44), ink=(0.018, 0.016, 0.015), back_ink=(0.86, 0.80, 0.66)):
    """tile materials; call again with other colours to restyle"""
    S.mat("tile", front, 0.30, wear=0.22, wear_size=0.05)
    S.mat("tile_edge", (0.30, 0.17, 0.07), 0.38, wear=0.4, wear_size=0.04)
    S.mat("tile_ink", ink, 0.26)
    S.mat("tile_back", rough=0.17, f0=0.05, tint="base", wear=0.10, wear_size=0.06)
    S.mat("tile_back_ink", back_ink, 0.28)


def tile_parts(S, size=(0.16, 0.25, 0.045), cap=0.76, font="barlow-condensed-700", rim=True):
    """one mesh per letter: ivory front with a dark letter, lacquer back with a light one (the back takes the colour of the verdict)"""
    if "tile" not in S.mats:
        materials(S)
    for n, a in (("brass", dict(base=(0.80, 0.50, 0.19), rough=0.30, metal=1, wear=0.5, wear_size=0.09)), ("steel", dict(base=(0.45, 0.45, 0.46), rough=0.3, metal=1, wear=0.3))):
        if n not in S.mats:
            S.mat(n, **a)
    w, h, d = size; key = f"tile{w:.3f}x{h:.3f}"
    if key + "A" in S.parts:
        return key
    for ch in ABC + " ":
        p = S.mover(key + ch)
        p.box((0, 0, 0), (w, d * 0.42, h), "tile_edge", 0.006)
        p.box((0, -d * 0.33, 0), (w - 0.004, d * 0.36, h - 0.004), "tile", 0.009, 4)
        p.box((0, d * 0.33, 0), (w - 0.004, d * 0.36, h - 0.004), "tile_back", 0.009, 4)
        if ch.strip():
            lh = h * cap; f = dict(depth=0.007, bevel=0.0016, font=font, width=w * 0.80)
            p.text(ch, (0, -d * 0.51 + 0.0012, 0), lh, "tile_ink", **f)
            p.text(ch, (0, d * 0.51 - 0.0012, 0), lh, "tile_back_ink", face="y", **f)
    S.data[key] = size
    return key


class Board:
    """slots in the wall. at = middle of the first row, front face of a resting tile lies `sink` behind the front of the frame"""

    def __init__(self, S, name, at=(0, 0, 1.5), cols=5, rows=1, tile=(0.16, 0.25, 0.045), gap=0.014, row_gap=0.05, drop=0.75, answer=None, traps=True, pit=None, pose=None):
        """pose = 4x4 that puts the whole board somewhere else, leaning or lying (tiles then fall along its own z).
        pit = {"walls": [...], "old": n, "room": (x0, x1, y0, y1, z0, z1)}: tiles that leave tumble down there for real, `old` ones already lie in it"""
        self.S, self.name, self.at, self.cols, self.rows, self.tile, self.gap, self.row_gap, self.drop, self.answer, self.traps, self.pit = S, name, np.array(at, float), cols, rows, tile, gap, row_gap, drop, answer, traps, pit; self.M = np.eye(4) if pose is None else np.asarray(pose, float)
        self.key = tile_parts(S, tile); self.guesses = []; S.boards[name] = self
        w, h, d = tile; self.depth = w * 1.06
        if traps:
            p = S.mover(name + "_trap"); p.box((0, -self.depth / 2, -0.005), (w + gap * 0.5, self.depth * 0.96, 0.010), "brass", 0.003); p.cyl((0, 0.0, -0.005), 0.007, w, "steel", "x")
        b = S.mover(name + "_bolt"); b.cyl((0, 0, 0), 0.011, 0.07, "brass", "z", 0.004); b.ball((0, 0, 0.035), 0.016, "brass")
        S.mat("jewel", (0.02, 0.02, 0.02), 0.08, tint="glow", glow=(1, 1, 1), shadow=False)
        j = S.mover(name + "_jewel"); j.ball((0, 0, 0), 0.013, "jewel")

    def slot(self, c, r=0):
        """centre of a tile at rest"""
        w, h, _ = self.tile
        return self.at + np.array([(c - (self.cols - 1) / 2) * (w + self.gap), 0, -r * (h + self.row_gap)])

    def width(self):
        return self.cols * (self.tile[0] + self.gap) - self.gap

    def guess(self, word, land, turn=None, leave=None, row=0, marks=None, spread=0.4, turn_spread=0.36, leave_spread=0.16, spins=0, order=None, col=0, set_=False, late=None, until=None, rattle=None):
        """land / turn / leave: seconds of the first tile, the others follow within the spread; rattle = a second at which they shiver one after another; until = gone from then on (hide it behind a cut); late = {column: extra seconds for landing}"""
        n = len(word); k = order or list(range(n)); q = {c: i / max(1, n - 1) for i, c in enumerate(k)}
        m = marks or (judge(word, self.answer[:n]) if self.answer else ["blank"] * n)
        if isinstance(m, str):
            m = [m] * n
        g = dict(word=word, row=row, col=col, marks=m, set=set_, spins=spins, until=until, skip=set(), rattle=rattle, land=[-9 if set_ else land + spread * q[c] + (late or {}).get(c, 0) for c in range(n)],
                 turn=[None if turn is None else turn + turn_spread * q[c] for c in range(n)], leave=None)
        if leave is not None:
            out = [c for c in range(n) if m[c] == "no"] + [c for c in range(n) if m[c] == "near"]
            if len(out) == n or "yes" not in m:
                g["leave"] = [leave + leave_spread * (out.index(c) if c in out else 0) * 1.0 + (0.10 if m[c] == "near" and "no" in m else 0) for c in range(n)]
            else:
                g["leave"] = [leave + leave_spread * out.index(c) if c in out else None for c in range(n)]
        # a right letter that stays keeps its slot: the next guess brings only what is missing
        for c in range(n):
            for o in self.guesses:
                i = c + col - o["col"]
                if o["row"] == row and 0 <= i < len(o["word"]) and i not in o["skip"] and o["marks"][i] == "yes" and o["word"][i] == word[c] and not (o["leave"] and o["leave"][i] is not None) and (o["until"] is None or o["until"] > g["land"][c]):
                    g["skip"].add(c); g["land"][c], g["turn"][c] = 1e9, None
                    if g["leave"]:
                        g["leave"][c] = None
        self.guesses.append(g); return g

    def clashes(self):
        """two tiles in one slot at the same time"""
        out = []
        for a, g in enumerate(self.guesses):
            for o in self.guesses[a + 1:]:
                for c in range(len(g["word"])):
                    i = c + g["col"] - o["col"]
                    if g["row"] != o["row"] or not 0 <= i < len(o["word"]) or c in g["skip"] or i in o["skip"]:
                        continue
                    gone = min(g["until"] or 1e9, g["leave"][c] + 0.3 if g["leave"] and g["leave"][c] is not None else 1e9)
                    if gone > o["land"][i] - math.sqrt(2 * self.tile[1] / 9.81) and (o["until"] is None or o["until"] > g["land"][c]):
                        out.append(f'"{g["word"]}" still fills slot {c + 1} when "{o["word"]}" lands there')
        return out

    TURN = 0.30     # seconds of half a turn

    def solve(self, film):
        """let the tiles that leave tumble into the pit"""
        self.old = []
        if not self.pit:
            return
        import word_physics as wp
        rng = np.random.default_rng(self.pit.get("seed", 5)); w, h, d = self.tile; bodies, self.fly = [], {}; x0, x1, y0, y1, z0, z1 = self.pit["room"]
        for k in range(self.pit.get("old", 0)):
            P = T(rng.uniform(x0 + 0.1, x1 - 0.1), rng.uniform(y0 + 0.09, y1 - 0.09), z0 + 0.12 + 0.13 * k) @ R("z", rng.uniform(0, 360)) @ R("x", rng.uniform(40, 130)) @ R("y", rng.uniform(-30, 30))
            bodies.append(dict(size=(w, d, h), pose=P, at=0)); self.old.append((ABC[int(rng.integers(0, 26))], ["no", "no", "near"][int(rng.integers(0, 3))]))
        lead = 3.0      # the old ones come to rest before the film starts
        for gi, g in enumerate(self.guesses):
            for c, X in enumerate(g["leave"] or []):
                if X is None:
                    continue
                L, F = g["leave"], X; self.fly[(gi, c)] = len(bodies); g["leave"] = None; P = self.M @ self.pose(g, c, F); g["leave"] = L
                bodies.append(dict(size=(w, d, h), pose=P, at=X + lead, push=(rng.uniform(-0.1, 0.1), 0.42, -0.25), spin=(rng.uniform(-110, -50), rng.uniform(-30, 30), rng.uniform(-30, 30))))
        end = max([b["at"] for b in bodies] + [0]) + 3.0
        self.sim = wp.tumble(film.id, self.name, bodies, self.pit["walls"], end); self.lead = lead
        self.hits = [(t - lead, v, x) for t, v, x in wp.hits(self.sim[len(self.old):]) if t > lead]

    def flying(self, k, t):
        import word_physics as wp
        return wp.at(self.sim[k], t + self.lead)

    def pose(self, g, c, t):
        """matrix of one tile, or None"""
        if c in g["skip"]:
            return None
        s = self.slot(c + g["col"], g["row"]); L, F, X = g["land"][c], g["turn"][c], g["leave"][c] if g["leave"] else None
        if t < L:
            z = 0.5 * 9.81 * (t - L) ** 2
            if z > self.drop:
                return None
            return T(*(s + [0, 0, z]))
        z = wc.bounce_fall(t - L, self.drop, rest=0.16) if not g["set"] else 0
        tilt = 0 if g["set"] else 2.2 * math.exp(-9 * (t - L)) * math.sin(38 * (t - L)) * (1 if c % 2 else -1)
        a = 0.0
        if F is not None and t > F:
            half = 1 + 2 * g["spins"]; dur = self.TURN * (1 + 0.55 * 2 * g["spins"]); k = (t - F) / dur
            # speeds up, runs, is caught by a spring
            a = 180 * half * (wc.smooth(min(1, k * 0.94)) if k < 1 else 1)
            if k >= 0.9:
                a = 180 * half * (1 + 0.035 / half * math.exp(-11 * (t - F - dur * 0.9)) * math.sin(30 * (t - F - dur * 0.9))) if k >= 1 else a
        if g["rattle"] is not None:
            q = t - g["rattle"] - 0.09 * c
            if q > 0:
                a += 15 * math.exp(-6 * q) * math.sin(34 * q); z += 0.010 * math.exp(-8 * q) * abs(math.sin(25 * q))
        M = T(*(s + [0, 0, z])) @ R("z", a) @ R("y", tilt)
        if X is not None and t > X and self.pit:       # world pose, not moved by M again
            return self.flying(self.fly[(self.guesses.index(g), c)], t)
        if X is not None and t > X:
            q = t - X; dz = 0.5 * 9.81 * q * q
            if dz > 1.6:
                return None
            M = T(0, 0.02 * min(1, q * 6), -dz) @ T(*s) @ R("x", -min(60, 260 * q * q)) @ T(*(-s)) @ M
        return M

    def lamp(self, c, t):
        """(verdict, strength) of the jewel over column c"""
        v, k = None, 0.0
        for g in self.guesses:
            i = c - g["col"]
            if g["until"] is not None and t >= g["until"] - 1e-4 or not 0 <= i < len(g["word"]) or g["turn"][i] is None:
                continue
            on = g["turn"][i] + self.TURN * 0.7; off = g["leave"][i] + 0.35 if g["leave"] and g["leave"][i] is not None else 1e9
            x = wc.ramp(t, on, on + 0.08) * (1 - wc.ramp(t, off, off + 0.35))
            if x > k:
                v, k = g["marks"][i], x
        return v, k

    def trap(self, c, t):
        a = 0.0
        for g in self.guesses:
            i = c - g["col"]
            if g["leave"] and 0 <= i < len(g["word"]) and g["leave"][i] is not None and t > g["leave"][i] - 0.05:
                q = t - g["leave"][i] + 0.05
                a = max(a, 84 * (1 - math.exp(-16 * q) * math.cos(26 * q)) * (1 - wc.smooth(wc.ramp(q, 0.50, 0.78))))
        return a

    def bolt(self, c, t):
        """0 open, 1 locked"""
        for g in self.guesses:
            i = c - g["col"]
            if (g["until"] is None or t < g["until"] - 1e-4) and 0 <= i < len(g["word"]) and g["marks"][i] == "yes" and g["turn"][i] is not None:
                q = t - g["turn"][i] - self.TURN - 0.05
                if q > 0:
                    return wc.settle(q, 9, 16)
        return 0.0

    def add(self, A, times):
        """hand all poses inside the shutter to the frame"""
        for k, (ch, v) in enumerate(self.old):
            A.put(self.key + ch, [self.flying(k, t) for t in times], tint=VERDICT[v], off=(0.17 * k, 0.4 * k, 0.1))
        for g in self.guesses:
            if g["until"] is not None and times[0] >= g["until"] - 1e-4:
                continue
            for c, ch in enumerate(g["word"]):
                P = [self.pose(g, c, t) for t in times]
                if any(p is None for p in P):
                    continue
                if not (self.pit and g["leave"] and g["leave"][c] is not None and times[-1] > g["leave"][c]):
                    P = [self.M @ p for p in P]
                v = VERDICT.get(g["marks"][c], g["marks"][c]) if g["turn"][c] is not None else VERDICT["blank"]
                A.put(self.key + ch, P, tint=v, off=(0.31 * c + 0.7 * g["row"] + 0.13 * ord(ch), 0.2 * c, 0.37 * c))
        for c in range(self.cols):
            for r in range(self.rows):
                s = self.slot(c, r); h = self.tile[1]
                if self.traps:
                    A.put(self.name + "_trap", [self.M @ T(s[0], s[1] + self.depth / 2, s[2] - h / 2 - 0.002) @ R("x", self.trap(c, t)) for t in times])
                if self.traps:
                    A.put(self.name + "_bolt", [self.M @ T(s[0], s[1] - self.depth * 0.5 + 0.018, s[2] - h / 2 - 0.045 + 0.042 * self.bolt(c, t)) for t in times])
                v, k = self.lamp(c, times[0]); col = np.array(LAMP.get(v, (0, 0, 0))) * k
                A.put(self.name + "_jewel", [self.M @ T(s[0], s[1] - self.depth / 2 - 0.022, s[2] + h / 2 + 0.036)], glow=col * 7 + 0.004)
                if k > 0.01:
                    A.lamp(at=(self.M @ [s[0], s[1] - self.depth / 2 - 0.05, s[2] + h / 2 + 0.030, 1])[:3], colour=col, power=1.5, radius=0.014, seen=0, reach=1.6)
