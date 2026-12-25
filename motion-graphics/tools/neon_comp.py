"""Turns the plates of tools/neon_scene.py into film: mixes the light of every tube for every frame, moves the camera, adds rain, ripples, smoke and sparks, then exposes it like a camera.

out/neon/venv/bin/python tools/neon_comp.py <reel id> --out film.mp4 [--jobs 6]
out/neon/venv/bin/python tools/neon_comp.py <reel id> --stills folder --frames 0,40,90 [--plates folder]
"""
import argparse
import math
import multiprocessing as mp
import os
import pathlib
import runpy
import subprocess

import cv2
import numpy as np
import OpenEXR
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
W, H, FPS, OVER = 1080, 1920, 30, 1.10
cv2.setNumThreads(2)


def load(path):
    out = {}
    for part in OpenEXR.File(str(path)).parts:
        for name, ch in part.channels.items():
            out[name.replace(".RGBA", "").replace(".V", "").split(".")[0]] = np.asarray(ch.pixels)
    return out


def axes(eye, to):
    f = np.subtract(to, eye).astype(np.float64)
    f /= np.linalg.norm(f)
    r = np.cross(f, (0, 0, 1))
    r /= np.linalg.norm(r)
    return np.stack([r, np.cross(r, f), f])


class Pose:
    def __init__(self, eye, to, focal, roll=0.0):
        self.eye, self.m, self.f = np.array(eye, np.float64), axes(eye, to), focal
        c, s = math.cos(roll), math.sin(roll)
        self.m = np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]) @ self.m

    def project(self, p):
        """World points to pixels of the finished picture, and their distance."""
        q = (np.asarray(p, np.float64) - self.eye) @ self.m.T
        return W / 2 + q[..., 0] / q[..., 2] * self.f * H, H / 2 - q[..., 1] / q[..., 2] * self.f * H, q[..., 2]


class Plate:
    def __init__(self, folder, name, k, view):
        self.light = {g: np.maximum(v[..., :3].astype(np.float32), 0) for g, v in load(folder / f"{name}_{k}.exr").items()}
        z = next(iter(load(folder / f"{name}_{k}_z.exr").values())).astype(np.float32)
        self.z = np.minimum(z if z.ndim == 2 else z[..., 0], 60)
        self.pose = Pose(*view.pose(view.plates()[k]))
        self.h, self.w = self.z.shape
        self.px = self.h / (H * OVER)
        self.sum, self.now = np.zeros((self.h, self.w, 3), np.float32), {}

    def mix(self, level):
        """Only what changed since the last frame is added, so a steady sign costs nothing."""
        for g, layer in self.light.items():
            want = np.broadcast_to(np.asarray(level(g), np.float32), (3,))
            d = want - self.now.get(g, np.zeros(3, np.float32))
            if np.abs(d).max() > 1e-4:
                self.sum += layer * d
                self.now[g] = want
        return self.sum

    def lookup(self, pose, rays):
        """Where each pixel of a new camera finds itself on this plate."""
        z = np.full(rays.shape[:2], float(np.median(self.z)), np.float32)
        turn = (pose.m @ self.pose.m.T).astype(np.float32)  # new camera to plate camera
        shift = (self.pose.m @ (pose.eye - self.pose.eye)).astype(np.float32)
        for _ in range(5):
            p = rays * z[..., None] @ turn + shift
            f = self.pose.f * H * self.px
            x, y = self.w / 2 + p[..., 0] / p[..., 2] * f - .5, self.h / 2 - p[..., 1] / p[..., 2] * f - .5
            there = cv2.remap(self.z, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            z = z + (there - p[..., 2])
            z = np.clip(z, .05, 60)
        return x, y, z


def hash01(*k):
    return float(np.random.default_rng(abs(hash(k)) % (2 ** 32)).random())


def wander(t, seed, speeds=((.23, 1), (.61, .45), (1.37, .18))):
    return sum(a * math.sin(2 * math.pi * s * t + seed * 7.13 + i * 2.1) for i, (s, a) in enumerate(speeds)) / 1.63


def smooth(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


# ---- the camera's response
IN = np.array([[.842479062253094, .0784335999999992, .0792237451477643], [.0423282422610123, .878468636469772, .0791661274605434], [.0423756549057051, .0784336, .879142973793104]], np.float32)
OUT = np.array([[1.19687900512017, -.0980208811401368, -.0990297440797205], [-.0528968517574562, 1.15190312990417, -.0989611768448433], [-.0529716355144438, -.0980434501171241, 1.15107367264116]], np.float32)


def film_curve(x):
    """AgX: a hot colour turns pale before it clips, which is what makes a neon core look hot."""
    x = np.maximum(x.reshape(-1, 3) @ IN.T, 1e-10)
    x = np.clip((np.log2(x) + 12.47393) / 16.5, 0, 1).astype(np.float32)
    x2 = x * x
    x4 = x2 * x2
    y = 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + .4298 * x2 + .1191 * x - .00232
    y = np.maximum(y, 0) ** 1.18  # a little more contrast
    luma = y @ np.array([.2126, .7152, .0722], np.float32)
    y = luma[:, None] + (y - luma[:, None]) * 1.32
    return np.clip(np.clip(y, 0, 1) @ OUT.T, 0, 1)


def lens(img, strength=.13):
    """Light spreading in the glass and in the film: many widths added, so a tube has a halo and the air around it glows."""
    small = cv2.resize(img, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    small = np.minimum(small, 60)
    acc, weight = np.zeros_like(small), 0
    level = small
    for k, w in enumerate((.9, 1.0, .85, .62, .42, .26)):
        level = cv2.GaussianBlur(level, (0, 0), 2.0)
        acc += w * cv2.resize(level, (W // 2, H // 2), interpolation=cv2.INTER_CUBIC)
        weight += w
        if k < 5:
            level = cv2.resize(level, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
    acc = np.maximum(acc / weight, 0)
    return img * (1 - strength) + cv2.resize(acc, (W, H), interpolation=cv2.INTER_LINEAR) * strength, acc


class Reel:
    def __init__(self, reel, plates):
        self.film = runpy.run_path(str(ROOT / "reels" / reel / "film.py"))
        self.plates, self.cache = plates, {}
        yy, xx = np.mgrid[0:H // 2, 0:W // 2].astype(np.float32)
        self.grid = np.stack([(xx * 2 + 1 - W / 2), (H / 2 - yy * 2 - 1), np.ones_like(xx)], -1)
        gy, gx = np.mgrid[0:H, 0:W].astype(np.float32)
        r2 = ((gx - W / 2) / W) ** 2 + ((gy - H / 2) / H) ** 2
        self.vignette = (1 / (1 + 1.1 * r2) ** 2)[..., None]
        self.fonts = {}

    def view(self, name):
        if name not in self.cache:
            self.cache.clear()
            v = self.film["VIEWS"][name]
            self.cache[name] = [Plate(self.plates, name, k, v) for k in range(len(v.plates())) if (self.plates / f"{name}_{k}.exr").exists()]
        return self.cache[name]

    def rain(self, img, f, pose, glow, amount):
        """Drops between the lens and the wall. Each is seen only by the light it falls through."""
        rng = np.random.default_rng(9000 + f)
        wall = -pose.eye[1]
        add = np.zeros((H, W, 3), np.float32)
        for near, far, n, thick in ((.95, .6, int(420 * amount), 1), (.6, .35, int(90 * amount), 1), (.2, .12, int(4 * amount), 3)):
            y = -wall * rng.uniform(far, near, n)
            d = pose.eye[1] - y
            d = np.abs(d)
            half = d / pose.f * .32
            x, z = pose.eye[0] + rng.uniform(-1, 1, n) * half, pose.eye[2] + rng.uniform(-.55, .75, n) * d / pose.f
            fall = 6.5 / 160  # how far a drop goes while the shutter is open
            ax, ay, _ = pose.project(np.stack([x, y, z], -1))
            bx, by, _ = pose.project(np.stack([x + .004, y, z - fall], -1))
            for i in range(n):
                cx, cy = int(np.clip((ax[i] + bx[i]) / 4, 0, W // 2 - 1)), int(np.clip((ay[i] + by[i]) / 4, 0, H // 2 - 1))
                c = glow[cy, cx] * (.30 if thick == 1 else .05) + .002
                cv2.line(add, (int(ax[i] * 8), int(ay[i] * 8)), (int(bx[i] * 8), int(by[i] * 8)), tuple(map(float, c * rng.uniform(.5, 1.3))), thick, cv2.LINE_AA, 3)
        return img + cv2.GaussianBlur(add, (0, 0), .8)

    def ripple(self, f, pose, z):
        """Rings on the wet ground: they push the reflections about."""
        world = (self.grid / np.array([pose.f * H, pose.f * H, 1], np.float32) * z[..., None]) @ pose.m.astype(np.float32) + pose.eye.astype(np.float32)
        ground = np.clip((.27 - world[..., 2]) * 60, 0, 1)
        push = np.zeros_like(z)
        if ground.max() <= 0:
            return push
        for k in range(f - 16, f + 1):
            rng = np.random.default_rng(400 + k)
            age = (f - k) / FPS
            for _ in range(4):
                cx, cy = rng.uniform(-1.3, 1.3), rng.uniform(-2.6, -.08)
                d = np.hypot(world[..., 0] - cx, world[..., 1] - cy) - age * .42
                push += np.exp(-(d / .012) ** 2) * np.sin(d * 260) * (1 - age / .56)
        return push * ground * 5.5

    def sparks(self, img, f, pose):
        for at, point, n, seed in self.film.get("SPARKS", []):
            t = (f - at) / FPS
            if not 0 <= t < 1.1:
                continue
            rng = np.random.default_rng(seed)
            a, up = rng.uniform(0, 2 * math.pi, n), rng.uniform(.1, 1.0, n)
            v = np.stack([np.cos(a) * up * .9, -np.abs(np.sin(a)) * .7 - .1, rng.uniform(-.4, 1.5, n)], -1)
            life = rng.uniform(.10, 1.0, n) ** 1.5 * .8
            add = np.zeros((H, W, 3), np.float32)
            where = lambda s: np.array(point) + v * s + np.array([0, 0, -4.9]) * s * s
            ax, ay, _ = pose.project(where(t))
            bx, by, _ = pose.project(where(t + 1 / 90))
            for i in range(n):
                heat = max(0.0, 1 - t / life[i])
                if heat > 0:
                    c = np.array([1, .52 * heat + .12, .16 * heat ** 2]) * 34 * heat ** 1.5
                    cv2.line(add, (int(ax[i] * 8), int(ay[i] * 8)), (int(bx[i] * 8), int(by[i] * 8)), tuple(map(float, c)), 2 if heat > .7 and i % 3 == 0 else 1, cv2.LINE_AA, 3)
            img = img + cv2.GaussianBlur(add, (0, 0), .7)
        return img

    def smoke(self, img, f, pose, glow):
        for a, b, point, amount in self.film.get("SMOKE", []):
            if not a <= f < b:
                continue
            x0, y0, z = (float(v) for v in pose.project(point))
            unit = pose.f * H / z  # pixels per metre
            yy, xx = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32) * 4
            up, side = (y0 - yy) / unit, (xx - x0) / unit
            t = f / FPS
            n = np.zeros_like(up)
            for k, (s, w) in enumerate(((9, 1), (21, .5), (47, .25))):
                size = (int(3 + 1.1 * s), int(3 + 2.0 * s))
                field = cv2.resize(np.random.default_rng(70 + k).random((size[1], size[0]), np.float32), (512, 1024), interpolation=cv2.INTER_CUBIC)
                n += w * cv2.remap(field, (side * 300 + 256 + 26 * np.sin(up * 9 + t * 1.3 + k)) % 511, ((up * 420 + 1024 - t * (150 + 40 * k)) % 1023), cv2.INTER_LINEAR)
            wide = .035 + .30 * np.maximum(up, 0)
            body = np.exp(-(side - .05 * np.sin(up * 6 - t)) ** 2 / wide ** 2) * np.clip(up * 14, 0, 1) * np.exp(-np.maximum(up, 0) * 1.5)
            thick = np.clip((n / 1.75 - .36) * 2.6, 0, 1) * body * amount * smooth((f - a) / 12)
            thick = cv2.resize(cv2.GaussianBlur(thick, (0, 0), 1.6), (W, H), interpolation=cv2.INTER_CUBIC)[..., None].clip(0, 1)
            lit = cv2.resize(cv2.GaussianBlur(glow, (0, 0), 24), (W, H)) * .7 + .045
            img = img * (1 - thick * .55) + lit * thick
        return img

    def caption(self, img, f):
        for a, b, text, *at in self.film["CAPTIONS"]:
            if a <= f < b:
                key = text
                if key not in self.fonts:
                    size, own = 66, self.film.get("CAPTION_FONT")  # a file in studio/public/fonts, for scripts Geist does not have
                    while True:
                        font = ImageFont.truetype(str(ROOT / "studio/public/fonts" / (own or "r6-Geist-Variable.ttf")), size)
                        if not own:
                            font.set_variation_by_axes([680])
                        if font.getlength(text) <= 930 or size <= 54:
                            break
                        size -= 2
                    im = Image.new("L", (W, 190))
                    ImageDraw.Draw(im).text((W / 2, 95), text, font=font, fill=255, anchor="mm")
                    m = np.asarray(im, np.float32) / 255
                    self.fonts[key] = m, np.clip(cv2.GaussianBlur(m, (0, 0), 14) * 1.5 + cv2.GaussianBlur(m, (0, 0), 3) * .5, 0, .82)
                m, shade = self.fonts[key]
                show = smooth((f - a + 1) / 4)
                y = (at[0] if at else self.film.get("CAPTION_Y", 1236)) - 95 + round(10 * (1 - show))
                part = img[y:y + 190]
                part *= 1 - shade[..., None] * show
                part += (np.array([.985, .975, .95], np.float32) - part) * m[..., None] * show
        return img

    def frame(self, f):
        film = self.film
        shot = next(s for s in film["SHOTS"] if s.start <= f < s.end)
        view, plates = film["VIEWS"][shot.view], self.view(shot.view)
        t = (f - shot.start) / max(1, shot.end - 1 - shot.start)
        u = shot.u0 + (shot.u1 - shot.u0) * (t if shot.linear else t + .5 * (smooth(t) - t))
        eye, to, focal = view.pose(u)
        # a camera on a shoulder: slow drift and a breath, never a shake; a jolt when something breaks
        s, k = f / FPS, math.dist(eye, to) * .0042
        jolt = sum(math.exp(-(f - a) / 3.2) * m * math.sin((f - a) * 2.4) for a, m in film.get("JOLTS", []) if 0 <= f - a < 16)
        eye = (eye[0] + k * 1.4 * wander(s, 1), eye[1], eye[2] + k * 1.1 * wander(s, 2))
        to = (to[0] + k * wander(s, 3), to[1], to[2] + k * wander(s, 4) + k * 3 * jolt)
        pose = Pose(eye, to, focal, .0016 * wander(s, 5) + .003 * jolt)
        level = lambda g: film["level"](g, f)
        spots = view.plates()
        near = sorted(range(len(plates)), key=lambda i: abs(spots[i] - u))[:2]
        rays = self.grid / np.array([pose.f * H, pose.f * H, 1], np.float32)
        img, total = 0, 0
        push = None
        for i in near:
            share = 1.0 if len(near) == 1 else max(0.0, 1 - abs(spots[i] - u) / abs(spots[near[0]] - spots[near[1]]))
            if share < .004:
                continue
            p = plates[i]
            x, y, z = p.lookup(pose, rays)
            if push is None:
                push = self.ripple(f, pose, z)
            big = lambda m: cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)
            img = img + share * cv2.remap(p.mix(level), big(x + push * .5 * p.px), big(y + push * p.px), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
            total += share
        img = np.maximum(img / total, 0)
        glow = cv2.GaussianBlur(np.minimum(cv2.resize(img, (W // 2, H // 2), interpolation=cv2.INTER_AREA), 8), (0, 0), 22)
        img = self.smoke(img, f, pose, glow)
        img = self.rain(img, f, pose, glow, film.get("RAIN", 1) * shot.rain)
        img = self.sparks(img, f, pose)
        img, _ = lens(img, film.get("BLOOM", .13))
        img = img * self.vignette * (film["exposure"](f) * shot.gain)
        img = film_curve(img).reshape(H, W, 3).astype(np.float32)
        # grain sits in the middle tones and is never the same twice
        rng = np.random.default_rng(f)
        g = cv2.GaussianBlur(rng.standard_normal((H, W, 1), np.float32), (0, 0), .75)[..., None]
        luma = img.mean(-1, keepdims=True)
        img = np.clip(img + g * (.013 + .030 * np.sqrt(luma) * (1 - luma)), 0, 1)
        return (self.caption(img, f).clip(0, 1) * 255 + rng.random((H, W, 1), np.float32)).clip(0, 255).astype(np.uint8)


def part(job):
    reel, plates, frames, path = job
    r = Reel(reel, plates)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "veryfast", "-crf", "7", "-threads", "2",
                            "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", str(path)], stdin=subprocess.PIPE)
    for f in frames:
        enc.stdin.write(r.frame(f).tobytes())
    enc.stdin.close()
    if enc.wait():
        raise SystemExit(f"ffmpeg failed on {path}")
    return path


def main():
    p = argparse.ArgumentParser()
    p.add_argument("reel")
    p.add_argument("--plates", type=pathlib.Path)
    p.add_argument("--stills", type=pathlib.Path)
    p.add_argument("--frames", default="")
    p.add_argument("--out", type=pathlib.Path)
    p.add_argument("--jobs", type=int, default=max(1, min(6, (os.cpu_count() or 4) // 2)))
    a = p.parse_args()
    plates = a.plates or ROOT / "out/neon" / a.reel / "plates"
    film = runpy.run_path(str(ROOT / "reels" / a.reel / "film.py"))
    if a.stills:
        a.stills.mkdir(parents=True, exist_ok=True)
        r = Reel(a.reel, plates)
        for f in map(int, a.frames.split(",")):
            cv2.imwrite(str(a.stills / f"f{f:04d}.jpg"), r.frame(f)[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 93])
        return
    a.out.parent.mkdir(parents=True, exist_ok=True)
    jobs = []
    for s in film["SHOTS"]:  # a shot is one or more parts, so no worker loads two sets of plates at once
        n = max(1, round((s.end - s.start) / 60))
        edge = [s.start + round((s.end - s.start) * i / n) for i in range(n + 1)]
        jobs += [(a.reel, plates, range(x, y), a.out.with_name(f"{a.out.stem}_{x:05d}.mp4")) for x, y in zip(edge, edge[1:])]
    with mp.get_context("spawn").Pool(a.jobs, maxtasksperchild=1) as pool:
        for path in pool.imap_unordered(part, jobs, chunksize=1):
            print("part", path.name, flush=True)
    names = a.out.with_suffix(".txt")
    names.write_text("".join(f"file '{j[3].resolve()}'\n" for j in jobs))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(names), "-c", "copy", str(a.out)], check=True)
    for j in jobs:
        j[3].unlink()
    names.unlink()


if __name__ == "__main__":
    main()
