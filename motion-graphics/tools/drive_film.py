"""Render shots of a drive film: drive_film.py <id> stills 0,45,90 | shots [names or numbers] | time <frame>
Frames go to out/drive/<id>/frames/00000.jpg (q 97), one by one, so an interrupted run goes on where it was."""
import argparse
import hashlib
import json
import math
import os
import pathlib
import sys
import time

import cv2
import moderngl
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import drive_core as dc  # noqa: E402
import drive_gl as gl  # noqa: E402
import drive_places  # noqa: E402
import drive_world as dw  # noqa: E402

cv2.setNumThreads(4)
FACES = [((1, 0, 0), (0, -1, 0)), ((-1, 0, 0), (0, -1, 0)), ((0, 1, 0), (0, 0, 1)), ((0, -1, 0), (0, 0, -1)), ((0, 0, 1), (0, -1, 0)), ((0, 0, -1), (0, -1, 0))]


class Stage:
    """one place, built and uploaded, ready to film"""

    def __init__(self, film, place, passes=16, scale=1.0):
        self.film, self.scale, self.n = film, scale, passes
        self.G = gl.GL(passes, scale) if passes else None      # 0 passes: plan only, nothing is drawn
        self.mod = film.module()
        dw.World.folder = film.dir
        W = self.W = dw.World(film.spec.get("seed", 1))
        fn = getattr(self.mod, "build_" + place, None) or (getattr(self.mod, "build", None) if place in ("own", None) else None) or drive_places.PLACES[place]
        W.G = self.G
        fn(W)
        if not passes:
            return
        self.models = {c.get("model", "van") for s in film.shots if s.get("place", film.spec.get("place")) == place for c in s.get("cast", [])}
        for m in self.models:
            for x in W.model(m)["mats"]:
                assert str(x) in W.mats, f"unknown material {x} in model {m}"
        self.G.materials(W.mats)
        self.G.upload("world", *W.m.data(), cell=20.0)
        self.G.upload("land", *W.land.data(), cell=60.0)
        self.G.upload("near", *W.near.data(), cell=20.0)
        self.G.upload("routes", *W.lines.data(), cell=20.0)
        for k, m in W.extra.items():
            self.G.upload("x:" + k, *m.data())
        for m in self.models:
            d = W.model(m)
            ids = np.array([W.mid("emblemw" if m == "mini" and str(x) == "emblem" else str(x)) for x in d["mats"]])
            back = np.array([W.mid("parkhead") if str(x) == "head" else ids[j] for j, x in enumerate(d["mats"])])    # reversing lamps stay dark
            mid = np.where((d["pos"][:, 1] < 0) & (m != "house"), back[d["mat"]], ids[d["mat"]])
            aux = np.array([{"brake": 1, "head": 2, "paint2": 1}.get(str(x), 0) for x in d["mats"]], float)
            for i, p in enumerate(d["parts"]):
                keep = d["part"] == i
                re = np.cumsum(keep) - 1
                tri = d["tri"][keep[d["tri"][:, 0]]]
                k = keep.sum()
                v = np.c_[d["pos"][keep], d["nrm"][keep], d["uv"][keep], mid[keep], d["ao"][keep], np.full(k, .37), aux[d["mat"][keep]], np.ones((k, 3))]
                self.G.upload(f"{m}:{p}", v, re[tri])
        L = W.lamps
        self.lp = np.array([l[0] for l in L]) if L else np.zeros((0, 3))
        self.lc = np.array([l[1] for l in L]) if L else np.zeros((0, 3))
        self.lr = np.array([l[2] for l in L]) if L else np.zeros(0)
        self.ltag = np.array([l[3] or "" for l in L]) if L else np.zeros(0, str)
        self.env = letter()
        self.hemi_for = None
        self.rng = np.random.default_rng(7)
        r = np.random.default_rng(11)
        self.rain = r.uniform(size=(5200, 4)).astype("f4")
        self.lens = []
        for i in range(passes):
            a = i * 2.39996
            q = math.sqrt((i + .5) / passes)
            self.lens.append((math.cos(a) * q, math.sin(a) * q))
        o = np.argsort([gl.halton(i + 1, 2) for i in range(passes)])
        self.ath = (np.argsort(o) + .5) / passes          # alpha thresholds, spread over the shutter

    # ------------------------------------------------ per shot
    def plan(self, shot):
        self.shot = shot
        self.actors = {}
        for i, c in enumerate(shot.get("cast", [])):
            a = dc.Actor(self.W, c, i * 3 + 1)
            self.actors[a.name] = a

    def begin(self, shot):
        self.plan(shot)
        self.mail = [(Letter if m.get("kind") == "keys" else Mail)(self, m, i) for i, m in enumerate(shot.get("mail", []))]
        lk = shot.get("look", "night-rain")
        self.lk = [[0, lk]] if isinstance(lk, str) else lk
        c = shot.get("centre")
        cam = self.camera(((shot["t1"] - shot["t0"]) * .4))
        c = np.array(c if c else np.array(cam[0]) + np.array(cam[3]) * 40) * [1, 1, 0]
        ext = shot.get("extent", 85.0)
        tag = (tuple(np.round(c / 5)), ext, tuple(shot.get("hide", [])), tuple(shot.get("show", [])))
        if tag != self.hemi_for:
            self.G.hemi_maps(self.still_items(0), c, ext)
            self.hemi_for = tag
        self.hemi_c, self.ext = c, ext

    def still_items(self, t):
        s = self.shot
        show = s.get("show")
        out = [{"mesh": "world"}, {"mesh": "land", "far": -1}, {"mesh": "near", "far": s.get("draw_near", 110.0)}]
        for k in self.W.extra:
            if (show is None or k in show) and k not in s.get("hide", []):
                it = {"mesh": "x:" + k}
                mv = (s.get("move") or {}).get(k)
                if mv:
                    p = np.array(self.W.anchors.get(k, (0, 0, 0)), float)
                    R = np.eye(3)
                    for ax, name in (((1, 0, 0), "rx"), ((0, 1, 0), "ry"), ((0, 0, 1), "rz")):
                        if name in mv:
                            R = gl.rot(ax, math.radians(float(dc.key(mv[name], t)))) @ R
                    if "turn" in mv:        # about the hinge the place gave it (W.axes)
                        R = gl.rot(self.W.axes[k], math.radians(float(dc.key(mv["turn"], t)))) @ R
                    sc = float(dc.key(mv.get("scale", 1), t))
                    if sc <= 0.001:
                        continue
                    it["m"] = gl.mat4(None, p + np.asarray(dc.key(mv.get("shift", (0, 0, 0)), t), float)) @ gl.mat4(R, s=sc) @ gl.mat4(None, -p)
                out.append(it)
        return out

    def spot(self, p):
        """a camera point: [x, y, height] or ["road", s, lane, height above that road]"""
        if isinstance(p[0], str):
            q, _ = self.W.roads[p[0]].at(p[1], p[2])
            return [q[0], q[1], q[2] + p[3]]
        return p

    def camera(self, t):
        c = self.shot["camera"]
        ks = c["keys"]
        ts = [k["t"] for k in ks]
        if c.get("ease") == "soft" and len(ts) > 1:
            x = np.clip((t - ts[0]) / (ts[-1] - ts[0]), 0, 1)
            t_ = ts[0] + (ts[-1] - ts[0]) * (x * x * (3 - 2 * x))
        else:
            t_ = t
        at, to = dc.path(ts, [self.spot(k["at"]) for k in ks], t_), dc.path(ts, [self.spot(k["to"]) for k in ks], t_)
        fov = float(dc.path(ts, [k.get("fov", 45) for k in ks], t_))
        roll = math.radians(float(dc.path(ts, [k.get("roll", 0) for k in ks], t_)))
        on = c.get("on", "world")
        v = 0.0
        if on != "world":
            m, v, _, _ = self.actors[on].frame(t)
            if c.get("level", True):       # follows place and heading, not the slope of the road
                f = gl.norm(np.r_[m[:2, 1], 0])
                m = m.copy()
                m[:3, 0], m[:3, 1], m[:3, 2] = np.cross(f, [0, 0, 1]), f, (0, 0, 1)
            at, to = (m @ np.r_[at, 1])[:3], (m @ np.r_[to, 1])[:3]
        elif c.get("ground", True) and not isinstance(ks[0]["at"][0], str):        # heights count from the ground below each point
            at = at + [0, 0, float(self.W.height(at[0], at[1]))]
            to = to + [0, 0, float(self.W.height(to[0], to[1]))]
        sh = float(dc.key(c.get("shake", 0.25), t))
        D = np.linalg.norm(np.subtract(to, at))
        k = sh * D * 0.006
        to = np.asarray(to) + [dc.wobble(t, 1, .55) * k, dc.wobble(t, 2, .5) * k, dc.wobble(t, 3, .6) * k]
        if v:
            q = min(abs(v) / 15, 1.5) * sh * D * .0011
            to = to + [dc.wobble(t, 5, 5.1) * q, 0, dc.wobble(t, 6, 6.3) * q]
        for h in c.get("kick", []):         # [t, strength]
            x = t - h[0]
            if 0 <= x < .8:
                to = to + np.array([.3, 0, 1.0]) * math.sin(x * 42) * math.exp(-x * 8) * h[1] * D * .02
        return np.asarray(at, float), to, fov, gl.norm(np.asarray(to) - at), roll

    def looks(self, t):
        k = self.lk
        if len(k) == 1:
            return dc.look(self.film.spec, k[0][1]), None, 0.0
        if t <= k[0][0]:
            return dc.look(self.film.spec, k[0][1]), None, 0.0
        for a, b in zip(k[:-1], k[1:]):
            if t < b[0]:
                x = (t - a[0]) / max(b[0] - a[0], 1e-6)
                x = x * x * (3 - 2 * x)
                A, B = dc.look(self.film.spec, a[1]), dc.look(self.film.spec, b[1])
                return dc.mix_look(A, B, x) | {"sky": A["sky"], "turn": A["turn"], "sky_tint": A["sky_tint"], "sun_az": B.get("sun_az", 0), "sun_el": B.get("sun_el", 30)}, B, x
        return dc.look(self.film.spec, k[-1][1]), None, 0.0

    # ------------------------------------------------ one frame
    def sky_setup(self, L):
        tex, small, az, el = self.G.load_sky(L["sky"])
        if L.get("turn") is None:           # turn the scan so that its sun stands at sun_az (degrees right of ahead)
            turn = (az - math.radians(L.get("sun_az", 0))) / (2 * math.pi)
        else:
            turn = L["turn"]
        a, e = math.radians(L.get("sun_az", 0)), math.radians(L.get("sun_el", 30))
        d = np.array([math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)]) if "sun_az" in L else gl.norm(L["sun_dir"])
        return tex, small, turn, d

    def sky_at(self, L, small, turn, d):
        u = (math.atan2(d[0], d[1]) / (2 * math.pi) + .5 + turn) % 1
        v = .5 - math.asin(d[2]) / math.pi
        c = small[min(int(v * 32), 31), min(int(u * 64), 63)] * np.array(L["sky_tint"])
        h = math.exp(-max(d[2], 0) * L["haze"]) * .92
        return c * (1 - h) + np.array(L["haze_col"]) * h

    def render(self, t, passes=None):
        """HDR picture (h, w, 3) and depth of the moment t of the shot"""
        G, W, s, n = self.G, self.W, self.shot, self.n
        L, L2, kx = self.looks(t)
        lamps = float(dc.key(s.get("lamps", 1), t)) * L["lamps"]
        tex, small, turn, sd = self.sky_setup(L)
        tex2, small2, turn2, _ = self.sky_setup(L2) if L2 else (tex, small, turn, None)
        sun = np.array(L["sun"], float)
        cam0, to0, fov0, fwd0, _ = self.camera(t)
        shutter = s.get("shutter", .5) / dc.FPS
        # street lamps near the view, faded in with distance
        cen = cam0 + fwd0 * 26
        if len(self.lp) and lamps > .002:
            tags = s.get("lamp_groups") or {}
            gain = np.ones(len(self.lp))
            for k, v in tags.items():
                gain[self.ltag == k] = float(dc.key(v, t))
            d = np.linalg.norm(self.lp - cen, axis=1)
            reach = s.get("lamp_reach", 78.0)
            w = np.clip((reach - d) / (reach * .25), 0, 1) * gain
            i = np.flatnonzero(w > 0)
            near = cam0 + fwd0 * 9
            power = (self.lc[i].max(1) * w[i]) / (4 + ((self.lp[i] - near) ** 2).sum(1))
            i = i[np.argsort(-power)][:gl.NLAMP]
            rest = np.flatnonzero(w > 0)
            rest = rest[np.argsort(d[rest])]
            always = np.sort(i[:7])
            rest = np.sort(np.setdiff1d(rest, always, assume_unique=True)[:0]) if len(np.flatnonzero(w > 0)) <= 7 else np.sort(rest[~np.isin(rest, always)][:(gl.NLAMP - 7) * 4])
            groups = next(g for g in (1, 2, 4) if len(rest) <= (gl.NLAMP - 7) * g)
            i = np.r_[always, rest]
        else:
            i, groups, w, always, rest = np.zeros(0, int), 1, None, [], []
        self.near_lamps = (self.lp[i], self.lc[i] * (w[i, None] * lamps if len(i) else 1), self.lr[i])
        pb, dr = G.pm, float(dc.key(s.get("rain", L["rain"]), t))
        curl = s.get("curl")
        ck = 0.0
        if curl:
            ck = float(dc.key(curl["keys"], t, curl.get("how", "soft")))
        G.f_acc.use()
        G.f_acc.clear()
        c = G.ctx
        warm = np.zeros(3)
        rts = s.get("route", [])
        hero = self.actors.get(s.get("probe")) or next(iter(self.actors.values()), None)
        tun = {"uSkyP": (turn, 0, 0, 0), "uSkyP2": (turn2, 0, 0, 0), "uSkyMix": kx if L2 else 0.0, "uSkyTint": tuple(L["sky_tint"]), "uSkyTint2": tuple(L2["sky_tint"]) if L2 else (0, 0, 0), "uHazeCol": tuple(L["haze_col"]), "uHaze": L["haze"],
               "uSunDir": tuple(sd), "uSunCol": tuple(sun), "uFogCol": tuple(L["fog_col"]), "uFogSun": tuple(L["fog_sun"]), "uFog": (L["fog"], L["fog_fall"], float(s.get("fog_base", 0)), 0), "uWin": L["win"], "uLampGlow": L["glow"],
               "uWind": L["wind"], "uNear": s.get("near", .15), "uRgl": s.get("route_halo", 1.0 if sun.max() < .5 else .35), "uMap": float(dc.key(s.get("map", 0), t)), "uMapFrom": s.get("map_from", .25), "uLod": s.get("lod", -1.1),
               "tDiff": 0, "tNor": 1, "tDec": 2, "tMirror": 3, "tNoise": 4, "tSky": 5, "tSky2": 6, "tProbe": 7, "tSun": 8, "tHemi": 9, "uNL": 0, "uND": 0, "uNV": 0}
        avg = np.mean([self.sky_at(L, small, turn, d) for d in gl_dirs()], 0) * (1 - (kx if L2 else 0)) + (np.mean([self.sky_at(L2, small2, turn2, d) for d in gl_dirs()], 0) * kx if L2 else 0)
        tun["uSkyAvg"] = tuple(avg * L["hemi"] + sun * max(sd[2], .1) * .25)
        progs = [pb["main"], pb["mirror"], pb["probe"], G.sky]
        for p in progs:
            G.u(p, **tun)
        for k, x in ((0, G.t_diff), (1, G.t_nor), (2, G.t_dec), (3, G.t_mir), (4, G.t_noise), (5, tex), (6, tex2)):
            x.use(k)
        G.matbuf.bind_to_storage_buffer(0)
        mirror = L["wet"] > .02 and s.get("mirror", True)
        depth0 = None
        rr = np.zeros((8, 4), "f4")
        rc = np.zeros((8, 4), "f4")
        for r in rts:
            j = W.routes[r["name"]]
            col = r.get("color", "blue")
            if isinstance(col, list) and col and isinstance(col[0], list):
                col = dc.key([[q[0], dc.COLORS.get(q[1], q[1]) if isinstance(q[1], str) else q[1]] for q in col], t)
            col = np.array(dc.COLORS.get(col, col) if isinstance(col, str) else col, float)
            rr[j] = (float(dc.key(r["draw"], t)), float(dc.key(r.get("tail", -1e5), t)), r.get("width", .68), r.get("pulse", 0))
            rc[j] = (*(col * r.get("power", 1.9) * float(dc.key(r.get("gain", 1), t))), r.get("head", 0.6))
        self.route_state = (rr, rc)
        for i_p in range(n):
            x = (i_p + .5) / n - .5
            tt = t + x * shutter
            cam, to, fov, fwd, roll = self.camera(tt)
            # pixel and lens
            jx, jy = gl.halton(i_p + 1, 2) - .5, gl.halton(i_p + 1, 3) - .5
            ap = float(dc.key(s["camera"].get("ap", .012), t))
            foc = s["camera"].get("focus")
            foc = float(np.linalg.norm(np.subtract(to, cam))) if foc is None else float(dc.key(foc, t))
            _, R, U, F = gl.look_mat(cam, to, roll)
            lx, ly = self.lens[i_p]
            eye = cam + (R * lx + U * ly) * ap
            th = math.tan(math.radians(fov) / 2)
            v = np.eye(4)
            v[0, :3], v[1, :3], v[2, :3] = R, U, -F
            v[:3, 3] = -v[:3, :3] @ eye
            sx, sy = s["camera"].get("shift", (0, 0))
            asp = G.w / G.h
            P = gl.persp(fov, asp, s.get("near", .15), s.get("far", 2600.0), sx - lx * ap / foc / (th * asp) + jx * 2 / G.w, sy - ly * ap / foc / th + jy * 2 / G.h)
            vp = P @ v
            items = self.still_items(tt)
            cars, dyn = [], []
            for a in self.actors.values():
                it, ca, li, _ = a.items(tt)
                if s.get("dash") and a.name == s["camera"].get("on"):
                    dyn += li[:2]        # we sit inside: only its headlamps are seen
                    continue
                items += it
                cars.append(ca)
                dyn += li
            if self.mail:
                self.mail_mesh(tt)
                items.append({"mesh": "mail"})
            for q in s.get("lights", []):       # own lamps of a shot
                p0 = np.asarray(dc.key(q["pos"], tt), float)
                if q.get("on"):
                    p0 = (self.actors[q["on"]].frame(tt)[0] @ np.r_[p0, 1])[:3]
                dyn.append((np.r_[p0, 1], q.get("radius", 25.0), np.array(dc.COLORS.get(q["color"], q["color"]) if isinstance(q["color"], str) else q["color"], float) * float(dc.key(q.get("power", 50), tt)), np.r_[gl.norm(q["dir"]), q.get("cos", .7)] if "dir" in q else np.array([0, 0, 0, -1.0])))
            if self.mod and hasattr(self.mod, "update"):
                self.mod.update(self, s, tt, items, dyn)
            dyn = sorted(dyn, key=lambda q: np.linalg.norm(q[0][:3] - cam))[:gl.NDYN]
            g = i_p % groups
            sel = np.r_[always, rest[g::groups]].astype(int)
            wg = np.r_[np.ones(len(always)), np.full(len(rest[g::groups]), float(groups))]
            LP, LC = np.zeros((gl.NLAMP, 4), "f4"), np.zeros((gl.NLAMP, 4), "f4")
            if len(sel):
                LP[:len(sel)], LC[:len(sel)] = np.c_[self.lp[sel], self.lr[sel]], np.c_[self.lc[sel] * lamps, w[sel] * wg]
            DP, DC, DD = (np.zeros((gl.NDYN, 4), "f4") for _ in range(3))
            for j, (p, r, col, dd) in enumerate(dyn):
                DP[j], DC[j], DD[j] = (*p[:3], r), (*col, 1), dd
            V0, V1 = np.zeros((gl.NCAR, 4), "f4"), np.zeros((gl.NCAR, 4), "f4")
            for j, (a, b) in enumerate(sorted(cars, key=lambda q: np.linalg.norm(q[0][:3] - cam))[:gl.NCAR]):
                V0[j], V1[j] = a, b
            ht, _, hvp, hd = G.hemi[i_p]
            hc = self.sky_at(L, small, turn, hd) * (1 - (kx if L2 else 0)) + (self.sky_at(L2, small2, turn2, hd) * kx if L2 else 0)
            # sun, somewhere inside its soft disc
            svp = np.eye(4)
            sdj = sd
            if sun.max() > .001:
                a, b = lx * .012, ly * .012
                sr = gl.norm(np.cross(sd, [0, 0, 1]))
                sdj = gl.norm(sd + sr * a + np.cross(sr, sd) * b)
                e = s.get("sun_extent", 60.0)
                cc = cam0 + fwd0 * e * .62
                cc[2] = max(cc[2] * .3, 0)
                sv, *_ = gl.look_mat(cc + sdj * 300, cc)
                svp = gl.ortho(e, 20, 700) @ sv
                G.f_sun.use()
                G.f_sun.clear(depth=1.0)
                G.t_dec.use(2)
                G.draw("dep4", svp, items)
            G.sun_t.use(8)
            ht.use(9)
            o = np.array(curl["at"] if curl else (0, 0, 0), float)
            c0, c1 = (*o, ck), (*(gl.norm([*curl["dir"], 0])[:2] if curl else (0, 1)), float(curl.get("start", 0)) if curl else 0, float(math.radians(curl.get("max", 100))) if curl else 0)
            fr = dict(uCam=tuple(eye), uCurl0=c0, uCurl1=c1, uCurl2=(float(curl.get("zoom", .007)) * min(ck / max(max(k[1] for k in curl["keys"]), 1e-6), 1) if curl else 0.0, float(curl.get("flatten", .86)) * tun["uMap"] if curl else 0.0, 0, s.get("map_from", .25)), uTime=t + s["t0"], uAlpha=float(self.ath[i_p]), uRes=(G.w, G.h), uJit=(lx, ly), uSunVP=gl.b4(svp), uHemiVP=gl.b4(hvp), uHemiDir=tuple(hd), uHemiCol=tuple(hc * L["hemi"]),
                      uSunDir=tuple(sdj), uNL=len(sel), uLP=LP, uLC=LC, uND=len(dyn), uDP=DP, uDC=DC, uDD=DD, uNV=min(len(cars), gl.NCAR), uVP0=V0, uVP1=V1, uRt=rr, uRc=rc, uMarch=(s.get("shafts", .85 if sun.max() > .001 else 0), 70.0, ((i_p * 7) % n + .5) / n))
            G.t_probe.use(7)
            if i_p == 0:
                self.probe(hero, items, fr, tt)
            G.u(pb["main"], **fr)
            G.u(G.sky, **fr)
            G.u(G.sky, uIVP=gl.b4(np.linalg.inv(vp)))
            if mirror:
                M = np.diag([1.0, 1, -1, 1])
                G.f_mir.use()
                G.f_mir.clear()
                mc = eye * [1, 1, -1]
                G.u(pb["mirror"], **{**fr, "uCam": tuple(eye), "uWet": (0, 0, 0, 0)})
                self.mirrored(vp @ M, items, eye, mc, ck > 0, fr)
                G.t_mir.build_mipmaps(0, 4)
            G.t_mir.use(3)
            G.u(pb["main"], uWet=(L["wet"], L["puddles"], L["ripple"], 1.0 if mirror else 0.0))
            G.f_main.use()
            G.f_main.clear()
            G.draw("main", vp, items, curled=ck > 0, far=(cam0, s.get("draw", 420.0)))
            c.depth_func = "<="
            G.va_sky.render()
            c.depth_func = "<"
            if rts:
                G.draw_routes(vp, G.f_main, ck > 0)
            pa = self.particles(tt, shutter / n, cam, fwd, L, dr, avg)
            for arr, add in pa:
                G.particles(vp, eye, arr, add)
            G.f_acc.use()
            c.disable(moderngl.DEPTH_TEST)
            c.enable(moderngl.BLEND)
            c.blend_func = (moderngl.ONE, moderngl.ONE)
            G.t_main.use(10)
            G.u(G.addp, t=10, k=1.0 / n, cap=s.get("cap", 60.0))
            G.va_add.render()
            c.disable(moderngl.BLEND)
            c.enable(moderngl.DEPTH_TEST)
            self.vp0 = vp if i_p == n // 2 else getattr(self, "vp0", vp)
        a = np.frombuffer(G.f_acc.read(components=4, dtype="f4"), "f4").reshape(G.h, G.w, 4)[::-1]
        self.L = L
        return a[..., :3], a[..., 3]

    def mirrored(self, vp, items, eye, mc, curled, fr):
        """the world upside down under the street: positions stay as they are, the view matrix is mirrored"""
        G, s_far = self.G, self.shot.get("mirror_draw", 150.0)
        G.ctx.enable_direct(0x3000)     # GL_CLIP_DISTANCE0
        # rays and fog come from the mirrored eye, which sees the same thing as the real eye by way of the street
        G.pm["mirror"]["uCam"].value = tuple(mc)
        G.draw("mirror", vp, items, curled=curled, far=(eye, s_far))
        G.ctx.disable_direct(0x3000)
        G.sky["uCam"].value = tuple(mc)
        G.sky["uIVP"].write(gl.b4(np.linalg.inv(vp)))
        G.ctx.depth_func = "<="
        G.va_sky.render()
        G.ctx.depth_func = "<"
        G.sky["uCam"].value = fr["uCam"]
        G.sky["uIVP"].write(gl.b4(np.linalg.inv(self._main_vp(vp))))

    @staticmethod
    def _main_vp(vp):
        return vp @ np.diag([1.0, 1, -1, 1])

    def probe(self, hero, items, fr, t):
        """what the paint of the vehicles reflects: the real surroundings, six small pictures"""
        G = self.G
        if hero is None or self.shot.get("probe") is False:
            return
        p = hero.frame(t)[0][:3, 3] + [0, 0, 1.6]
        own = [x for x in items if not x["mesh"].startswith(hero.model + ":")]
        G.u(G.pm["probe"], **{**fr, "uCam": tuple(p)})
        G.u(G.sky, **{**fr, "uCam": tuple(p)})
        for f, (d, u) in enumerate(FACES):
            r = np.cross(d, u)
            v = np.eye(4)
            v[0, :3], v[1, :3], v[2, :3] = r, u, -np.array(d, float)
            v[:3, 3] = -v[:3, :3] @ p
            vp = gl.persp(90, 1, .3, 900) @ v
            G.f_probe.use()
            G.f_probe.clear()
            G.draw("probe", vp, own, far=(p, 130.0))
            G.sky["uIVP"].write(gl.b4(np.linalg.inv(vp)))
            G.ctx.depth_func = "<="
            G.va_sky.render()
            G.ctx.depth_func = "<"
            G.t_probe.write(f, G.pt.read())
        G.t_probe.build_mipmaps()

    # ------------------------------------------------ rain, spray, mail
    def light_at(self, p, view=None):
        """colour of the air at points p from the lamps nearby"""
        lp, lc, lr = self.near_lamps
        if not len(lp):
            return np.zeros((len(p), 3))
        d = p[:, None] - lp[None]
        d2 = (d ** 2).sum(-1)
        k = np.clip(1 - d2 / lr ** 2, 0, 1) ** 2 / (d2 + 1.0)
        return k @ lc

    def particles(self, t, dt, cam, fwd, L, rain, avg):
        out = []
        cv = (self.camera(t + .01)[0] - self.camera(t - .01)[0]) / .02
        T = t + self.shot["t0"]
        if rain > .01:
            r = self.rain[:int(5200 * min(rain, 1))]
            size = np.array([9.0, 9.0, 7.0])
            vel = np.array([L["wind"] * 1.2, -.4, -8.5])
            o = cam + fwd * 4.0 - size / 2
            p = (r[:, :3] * size + vel * T * (0.9 + .2 * r[:, 3:]) - o) % size + o
            z = p[:, 2] > .02
            p = p[z]
            near = np.linalg.norm(p - cam, axis=1)
            q = (near > .45)
            p, near = p[q], near[q]
            col = self.light_at(p) * .030 + avg * .35
            a = np.zeros((len(p), 12), "f4")
            a[:, :3], a[:, 3] = p, .0011 + near * .00022
            a[:, 4:7] = (vel - cv) * dt * 1.1
            a[:, 8:11] = col * 13
            a[:, 11] = np.clip(near / 1.2, .15, 1) * rain
            out.append((a, True))
            m = 420
            rr = self.rain[-m:]
            life = .14
            ph = (T / life + rr[:, 3] * 7.13)
            cy, f = np.floor(ph), ph % 1
            q = np.c_[(rr[:, 0] + cy * .618) % 1, (rr[:, 1] + cy * .381) % 1]
            c2 = cam[:2] + fwd[:2] * 5
            p = np.c_[c2 + (q - .5) * 11, .015 + .05 * f]
            a = np.zeros((m, 12), "f4")
            a[:, :3], a[:, 3], a[:, 7] = p, .010 + .02 * f, 1
            a[:, 8:11] = (self.light_at(p) * .02 + avg * .2) * 6
            a[:, 11] = (1 - f) * .8 * rain
            out.append((a, True))
        for q in self.shot.get("spray", []):
            out.append((self.spray(t, q, avg), False))
        return out

    def spray(self, t, q, avg):
        """mist from the tyres: puffs that were born behind the wheels in the last second"""
        A = self.actors[q["on"]]
        n, life = q.get("n", 60), q.get("life", .9)
        k = np.arange(n)
        born = np.floor(t * n / life - k)
        tb = born * life / n
        age = t - tb
        sd = np.abs(np.sin(born * 12.9898) * 43758.5453) % 1
        s2 = np.abs(np.sin(born * 78.233) * 12543.123) % 1
        a = np.zeros((n, 12), "f4")
        for j in range(n):
            m, v, _, _ = A.frame(tb[j])
            side = (-1 if int(born[j]) % 2 else 1) * .85
            y = -1.9 if s2[j] < .7 else 1.7
            p = (m @ np.r_[side, y - .2, .25, 1])[:3]
            vv = m[:3, 1] * v * .45 + np.array([(sd[j] - .5) * 2.4, (s2[j] - .5) * 2, 1.0 + sd[j]]) * min(abs(v) / 14, 1.2)
            e = (1 - math.exp(-2.2 * age[j])) / 2.2
            a[j, :3] = p + vv * e + [0, 0, .1]
            a[j, 3] = (.22 + 1.5 * age[j]) * q.get("size", 1)
            a[j, 11] = q.get("alpha", .22) * min(age[j] * 12, 1) * (1 - age[j] / life) ** 1.3 * min(abs(v) / 14, 1.2)
        a[:, 7] = 2
        lit = self.light_at(a[:, :3].astype(float)) * .22 + avg * .8 + np.array([1, .06, .03]) * q.get("red", .10)
        a[:, 8:11] = lit
        o = np.argsort(-np.linalg.norm(a[:, :3] - self.camera(t)[0], axis=1))
        return a[o]

    def mail_mesh(self, t):
        P, N, UV, T, top = self.env
        Ms, kinds = [], []
        for m in self.mail:
            M, k = m.at(t)
            Ms.append(M)
            kinds.append(k)
        M, kinds = np.concatenate(Ms), np.concatenate(kinds)
        k, nv = len(M), len(P)
        v = np.empty((k, nv, 15), "f4")
        v[..., :3] = np.einsum("kij,nj->kni", M[:, :3, :3], P) + M[:, None, :3, 3]
        v[..., 3:6] = np.einsum("kij,nj->kni", M[:, :3, :3], N) / np.linalg.norm(M[:, :3, 0], axis=1)[:, None, None]
        v[..., 6:8] = UV
        v[..., 8] = np.where(kinds[:, None] & top[None], self.W.mid("invoice"), np.where(top[None], self.W.mid("letterface"), self.W.mid("paper")))
        v[..., 9], v[..., 10], v[..., 11] = 1, .5, 0
        v[..., 12:] = 1
        tri = (T[None] + np.arange(k)[:, None, None] * nv).reshape(-1, 3)
        old = self.G.meshes.pop("mail", None)
        if old:
            [x.release() for x in old["vao"].values()]
            [x.release() for x in old["buf"]]
        self.G.upload("mail", v.reshape(-1, 15), tri)


def letter(w=.24, h=.165, nx=5, ny=3):
    """one envelope, slightly bent: address side up (+z), flap side down"""
    x, y = np.meshgrid(np.linspace(-1, 1, nx + 1), np.linspace(-1, 1, ny + 1))
    z = .012 * x * x + .006 * x * y
    P = np.dstack([x * w / 2, y * h / 2, z]).reshape(-1, 3)
    N = np.dstack([-.10 * x, -.03 * y, np.ones_like(x)]).reshape(-1, 3)
    N /= np.linalg.norm(N, axis=1)[:, None]
    U = np.dstack([x * .5 + .5, y * .5 + .5]).reshape(-1, 2)
    i = (np.arange(ny)[:, None] * (nx + 1) + np.arange(nx)[None]).ravel()
    T = np.r_[np.c_[i, i + 1, i + nx + 2], np.c_[i, i + nx + 2, i + nx + 1]]
    n = len(P)
    return (np.r_[P, P - [0, 0, .002]].astype("f4"), np.r_[N, -N].astype("f4"), np.r_[U, U * [-1, 1] + [1, 0]].astype("f4"), np.r_[T, T[:, ::-1] + n].astype("i4"), np.arange(n * 2) < n)


def gl_dirs(n=24):
    out = []
    for i in range(n):
        z = (i + .5) / n
        a, r = i * 2.39996, math.sqrt(1 - z * z)
        out.append(np.array([math.cos(a) * r, math.sin(a) * r, z]))
    return out


class Letter:
    """one letter on a path of its own: {"kind": "keys", "keys": [[t, [x, y, z], [rx, ry, rz] degrees], ...], "size": 2.8}; rx 90 = upright, address to -y"""

    def __init__(self, stage, d, seed):
        self.d, self.inv = d, np.array([d.get("invoices", 1) > 0])

    def at(self, t):
        ks = self.d["keys"]
        ts = [k[0] for k in ks]
        x = dc.path(ts, [[*k[1], *k[2]] for k in ks], t)
        a = np.radians(x[3:])
        R = gl.rot([0, 0, 1], a[2]) @ gl.rot([1, 0, 0], a[0]) @ gl.rot([0, 1, 0], a[1])
        M = gl.mat4(R, x[:3], self.d.get("size", 1) if t >= ts[0] - .02 else .0001)
        return M[None], self.inv


class Mail:
    """letters that fly, flutter and come to rest. kinds: stream (from a moving vehicle), burst (at one moment), lying"""

    def __init__(self, stage, d, seed):
        self.st, self.d = stage, d
        rng = np.random.default_rng(d.get("seed", 5) + seed * 17)
        n = self.n = int(d.get("n", 60))
        self.k = d.get("kind", "stream")
        self.inv = rng.uniform(size=n) < d.get("invoices", 0.0)
        self.size = d.get("size", 1.0) * rng.uniform(.85, 1.25, n)
        self.rate = rng.uniform(1.5, 5, n) * rng.choice([-1, 1], n)
        self.ax = rng.normal(size=(n, 3))
        self.ax /= np.linalg.norm(self.ax, axis=1)[:, None]
        self.rest = rng.uniform(0, 6.28, n)
        self.r = rng.uniform(size=(n, 6))
        A = stage.actors.get(d.get("on"))
        t0, t1 = d.get("t", [0, 3]) if isinstance(d.get("t", [0, 3]), list) else (d["t"], d["t"] + d.get("over", .25))
        self.tb = t0 + (t1 - t0) * (np.arange(n) + rng.uniform(size=n)) / n
        off, spread = np.array(d.get("from", (0, -1, 3.4)), float), np.array(d.get("spread", (1.6, 1.0, .8)), float)
        vel, vs = np.array(d.get("vel", (0, 0, 2)), float), np.array(d.get("vel_spread", (2.5, 2, 1.5)), float)
        self.p0, self.v0 = np.zeros((n, 3)), np.zeros((n, 3))
        for i in range(n):
            j = off + (self.r[i, :3] - .5) * spread
            u = vel + (self.r[i, 3:] - .5) * 2 * vs
            if A is not None:
                m, v, _, _ = A.frame(self.tb[i])
                self.p0[i] = (m @ np.r_[j, 1])[:3]
                self.v0[i] = m[:3, :3] @ u + m[:3, 1] * v * d.get("carry", .85)
            else:
                self.p0[i], self.v0[i] = j, u
        self.wind = np.array(d.get("wind", (.4, 0, 0)), float)

    def at(self, t):
        n, floor = self.n, self.d.get("floor", .02)
        if self.k == "lying":
            age = np.full(n, 99.0)
            p = self.p0.copy()
            p[:, 2] = floor + self.r[:, 5] * self.d.get("pile", .02)
            land = np.zeros(n)
        else:
            k, vt = self.d.get("drag", 1.5), self.wind + np.array([0, 0, -self.d.get("fall", 1.9)])
            age = t - self.tb

            def pos(a):
                a = np.maximum(a, 0)[:, None]
                return self.p0 + vt * a + (self.v0 - vt) * (1 - np.exp(-k * a)) / k
            if not hasattr(self, "land"):
                g = np.linspace(0, 12, 240)
                z = np.stack([pos(np.full(n, a))[:, 2] for a in g], 1) < floor
                z[:, 0] = False
                self.land = np.where(z.any(1), g[z.argmax(1)], 99.0)
            land = self.land
            a = np.minimum(age, land)
            p = pos(a)
            fl = np.exp(-np.maximum(age - land, 0) * 30)
            q = np.minimum(np.maximum(a, 0) * 1.2, 1) * np.clip((land - age) * 3, 0, 1)
            p[:, 0] += np.sin(a * self.rate + self.rest) * .22 * q
            p[:, 1] += np.cos(a * self.rate * .8 + self.rest) * .18 * q
            p[:, 2] = np.maximum(p[:, 2], floor + self.r[:, 5] * .02) * 1.0 + 0 * fl
        spin = np.minimum(age, land) * self.rate * self.d.get("spin", 1.6) + self.rest
        flat = np.clip((age - land) * 6 + 1, 0, 1)
        M = np.tile(np.eye(4), (n, 1, 1))
        for i in range(n):
            up = self.d.get("tilt", .12)
            R1 = gl.rot([0, 0, 1], self.rest[i] if not self.d.get("face") else self.d["face"] + (self.r[i, 4] - .5) * .9) @ gl.rot([1, 0, 0], (self.r[i, 3] - .5) * up)
            if flat[i] < 1:
                R0 = gl.rot(self.ax[i], spin[i]) @ R1
                f = flat[i]
                Q = R0 * (1 - f) + R1 * f
                u, _, vt_ = np.linalg.svd(Q)
                R1 = u @ vt_
            M[i, :3, :3] = R1 * self.size[i] * (1.0 if age[i] >= 0 else .0001)
            M[i, :3, 3] = p[i]
        return M, self.inv


# ------------------------------------------------ development of the HDR picture
def bloom(a, amount):
    h, w = a.shape[:2]
    b = cv2.resize(np.minimum(a, 40), (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    out = np.zeros_like(b)
    x = b
    for k, g in enumerate((.42, .26, .18, .14)):
        x = cv2.GaussianBlur(x, (0, 0), 2.2)
        out += g * (x if k == 0 else cv2.resize(x, (b.shape[1], b.shape[0]), interpolation=cv2.INTER_LINEAR))
        x = cv2.resize(x, (max(x.shape[1] // 2, 8), max(x.shape[0] // 2, 8)), interpolation=cv2.INTER_AREA)
    out = cv2.resize(out, (w, h), interpolation=cv2.INTER_LINEAR)
    return a * (1 - amount) + out * amount


def tone(x):
    """filmic curve that keeps colour in bright lamps (ACES fit after a mild mix of the channels)"""
    m = np.array([[.90, .07, .03], [.05, .90, .05], [.03, .09, .88]], "f4")
    x = cv2.transform(x, m)
    return np.clip(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0, 1)


VIG = {}


def develop(hdr, L, seed=0, expo=1.0):
    h, w = hdr.shape[:2]
    a = bloom(hdr.astype("f4"), L["bloom"]) * (L["exposure"] * expo)
    a = tone(a * .72)
    a = np.power(a, 1 / 2.2, dtype="f4")
    lift, gain = np.array(L["lift"], "f4"), np.array(L["gain"], "f4")
    a = lift + a * (gain - lift)
    a = .5 + (a - .5) * L["contrast"] - (L["contrast"] - 1) * .15
    g = a @ np.array([.3, .59, .11], "f4")
    a = g[..., None] + (a - g[..., None]) * L["sat"]
    if (h, w) not in VIG:
        y, x = np.mgrid[-1:1:h * 1j, -1:1:w * 1j].astype("f4")
        VIG[h, w] = (1 - .20 * np.clip(x * x * .7 + y * y * .8 - .25, 0, 2))[..., None]
    a *= VIG[h, w]
    r = np.random.default_rng(seed)
    n = r.normal(size=(h // 2 + 8, w // 2 + 8)).astype("f4")
    n = cv2.GaussianBlur(cv2.resize(n, (w + 16, h + 16), interpolation=cv2.INTER_NEAREST), (0, 0), 1.1)[:h, :w] * 1.5 + .45 * r.normal(size=(h, w)).astype("f4")
    a += (n * L["grain"] * (1.15 - g))[..., None]
    return (np.clip(a, 0, 1) * 255 + .5).astype("u1")


def picture(st, f):
    """finished frame f of the film (RGB uint8)"""
    s = st.shot
    t = f / dc.FPS - s["t0"]
    if s.get("clock"):          # time of its own: slow motion, or backwards with falling values
        t = float(dc.key(s["clock"], t, "linear"))
    import drive_cab
    if s.get("dash") and drive_cab.ready():
        hdr = drive_cab.compose(st, t)
        if st.scale != 1:
            hdr = cv2.resize(hdr, (st.G.w, st.G.h), interpolation=cv2.INTER_AREA)
    else:
        hdr, _ = st.render(t)
    ex = 2 ** float(dc.key(s.get("ev", 0), t))
    img = develop(hdr, st.L, f, ex)
    fl = s.get("fade")
    if fl is not None:
        img = (img * float(dc.key(fl, t))).astype("u1")
    return img


def stages(film, passes, scale):
    cur = {}

    def get(shot):
        p = shot.get("place", film.spec.get("place", "own"))
        n = shot.get("passes", passes)
        if (p, n) not in cur:
            cur.clear()
            t = time.time()
            cur[p, n] = Stage(film, p, n, scale)
            print(f"place {p}: {sum(m['tris'] for m in cur[p, n].G.meshes.values())} triangles, {time.time() - t:.1f} s", flush=True)
        st = cur[p, n]
        if getattr(st, "shot", None) is not shot:
            st.begin(shot)
        return st
    return get


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("what", choices=["stills", "shots", "sheet"])
    ap.add_argument("which", nargs="*")
    ap.add_argument("--passes", type=int, default=16)
    ap.add_argument("--scale", type=float, default=1.0)
    ap.add_argument("--out")
    ap.add_argument("--part", default="0/1", help="k/n: this process takes every n-th block of frames")
    ap.add_argument("--redo", action="store_true")
    a = ap.parse_args()
    film = dc.Film(a.id)
    base = dc.ROOT / "out/drive" / a.id
    get = stages(film, a.passes, a.scale)
    if a.what in ("stills", "sheet"):
        out = pathlib.Path(a.out or base / "stills")
        out.mkdir(parents=True, exist_ok=True)
        if a.what == "sheet":
            fr = [int(s["f0"] + (s["f1"] - 1 - s["f0"]) * k) for s in film.shots for k in ((.05, .5, .95) if not a.which else [float(x) for x in a.which])]
        else:
            fr = [int(x) for w in a.which for x in w.split(",")]
        k, n = map(int, a.part.split("/"))
        ims = []
        for f in fr[k::n]:
            t = time.time()
            im = picture(get(film.shot_at(f)), f)
            cv2.imwrite(str(out / f"{f:05d}.jpg"), im[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 95])
            ims.append(im)
            print(f"{f} {film.shot_at(f)['name']} {time.time() - t:.2f} s", flush=True)
        return
    out = pathlib.Path(a.out or base / "frames")
    out.mkdir(parents=True, exist_ok=True)
    k, n = map(int, a.part.split("/"))
    todo = [s for s in film.shots if not a.which or s["name"] in a.which or str(s["i"]) in a.which]
    for s in todo:
        for f in range(s["f0"], s["f1"]):
            if (f // 4) % n != k:
                continue
            p = out / f"{f:05d}.jpg"
            if p.exists() and not a.redo:
                continue
            t = time.time()
            im = picture(get(s), f)
            tmp = p.with_suffix(".part.jpg")
            cv2.imwrite(str(tmp), im[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 98, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
            os.replace(tmp, p)
            print(f"{f} {s['name']} {time.time() - t:.2f} s", flush=True)


if __name__ == "__main__":
    main()
