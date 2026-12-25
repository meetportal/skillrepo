"""Puts the live screen on the glass of the plates from phone_scene.py and finishes the picture the way a phone camera would.

Everything is added in linear light: room and reflections (plate) + screen, seen through the same lens + the glow the screen throws on the desk (glow plate).
Frames between two plates are made from both, moved to where the camera is by then (every pixel's height above the desk is known).

.venv/bin/python tools/phone_comp.py <reel id> --out film.mp4 [--frames 100-160 | 30,95] [--stills folder] [--plates folder]
"""
import argparse
import multiprocessing as mp
import pathlib
import runpy
import subprocess
import sys

import cv2
import numpy as np
import OpenEXR
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import phone_cam as pc

ROOT = pathlib.Path(__file__).resolve().parent.parent
W, H = pc.W, pc.H
OVER = 1.12
MIRROR = 2 * pc.GLASS_Z - 6.0  # the window of phone_scene.py, as deep under the glass as it is above it
SUB = 6  # pictures averaged while the phone buzzes: a blur, not a double exposure
G = {}


def to_linear(x):
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


LUT = to_linear(np.arange(256) / 255).astype(np.float32)


def load_exr(path):
    ch = {k: c for part in OpenEXR.File(str(path)).parts for k, c in part.channels.items()}
    rgb = next(np.asarray(c.pixels, np.float32)[..., :3] for k, c in ch.items() if "Combined" in k)
    z = next((np.asarray(c.pixels, np.float32) for k, c in ch.items() if "Depth" in k), None)
    if z is not None and z.ndim == 3:
        z = z[..., 0]
    return np.maximum(rgb, 0)[..., ::-1].copy(), z


class Plate:
    def __init__(self, path, shot, f):
        self.rgb, z = load_exr(path)
        self.pose = shot.pose(f)
        h, w = z.shape
        self.scale = h / (H * OVER)
        self.size = (w, h)
        r, eye, focal = self.pose
        x, y = np.meshgrid((np.arange(w) + 0.5 - w / 2) / (focal * self.scale), (h / 2 - np.arange(h) - 0.5) / (focal * self.scale))
        self.shot = shot
        self.up = (eye[2] + z * (x * r[2, 0] + y * r[2, 1] - r[2, 2])).astype(np.float32).clip(-0.05, 2.5)

    def on_glass(self, p):
        """1 where a point is bare glass, well inside its bright edge; a sticky note is not glass, however flat it lies."""
        def inside(x, y, w, h, corner, margin):
            qx, qy = np.abs(x) - w / 2 + corner, np.abs(y) - h / 2 + corner
            d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - corner
            return np.clip(-(d + margin) * 80, 0, 1).astype(np.float32)

        def local(at_x, at_y, turn):
            x, y, c, s = p[..., 0] - at_x, p[..., 1] - at_y, np.cos(np.radians(turn)), np.sin(np.radians(turn))
            return x * c + y * s, y * c - x * s

        bare = inside(*local(*self.shot.phone), pc.SCREEN_W, pc.SCREEN_H, 0.09, 0.004)
        note = self.shot.stage.get("note")
        if note:  # held by its top edge at note[:2], 0.76 square; the lower edge stands up and hides a little more
            x, y = local(note[0], note[1], note[3])
            bare = bare * (1 - inside(x, y + 0.40, 0.84, 0.96, 0.01, 0.0))
        return bare

    def look(self, eye, rays, mirror=True):
        """The plate as seen from another camera: find each ray's height on the plate, then its colour."""
        height = np.full(rays.shape[:2], 0.05, np.float32)
        for _ in range(4):
            p = eye + rays * ((height - eye[2]) / rays[..., 2])[..., None]
            uv, _d = pc.project(p, self.pose, self.scale, self.size)
            u, v = (uv[..., 0] - 0.5).astype(np.float32), (uv[..., 1] - 0.5).astype(np.float32)
            height = cv2.remap(self.up, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        here = sample(self.rgb, big(u), big(v))
        if not mirror:
            return here
        # the glass is a mirror: what is in it hangs as far below as the window is above, and slides differently from the desk
        q = eye + rays * ((MIRROR - eye[2]) / rays[..., 2])[..., None]
        uv, _d = pc.project(q, self.pose, self.scale, self.size)
        x, y = (uv[..., 0] - 0.5).astype(np.float32), (uv[..., 1] - 0.5).astype(np.float32)
        r, e, focal = self.pose
        ray = np.stack([(uv[..., 0] - self.size[0] / 2) / (focal * self.scale), (self.size[1] / 2 - uv[..., 1]) / (focal * self.scale), -np.ones_like(x)], -1) @ r.T
        there = e + ray * ((pc.GLASS_Z - e[2]) / ray[..., 2])[..., None]
        flat = lambda a, b: (np.abs(cv2.remap(self.up, a, b, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) - pc.GLASS_Z) < 0.004).astype(np.float32)
        glass = cv2.GaussianBlur(cv2.erode(self.on_glass(p) * self.on_glass(there) * flat(u, v) * flat(x, y), np.ones((3, 3))), (0, 0), 1.5)
        if glass.max() < 0.01:
            return here
        glass = big(glass)[..., None]
        return here * (1 - glass) + sample(self.rgb, big(x), big(y)) * glass


def sample(img, u, v):
    """Sharp, but never past what is there: next to a glint, cubic sampling alone writes black scribbles."""
    soft = cv2.remap(img, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return np.clip(cv2.remap(img, u, v, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), soft * 0.75, soft * 1.35)


STEP = 3  # geometry is worked out for every third pixel, with one spare row around the picture, and stretched


def big(m):
    return cv2.resize(m, (W + 2 * STEP, H + 2 * STEP), interpolation=cv2.INTER_LINEAR)[STEP:-STEP, STEP:-STEP]


def rays_of(pose):
    r, eye, focal = pose
    x, y = np.meshgrid(((np.arange(-1, W // STEP + 1) + 0.5) * STEP - W / 2) / focal, (H / 2 - (np.arange(-1, H // STEP + 1) + 0.5) * STEP) / focal)
    return (np.stack([x, y, -np.ones_like(x)], -1) @ r.T).astype(np.float32)


_cache = {}


def plate(shot, f):
    key = (shot.name, f)
    if key not in _cache:
        if len(_cache) > 3:
            _cache.pop(next(iter(_cache)))
        name = f"{shot.name}_glow.exr" if f is None else f"{f:05}.exr"
        _cache[key] = Plate(G["plates"] / name, shot, (shot.first + shot.last) // 2 if f is None else f)
    return _cache[key]


def jolt(f, k):
    """The phone walking on the wood while its motor runs: metres of 10 cm and degrees, new at every fraction of a frame."""
    for at, power in G["buzz"]:
        d = f + k / SUB - at
        if 0 <= d < 6.5 or 11 <= d < 17.5:
            r = np.random.default_rng((at, f, k))
            return np.array([*r.normal(0, 0.0013 * power, 2), r.normal(0, 0.075 * power)])
    return None


def shaken(img, shot, pose, rays, nudges):
    """The finished room with the phone, and what touches it, blurred over the places the motor put it in this frame."""
    eye = pose[1]
    p = eye + rays * ((pc.GLASS_Z - eye[2]) / rays[..., 2])[..., None]
    x, y = p[..., 0] - shot.phone[0], p[..., 1] - shot.phone[1]
    c, s = np.cos(np.radians(shot.phone[2])), np.sin(np.radians(shot.phone[2]))
    a, b = np.abs(x * c + y * s) - pc.PHONE_W / 2, np.abs(-x * s + y * c) - pc.PHONE_H / 2
    near = np.clip(1 - np.hypot(np.maximum(a, 0), np.maximum(b, 0)) / 0.07, 0, 1)
    out = np.zeros_like(img)
    for n in nudges:
        turn = np.radians(n[2])
        uv, _ = pc.project(p - np.stack([near * (n[0] - y * turn), near * (n[1] + x * turn), np.zeros_like(x)], -1), pose, 1.0, (W, H))
        out += cv2.remap(img, big(uv[..., 0].astype(np.float32)) - 0.5, big(uv[..., 1].astype(np.float32)) - 0.5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) / len(nudges)
    return out


def screen_layer(shot, pose, rays, ui):
    """The screen through the lens, premultiplied: (colour, cover). Soft where the glass is out of focus."""
    r, eye, focal = pose
    t = (pc.GLASS_Z - eye[2]) / rays[..., 2]
    p = eye + rays * t[..., None]
    x, y = p[..., 0] - shot.phone[0], p[..., 1] - shot.phone[1]
    c, s = np.cos(np.radians(shot.phone[2])), np.sin(np.radians(shot.phone[2]))
    a, b, t = (big(m.astype(np.float32)) for m in (x * c + y * s, -x * s + y * c, t))
    k = 0.09
    qx, qy = np.abs(a) - pc.SCREEN_W / 2 + k, np.abs(b) - pc.SCREEN_H / 2 + k
    d = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - k
    px = float(np.median(t)) / focal
    cover = np.clip(0.5 - d / px, 0, 1).astype(np.float32)
    want = pc.SCREEN_W / px / ui.shape[1]
    if want < 0.95:
        ui = cv2.resize(ui, None, fx=want, fy=want, interpolation=cv2.INTER_AREA)
    h, w = ui.shape[:2]
    img = cv2.remap(ui, ((a / pc.SCREEN_W + 0.5) * w - 0.5).astype(np.float32), ((0.5 - b / pc.SCREEN_H) * h - 0.5).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    rgba = np.dstack([np.maximum(img, 0) * cover[..., None], cover])
    at = shot.on_phone(*(shot.focus or (0.5, 0.4)))
    zf = float((eye - at) @ r[:, 2])
    opening = pose[2] / H * 36 / 1000 / shot.fstop  # the lens opening in scene units
    blur = opening * np.abs(t - zf) / t * focal / zf / 3.6
    levels = [0.0, 0.8, 1.7, 3.4, 6.8]
    if blur.max() < 0.35:
        return rgba[..., :3], rgba[..., 3]
    soft = [rgba] + [cv2.GaussianBlur(rgba, (0, 0), s) for s in levels[1:] if s <= max(0.8, blur.max() * 2)]
    out = soft[0].copy()
    for i in range(1, len(soft)):
        u = np.clip((blur - levels[i - 1]) / (levels[i] - levels[i - 1]), 0, 1)[..., None].astype(np.float32)
        out = out * (1 - u) + soft[i] * u
    return out[..., :3], out[..., 3]


def picture(f):
    shot = next(s for s in G["shots"] if s.first <= f < s.last)
    take, g = shot.src, shot.at(f)  # the take this shot is cut from, and its frame
    pose = take.pose(g)
    rays, eye = rays_of(pose), pose[1]
    ks = [k for k in G["have"] if take.first <= k < take.last]
    lo, hi = max([k for k in ks if k <= g], default=ks[0]), min([k for k in ks if k >= g], default=ks[-1])
    u = 0 if lo == hi else (g - lo) / (hi - lo)
    ui = LUT[cv2.imread(str(G["ui"] / f"{f:05}.jpeg"))]
    look = G["look"][shot.name]
    total = plate(take, lo).look(eye, rays)
    if u:
        total = total * (1 - u) + plate(take, hi).look(eye, rays) * u
    total *= look["exposure"]
    if ui.mean() > 1e-4:
        colour, cover = screen_layer(shot, pose, rays, ui)
        wide = cv2.resize(cv2.dilate(cv2.resize(cover, (W // 4, H // 4), interpolation=cv2.INTER_AREA), np.ones((7, 7))), (W, H), interpolation=cv2.INTER_LINEAR)  # the lit glass itself is not glow
        total += look["screen"] * colour
        if (G["plates"] / f"{take.name}_glow.exr").exists():
            total += look["screen"] * plate(take, None).look(eye, rays, mirror=False) * ui.reshape(-1, 3).mean(0) * (1 - wide)[..., None]
    nudges = [n for n in (jolt(f, k) for k in range(SUB)) if n is not None]
    if nudges:
        total = shaken(total, shot, pose, rays, nudges)
    total *= G["gain"][f]
    veil = cv2.resize(cv2.GaussianBlur(cv2.resize(total, (W // 8, H // 8), interpolation=cv2.INTER_AREA), (0, 0), 9), (W, H), interpolation=cv2.INTER_LINEAR)
    near = cv2.GaussianBlur(total, (0, 0), 5)
    total = total * 0.955 + near * 0.025 + veil * 0.02
    total *= look.get("wb", np.ones(3, np.float32))
    return develop(total, f, shot, look)


def develop(x, f, shot, look):
    """Sensor to file: highlights roll off, a little contrast, noise that sits in the shadows, the sharpening every phone does."""
    knee = 0.62
    x = np.where(x < knee, x, knee + (1 - knee) * (1 - np.exp(-(x - knee) / (1 - knee))))
    y = np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(np.maximum(x, 1e-6), 1 / 2.4) - 0.055).astype(np.float32)
    y = y + look.get("contrast", 0.10) * (y - 0.5) * (1 - (2 * y - 1) ** 2) * 1.5
    grey = y @ np.array([0.07, 0.72, 0.21], np.float32)
    y = grey[..., None] + (y - grey[..., None]) * look.get("saturation", 1.06)
    y += 0.42 * (y - cv2.GaussianBlur(y, (0, 0), 1.3))
    dice = np.random.default_rng((77, f))
    n = G["grain"][dice.integers(len(G["grain"]))][:: dice.choice([-1, 1]), :: dice.choice([-1, 1])]
    n = np.roll(n, (dice.integers(H), dice.integers(W)), (0, 1))
    y += n * (look["noise"] * (1.2 - 0.85 * np.clip(grey, 0, 1)))[..., None]
    return y * G["shade"]


def captions():
    """White words the way they are typed into an editing app: no box, no animation, they are there or not there."""
    from functools import lru_cache
    font = ImageFont.truetype(str(ROOT / "studio/public/fonts/r6-Inter-Variable.ttf"), 2 * G["caption_size"])
    font.set_variation_by_axes([32, 700] if len(font.get_variation_axes()) == 2 else [700])

    @lru_cache(8)
    def draw(text):
        im = Image.new("L", (2 * W, 400))
        ImageDraw.Draw(im).text((W, 200), text, fill=255, font=font, anchor="mm")
        a = np.asarray(im.resize((W, 200), Image.LANCZOS), np.float32) / 255
        glow = np.clip(cv2.GaussianBlur(a, (0, 0), 9) * 0.75 + cv2.GaussianBlur(a, (0, 0), 2.2) * 0.55, 0, 0.72)
        return a[..., None], glow[..., None]

    def put(img, f):
        for a, b, until in G["captions"]:
            if G["w"](a) - 2 <= f < until:
                y = G["caption_y"].get(next(s.name for s in G["shots"] if s.first <= f < s.last), 1290)
                write(img, " ".join(q["text"] for q in G["words"][a : b + 1]), y)
        for a, until, lines, y in G["titles"]:  # words on the picture that nobody says: the hook
            if a <= f < until:
                for k, text in enumerate(lines):
                    write(img, text, y + round(k * 1.16 * G["caption_size"]))
        return img

    def write(img, text, y):
        ink, glow = draw(text)
        part = img[y - 100 : y + 100]
        part[:] = part * (1 - glow) + 0.03 * glow
        part[:] = part * (1 - ink) + 0.985 * ink

    return put


def one(f):
    img = np.clip(G["put"](picture(f), f), 0, 1)
    return (img * 255 + 0.5).astype(np.uint8)


def meter(film):
    """Auto exposure: the camera closes a little when the screen lights up a dark room, and opens again slowly."""
    gain, now = np.ones(film["END"]), None
    for s in film["SHOTS"]:
        k = film["LOOKS"][s.name].get("react", 0.0)
        now = None
        for f in range(s.first, s.last):
            path = G["ui"] / f"{f:05}.jpeg"
            level = float(LUT[cv2.imread(str(path), cv2.IMREAD_REDUCED_COLOR_8)].mean()) if k and path.exists() else 0.0
            goal = 1 / (1 + k * level)
            now = goal if now is None else now + (goal - now) * (0.16 if goal < now else 0.07)
            gain[f] = now
    t = np.arange(film["END"]) / 30
    return gain * (1 + 0.008 * np.sin(1.1 * t + 1) + 0.004 * np.sin(5.3 * t))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("reel")
    p.add_argument("--out", type=pathlib.Path)
    p.add_argument("--frames")
    p.add_argument("--stills", type=pathlib.Path)
    p.add_argument("--plates", type=pathlib.Path)
    p.add_argument("--ui", type=pathlib.Path, help="another folder of screen pictures")
    p.add_argument("--jobs", type=int, default=6)
    a = p.parse_args()
    cv2.setNumThreads(1)
    film = runpy.run_path(str(ROOT / "reels" / a.reel / "film.py"))
    home = ROOT / "out/phone" / a.reel
    rng = np.random.default_rng(5)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    grain = []
    for _ in range(8):
        fine = cv2.GaussianBlur(rng.standard_normal((H, W, 3)).astype(np.float32), (0, 0), 0.75)
        coarse = cv2.resize(rng.standard_normal((H // 4, W // 4, 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
        grain.append((fine.mean(2, keepdims=True) * 2.6 + fine * 0.7 + coarse * 0.28))
    G.update(shots=film["SHOTS"], look=film["LOOKS"], plates=a.plates or home / "plates", ui=a.ui or home / "ui", buzz=film["BUZZ"], captions=film["CAPTIONS"], words=film["WORDS"], w=film["w"], caption_y=film.get("CAPTION_Y", {}), caption_size=film.get("CAPTION_SIZE", 62), titles=film.get("TITLES", []), grain=grain,
             shade=(1 - 0.10 * (((xx - W / 2) / (H / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2))[..., None])
    G["have"] = sorted(int(q.stem) for q in G["plates"].glob("[0-9]*.exr"))
    G["gain"], G["put"] = meter(film), captions()
    if a.frames and "-" in a.frames:
        lo, hi = map(int, a.frames.split("-"))
        todo = list(range(lo, hi + 1))
    else:
        todo = [int(f) for f in a.frames.split(",")] if a.frames else list(range(film["END"]))
    enc = None
    if a.stills:
        a.stills.mkdir(parents=True, exist_ok=True)
    else:
        a.out.parent.mkdir(parents=True, exist_ok=True)
        enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "medium", "-crf", "11", "-pix_fmt", "yuv420p",
                                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", str(a.out)], stdin=subprocess.PIPE)
    with mp.get_context("fork").Pool(a.jobs) as pool:
        for f, img in zip(todo, pool.imap(one, todo, chunksize=1 if a.stills else 5)):
            if a.stills:
                cv2.imwrite(str(a.stills / f"{f:05}.jpg"), img, [cv2.IMWRITE_JPEG_QUALITY, 95])
            else:
                enc.stdin.write(img.tobytes())
    if enc:
        enc.stdin.close()
        if enc.wait():
            raise SystemExit("encode failed")
    print(f"{len(todo)} frames")


if __name__ == "__main__":
    main()
