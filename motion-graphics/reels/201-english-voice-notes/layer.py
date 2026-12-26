"""Rain on the window, drawn between plates and tubes (or over the tubes when the camera stands outside)."""
import pathlib, sys
import cv2, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import rain
import vnote_core as vc
GY = .55                                                      # the pane
HEY = dict(x0=-.205, x1=.205, z0=.53, z1=.87, columns=36)


class Layer:
    def __init__(self, spec):
        self.spec = spec; c = spec["rain"]; self.c = c
        self.stop = vc.when(spec, c["stop"]); self.hey = vc.when(spec, c["hey"]); self.go = vc.when(spec, c["go"])
        self.R = rain.Rain(stop=self.stop)
        self.segs, step = [], (HEY["x1"] - HEY["x0"]) / HEY["columns"]         # eleven columns a letter, one left empty
        for i, ch in enumerate("HEY"):
            a = HEY["x0"] + (i * 12.4) * step
            self.segs += [(x, p, q, c + 12 * i) for x, p, q, c in rain.word_segments(ch, vc.CACHE / "fonts/archivo-700.ttf", a, a + 11 * step, HEY["z0"], HEY["z1"], 11, .02)]
        # one heavy drop runs through the close view and stops with the rain
        n = 540; v = np.where(np.arange(n) < 26, 90, 1250) * (1 + .35 * np.sin(np.arange(n) / 5.)); r = np.random.default_rng(4)
        self.R.runs.append((self.stop - .62, (.055 - rain.X0) * rain.PX + 14 * np.sin(np.arange(n) / 17.), (rain.Z1 - .90) * rain.PX + np.cumsum(v) / 60, 15., r.uniform(0, 1, 400), r.uniform(-1, 1, 400)))
        self.memo = (None, None)

    def water(self, t, view):
        k = (round(t, 4), view)
        if self.memo[0] == k: return self.memo[1]
        H = self.R.height(t, self.spec['views'][view].get('beads', 1)); L = np.zeros((rain.GH, rain.GW, 3), np.float32)
        if t > self.stop and view in ("drops", "hey"):
            # drops hang still; then every column runs together out of its own drops, from the middle outwards
            S = []; warm = np.array([1.0, .52, .15], np.float32)
            for i, (x, a, b, c) in enumerate(self.segs):
                d = .26 * abs(c - HEY["columns"] / 2) / HEY["columns"] + .10 * vc.h01("hey", c); u = float(vc.ease((t - self.hey + .10 - d) / .34, "out"))
                if u <= 0: continue
                g = max(0., t - self.go - .25 * vc.h01("go", i)); fall = 1.6 * g * g      # at the end they let go and run down
                e = float(np.interp(t, [self.hey, self.hey + .35, self.hey + .9], [2.6, 4.4, 3.2])) * (.72 + .55 * float(vc.loud(self.spec, t - .012 * c)))
                S.append((x, a - fall, a - (a - b) * u - fall * 1.25, warm * e * np.exp(-g * 2.5), vc.h01("ph", i) * 9))
            rain.streaks(H, L, S, .0108)
        self.memo = (k, (H, L)); return self.memo[1]

    def sky(self, im, Z, ray, cam, t, m):
        """where a slanting look passes the end of the painted city, the picture goes on mirrored"""
        gone = m & (Z > 40)
        if gone.sum() < 20 or cam.pos[1] > GY: return im
        if not hasattr(self, "pics"): self.pics = {n: cv2.imread(str(vc.OUT / self.spec["id"] / "outside" / f"outside_{n}.hdr"), -1)[..., ::-1].copy() for n in ("night", "dawn")}
        s = (9 - cam.pos[1]) / ray[..., 1]; x, z = cam.pos[0] + s * ray[..., 0], cam.pos[2] + s * ray[..., 2]
        L = vc.lamps_at(self.spec, t, ["night", "dawn"]); add = 0
        for n, p in self.pics.items():
            h, w = p.shape[:2]
            add = add + cv2.remap(p, ((x + 9) / 18 * w - .5).astype(np.float32), ((7.2 - z) / 12 * h - .5).astype(np.float32), cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT) * L[n].astype(np.float32)
        return np.where(gone[..., None], add, im)

    def paint(self, im, Z, cam, t, view, size):
        h, w = Z.shape
        if view.get("rain", 1) == 0: return im
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        ray = np.stack([(xx + .5 - cam.cx) / cam.f, (yy + .5 - cam.cy) / cam.f, np.ones_like(xx)], -1) @ cam.R.astype(np.float32)
        s = (GY - cam.pos[1]) / np.where(np.abs(ray[..., 1]) < 1e-4, 1e-4, ray[..., 1])
        gx, gz = cam.pos[0] + s * ray[..., 0], cam.pos[2] + s * ray[..., 2]
        m = (s > .02) & (s < Z - .004) & (gx > rain.X0 + .012) & (gx < rain.X1 - .012) & (gz > rain.Z0 + .012) & (gz < rain.Z1 - .012)
        if m.sum() < 200: return im
        ys, xs = np.where(m); a, b, c, d = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        q = (slice(a, b), slice(c, d)); sub, mm = im[q], m[q]
        sub = self.sky(sub, Z[q], ray[q], cam, t, mm)
        r = view.get("wet_blur", 17.) * size; f3 = mm.astype(np.float32); k = int(r) * 2 + 1
        if r >= 1:                                            # round lights: a true disc
            yk, xk = np.mgrid[-int(r):int(r) + 1, -int(r):int(r) + 1]; disc = np.clip(r - np.hypot(xk, yk) + .5, 0, 1).astype(np.float32); disc /= disc.sum()
            back = cv2.filter2D(sub * f3[..., None], -1, disc, borderType=cv2.BORDER_REPLICATE) / np.maximum(cv2.filter2D(f3, -1, disc, borderType=cv2.BORDER_REPLICATE), .02)[..., None]
        else: back = sub
        H, L = self.water(t, view["name"])
        im[q] = rain.glass(np.where(mm[..., None], back, sub), gx[q], gz[q], mm, H, L, fog=view.get("fog", .35), sky=view.get("sky", (.35, .45, .8)))
        Z[q] = np.where(mm, s[q], Z[q])
        return im


_made = {}


def _paint(im, t, cam, buf, over):
    view = dict(buf["spec"]["views"][buf["view"]], name=buf["view"])
    if bool(view.get("layer_last")) != over: return im
    if "it" not in _made: _made["it"] = Layer(buf["spec"])
    return _made["it"].paint(im, buf["Z"], cam, t, view, buf["size"])


def behind(im, t, cam, buf): return _paint(im, t, cam, buf, False)      # seen from the room: tubes stand in front of the pane


def draw(im, t, cam, buf): return _paint(im, t, cam, buf, True)         # seen from the street: the pane is in front
