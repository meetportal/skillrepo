"""Flames for a burning page: a small fluid simulation fed by the embers that are visible in the rendered frames, added as light.

.venv/bin/python tools/desk_fire.py out/desk/frames --first 26 --last 82 --out out/desk/fire
Copies are written to --out; the renders are not touched.
A page that lands on the burning one gets no flame, glow or smoke: its outline on every frame comes from the reel's scene (reels/<id>/desk.py),
where <id> is the folder above the frames, read by this same file under the Blender python (out/desk/venv).
"""
import argparse
import json
import pathlib
import subprocess
import sys

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
GW = 270


def outlines(reel_id: str, first: int, last: int) -> None:
    """Runs under the Blender python. For every frame, the grid of every page that lies above the burning one, as picture coordinates from 0 to 1."""
    import runpy
    import types

    import bpy
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector

    from desk_stage import reel

    reel.load(reel_id)
    found: dict[int, list] = {}
    for start, end, build in runpy.run_path(str(reel.home / "desk.py"))["BEATS"].values():
        if not start <= first < end:
            continue
        st = build(types.SimpleNamespace(size=1080, samples=1))
        under = [z for _, z, heat in st.sheets if heat]
        over = [s for s, z, heat in st.sheets if under and not heat and z > min(under)]
        bpy.context.view_layer.update()
        for f in range(first, min(last + 1, end)):
            for g in (f - 0.1, f, f + 0.1):  # the shutter of the render, so a page in flight is covered with its blur
                for _, e in st.each:
                    e(g)
                for s in over:
                    m = next(fn for o, fn in st.movers if o == s.o)(g)
                    if m is None:
                        continue
                    pts = [world_to_camera_view(st.scene, st.scene.camera, m @ Vector(v.co)) for v in s.o.data.vertices]
                    grid = np.array([(p.x, 1 - p.y) for p in pts]).reshape(s.rows + 1, s.cols + 1, 2)
                    found.setdefault(f, []).append(grid.round(5).tolist())
    print("OUTLINES " + json.dumps(found))


def covering(frames: pathlib.Path, first: int, last: int, w: int, h: int):
    """frame -> mask, 1 where a page that landed on the fire is in the picture."""
    reel_id = frames.resolve().parent.name
    python = ROOT / "out/desk/venv/bin/python"
    if not (ROOT / "reels" / reel_id / "desk.py").exists():
        print(f"fire: no reel called {reel_id}, so no page outlines")
        return lambda f: np.zeros((h, w), np.float32)
    run = subprocess.run([str(python), __file__, "--outlines", reel_id, str(first), str(last)], capture_output=True, text=True, check=True)
    found = json.loads(next(line for line in run.stdout.splitlines() if line.startswith("OUTLINES "))[9:])
    print(f"fire: a page lies over it on {len(found)} frames" + (f", from {min(map(int, found))}" if found else ""))

    def mask(f: int) -> np.ndarray:
        m = np.zeros((h, w), np.uint8)
        for grid in found.get(str(f), []):
            g = np.round(np.array(grid) * (w, h) * 16).astype(np.int32)  # 4 bits of sub-pixel
            cells = np.stack([g[:-1, :-1], g[:-1, 1:], g[1:, 1:], g[1:, :-1]], 2).reshape(-1, 4, 2)
            for c in cells:
                cv2.fillConvexPoly(m, c, 255, cv2.LINE_8, 4)
        if not m.any():
            return m.astype(np.float32)
        m = cv2.dilate(m, np.ones((5, 5), np.uint8))  # the soft edge of the rendered paper
        return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 0.8)

    return mask


def embers(img: np.ndarray) -> np.ndarray:
    b, g, r = cv2.split(img.astype(np.float32) / 255)
    return np.clip((r - 0.8) * 8, 0, 1) * np.clip((r - b - 0.3) * 6, 0, 1) * np.clip((g - 0.45) * 8, 0, 1)


def main() -> None:
    if sys.argv[1:2] == ["--outlines"]:
        outlines(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
        return
    global cv2
    import cv2

    p = argparse.ArgumentParser()
    p.add_argument("frames", type=pathlib.Path)
    p.add_argument("--first", type=int, required=True)
    p.add_argument("--last", type=int, required=True)
    p.add_argument("--out", type=pathlib.Path, required=True)
    p.add_argument("--height", type=float, default=1.0, help="how tall the flames get")
    p.add_argument("--lift", type=float, default=1.3)
    p.add_argument("--keep", type=float, default=0.94)
    a = p.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    clean = cv2.imread(str((a.frames / f"{a.first:04}.png").resolve()))
    h, w = clean.shape[:2]
    gh = round(GW * h / w)
    yy, xx = np.mgrid[0:gh, 0:GW].astype(np.float32)
    ky, kx = np.meshgrid(np.fft.fftfreq(gh) * 2 * np.pi, np.fft.rfftfreq(GW) * 2 * np.pi, indexing="ij")
    k2 = kx**2 + ky**2
    k2[0, 0] = 1
    rng = np.random.default_rng(5)
    u, v, heat, smoke = (np.zeros((gh, GW), np.float32) for _ in range(4))

    def carry(q, keep):
        return cv2.remap(q, xx - u, yy - v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT) * keep

    out_now, last = np.zeros((gh, GW), np.float32), clean
    covered = covering(a.frames, a.first, a.last, w, h)
    for f in range(a.first, a.last + 1):
        img = cv2.imread(str((a.frames / f"{f:04}.png").resolve()))
        src = embers(img) * np.clip(cv2.absdiff(img, clean).max(2) / 255.0 * 5 - 0.6, 0, 1).astype(np.float32)  # ink does not change, embers do
        moved = cv2.resize(cv2.absdiff(img, last).max(2).astype(np.float32) / 255, (GW, gh), interpolation=cv2.INTER_AREA)
        out_now = np.maximum(out_now, np.clip(cv2.GaussianBlur(moved, (0, 0), GW / 25) * 12 - 1.4, 0, 1))  # a page over the flames puts them out, and its red ink is not fire
        over = covered(f)
        src *= (1 - cv2.resize(out_now, (w, h))) * (1 - over)
        under = 1 - cv2.resize(over, (GW, gh), interpolation=cv2.INTER_AREA)  # what a page lies on is out: no flame, no light from it
        heat *= (1 - out_now) * under
        smoke *= under
        last = img
        src = cv2.resize(cv2.GaussianBlur(src, (0, 0), w / 500), (GW, gh), interpolation=cv2.INTER_AREA)
        src = np.clip(src * 5, 0, 1)
        for _ in range(4):
            gust = cv2.resize(rng.standard_normal((gh // 14, GW // 14)).astype(np.float32), (GW, gh), interpolation=cv2.INTER_CUBIC)
            heat = np.maximum(carry(heat, a.keep) - 0.006, src * np.clip(0.75 + 0.5 * gust, 0, 1.2))
            smoke = carry(smoke, 0.985) + 0.02 * src
            u, v = carry(u, 0.97) + 0.5 * gust * heat, carry(v, 0.97) - a.lift * a.height * heat
            curl = cv2.Sobel(v, cv2.CV_32F, 1, 0, ksize=3) / 8 - cv2.Sobel(u, cv2.CV_32F, 0, 1, ksize=3) / 8
            mag = np.abs(curl)
            nx, ny = cv2.Sobel(mag, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(mag, cv2.CV_32F, 0, 1, ksize=3)
            n = np.sqrt(nx**2 + ny**2) + 1e-4
            u += 0.5 * ny / n * curl
            v -= 0.5 * nx / n * curl
            fu, fv = np.fft.rfft2(u), np.fft.rfft2(v)
            div = (kx * fu + ky * fv) / k2
            u, v = (np.fft.irfft2(q, (gh, GW)).astype(np.float32) for q in (fu - kx * div, fv - ky * div))
        big = np.clip(cv2.resize(heat, (w, h), interpolation=cv2.INTER_CUBIC), 0, 1.2)
        big = cv2.GaussianBlur(big, (0, 0), w / 480)
        body = np.clip((big - 0.13) / 0.75, 0, 1)
        flame = np.stack([0.07 * body**4, 0.46 * body**1.8, 1.0 * body**1.1], 2)  # b g r, light to add
        haze = np.clip(cv2.GaussianBlur(cv2.resize(smoke, (w, h), interpolation=cv2.INTER_CUBIC), (0, 0), w / 90), 0, 0.22)[..., None]
        lit = (img.astype(np.float32) / 255) ** 2.2
        spill = cv2.GaussianBlur(flame, (0, 0), w / 14)
        lit = lit * (1 + 2.4 * spill)
        lit = lit * (1 - haze) + 0.42 * haze
        lit = lit * (1 - np.stack([0.85, 0.5, 0.25], -1) * body[..., None]) + 0.9 * flame
        out = np.clip(lit, 0, None)
        out = np.where(out > 0.7, 0.7 + 0.3 * (1 - np.exp(-(out - 0.7) / 0.3)), out) ** (1 / 2.2)
        out = (np.clip(out, 0, 1) * 255).astype(np.uint8)
        if over.any():  # the page on top keeps its own picture, also where flame or glow from beside it would reach
            out = np.round(out * (1 - over[..., None]) + img * over[..., None]).astype(np.uint8)
        cv2.imwrite(str(a.out / f"{f:04}.png"), out, [cv2.IMWRITE_PNG_COMPRESSION, 2])
    print(f"fire on {a.last - a.first + 1} frames")


if __name__ == "__main__":
    main()
