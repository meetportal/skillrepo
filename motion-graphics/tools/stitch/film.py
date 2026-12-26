"""Renders a storyboard: python tools/stitch/film.py <reel> [--shots 0,3] [--frames 10,40-60] [--pct 100] [--spp 12] [--part 0/2] [--out dir]"""
import argparse
import math
import os
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Euler, Matrix, Vector  # noqa: E402

import core  # noqa: E402
import plan as P  # noqa: E402
import scene as S  # noqa: E402

FPS = core.FPS


def merge(a, b):
    out = dict(a)
    for k, v in (b or {}).items():
        out[k] = merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out


def make(film, p):
    """one piece of the storyboard as stitches"""
    k = p["make"]
    c = {n: film.colour(v) for n, v in p.get("colours", {}).items()}
    one = film.colour(p["colour"]) if "colour" in p else (.5, .5, .5)
    th = p.get("thread", .085)
    sz = p.get("size", 8)
    if k == "word":
        cols = [film.colour(x) for x in p["each"]] if "each" in p else None
        st = P.lettering(p["text"], p["cap"], th, one, p.get("weight", .215), p.get("track", .10), p.get("lanes", "letters"), p.get("seed", 0), cols, p.get("tall", 1))
    elif k == "envelope":
        st = P.envelope(sz, c["main"], c.get("flap", c["main"]), c["line"], c.get("seal"), th, outline_first="sew" in p)
    elif k == "paper":
        st = P.paper(sz, c["main"], c["line"], c.get("accent", c["line"]), th, p.get("rows", 4), p.get("top", .5), "sew" in p)
    elif k == "bubble":
        st = P.bubble(sz, p.get("tall", sz * .6), c["main"], c["line"], th)
    elif k == "eye":
        st = P.eye(sz, c["main"], c["iris"], c["dark"], c["line"], th)
    elif k == "house":
        st = P.house(sz, c["main"], c["roof"], c["door"], c["line"], th)
    elif k == "person":
        st = P.person(sz, c["main"], c["skin"], c["line"], th)
    elif k in ("tick", "cross"):
        st = getattr(P, k)(sz, one, th)
    elif k == "flower":
        st = P.flower(sz / 2, c["petal"], c["heart"], p.get("petals", 6), th, p.get("seed", 0))
    elif k == "sprig":
        st = P.sprig(sz, c["stem"], c["leaf"], c["petal"], c["heart"], p.get("leaves", 6), p.get("bend", .25), th, p.get("seed", 0), p.get("bloom", True))
    elif k == "sunrise":
        st = P.sunrise(sz, c["disc"], c["ray"], th)
    elif k == "leaf_pair":
        st = P.Stitches.join([P.leaf(sz, sz * .42, c["leaf"], c["stem"], th, 3 + i).place((0, 0), r) for i, r in enumerate((90, -90, 125, -125))]).one_lane()
    elif k == "line":
        pts = np.asarray(p["points"], float)
        if len(pts) > 2:
            pts = S.spline(np.c_[pts, np.zeros(len(pts))], 200)[:, :2]
        st = P.back(pts, p.get("stitch", .5), th * 1.4, one, gap=p.get("gap", 0)) if p.get("style", "back") == "back" else P.satin(pts, p.get("width", .4), th, one)
        st = st.one_lane()
    elif k == "ring":
        st = P.rope(P.ring(sz / 2, 90, p.get("tall", sz) / 2), p.get("width", .3), th, one).one_lane()
    else:
        raise SystemExit(f"unknown piece {k!r}")
    if p.get("messy"):
        st = P.messy(st, p["messy"], p.get("seed", 0))
    st.base = st.base + p.get("on", 0)                                # sewn over something that is there already
    st.place(p.get("at", (0, 0)), p.get("rot", 0), p.get("scale", 1))
    if p.get("side") == "back":                                       # drawn as seen from behind
        st.a, st.b = st.a * (-1, 1), st.b * (-1, 1)
    return st


class Mover:
    """an object placed by a function of time, with keys on the neighbouring frames so that it blurs"""

    def __init__(self, obj, fn):
        self.o, self.fn = obj, fn
        obj.rotation_mode = "XYZ"

    def key(self, t, still=False):
        for k, dt in ((0, -1 / FPS), (1, 0), (2, 1 / FPS)):
            m = self.fn(t if still else t + dt)
            self.o.matrix_basis = m
            for path in ("location", "rotation_euler", "scale"):
                self.o.keyframe_insert(path, frame=k)


def trs(at, rx=0, ry=0, rz=0, s=1.0):
    return Matrix.Translation(Vector(at)) @ Euler((math.radians(rx), math.radians(ry), math.radians(rz)), "XYZ").to_matrix().to_4x4() @ Matrix.Scale(s, 4)


class Stage:
    def __init__(self, film, shot, a):
        self.f, self.i, self.shot = film, film.shots.index(shot), shot
        st = film.d["sets"][shot["set"]]
        self.look = L = merge(film.d["look"], st.get("look"))
        sc = S.reset(samples=a.spp, threads=a.threads)
        sc.render.resolution_percentage = a.pct
        sc.view_settings.exposure = L.get("exposure", 0)
        if L.get("view"):                                             # "Khronos PBR Neutral" keeps strong colours strong
            sc.view_settings.look, sc.view_settings.view_transform = "None", L["view"]
        if L.get("contrast"):
            sc.view_settings.look = L["contrast"]
        sc.render.use_motion_blur, sc.render.motion_blur_shutter = True, L.get("shutter", .22)
        bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
        self.sc = sc
        w = L["world"]
        self.world = S.world(w["hdri"], w.get("strength", .4), w.get("turn", 0), w.get("sat", .7), tuple(w.get("tint", (1, 1, 1))))
        self.lamps = {k["name"]: (S.sun(k["name"], k["power"], k["az"], k["el"], tuple(k.get("rgb", (1, .88, .70))), k.get("soft", 1.6), k.get("panes"), k.get("shift", (0, 0))) if "az" in k else S.area(k["name"], k["at"], k.get("to", (0, 0, 0)), k["size"], k["power"], tuple(k.get("rgb", (1, 1, 1))), k.get("spread", 180))) for k in L["lamps"]}
        self.power = {k["name"]: k["power"] for k in L["lamps"]}
        self.power["world"] = w.get("strength", .4)
        C = st.get("cloth", {})
        lc = merge(L["cloth"], C)
        self.table = tz = C.get("table", -1.25)
        t = L["table"]
        q = 90
        S.mesh("table", [(-q, -q, tz), (q, -q, tz), (q, q, tz), (-q, q, tz)], [(0, 1, 2, 3)], S.scan("table", t["tex"], t.get("scale", 60), t.get("rot", 90), tuple(t.get("tint", (1, 1, 1))), t.get("sat", 1), rough=t.get("rough")))
        self.cloth = cl = S.Cloth(S.linen("cloth", film.colour(lc["rgb"]), lc.get("pitch", .07), lc.get("bump", .8), lc.get("gloss", 0), [(x, a, b, film.colour(q)) for x, a, b, q in lc.get("stripes", [])]), lc.get("rx", 8.7), lc.get("ry", 12.6), tuple(lc.get("size", (29, 40))), tz if "trim" not in lc else -1.0,
                                  lc.get("hoop", True), lc.get("seed", 2), folds=lc.get("folds", .7), waves=lc.get("waves", .05), trim=lc.get("trim"))
        self.spread = (0, 0) if "trim" in lc else tuple(lc.get("size", (29, 40)))
        self.cotton = S.thread_mat("cotton", silk=L.get("silk", 0))
        self.wood = S.hoop_wood("wood", L.get("wood", "oak_veneer_01"), tuple(L.get("wood_tint", (1, .84, .64))))
        self.brass, self.steel = S.plain("brass", (.80, .56, .24), .26, 1, noise=.2), S.plain("steel", tuple(L.get("steel_rgb", (.90, .91, .93))), .30, 1, noise=.12)
        self.gilt = S.plain("gilt", tuple(L.get("needle_rgb", (.86, .50, .13))), .22, 1)
        self.hole = S.plain("hole", tuple(.12 * c for c in film.colour(lc["rgb"])), .9)
        self.root = bpy.data.objects.new("work", None)
        bpy.context.collection.objects.link(self.root)
        held = [cl.o]
        if lc.get("hoop", True):
            held.append(S.hoop(cl, self.wood, self.brass))
            if "trim" in lc:
                held.append(S.inner_ring(cl, self.wood))
        self.movers, self.draws, self.feeds = [], [], {}
        self.needles = 0
        for n, p in enumerate(st.get("pieces", [])):
            if "shots" in p and self.i not in p["shots"]:
                continue
            held += self.piece(p, n)
        if st.get("turn"):
            keys = [{**k, "t": film.t(k["t"])} for k in st["turn"]]
            piv = st.get("pivot", (0, 0, -.45))

            def turn(t):
                v = core.keyed(keys, t, ("deg", "at", "tip"), {"deg": 0, "at": (0, 0, 0), "tip": 0})
                return trs(np.asarray(v["at"], float) + piv, float(v["tip"]), float(v["deg"]), 0) @ Matrix.Translation(-Vector(piv))
            self.movers.append(Mover(self.root, turn))
        for o in held:
            o.parent = self.root
        for p in st.get("props", []):
            if "shots" in p and self.i not in p["shots"]:
                continue
            ends = [str(p.get(k, "")).split(":") for k in ("from", "to")] if p["kind"] == "line" else []
            if any(e[0] in ("piece", "spool") and e[1] not in self.feeds for e in ends):   # its reel or word is not in this shot
                continue
            self.prop(p)
        self.cam = S.Camera()
        self.light = [{**k, "t": film.t(k["t"])} for k in film.d.get("light", [])]

    # ---- stitched pieces

    def piece(self, p, n):
        film, st = self.f, make(self.f, p)
        back = p.get("side") == "back"
        near = self.shot.get("fine", False)
        name = p.get("id", f"piece{n}")
        w = S.Sewn(name, st, self.cotton, self.cloth.z, m=13 if near else 9, k=9 if near else 6, back=back, fuzz=p.get("fuzz", self.look.get("fuzz", 3)), holes=self.hole if ("sew" in p or "pull" in p) else None, dive=-.4 if self.spread == (0, 0) else 2.4)
        order = [np.flatnonzero(st.lane == k) for k in range(int(st.lane.max()) + 1)]
        count = [len(o) for o in order]
        rank = np.zeros(len(st))
        for o in order:
            rank[o] = np.arange(len(o))
        sign = -1 if back else 1

        def spot(lane, x):
            """the hole the thread leaves from when x stitches of a lane are sewn"""
            o = order[lane]
            x = min(max(x, 0), len(o) - 1e-3)
            i = o[int(x)]
            e = st.b[i] if x % 1 > .5 else st.a[i]
            return np.array([*e, float(self.cloth.z(*e)) + .02 * sign])
        self.feeds[name] = (spot, count, p)
        rgb = [np.asarray(film.colour(p["loose"])) if "loose" in p else np.median(st.rgb[o], 0) for o in order]
        out = [w.o] + ([w.h] if w.h else [])
        want = p.get("needle", 0)
        want = len(order) if want is True else int(want)
        lanes = np.linspace(0, len(order) - 1, want).round().astype(int) if want else []
        kit = {}
        for ln in dict.fromkeys(int(x) for x in lanes):
            nd = S.needle(f"{name} needle{ln}", self.gilt, p.get("needle_size", 4.2), .085 * p.get("needle_size", 4.2) / 4.2)
            kit[ln] = (nd, S.Strand(f"{name} thread{ln}", self.cotton, rgb[ln], float(st.r.mean()) * .95, 60, 7))
            out += [nd, kit[ln][1].o]
        loose = {}
        if "pull" in p:
            for ln in range(len(order)):
                loose[ln] = S.Strand(f"{name} loose{ln}", self.cotton, rgb[ln], float(st.r.mean()), 170, 7)
                out.append(loose[ln].o)
        size = p.get("needle_size", 4.2)
        rate = p.get("leaps", 2.4)
        t_on = film.t(p["sew"][0]) if "sew" in p else 0
        t_off = film.t(p["sew"][1]) if "sew" in p else 0

        def needle_pose(ln, t):
            """the needle dives in and out along the sewing line like a dolphin; under the cloth it is hidden"""
            k = (t - t_on) * rate + ln * .37
            j, u = math.floor(k), k % 1
            a, b = (spot(ln, core.sew_front(film, p, t_on + (m - ln * .37) / rate, count)[0][ln] * count[ln]) for m in (j, j + 1))
            if np.linalg.norm(b - a) < .5:
                b = b + np.array([.35, .1, 0])
            d = (b - a)[:2] / (np.linalg.norm((b - a)[:2]) + 1e-9)
            v = core.ease(u)
            th = math.pi * v
            base = a + (b - a) * v
            H = size * .62
            z = H * math.sin(th) if v < .5 else H - (H + size * 1.05) * (1 - math.cos((v - .5) * math.pi)) ** 1.0
            tip = base + np.array([d[0], d[1], 0]) * math.sin(th) * size * .30 + np.array([0, 0, z * sign])
            dr = np.array([d[0] * math.sin(th), d[1] * math.sin(th), math.cos(th) * sign])
            z_ax = Vector(-dr)
            m = z_ax.to_track_quat("Z", "Y").to_matrix().to_4x4()
            m.translation = Vector(tip)
            return m, tip - dr * size * .92
        for ln, (nd, strand) in kit.items():
            self.movers.append(Mover(nd, lambda t, ln=ln: needle_pose(ln, t)[0]))

        def draw(t):
            q, pulling = core.sew_front(film, p, t, count)
            q1, _ = core.sew_front(film, p, t + 1 / FPS, count)
            f = np.array(q) * count
            fr = f[st.lane]
            grow = np.clip(fr - rank, 0, 1)
            lift = np.ones(len(st))
            going = "sew" in p and t_on < t < t_off
            if going:
                lift += 1.6 * np.exp(-np.maximum(fr - rank, 0) / 2.2) * (grow > 0) * (q[st.lane] < 1)
            if pulling.any() or ("pull" in p and t > film.t(p["pull"][0])):
                hit = pulling[st.lane]
                lift += hit * (3.4 * np.exp(-np.maximum(fr - rank, 0) / 5) + .5 * np.exp(-np.maximum(fr - rank, 0) / 22) * (1 + np.sin(rank * 1.7 + t * 40)))
            was = core.sew_front(film, {k: v for k, v in p.items() if k != "pull"}, t, count)[0] if "pull" in p else q
            w.draw(np.round(grow, 3), np.round(lift, 3), rank < (np.array(was) * count)[st.lane])
            for ln, (nd, strand) in kit.items():
                on = t_on <= t <= t_off + .12 and q[ln] < 1 or (t_on <= t <= t_off + .12 and q[ln] >= 1 and t < t_off)
                on = on and not (q[ln] >= 1)
                nd.hide_render = not on
                for c in nd.children:
                    c.hide_render = not on
                if on:
                    e = needle_pose(ln, t)[1]
                    a = spot(ln, f[ln])
                    e = np.array(e)
                    if e[2] * sign < -.15:
                        e = np.array([*((a + e) / 2)[:2], -.15 * sign])
                    mid = (a + e) / 2 + np.array([.25, .15, (.55 if e[2] * sign > 0 else .7) * sign])
                    strand.tint(st.rgb[order[ln][min(int(f[ln]), count[ln] - 1)]])
                    strand.draw(S.spline([a, a * .8 + mid * .2 + np.array([0, 0, .5 * sign]), mid, e], 60))
                else:
                    strand.hide()
            for ln, s in loose.items():
                pt = np.asarray(p.get("pull_to", (9, 14, 12)), float)
                t0, t1 = (film.t(x) for x in p["pull"])
                if pulling[ln]:
                    s.tint(rgb[ln] if "loose" in p else st.rgb[order[ln][min(int(f[ln]), count[ln] - 1)]])
                    s.draw(whip(spot(ln, f[ln]), pt, t, ln, 1.0, sign))
                elif q[ln] <= 0 and t > t0 and core.sew_front(film, p, t - .2, count)[0][ln] > 0:   # the end flies away
                    ago = next(k for k in range(1, 9) if core.sew_front(film, p, t - k * .034, count)[0][ln] > 0 or k == 8)
                    path = whip(spot(ln, 0), pt, t, ln, 1.4, sign)
                    s.draw(path[int(len(path) * min(.9, (ago / 7) ** 1.4)):])
                else:
                    s.hide()
            return None
        self.draws.append(draw)
        return out

    # ---- things on the table

    def anchor(self, ref, t):
        """[x, y, z], "spool:id", "piece:id" (where its thread is now) or "piece:id:start" """
        if not isinstance(ref, str):
            return np.asarray(ref, float)
        k, n, *r = ref.split(":")
        if k == "piece":
            spot, count, p = self.feeds[n]
            q = core.sew_front(self.f, p, t, count)[0]
            k = int(r[0][4:]) if r and r[0].startswith("lane") else 0
            return spot(k, 0 if r and r[0] == "start" else q[k] * count[k])
        m, top, wind = self.feeds[n]
        a = t * 14 if r else 2.2
        return np.array(m(t) @ Vector((wind * math.cos(a), wind * math.sin(a), top * .5)))

    def prop(self, p):
        k, film = p["kind"], self.f
        at = list(p.get("at", (0, 0)))
        z = at[2] if len(at) > 2 else self.table + .02
        if len(at) == 2 and abs(at[0]) < self.spread[0] / 2 and abs(at[1]) < self.spread[1] / 2:   # it stands on the cloth, folds and all
            z = float(self.cloth.z(at[0], at[1]).max()) + .03
        at = (at[0], at[1], z)
        keys = [{**q, "t": film.t(q["t"])} for q in p.get("keys", [])]
        base = {"at": at, "rot": p.get("rot", 0), "tilt": p.get("tilt", 0), "roll": p.get("roll", 0), "open": p.get("open", 0)}

        def val(t):
            return core.keyed(keys, t, tuple(base), base)
        if k == "spool":
            o = S.spool(p.get("id", "spool"), film.colour(p["colour"]), self.cotton, self.wood, p.get("r", 1.15), p.get("h", 3.0), full=p.get("full", 1), seed=p.get("seed", 1))
            spin = [film.t(x) for x in p["spin"]] if "spin" in p else None

            def pose(t):
                v = val(t)
                a = float(v["rot"])
                if spin:
                    u = np.clip((t - spin[0]) / (spin[1] - spin[0]), 0, 1)
                    a += 360 * p.get("turns", 6) * float(core.ease(u) * .5 + u * .5)
                return trs(v["at"], float(v["tilt"]), float(v["roll"]), 0) @ trs((0, 0, 0), 0, 0, a)
            self.feeds[p.get("id", "spool")] = (pose, o["top"], o["wind"])
            self.movers.append(Mover(o, pose))
        elif k == "shears":
            sh = S.Shears(self.steel, S.plain("grip", film.colour(p.get("grip", (.015, .015, .018))), .3, 0, .5), self.brass, p.get("size", 1))
            self.movers.append(Mover(sh.root, lambda t: (lambda v: trs(v["at"], float(v["tilt"]), float(v["roll"]), float(v["rot"]), p.get("size", 1)))(val(t))))
            for h, s in zip(sh.half, (1, -1)):
                self.movers.append(Mover(h, lambda t, s=s: trs((0, 0, 0), 0, 0, -s * float(val(t)["open"]) / 2)))
        elif k in ("needle", "pin"):
            o = S.needle("needle", self.steel, p.get("size", 4.2)) if k == "needle" else S.pin("pin", self.steel, S.plain("pin head " + str(p["colour"]), film.colour(p["colour"]), .15, 0, .6), p.get("size", 3))
            self.movers.append(Mover(o, lambda t: (lambda v: trs(v["at"], float(v["tilt"]), float(v["roll"]), float(v["rot"])))(val(t))))
        elif k == "button":
            o = S.button("button", S.plain("button " + str(p["colour"]), film.colour(p["colour"]), .25, 0, .4), p.get("r", .8))
            o.matrix_world = trs(at, 0, 0, p.get("rot", 0))
        elif k == "mirror":                                           # mirror work: a glass disc held by a ring of thread
            r = p.get("r", .7)
            zz = float(self.cloth.z(at[0], at[1])) + .04
            o = S.lathe("mirror", [(0, .02), (r * .96, .02), (r, 0)], self.steel_mirror(), 40)
            o.location, o.parent = (at[0], at[1], zz), self.root
            w = S.Sewn("mirror ring", P.satin(P.ring(r * 1.02, 60) + (at[0], at[1]), r * .5, .08, film.colour(p["colour"]), lift=1.3), self.cotton, self.cloth.z, m=8, k=6, fuzz=1)
            w.o.parent = self.root
        elif k == "tape":
            S.tape("tape", [(*q, z + .12) if len(q) == 2 else q for q in p["points"]], film.colour(p["colour"]), film.colour(p.get("ink", (.03, .03, .03))))
        elif k == "model":
            S.model(p["name"], p["name"], at, p.get("rot", 0), p.get("height", 10))
        elif k == "flame":
            d = bpy.data.lights.new("flame", "POINT")
            d.energy, d.color, d.shadow_soft_size = p.get("power", 900), tuple(p.get("rgb", (1, .55, .2))), p.get("size", .8)
            o = bpy.data.objects.new("flame", d)
            o.location = (at[0], at[1], at[2] + 1.6)
            bpy.context.collection.objects.link(o)
            a = np.linspace(0, 1, 14)
            fl = S.lathe("flame body", list(zip((.34 * np.sin(np.pi * a ** .62) * (1 - a * .35)).clip(.001), a * 1.7 - .6)), None, 18)
            e = S.Nodes("flame").set(Base_Color=(0, 0, 0), Emission_Strength=p.get("glow", 3.2))
            c, z = e.add("ShaderNodeTexCoord"), e.add("ShaderNodeSeparateXYZ")
            e.t.links.new(c.outputs["Object"], z.inputs[0])
            e.put(e.b, "Emission Color", e.mix((1, .16, .01), (1, .62, .16), e.math("MULTIPLY", e.math("ADD", z.outputs[2], .55), .75)))
            wick = S.lathe("wick", [(.05, -.95), (.05, -.35), (0, -.33)], S.plain("wick", (.02, .015, .01), .9), 8)
            wick.location = at
            fl.data.materials.append(e.m)
            fl.visible_shadow = fl.visible_diffuse = False
            if p.get("lamp", True):                                    # an oil lamp of clay under the flame
                z0 = self.table - at[2]
                bowl = S.lathe("clay lamp", [(0, z0), (1.0, z0), (1.5, z0 + .35), (1.75, z0 + .85), (1.62, z0 + .90), (1.35, z0 + .55), (.9, z0 + .42), (0, z0 + .40)], S.plain("clay", (.42, .13, .05), .75), 40)
                bowl.location = at
            self.movers.append(Mover(fl, lambda t: trs(at, 5 * math.sin(t * 6.3), 6 * math.sin(t * 4.1 + 1), 0) @ Matrix.Diagonal((1, 1, 1 + .10 * math.sin(t * 9.7), 1))))
            self.draws.append(lambda t: setattr(d, "energy", p.get("power", 900) * (1 + .05 * math.sin(t * 9.7) + .04 * math.sin(t * 15.1 + 2))))
        elif k == "tangle":
            path = P.tangle(p.get("w", 6), p.get("h", 5), p.get("turns", 26), p.get("seed", 0), p.get("lift", .9))
            side = -1 if p.get("side") == "back" else 1
            path = path * (side, 1, side) + (at[0] * side, at[1], 0)
            path[:, 2] += self.cloth.z(path[:, 0], path[:, 1])
            s = S.Strand("tangle", self.cotton, film.colour(p["colour"]), p.get("r", .055), len(path), 7, float(np.linalg.norm(np.diff(path, axis=0), axis=1).sum()))
            if p.get("held", True):
                s.o.parent = self.root
            grow = [film.t(x) for x in p["grow"]] if "grow" in p else None

            def draw(t):
                if not grow:
                    if not s.__dict__.get("done"):
                        s.draw(path)
                        s.done = True
                    return
                u = float(np.clip((t - grow[0]) / (grow[1] - grow[0]), 0, 1))
                s.draw(path[:max(4, int(u * len(path)))]) if u > 0 else s.hide()
            self.draws.append(draw)
        elif k == "line":
            c, r = film.colour(p["colour"]), p.get("r", .05)
            two = [S.Strand("line", self.cotton, c, r, 110, 7) for _ in range(2 if "cut" in p else 1)]
            cut = film.t(p["cut"]) if "cut" in p else 1e9
            show = [film.t(x) for x in p["show"]] if "show" in p else (-1, 1e9)
            pluck = [film.t(x) for x in p.get("pluck", [])]
            via = [np.asarray(v, float) for v in p.get("via", [])]
            if p.get("held"):
                for s in two:
                    s.o.parent = self.root

            def path(t, n=110):
                a, b = self.anchor(p["from"], t), self.anchor(p["to"], t)
                sag = p.get("sag", .4)
                if via:
                    q = S.spline([a, *via, b], n)
                else:
                    u = np.linspace(0, 1, n)[:, None]
                    q = a + (b - a) * u - np.array([0, 0, sag]) * 4 * u * (1 - u)
                u = np.linspace(0, 1, n)
                d = q[-1] - q[0]
                side = np.array([-d[1], d[0], 0]) / (np.hypot(d[0], d[1]) + 1e-6)
                q = q + (p.get("bow", .5 * sag) * np.sin(np.pi * u ** 1.3))[:, None] * side
                for x in pluck:
                    if t > x:
                        q = q + (p.get("swing", .35) * math.exp(-5 * (t - x)) * math.sin(2 * math.pi * 9 * (t - x)) * np.sin(np.pi * u))[:, None] * side
                if self.cloth.hoop and p.get("over", True):            # it rests on the rim of the hoop
                    e = self.cloth.edge(q[:, 0], q[:, 1])
                    q[:, 2] = np.maximum(q[:, 2], (.27 + r) * np.exp(-((e - .30) / .75) ** 4))
                q[:, 2] = np.maximum(q[:, 2], np.where(p.get("over", True), self.cloth.z(q[:, 0], q[:, 1]) + r, -99))
                return q

            def draw(t):
                if not show[0] <= t <= show[1]:
                    for s in two:
                        s.hide()
                    return
                if t < cut:
                    two[0].draw(path(t))
                    for s in two[1:]:
                        s.hide()
                    return
                q = path(cut)
                m = int(p.get("cut_at", .5) * len(q))
                u = 1 - math.exp(-7 * (t - cut))
                for s, part, sg in ((two[0], q[:m][::-1], 1), (two[1], q[m:], -1)):   # both ends spring back and curl
                    v = np.linspace(1, 0, len(part))
                    keep = part[-1]
                    p2 = keep + (part - keep) * (1 - .38 * u * v[:, None])
                    curl = u * v ** 1.6
                    p2 = p2 + np.c_[np.sin(v * 7) * curl * 1.1, np.cos(v * 6 + 1) * curl * .9 * sg, np.zeros(len(v))]
                    fl = self.cloth.z(p2[:, 0], p2[:, 1]) + r
                    p2[:, 2] = np.maximum(p2[:, 2] + (fl - p2[:, 2]) * u * np.minimum(1, v * 3) + .8 * np.sin(np.pi * min(1, (t - cut) * 3)) * v, fl)
                    s.draw(p2)
            self.draws.append(draw)
        else:
            raise SystemExit(f"unknown prop {k!r}")

    def steel_mirror(self):
        return bpy.data.materials.get("mirror glass") or S.plain("mirror glass", (.86, .88, .90), .06, 1)

    def frame(self, f, path):
        t = f / FPS
        for d in self.draws:
            d(t)
        first, last = f == self.shot["f0"], f == self.shot["f1"] - 1
        for m in self.movers:
            m.key(t)
        for k in {q["lamp"] for q in self.light}:
            v = float(core.keyed([q for q in self.light if q["lamp"] == k], t, ("to",), {"to": 1})["to"])
            if k == "world":
                self.world.node_tree.nodes["Background"].inputs[1].default_value = self.power[k] * v
            elif k in self.lamps:
                self.lamps[k].data.energy = self.power[k] * v
        for k, dt in ((0, -1 / FPS), (1, 0), (2, 1 / FPS)):
            self.cam.look(**core.camera(self.f, self.i, t + dt))
            for q in ("location", "rotation_euler"):
                self.cam.o.keyframe_insert(q, frame=k)
        self.cam.look(**core.camera(self.f, self.i, t))
        del first, last
        self.sc.frame_set(1)
        S.render(path)


def whip(a, b, t, seed, amp, sign=1):
    """a thread being pulled: it leaves the cloth steeply, snakes, and runs taut to where it is pulled from"""
    a, b = np.asarray(a, float), np.asarray(b, float)
    u = np.linspace(0, 1, 170)
    p0, p1 = a + np.array([0, 0, 1.6 * sign]), a + (b - a) * .35 + np.array([0, 0, 1.0 * sign])
    c = ((1 - u) ** 3)[:, None] * a + (3 * u * (1 - u) ** 2)[:, None] * p0 + (3 * u ** 2 * (1 - u))[:, None] * p1 + (u ** 3)[:, None] * b
    env = np.sin(np.pi * u ** .6) * (1 - u) ** .8 * amp
    d = (b - a)[:2] / (np.linalg.norm((b - a)[:2]) + 1e-6)
    s = np.array([-d[1], d[0], 0])
    x = u * 17 - t * 31 + seed
    return c + (env * (.75 * np.sin(x) + .3 * np.sin(2.3 * x + 1)))[:, None] * s + (env * .5 * np.abs(np.sin(x * .8 + 2)))[:, None] * np.array([0, 0, sign])


def parse(s):
    out = []
    for x in s.split(","):
        a, _, b = x.partition("-")
        out += list(range(int(a), int(b or a) + 1))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--shots")
    ap.add_argument("--frames")
    ap.add_argument("--step", type=int, default=1)
    ap.add_argument("--pct", type=int, default=100)
    ap.add_argument("--spp", type=int, default=12)
    ap.add_argument("--threads", type=int, default=0)
    ap.add_argument("--part", default="0/1")
    ap.add_argument("--out")
    ap.add_argument("--again", action="store_true", help="render frames that exist already")
    a = ap.parse_args()
    film = core.Film(a.id)
    out = pathlib.Path(a.out) if a.out else film.out / "frames"
    out.mkdir(parents=True, exist_ok=True)
    todo = parse(a.frames) if a.frames else list(range(0, film.frames, a.step))
    if a.shots:
        on = parse(a.shots)
        todo = [f for f in todo if film.shot_at(f) in on]
    k, n = map(int, a.part.split("/"))
    if not a.again:                                                   # share out only what is still missing
        todo = [f for f in todo if not (out / f"{f:05d}.png").exists()]
    jobs = [(i, f) for i in range(len(film.shots)) for f in todo if film.shot_at(f) == i]
    jobs = jobs[k * len(jobs) // n:(k + 1) * len(jobs) // n]
    stage, now = None, None
    for i, f in jobs:
        dst = out / f"{f:05d}.png"
        if dst.exists() and not a.again:
            continue
        if now != i:
            b = time.time()
            stage, now = Stage(film, film.shots[i], a), i
            print(f"shot {i} built in {time.time() - b:.1f} s", flush=True)
        b = time.time()
        tmp = out / f".{f:05d}.png"
        stage.frame(f, tmp)
        os.replace(tmp, dst)
        print(f"frame {f} shot {i} {time.time() - b:.1f} s", flush=True)


if __name__ == "__main__":
    main()
