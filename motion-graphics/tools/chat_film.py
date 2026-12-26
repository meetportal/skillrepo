"""Developer step of a chat-story: mixes the lamps of the plates, moves the camera through them by their depth, draws the chat straight through the
lens onto the glass, blurs it like the lens does, adds bloom, grain and grade. Every text, timing and light change is only this step."""
import argparse
import json
import math
import pathlib
import subprocess
import sys

import cv2
import numpy as np
import skia

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import chat_core as cc  # noqa: E402
import chat_ui as ui  # noqa: E402

cv2.setNumThreads(1)
W, H = cc.W, cc.H
GRADE = {"exposure": 1.0, "screen": 1.0, "bloom": 0.10, "grain": 0.020, "vignette": 0.30, "contrast": 1.0, "saturation": 1.04, "warm": 0.0, "lift": [0.0, 0.0, 0.0]}


class Key:
    def __init__(self, f):
        z = np.load(f)
        self.G, self.M, self.Z = z["G"], z["M"], z["Z"].astype(np.float32)
        self.names, self.over = json.loads(str(z["names"])), float(z["over"])
        c = json.loads(str(z["cam"]))
        self.pos, self.R, self.fov, self.shift = np.array(c["pos"]), np.array(c["R"]), c["fov"], np.array(c["shift"])
        self.h, self.w = self.G.shape[1:3]
        self.f = self.w / 2 / math.tan(math.radians(self.fov) / 2) / self.over
        self.k = self.w / (W * self.over)
        self.got = {}
        self.Z = cv2.medianBlur(self.Z, 3)

    def mix(self, L):
        """all lamps at their strength"""
        key = json.dumps({n: np.round(L.get(n, np.ones(3)), 3).tolist() for n in self.names})
        if key not in self.got:
            out = np.zeros((self.h, self.w, 3), np.float32)
            for i, n in enumerate(self.names):
                k = np.asarray(L.get(n, np.ones(3)), np.float32)
                if k.max() > 0:
                    out += self.G[i].astype(np.float32) * k
            self.got = {key: out}
        return self.got[key]


class Run(Key):
    """a frame of a run: the still background in this moment's light, with the traced patch of everything that moves laid in softly"""

    def __init__(self, base, f, L):
        self.__dict__.update(base.__dict__)
        z = np.load(f)
        g, m, d = z["G"][0].astype(np.float32), z["M"], z["Z"].astype(np.float32)
        x, y = (int(q) for q in z["box"])
        h, w = g.shape[:2]
        out, self.M, self.Z = base.mix(L).copy(), base.M.copy(), base.Z.copy()
        k = np.ones((h, w), np.float32)      # soft border, but not where the patch ends at the picture's edge
        n = min(26, h // 3, w // 3)
        r = np.linspace(0, 1, n + 2)[1:-1].astype(np.float32)
        r = r * r * (3 - 2 * r)
        if x > 0:
            k[:, :n] *= r
        if y > 0:
            k[:n] *= r[:, None]
        if x + w < base.w:
            k[:, -n:] *= r[::-1]
        if y + h < base.h:
            k[-n:] *= r[::-1, None]
        self.match(out, g, x, y, w, h)
        out[y:y + h, x:x + w] += (g - out[y:y + h, x:x + w]) * k[..., None]
        a = self.M[y:y + h, x:x + w].astype(np.float32)
        self.M[y:y + h, x:x + w] = (a + (m - a) * k).astype(np.uint8)
        d = cv2.medianBlur(d, 3)
        t = self.Z[y // 2:y // 2 + d.shape[0], x // 2:x // 2 + d.shape[1]]
        t[:] = d[: t.shape[0], : t.shape[1]]
        self.done = out

    @staticmethod
    def match(out, g, x, y, w, h):
        """a door that opens changes the light of the whole room a little, also outside the traced patch: along the patch's border the
        background is measured against the patch and follows it softly, so no edge can be seen"""
        q = 8
        H2, W2 = out.shape[0] // q, out.shape[1] // q
        x0, y0, x1, y1 = math.ceil(x / q), math.ceil(y / q), (x + w) // q, (y + h) // q
        if x1 - x0 < 8 or y1 - y0 < 8 or (x == 0 and y == 0 and x1 >= W2 and y1 >= H2):
            return
        lo = cv2.GaussianBlur(cv2.resize(out[: H2 * q, : W2 * q], (W2, H2), interpolation=cv2.INTER_AREA), (0, 0), 1.2)
        new = lo.copy()
        yy, xx = y0 * q - y, x0 * q - x
        pg = cv2.resize(g[yy: yy + (y1 - y0) * q, xx: xx + (x1 - x0) * q], (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)
        new[y0:y1, x0:x1] = cv2.GaussianBlur(pg, (0, 0), 1.2)
        ring = np.zeros((H2, W2), np.float32)
        n = 3
        if x0 > 1:
            ring[y0:y1, x0 + 1:x0 + 1 + n] = 1
        if x1 < W2 - 1:
            ring[y0:y1, x1 - 1 - n:x1 - 1] = 1
        if y0 > 1:
            ring[y0 + 1:y0 + 1 + n, x0:x1] = 1
        if y1 < H2 - 1:
            ring[y1 - 1 - n:y1 - 1, x0:x1] = 1
        if ring.sum() < 4:
            return
        r = np.clip(np.log((new + 0.004) / (lo + 0.004)), -0.7, 0.7) * ring[..., None]
        d = cv2.distanceTransform((1 - ring).astype(np.uint8), cv2.DIST_L2, 5)
        big = lambda a, k: cv2.GaussianBlur(a, (0, 0), k, borderType=cv2.BORDER_CONSTANT)  # noqa: E731
        num, den = big(r, 5) + 0.02 * big(r, 22), big(ring, 5) + 0.02 * big(ring, 22)
        gain = np.exp(num / np.maximum(den, 1e-6)[..., None] * np.exp(-d / 45)[..., None])
        out *= cv2.resize(gain.astype(np.float32), (out.shape[1], out.shape[0]), interpolation=cv2.INTER_LINEAR)

    def mix(self, L):
        return self.done


_keys = {}


def key(f):
    f = str(f)
    if f not in _keys:
        while len(_keys) > 4:
            _keys.pop(next(iter(_keys)))
        _keys[f] = Key(f)
    return _keys[f]


def plate_dir(s, view, quality):
    for q in ([quality] if quality else ["plates", "draft", "look"]):       # the best there is
        d = cc.OUT / s["id"] / q / view
        if d.exists() and any(d.glob("*.npz")):
            return d
    raise SystemExit(f"no plates of view {view}")


def run_key(d, sh, f, L):
    k = ("run", str(f))
    if k not in _keys:
        while len(_keys) > 4:
            _keys.pop(next(q for q in _keys if "base" not in str(q)))
        _keys[k] = Run(key(d / f"base{sh['i']}.npz"), f, L)
    return _keys[k]


def keys_for(s, sh, t, quality=None, L=None):
    """the traced pictures a frame is made of, with their weights"""
    d = plate_dir(s, sh["view"], quality)
    v = s["views"][sh["view"]]
    fs = sorted(d.glob("[fk]*.npz"))
    if v.get("run"):
        n = [int(p.stem[1:]) for p in fs]
        f = int(round(t * cc.FPS))
        n = [x if sh["f0"] <= x < sh["f1"] else 10 ** 6 for x in n]
        return [(run_key(d, sh, fs[int(np.argmin([abs(x - f) for x in n]))], L), 1.0)]
    if len(fs) == 1:
        return [(key(fs[0]), 1.0)]
    x = min(1, max(0, cc.ride(s, sh, t))) * (len(fs) - 1)
    i = min(len(fs) - 2, int(x))
    u = x - i
    if u < 0.004:
        return [(key(fs[i]), 1.0)]
    if u > 0.996:
        return [(key(fs[i + 1]), 1.0)]
    return [(key(fs[i]), 1 - cc.smooth(u)), (key(fs[i + 1]), cc.smooth(u))]


STEP = 4


def warp_map(K, cam):
    """for every pixel of the film the place in the plate that shows the same point of the room"""
    gx, gy = np.meshgrid(np.arange(0, W + STEP, STEP, dtype=np.float32) + 0.5, np.arange(0, H + STEP, STEP, dtype=np.float32) + 0.5)
    ray = np.stack([(gx - W / 2 - cam.shift[0]) / cam.f, -(gy - H / 2 - cam.shift[1]) / cam.f, -np.ones_like(gx)], -1) @ cam.R.T.astype(np.float32)
    ln = np.linalg.norm(ray, axis=-1)
    zk = K.Z.shape[1] / K.w

    def look(p):
        q = (p - K.pos) @ K.R
        d = np.maximum(-q[..., 2], 1e-3)
        return (K.w / 2 + K.shift[0] * K.k + K.f * q[..., 0] / d).astype(np.float32), (K.h / 2 + K.shift[1] * K.k - K.f * q[..., 1] / d).astype(np.float32)
    x, y = look(cam.pos + ray * 100)
    for i in range(6):
        dist = cv2.remap(K.Z, (x * zk - 0.5).astype(np.float32), (y * zk - 0.5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)      # from the plate's camera to the point
        kr = np.stack([(x - K.w / 2 - K.shift[0] * K.k) / K.f, -(y - K.h / 2 - K.shift[1] * K.k) / K.f, -np.ones_like(x)], -1)
        kr = (kr / np.linalg.norm(kr, axis=-1, keepdims=True)) @ K.R.T.astype(np.float32)
        p = K.pos + kr * dist[..., None]
        t = ((p - cam.pos) * ray).sum(-1) / ln ** 2
        x, y = look(cam.pos + ray * np.maximum(t, 1e-3)[..., None])
    big = lambda a: cv2.warpAffine(a, np.array([[STEP, 0, 0], [0, STEP, 0]], np.float32), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)  # noqa: E731
    return big(x) - 0.5, big(y) - 0.5


def disc(d):
    r = d / 2
    n = int(math.ceil(r))
    y, x = np.mgrid[-n:n + 1, -n:n + 1]
    k = np.clip(r + 0.5 - np.sqrt(x * x + y * y), 0, 1).astype(np.float32)
    return k / k.sum()


def lens_blur(img, coc):
    """blur that changes over the picture: a few discs, mixed per pixel. img h w 4, coc in pixels"""
    lv = [0.0, 1.6, 3.2, 6.4, 12.8, 25.6, 51.2]
    lo, hi = float(coc.min()), float(coc.max())
    if hi < 0.7:
        return img
    use = [i for i in range(len(lv)) if (i + 1 >= len(lv) or lv[i + 1] >= lo) and (i == 0 or lv[i - 1] <= hi)]
    S = {}
    for i in use:
        if i == 0:
            S[i] = img
        elif lv[i] <= 13:
            S[i] = cv2.filter2D(img, -1, disc(lv[i]), borderType=cv2.BORDER_REPLICATE)
        else:
            q = 4 if lv[i] < 30 else 8
            sm = cv2.resize(img, (img.shape[1] // q, img.shape[0] // q), interpolation=cv2.INTER_AREA)
            S[i] = cv2.resize(cv2.filter2D(sm, -1, disc(lv[i] / q), borderType=cv2.BORDER_REPLICATE), (img.shape[1], img.shape[0]), interpolation=cv2.INTER_LINEAR)
    out = np.zeros_like(img)
    x = np.interp(np.minimum(coc, lv[-1]), lv, np.arange(len(lv))).astype(np.float32)
    for i in use:
        w = np.clip(1 - np.abs(x - i), 0, 1)
        if i == use[0]:
            w = np.maximum(w, (x < i).astype(np.float32))
        if i == use[-1]:
            w = np.maximum(w, (x > i).astype(np.float32))
        out += S[i] * w[..., None]
    return out


def screens(s, sh, cam, t, room):
    """every lit phone of the room as the camera sees it: list of (premultiplied linear light, coverage)"""
    acc = None
    for n, p in s["phones"].items():
        if p["room"] != room:
            continue
        m = cc.phone_matrix(p, t)
        if (cam.pos - m[:3, 3]) @ m[:3, 2] <= 0.002:
            continue
        h = cam.screen_h(m)
        q = np.array([[0, 0, 1], [cc.UI_W, 0, 1], [cc.UI_W, cc.UI_H, 1], [0, cc.UI_H, 1.0]]) @ h.T
        cor = np.stack([cc.glass(p, u, v, 0, t) for u, v in ((0, 0), (390, 0), (390, cc.UI_H), (0, cc.UI_H))])
        if (cam.project(cor)[1] < 0.004).any():
            near = True
        else:
            near = False
            q = q[:, :2] / q[:, 2:]
            if q[:, 0].max() < -30 or q[:, 0].min() > W + 30 or q[:, 1].max() < -30 or q[:, 1].min() > H + 30:
                continue
        sf = skia.Surface(W, H)
        c = sf.getCanvas()
        c.clear(0)
        c.concat(skia.Matrix.MakeAll(*[float(x) for x in h.ravel()]))
        ui.draw(c, s, n, t)
        a = sf.toarray(colorType=skia.kRGBA_8888_ColorType).astype(np.float32) / 255
        al = a[..., 3:]
        rgb = np.where(al > 0, a[..., :3], 0)
        li = LUT[(rgb * 255 + 0.5).astype(np.uint8)] * al * float(p.get("bright", 1.0))
        img = np.concatenate([li, al], -1)
        if not near:                 # how far every pixel of the glass is from the camera
            Mi = np.linalg.inv(h)
            g = np.stack(np.meshgrid(np.arange(0, W, 8), np.arange(0, H, 8)), -1).astype(float)
            uv = np.concatenate([g, np.ones((*g.shape[:2], 1))], -1) @ Mi.T
            uv = uv[..., :2] / uv[..., 2:]
            uv = np.clip(uv, [-60, -60], [cc.UI_W + 60, cc.UI_H + 60])
            pt = np.stack([(uv[..., 0] / cc.UI_W - 0.5) * cc.SW, (0.5 - uv[..., 1] / cc.UI_H) * cc.SH, np.full(uv.shape[:2], cc.PD)], -1) @ m[:3, :3].T + m[:3, 3]
            d = cam.project(pt)[1]
            coc = cv2.resize(cam.coc(d).astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR)
            y0, y1, x0, x1 = 0, H, 0, W
            img = lens_blur(img, coc)
        acc = img if acc is None else acc + img
    return acc


LUT = ui.lin(np.arange(256) / 255).astype(np.float32)


def curve(x):
    return np.clip(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0, 1)


def tone(x):
    """film curve on the brightest channel, so a yellow message stays yellow; only very bright light washes out to white"""
    m = np.maximum(x.max(-1, keepdims=True), 1e-6)
    keep = x / m * curve(m)
    w = np.clip((m - 1.2) / 6, 0, 1) * 0.8 + 0.12
    return keep * (1 - w) + curve(x) * w


def develop(s, f, quality=None, sub=None):
    t = f / cc.FPS
    sh = cc.shot_at(s, f)
    v = s["views"][sh["view"]]
    room = v["room"]
    g = {**GRADE, **s.get("grade", {}), **s.get("rooms", {}).get(room, {}).get("grade", {}), **v.get("grade", {}), **sh.get("grade", {})}
    L = cc.light_at(s, t)
    for n, p in s["phones"].items():
        if p["room"] == room:
            L[f"scr_{n}"] = ui.mean_light(s, n, t) * g["screen"] * p.get("bright", 1.0) * p.get("spill", 1.0)
    # how fast the picture moves decides how many moments one frame needs
    c0, c1 = cc.shot_cam(s, sh, t), cc.shot_cam(s, sh, min(t + 0.5 / cc.FPS, (sh["f1"] - 0.01) / cc.FPS))
    aim = c0.pos - c0.R[:, 2] * c0.focus
    pts = np.stack([aim + c0.R[:, 0] * a * c0.focus * 0.25 + c0.R[:, 1] * b * c0.focus * 0.4 for a in (-1, 0, 1) for b in (-1, 0, 1)])
    mv = float(np.abs(c0.project(pts)[0] - c1.project(pts)[0]).max())
    n = sub or int(np.clip(math.ceil(mv / 2.5), 1, 9))
    acc = 0
    for j in range(n):
        tt = t + (j / n) * 0.5 / cc.FPS
        cam = cc.shot_cam(s, sh, tt)
        img, M = 0, 0
        for K, w in keys_for(s, sh, tt if not v.get("run") else t, quality, L):
            mx, my = warp_map(K, cam)
            img = img + cv2.remap(K.mix(L), mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) * w
            M = M + cv2.remap(K.M, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32) / 255 * w
        img = np.maximum(img, 0)
        S = screens(s, sh, cam, t, room)
        if S is not None:
            a = S[..., 3:]
            free = np.clip((M[..., None] + 0.004) / (a + 0.004), 0, 1)
            img = img + S[..., :3] * free * g["screen"]
        acc = acc + img
    img = acc / n * g["exposure"]
    # bloom: a little of the light spreads in the lens
    sm = cv2.resize(np.minimum(img, 12), (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    b = cv2.GaussianBlur(sm, (0, 0), 5) * 0.5 + cv2.GaussianBlur(sm, (0, 0), 16) * 0.3 + cv2.GaussianBlur(sm, (0, 0), 48) * 0.2
    img = img * (1 - g["bloom"]) + cv2.resize(b, (W, H), interpolation=cv2.INTER_LINEAR) * g["bloom"]
    img *= VIG ** g["vignette"]
    if g["warm"]:
        img *= np.array([1 + g["warm"], 1, 1 - g["warm"]], np.float32)
    y = img @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    img = np.maximum(y[..., None] + (img - y[..., None]) * g["saturation"], 0)
    if g["contrast"] != 1:
        img = 0.18 * (img / 0.18) ** g["contrast"]
    x = tone(img + np.array(g["lift"], np.float32))
    x = np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - 0.055)
    rng = np.random.default_rng(1000 + f)
    gr = cv2.GaussianBlur(rng.standard_normal((H, W, 1), np.float32).repeat(1, 2), (0, 0), 0.7)
    lum = x.mean(-1, keepdims=True)
    x = x + gr[..., None] * g["grain"] * 1.6 * (0.35 + 0.65 * np.sqrt(np.clip(1 - lum, 0, 1))) * np.clip(lum * 8, 0.25, 1)
    fade = 1.0
    for e in s.get("fades", []):
        a, d = cc.when(s, e["at"]), e["secs"]
        fade *= 1 - e.get("amount", 1) * cc.smooth((t - a) / d)
    return (np.clip(x * fade, 0, 1) * 255 + rng.uniform(0, 1, (H, W, 1))).astype(np.uint8)


_y, _x = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = (1 / (1 + ((_x / W - 0.5) ** 2 * 1.0 + (_y / H - 0.5) ** 2 * 2.2)) ** 2)[..., None].astype(np.float32)


def main():
    ap = argparse.ArgumentParser(description="Develop frames of a chat-story film")
    ap.add_argument("id")
    ap.add_argument("--frames", default="")
    ap.add_argument("--part", default="")
    ap.add_argument("--sheet", default="", help="write all --frames side by side into this file")
    ap.add_argument("--quality", default=None)
    a = ap.parse_args()
    s = cc.load(a.id)
    base = cc.OUT / a.id
    if a.frames:
        fs = []
        for q in a.frames.split(","):
            x = q.split("-")
            fs += range(int(x[0]), int(x[-1]) + 1) if len(x) > 1 else [int(q)]
        (base / "stills").mkdir(parents=True, exist_ok=True)
        L = []
        for f in fs:
            im = develop(s, f, a.quality)[..., ::-1]
            if a.sheet:
                L.append(cv2.resize(im, (432, 768), interpolation=cv2.INTER_AREA))
            else:
                cv2.imwrite(str(base / "stills" / f"{f:04d}.png"), im)
        if a.sheet:
            n = 5
            L += [np.zeros_like(L[0])] * (-len(L) % n if len(L) > n else 0)
            cv2.imwrite(a.sheet, np.vstack([np.hstack(L[i:i + n]) for i in range(0, len(L), n)]) if len(L) > n else np.hstack(L), [cv2.IMWRITE_JPEG_QUALITY, 90])
        return
    k, n = map(int, a.part.split("/"))
    lo, hi = s["frames"] * k // n, s["frames"] * (k + 1) // n
    d = base / "parts"
    d.mkdir(parents=True, exist_ok=True)
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-threads", "1", "-preset", "veryfast",
                          "-crf", "9", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(d / f"{k}.mp4")], stdin=subprocess.PIPE)
    for f in range(lo, hi):
        p.stdin.write(np.ascontiguousarray(develop(s, f, a.quality)).tobytes())
    p.stdin.close()
    if p.wait():
        raise SystemExit("ffmpeg failed")
    print(f"part {k}/{n} frames {lo} to {hi - 1}", flush=True)


if __name__ == "__main__":
    main()
