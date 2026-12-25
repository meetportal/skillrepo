"""Flames for a burning page: a small fluid simulation fed by the embers that are visible in the rendered frames, added as light.

.venv/bin/python tools/desk_fire.py out/desk/frames --first 26 --last 82 --out out/desk/fire
Copies are written to --out; the renders are not touched.
"""
import argparse
import pathlib

import cv2
import numpy as np

GW = 270


def embers(img: np.ndarray) -> np.ndarray:
    b, g, r = cv2.split(img.astype(np.float32) / 255)
    return np.clip((r - 0.8) * 8, 0, 1) * np.clip((r - b - 0.3) * 6, 0, 1) * np.clip((g - 0.45) * 8, 0, 1)


def main() -> None:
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
    for f in range(a.first, a.last + 1):
        img = cv2.imread(str((a.frames / f"{f:04}.png").resolve()))
        src = embers(img) * np.clip(cv2.absdiff(img, clean).max(2) / 255.0 * 5 - 0.6, 0, 1).astype(np.float32)  # ink does not change, embers do
        moved = cv2.resize(cv2.absdiff(img, last).max(2).astype(np.float32) / 255, (GW, gh), interpolation=cv2.INTER_AREA)
        out_now = np.maximum(out_now, np.clip(cv2.GaussianBlur(moved, (0, 0), GW / 25) * 12 - 1.4, 0, 1))  # a page over the flames puts them out, and its red ink is not fire
        src *= 1 - cv2.resize(out_now, (w, h))
        heat *= 1 - out_now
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
        cv2.imwrite(str(a.out / f"{f:04}.png"), (np.clip(out, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 2])
    print(f"fire on {a.last - a.first + 1} frames")


if __name__ == "__main__":
    main()
