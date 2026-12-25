"""Ink that a pen really writes: every letter gets a path, the ink follows the tip, and the tip can carry a pen in the desk scene.

A page is a flat print plus strokes. `render` writes one picture per frame in which something changed and `ink.json` with the tip for every frame.
"""
import json
import pathlib

import cv2
import numpy as np

DIRS = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (1, -1), (-1, 1), (1, 1)]


def thin(mask: np.ndarray) -> np.ndarray:
    """Zhang-Suen: wear a shape down to its centre line."""
    a = np.pad(mask.astype(np.uint8), 1)
    while True:
        gone = 0
        for step in (0, 1):
            n = [np.roll(a, s, (0, 1)) for s in ((1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1))]
            around = sum(n)
            turns = sum((n[i] == 0) & (n[(i + 1) % 8] == 1) for i in range(8))
            p2, p4, p6, p8 = n[0], n[2], n[4], n[6]
            c = (p2 * p4 * p6 == 0) & (p4 * p6 * p8 == 0) if step == 0 else (p2 * p4 * p8 == 0) & (p2 * p6 * p8 == 0)
            kill = (a == 1) & (around >= 2) & (around <= 6) & (turns == 1) & c
            a[kill] = 0
            gone += kill.sum()
        if not gone:
            return a[1:-1, 1:-1].astype(bool)


def walk(skel: np.ndarray) -> list[tuple[float, float, bool]]:
    """Follow the centre line the way a hand would: letters left to right, straight on at a crossing. (x, y, on paper)"""
    count, label = cv2.connectedComponents(skel.astype(np.uint8), connectivity=8)
    parts = []
    for k in range(1, count):
        ys, xs = np.nonzero(label == k)
        parts.append((xs.min() + (40 if len(xs) < 12 else 0), {(int(x), int(y)) for x, y in zip(xs, ys)}))
    path = []
    for _, todo in sorted(parts, key=lambda q: q[0]):
        ends = [p for p in todo if sum((p[0] + a, p[1] + b) in todo for a, b in DIRS) <= 1] or list(todo)
        at = min(ends, key=lambda p: p[0] + 0.35 * p[1])
        trail = [at]
        todo.discard(at)
        path.append((*at, False))
        while todo:
            back = trail[max(0, len(trail) - 7)]
            go = np.array([at[0] - back[0], at[1] - back[1]], float)
            near = [(at[0] + a, at[1] + b) for a, b in DIRS if (at[0] + a, at[1] + b) in todo]
            if near:
                at = max(near, key=lambda p: float(np.dot(go, (p[0] - at[0], p[1] - at[1]))) / np.hypot(p[0] - at[0], p[1] - at[1]))
                path.append((*at, True))
            else:
                at = min(todo, key=lambda p: (p[0] - at[0]) ** 2 + (p[1] - at[1]) ** 2)
                path.append((*at, np.hypot(at[0] - trail[-1][0], at[1] - trail[-1][1]) < 14))
                trail = []
            trail.append(at)
            todo.discard(at)
    return path


class Ink:
    def __init__(self, base: pathlib.Path, colour=(34, 26, 196), seed: int = 3):
        """base: the flat print. Coordinates are pixels of a page 1080 wide, whatever size the print has. colour: b, g, r"""
        self.page = cv2.imread(str(base)).astype(np.float32) / 255
        self.k = self.page.shape[1] / 1080
        self.colour, self.rng = np.array(colour, np.float32) / 255, np.random.default_rng(seed)
        self.marks = []  # (first frame, last frame, x0, y0, coverage, time of every pixel 0..1, path [(x, y, time, down)])

    def _add(self, at, dur, x0, y0, cover, pts):
        """pts: (x, y, down) in print pixels inside the mark."""
        p = np.array([(x, y) for x, y, _ in pts], np.float32)
        down = np.array([d for *_, d in pts], bool)
        step = np.r_[0, np.hypot(*np.diff(p, axis=0).T)]
        slow = np.r_[0, np.abs(np.diff(np.arctan2(*np.diff(cv2.GaussianBlur(p, (1, 9), 0), axis=0).T[::-1]), prepend=0))]  # a hand brakes in bends
        t = np.cumsum(np.where(down, step * (1 + 0.5 * np.clip(slow, 0, 1)), step * 0.55 + 4))
        t = t / t[-1]
        seed = np.full(cover.shape, 255, np.uint8)
        ix, iy = p[:, 0].round().astype(int).clip(0, cover.shape[1] - 1), p[:, 1].round().astype(int).clip(0, cover.shape[0] - 1)
        seed[iy, ix] = 0
        _, lab = cv2.distanceTransformWithLabels(seed, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        first = np.full(lab.max() + 1, 2.0, np.float32)
        np.minimum.at(first, lab[iy, ix], t.astype(np.float32))
        self.marks.append((at, at + dur, int(x0), int(y0), cover.astype(np.float32), first[lab], np.c_[p[:, 0] + x0, p[:, 1] + y0, t, down]))

    def write(self, at, dur, x, y, text, font: pathlib.Path, size, slope=-1.2):
        """y is the line the letters stand on."""
        k, face = self.k, cv2.FontFace(str(font))
        px = round(size * k)
        w, h = round(len(text) * px * 0.75) + px, round(px * 2.2)
        img = np.zeros((h, w, 3), np.uint8)
        cv2.putText(img, text, (px // 3, round(px * 1.4)), (255, 255, 255), face, px)
        m = cv2.getRotationMatrix2D((px / 3, px * 1.4), -slope, 1)
        cover = cv2.warpAffine(img[..., 0], m, (w, h), flags=cv2.INTER_CUBIC) / 255.0
        xs = np.nonzero(cover.max(0) > 0.1)[0]
        cover = cover[:, : xs[-1] + 8]
        self._add(at, dur, round(x * k) - px // 3, round(y * k) - round(px * 1.4), cover, walk(thin(cover > 0.5)))
        return (xs[-1] - px // 3) / k + x

    def line(self, at, dur, pts, width=11):
        """A stroke through points: a ring, a strike, an underline. Pressure and speed vary a little."""
        p = np.array(pts, np.float32) * self.k
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        s = np.arange(0, d[-1], 1.5)
        x, y = np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1])
        for q in (x, y):
            q += cv2.GaussianBlur(self.rng.standard_normal((1, len(q))).astype(np.float32), (0, 0), 30)[0] * 9
        smooth = lambda q: cv2.GaussianBlur(np.pad(q, 20, mode="edge")[None].astype(np.float32), (0, 0), 5)[0][20:-20]
        x, y = smooth(x), smooth(y)
        press = 1 + 0.16 * smooth(self.rng.standard_normal(len(s)).astype(np.float32) * 3)
        press *= np.clip(np.minimum(np.arange(len(s)) / 10 + 0.55, (len(s) - np.arange(len(s))) / 16 + 0.35), 0, 1)
        r = width * self.k / 2
        x0, y0 = int(x.min() - 3 * r), int(y.min() - 3 * r)
        big = np.zeros((int((y.max() - y0 + 3 * r) * 2), int((x.max() - x0 + 3 * r) * 2)), np.uint8)
        for a, b, q in zip(x, y, press):
            cv2.circle(big, (round((a - x0) * 32), round((b - y0) * 32)), round(r * q * 32), 255, -1, cv2.LINE_AA, 4)
        cover = cv2.resize(big, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA) / 255.0
        self._add(at, dur, x0, y0, cover, [(a - x0, b - y0, i > 0) for i, (a, b) in enumerate(zip(x, y))])

    def ring(self, at, dur, cx, cy, rx, ry, turns=1.12, width=11):
        a = np.linspace(-2.5, -2.5 + 2 * np.pi * turns, 60)
        grow = 1 + 0.05 * np.linspace(0, 1, 60)
        self.line(at, dur, np.c_[cx + np.cos(a) * rx * grow, cy + np.sin(a) * ry * grow], width)

    def at(self, f: float) -> tuple[float, float, bool] | None:
        """Where the tip is, in page pixels, while a mark is being made."""
        for a, b, *_, path in self.marks:
            if a <= f <= b:
                u = self.pace((f - a) / (b - a))
                i = min(int(np.searchsorted(path[:, 2], u)), len(path) - 1)
                return path[i, 0] / self.k, path[i, 1] / self.k, bool(path[i, 3])
        return None

    @staticmethod
    def pace(u):
        return u + 0.06 * np.sin(2 * np.pi * u) * -1 if 0 < u < 1 else float(np.clip(u, 0, 1))

    def render(self, first: int, last: int, out: pathlib.Path):
        out.mkdir(parents=True, exist_ok=True)
        h, w = self.page.shape[:2]
        fibre = cv2.GaussianBlur(self.rng.standard_normal((h, w)).astype(np.float32), (0, 0), 1.1)
        fibre = 0.93 + 0.07 * np.clip(fibre * 2.2, -1, 1)
        shown, files, box, name = None, {}, {}, None
        for f in range(first, last + 1):
            now = tuple(round(float(np.clip(self.pace((f - a) / (b - a)), 0, 1)), 4) for a, b, *_ in self.marks)
            if now != shown:
                ink, new = np.zeros((h, w), np.float32), []
                for i, (a, b, x0, y0, cover, when, path) in enumerate(self.marks):
                    if now[i] <= 0:
                        continue
                    on = cover * np.clip((now[i] - when) * 400 + 0.5, 0, 1) if now[i] < 1 else cover
                    ya, xa = max(0, y0), max(0, x0)
                    yb, xb = min(h, y0 + cover.shape[0]), min(w, x0 + cover.shape[1])
                    spot = ink[ya:yb, xa:xb]
                    part = on[ya - y0 : yb - y0, xa - x0 : xb - x0]
                    ink[ya:yb, xa:xb] = 1 - (1 - spot) * (1 - 0.94 * part)
                    if shown is None or now[i] != shown[i]:
                        lo = 0 if shown is None else shown[i]
                        fresh = path[(path[:, 2] >= lo - 0.01) & (path[:, 2] <= now[i] + 0.01)]
                        if len(fresh):
                            new.append((fresh[:, 0].min(), fresh[:, 1].min(), fresh[:, 0].max(), fresh[:, 1].max()))
                a = (ink * fibre)[..., None]
                page = self.page * (1 - a + a * self.colour)  # ink lets the print below show through
                name = f"{f:04}.png"
                cv2.imwrite(str(out / name), (page * 255).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 2])
                if new and shown is not None:
                    q = np.array(new)
                    pad = 14 * self.k
                    box[f] = [float(v) for v in ((q[:, 0].min() - pad) / w, 1 - (q[:, 3].max() + pad) / h, (q[:, 2].max() + pad) / w, 1 - (q[:, 1].min() - pad) / h)]
                shown = now
            files[f] = name
        tip = {}
        for f in range(first, last + 1):
            spots = [q for q in (self.at(f + d) for d in (-0.5, -0.25, 0, 0.25, 0.5)) if q]
            if spots:
                tip[f] = [float(np.mean([q[0] for q in spots])) * self.k / w, 1 - float(np.mean([q[1] for q in spots])) * self.k / h, any(q[2] for q in spots)]
        (out / "ink.json").write_text(json.dumps({"files": files, "changed": box, "tip": tip, "ratio": h / w}))
        print(f"{len(set(files.values()))} pictures, {len(tip)} frames with the pen on the page, {out}")
