"""From plates and crops to the picture: lamps mixed, the moving rectangle laid in, a small true camera move out of the depth, haze and beams, film curve, bloom, grain.
  python tools/tier_develop.py <id> [--size 1080] [--stills 0,45] [--frames 0-90] [--out file]"""
import argparse
import json
import math
import pathlib
import subprocess
import sys
import threading
from concurrent.futures import ThreadPoolExecutor

import cv2
import numpy as np
import OpenEXR

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import tier_core as tc  # noqa: E402

LOOK = {"exposure": 0.0, "contrast": 1.0, "saturation": 1.10, "white": [1.0, 1.0, 1.0], "bloom": 0.07, "vignette": 0.24, "grain": 0.010, "black": 0.012, "haze": 1.0, "beam": 1.0}
cv2.setNumThreads(1)


# ---------------------------------------------------------------- files

def channels(p):
    out = {}
    for part in OpenEXR.File(str(p), separate_channels=True).parts:
        for k, v in part.channels.items():
            out[k.split(".", 1)[1] if k.count(".") > 1 else k] = v.pixels
    return out


def three(c, name):
    for a in ("RGB", "XYZ"):
        if f"{name}.{a[0]}" in c:
            return np.stack([c[f"{name}.{q}"] for q in a], -1).astype(np.float32)
    raise KeyError(f"{name}: {sorted(c)[:40]}")


_dev = threading.Lock()


def denoise(img, albedo, normal):
    import oidn
    with _dev:                                            # one at a time, it uses every core itself
        d = oidn.NewDevice()
        oidn.CommitDevice(d)
        f = oidn.NewFilter(d, "RT")
        out = np.zeros_like(img)
        img, albedo, normal = (np.ascontiguousarray(x, np.float32) for x in (img, np.clip(albedo, 0, 1), normal))
        for n, x in (("color", img), ("albedo", albedo), ("normal", normal), ("output", out)):
            oidn.SetSharedFilterImage(f, n, x, oidn.FORMAT_FLOAT3, x.shape[1], x.shape[0])
        oidn.capi.oidnSetFilter1b(f, b"hdr", True) if hasattr(oidn.capi, "oidnSetFilter1b") else _hdr(oidn, f)
        oidn.CommitFilter(f)
        oidn.ExecuteFilter(f)
        oidn.ReleaseFilter(f)
        oidn.ReleaseDevice(d)
    return out


def _hdr(oidn, f):
    import ctypes
    lib = ctypes.CDLL(str(pathlib.Path(oidn.__file__).parent / "lib.linux.x64" / f"libOpenImageDenoise.so.{oidn.oidn_version}"))
    lib.oidnSetFilter1b.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_bool]
    lib.oidnSetFilter1b(f if isinstance(f, int) else ctypes.cast(f, ctypes.c_void_p).value, b"hdr", True)


class Layers:
    """a plate or a resting crop: its lamps, cleaned once and kept beside the file"""

    def __init__(self, path):
        q = path.with_suffix(".npz")
        if q.exists():
            z = np.load(q)
            self.names, self.img, self.depth = [str(n) for n in z["names"]], z["img"], z["depth"]
            return
        c = channels(path)
        al, no = three(c, "Denoising Albedo"), three(c, "Denoising Normal")
        self.names = sorted({k.split(".")[0].removeprefix("Combined_g_") for k in c if k.startswith("Combined_g_")})
        self.img = np.stack([denoise(three(c, "Combined_g_" + n), al, no) for n in self.names]).astype(np.float16)
        self.depth = c["Depth.V" if "Depth.V" in c else "Depth.Z"].astype(np.float32)
        np.savez(q, names=self.names, img=self.img, depth=self.depth)

    def mix(self, w):
        out = np.zeros(self.img.shape[1:], np.float32)
        for n, x in zip(self.names, self.img):
            k = 1.0 if n == "const" else w.get(n, 0.0)
            if k > 1e-4:
                out += x.astype(np.float32) * k
        return out


# ---------------------------------------------------------------- picture

def curve(x, contrast=1.0):
    a = 1.22 * contrast
    b, g = 0.18, 0.44
    k = (np.maximum(x, 0) / b) ** a
    return k / (k + 1 / g - 1)


def grade(x, L, f):
    h, w = x.shape[:2]
    x = np.nan_to_num(x, nan=0, posinf=50) * (2.0 ** L["exposure"]) * np.array(L["white"], np.float32)
    if L["bloom"]:
        s = cv2.resize(np.minimum(x, 8), (w // 4, h // 4), interpolation=cv2.INTER_AREA)
        glow = 0.5 * cv2.GaussianBlur(s, (0, 0), w / 4 * 0.010) + 0.5 * cv2.GaussianBlur(s, (0, 0), w / 4 * 0.045)
        x = x + (cv2.resize(glow, (w, h), interpolation=cv2.INTER_LINEAR) - x) * L["bloom"]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = ((xx / w - 0.5) / 0.75) ** 2 + ((yy / h - 0.44) / 0.72) ** 2
    x = x * (1 - L["vignette"] * np.clip(d, 0, 1.3) ** 1.3)[..., None]
    lum = np.maximum(x @ np.array([0.2126, 0.7152, 0.0722], np.float32), 1e-6)[..., None]
    per = curve(x, L["contrast"])
    keep = np.clip(curve(lum, L["contrast"]) ** 2.2 * x / lum, 0, 1) ** (1 / 2.2)
    y = 0.5 * per + 0.5 * keep
    g = y.mean(-1, keepdims=True)
    y = g + (y - g) * L["saturation"]
    y = L["black"] + (0.992 - L["black"]) * y
    if L["grain"]:
        r = np.random.default_rng(1000 + f)
        n = cv2.GaussianBlur(r.standard_normal((h, w), np.float32), (0, 0), 0.75) * 2.0 + 0.35 * r.standard_normal((h, w), np.float32)
        y = y + n[..., None] * L["grain"] * min(1.0, w / 1080) ** 0.8 * (0.35 + 0.65 * np.sqrt(np.clip(4 * g * (1 - g), 0, 1)))
    return np.clip(y, 0, 1)


class Developer:
    def __init__(self, film, size):
        import tier_render
        self.film, self.size, self.dir = film, size, film.out / f"raw{size}"
        self.over = tier_render.OVER
        self.P = tier_render.plan(film, size)
        self.keep, self.lock = {}, threading.Lock()
        self.L = {**LOOK, **film.spec.get("grade", {})}
        self.hits = [(e["t"], {"crush": 1.0, "land_metal": 0.8, "plate": 0.5, "land_box": 0.45, "land_paper": 0.3, "door": 0.12, "settle": 0.25, "bolt": 0.3}[e["kind"]] * e.get("hard", 0.5)) for e in film.events
                     if e["kind"] in ("crush", "land_metal", "plate", "land_box", "land_paper", "door", "settle", "bolt")]

    def layers(self, key):
        with self.lock:
            if key not in self.keep:
                while len(self.keep) > 5:
                    self.keep.pop(next(iter(self.keep)))
                self.keep[key] = Layers(self.dir / f"{key}.exr")
            return self.keep[key]

    def shake(self, t):
        """the floor trembles after a blow: small, quick, gone after a third of a second -> x, y in shares of the width"""
        x = y = 0.0
        for a, k in self.hits:
            d = t - a
            if 0 <= d < 0.6:
                e = k * math.exp(-8.5 * d)
                y += e * math.cos(2 * math.pi * 8.2 * d)
                x += 0.45 * e * math.sin(2 * math.pi * 6.1 * d + a)
        return 0.0075 * x, 0.0075 * y

    def scene(self, f):
        """linear picture and depth at frame f, before the camera moves"""
        fr = self.P["frames"][f]
        sh = self.P["shots"][fr["shot"]]
        w = self.film.weights(f / tc.FPS)
        if fr["kind"] == "trace":
            c = channels(self.dir / f"{fr['key']}.exr")
            return three(c, "Combined"), c["Depth.V" if "Depth.V" in c else "Depth.Z"].astype(np.float32)
        pl = self.layers(sh["plate"])
        base, depth = pl.mix(w), pl.depth
        if fr["kind"] == "still":
            return base, depth
        meta = json.loads((self.dir / f"{fr['key']}.json").read_text())
        if fr["kind"] == "hold":
            la = self.layers(fr["key"])
            img, dep = la.mix(w), la.depth
        else:
            c = channels(self.dir / f"{fr['key']}.exr")
            img, dep = three(c, "Combined"), c["Depth.V" if "Depth.V" in c else "Depth.Z"].astype(np.float32)
        H, W = base.shape[:2]
        h, wd = img.shape[:2]
        x0 = min(W - wd, int(meta["box"][0] * W + 0.5))
        y0 = min(H - h, max(0, H - int(meta["box"][3] * H + 0.5)))
        old = base[y0:y0 + h, x0:x0 + wd]
        # only what truly differs is taken from the traced rectangle, so the rest stands still
        d = np.abs(np.log2(img + 0.02) - np.log2(old + 0.02)).max(-1)
        d = cv2.GaussianBlur(d, (0, 0), 1.2 * self.size / 1080 + 0.4)
        m = np.clip((d - 0.05) / 0.09, 0, 1)
        dd = np.abs(np.minimum(dep, 50) - np.minimum(depth[y0:y0 + h, x0:x0 + wd], 50)) > 0.01
        m = np.maximum(m, cv2.GaussianBlur(cv2.dilate(dd.astype(np.float32), np.ones((3, 3))), (0, 0), 0.8))
        k = max(3, int(0.012 * W))                        # and the border of the rectangle is never seen
        e = np.ones((h, wd), np.float32)
        ry, rx = np.minimum(1, np.arange(1, h + 1) / k), np.minimum(1, np.arange(1, wd + 1) / k)
        if y0 > 0:
            e *= ry[:, None]
        if y0 + h < H:
            e *= ry[::-1, None]
        if x0 > 0:
            e *= rx[None]
        if x0 + wd < W:
            e *= rx[None, ::-1]
        m = (m * e)[..., None].astype(np.float32)
        out, z = base.copy(), depth.copy()
        out[y0:y0 + h, x0:x0 + wd] = old + (img - old) * m
        z[y0:y0 + h, x0:x0 + wd] = np.where(m[..., 0] > 0.5, dep, z[y0:y0 + h, x0:x0 + wd])
        return out, z

    def air(self, x, depth, v, f, over):
        """dust in the air: what is far loses contrast, and the light from above stands in the shaft"""
        w = self.film.weights(f / tc.FPS)
        L = self.L
        H, W = depth.shape
        Z0 = v["across"] * v.get("lens", 40) / 24
        z = np.minimum(depth, 30)
        a = 1 - np.exp(-np.maximum(z - Z0 * 0.8, 0) / 26 * L["haze"])
        tint = np.array([0.055, 0.075, 0.11], np.float32) * (0.4 + 0.6 * w["sky"]) + np.array([0.30, 0.012, 0.008], np.float32) * w["red"] * 0.5
        x = x + (tint - x * 0.6) * a[..., None]
        if w["gold"] > 0.02 and L["beam"]:
            import tier_machine_cam as cam
            pos, R, fpx, cx, cy = cam.pinhole(v, W, H, over)
            s = 4
            yy, xx = np.mgrid[0:H:s, 0:W:s].astype(np.float32)
            d = np.stack([(xx - cx) / fpx, -(yy - cy) / fpx, -np.ones_like(xx)], -1) @ R.T
            zz = cv2.resize(z, (xx.shape[1], xx.shape[0]), interpolation=cv2.INTER_NEAREST)
            g = np.zeros_like(xx)
            near = max(0.05, Z0 - 0.9)
            for k in range(14):                           # a few steps along the ray through the column of light
                q = near + (k + 0.5) / 14 * 1.8
                p = pos + d * q
                r = np.abs(p[..., 0] - tc.SHAFT) / 0.40
                ry = np.abs(p[..., 1] - 0.28) / 0.26
                g += np.exp(-r ** 4 - ry ** 4) * (q < zz) * np.clip((p[..., 2] + 0.3) / 3.6, 0.1, 1.2) * np.clip((3.62 - p[..., 2]) / 0.25, 0, 1)
            g = cv2.resize(cv2.GaussianBlur(g / 14, (0, 0), 5 * W / 1080), (W, H), interpolation=cv2.INTER_LINEAR)
            x = x + (g * 0.17 * w["gold"] * L["beam"])[..., None] * np.array([1, 0.70, 0.36], np.float32)
        return x

    def frame(self, f):
        s = self.film.shot(f)
        x, z = self.scene(f)
        t = f / tc.FPS
        v = self.film.camera(s, f)
        over = 1.0 if s.get("trace") else self.over
        x = self.air(x, z, v, f, over)
        W = self.size
        H = round(W * 16 / 9)
        sx, sy = self.shake(t)
        k = s.get("shake", 0.6)
        u = (f - s["f0"]) / max(1, s["f1"] - s["f0"])
        hh, ww = z.shape
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        cx, cy = (ww - 1) / 2, (hh - 1) / 2
        px, py = xx - (W - 1) / 2, yy - (H - 1) / 2
        if s.get("trace"):
            zoom = 1 + 0.012 * k * (1 if any(0 <= t - a < 0.7 for a, _ in self.hits) and k else 0) * 0
            mx, my = px / zoom + cx + sx * k * W, py / zoom + cy + sy * k * W
        else:
            # a dolly in and a step aside, seen through the depth of the picture
            Z0 = v["across"] * v.get("lens", 40) / 24
            fpx = W * v.get("lens", 40) / 24
            soft = u * u * (3 - 2 * u) * 0.35 + u * 0.65
            push = s.get("push", 0.0) * soft * Z0
            side = s.get("side", 0.0) * (soft - 0.5)
            hand = s.get("hand", 0.4)
            r = 2.399 * fr_seed(s["f0"])
            side += hand * 0.004 * Z0 * (math.sin(1.9 * t + r) + 0.6 * math.sin(3.1 * t + 2 * r))
            rise = hand * 0.003 * Z0 * (math.sin(1.5 * t + 3 * r) + 0.5 * math.sin(2.7 * t + r))
            zs = np.minimum(z, 40)
            q = max(1, round(9 * W / 1080)) | 1            # near things a little wider, the step beside them soft: blurred edges have torn depths
            zs = cv2.GaussianBlur(cv2.erode(cv2.medianBlur(zs, 5), np.ones((q, q))), (0, 0), 5.0 * W / 1080 + 0.3)
            mx, my = px * (Z0 - push) / Z0 + cx, py * (Z0 - push) / Z0 + cy
            for _ in range(4):
                zz = np.maximum(cv2.remap(zs, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), push + 0.05)
                mx = px * (zz - push) / zz + fpx * side * (1 / zz - 1 / Z0) + cx
                my = py * (zz - push) / zz - fpx * rise * (1 / zz - 1 / Z0) + cy
            mx += sx * k * W
            my += sy * k * W
            m = 1.5
            mx, my = np.clip(mx, m, ww - 1 - m), np.clip(my, m, hh - 1 - m)
        x = cv2.remap(np.log2(np.maximum(x, 0) + 0.01), mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        x = np.maximum(2 ** x - 0.01, 0)
        L = self.L
        for e in self.film.spec.get("exposure", []):
            a, b = self.film.when(e["at"]), e.get("secs", 0)
            if t >= a:
                L = {**L, "exposure": L["exposure"] + (e["to"] - L["exposure"]) * (1 if b <= 0 else float(tc.smooth((t - a) / b)))}
        y = grade(x, L, f)
        return (y * 255 + np.random.default_rng(f).random(y.shape, np.float32)).clip(0, 255).astype(np.uint8)


def fr_seed(n):
    return (n * 0.61803) % 1 * 6.283


def main():
    a = argparse.ArgumentParser()
    a.add_argument("id")
    a.add_argument("--size", type=int, default=tc.W)
    a.add_argument("--stills")
    a.add_argument("--frames")
    a.add_argument("--out")
    a = a.parse_args()
    from tier_render import frames_of
    film = tc.Film(a.id)
    D = Developer(film, a.size)
    fs = frames_of(a.stills or a.frames, film.frames)
    miss = [f for f in fs for k in [D.P["frames"][f].get("key"), D.P["shots"][D.P["frames"][f]["shot"]].get("plate")] if k and not (D.dir / f"{k}.exr").exists()]
    if miss:
        raise SystemExit(f"{len(set(miss))} frames are not rendered yet, the first is {miss[0]}")
    if a.stills:
        out = pathlib.Path(a.out) if a.out else film.out / f"stills{a.size}"
        out.mkdir(parents=True, exist_ok=True)
        for f in fs:
            cv2.imwrite(str(out / f"{f:04}.png"), D.frame(f)[..., ::-1])
        print(out)
        return
    out = pathlib.Path(a.out) if a.out else film.out / ("raw.mp4" if a.size == tc.W else f"raw{a.size}.mp4")
    tmp = out.with_name("tmp-" + out.name)
    h = round(a.size * 16 / 9)
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{a.size}x{h}", "-r", "30", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "fast",
                           "-crf", "11", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", str(tmp)], stdin=subprocess.PIPE)
    with ThreadPoolExecutor(4) as ex:
        for i in range(0, len(fs), 12):
            for y in ex.map(D.frame, fs[i:i + 12]):
                ff.stdin.write(y.tobytes())
    ff.stdin.close()
    if ff.wait():
        raise SystemExit("ffmpeg failed")
    tmp.rename(out)
    print(out)


if __name__ == "__main__":
    main()
